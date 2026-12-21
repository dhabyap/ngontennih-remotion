#!/usr/bin/env python3
"""Generate TTS + WordBoundary timestamps + audio normalization dari beats di src/<slug>.ts.

Pendekatan: SELURUH naskah digenerate sebagai SATU stream TTS berkelanjutan
(prosodi & pacing antar scene konsisten), lalu dipotong per scene di batas kalimat
natural. Hasilnya suara lebih natural dan transisi antar scene mulus (bukan per-scene
yang tiap potong punya intonasi/pitch sendiri).

Pakai:
  python3 scripts/tts.py <slug> [--rate=+0%] [--voice=id-ID-ArdiNeural] [--per-scene] [--no-norm]

Output per beat:
  - public/audio/<slug>/sXX.mp3         (ternormalisasi -14 LUFS, trim jeda mati)
  - public/audio/<slug>/sXX.words.json  (timestamp kata per frame untuk Karaoke)

--per-scene : fallback mode lama (tiap scene digenerate terpisah).
"""
import argparse
import asyncio
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import edge_tts


def _extract_string_field(block: str, field: str) -> str:
    """Ekstrak nilai string JS/TS ('...' atau "...") setelah `<field>`."""
    m = re.search(rf"\b{field}\s*:\s*(['\"])", block)
    if not m:
        return ""
    quote = m.group(1)
    i = m.end()
    out = []
    while i < len(block):
        ch = block[i]
        if ch == "\\" and i + 1 < len(block):
            nxt = block[i + 1]
            if nxt == "n":
                out.append(" ")
            else:
                out.append(nxt)
            i += 2
            continue
        if ch == quote:
            break
        out.append(ch)
        i += 1
    return re.sub(r"\s+", " ", "".join(out)).strip()


def extract_fps(text: str) -> int:
    m = re.search(r"\bfps\s*:\s*(\d+)", text)
    return int(m.group(1)) if m else 30


def find_beats(text: str):
    """Pisahkan tiap blok beat di antara dua `id: 'sXX'`."""
    parts = re.split(r"(?=\n\s*\{\s*\n?\s*id:\s*['\"]s\d+['\"])", text)
    beats = []
    for p in parts:
        m = re.search(r"\{\s*\n?\s*id:\s*['\"](s\d+)['\"]", p)
        if not m:
            continue
        vo = _extract_string_field(p, "voiceover")
        af = _extract_string_field(p, "audio_file")
        beats.append((m.group(1), vo, af))
    return beats


def ffprobe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return 0.0
    return float(res.stdout.strip())


def postprocess_audio(raw_mp3: Path, out_mp3: Path, normalize: bool) -> tuple[float, float]:
    """Normalisasi dinamis tanpa memotong keheningan (highpass + kompresor ringan
    + loudnorm -14 LUFS). TIDAK ada trim silence/adelay — offset WordBoundary tetap
    sinkron 1:1 dengan timeline audio, jadi kata tidak pernah geser/terpotong.

    Returns (0.0, final_duration_sec) — tanpa pergeseran offset.
    """
    if not normalize or not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        shutil.copyfile(raw_mp3, out_mp3)
        return 0.0, ffprobe_duration(out_mp3)

    raw_dur = ffprobe_duration(raw_mp3)
    af = (
        "highpass=f=70,"
        "acompressor=threshold=-20dB:ratio=2:attack=15:release=150,"
        "loudnorm=I=-14:TP=-1.5:LRA=11"
    )
    r = subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3),
            "-af", af, "-codec:a", "libmp3lame", "-b:a", "128k", str(out_mp3),
        ],
        capture_output=True,
        text=True,
    )
    if r.returncode != 0:
        shutil.copyfile(raw_mp3, out_mp3)
        return 0.0, raw_dur

    return 0.0, ffprobe_duration(out_mp3)


def extract_segment(src: Path, out: Path, start: float, end: float) -> None:
    """Potong segmen audio (re-encode) dari src ke out."""
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(src),
            "-ss", f"{max(0.0, start):.3f}",
            "-to", f"{max(0.0, end):.3f}",
            "-codec:a", "libmp3lame", "-b:a", "128k",
            str(out),
        ],
        capture_output=True,
        text=True,
    )


def first_speech_onset(path: Path, threshold_db: int = -40) -> float:
    """Deteksi onset ucapan pertama (detik) memakai ffmpeg silencedetect."""
    res = subprocess.run(
        [
            "ffmpeg", "-i", str(path),
            "-af", f"silencedetect=noise={threshold_db}dB:d=0.05",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    m = re.search(r"silence_end:\s*([\d.]+)", res.stderr)
    return float(m.group(1)) if m else 0.0


async def _stream_words(full_text: str, voice: str, rate: str, pitch: str, raw_mp3: Path) -> list[dict]:
    """Stream TTS; simpan audio mentah + kumpulkan WordBoundary.

    edge-tts sering menutup koneksi (close code 1000 / NoAudioReceived) karena
    rate limit atau blokir sementara. Kita retry otomatis (maks 5x) supaya satu
    scene gagal tidak membatalkan seluruh generate.
    """
    last_err: Exception | None = None
    for attempt in range(5):
        try:
            communicate = edge_tts.Communicate(
                full_text,
                voice=voice,
                rate=rate,
                pitch=pitch,
                boundary="WordBoundary",
            )
            events: list[dict] = []
            with raw_mp3.open("wb") as f:
                async for chunk in communicate.stream():
                    ctype = chunk.get("type")
                    if ctype == "audio":
                        f.write(chunk["data"])
                    elif ctype == "WordBoundary":
                        offset_sec = chunk["offset"] / 1e7
                        dur_sec = max(0.04, chunk["duration"] / 1e7)
                        events.append(
                            {
                                "w": chunk["text"].strip(),
                                "start_sec": offset_sec,
                                "end_sec": offset_sec + dur_sec,
                            }
                        )
            if not events:
                raise RuntimeError("Tidak ada WordBoundary (audio kosong)")
            return events
        except Exception as err:  # noqa: BLE001
            last_err = err
            if attempt < 4:
                await asyncio.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"TTS gagal setelah 5 percobaan: {last_err}")


def _write_words(out_mp3: Path, payload: dict) -> None:
    out_mp3.with_suffix(".words.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    )


async def synth_continuous(
    beats: list[tuple[str, str, str]],
    root: Path,
    slug: str,
    voice: str,
    rate: str,
    pitch: str,
    fps: int,
    normalize: bool,
):
    """Generate satu stream untuk semua scene, lalu potong per scene di batas kalimat."""
    targets: list[list[str]] = []
    parts: list[str] = []
    for _, vo, _ in beats:
        vo = re.sub(r"\s+", " ", vo.strip())
        if vo and vo[-1] not in ".!?…":
            vo += "."
        parts.append(vo)
        targets.append([w for w in vo.split() if w])

    full_text = " ".join(parts)
    total_words = sum(len(t) for t in targets)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        raw_mp3 = tmp / "raw.mp3"
        events = await _stream_words(full_text, voice, rate, pitch, raw_mp3)

        if len(events) < total_words * 0.8:
            raise RuntimeError(
                f"WordBoundary count mismatch: {len(events)} events vs {total_words} kata — "
                "gunakan --per-scene"
            )

        full_norm = tmp / "full_norm.mp3"
        lead_trimmed, final_dur = postprocess_audio(raw_mp3, full_norm, normalize)

        # Koreksi offset: WordBoundary edge-tts bisa meleset ~0.1-0.15s dari timeline
        # audio asli. Ukur onset ucapan pertama & geser semua timestamp supaya karaoke
        # sinkron dengan suara (bukan lebih cepat).
        if events:
            onset = first_speech_onset(full_norm)
            correction = onset - events[0]["start_sec"]
            for ev in events:
                ev["start_sec"] += correction
                ev["end_sec"] += correction

        # Batas antar scene: pad tetap yang ketat (ekor 0.25s / lead 0.12s) supaya
        # jeda antar kalimat terasa natural & snappy, bukan mati terlalu lama.
        # Kata tidak pernah terpotong karena ekor TTS tidak di-trim.
        segs = []
        cursor = 0
        for idx in range(len(beats)):
            n = len(targets[idx])
            sl = events[cursor:cursor + n]
            cursor += n
            segs.append((sl[0]["start_sec"], sl[-1]["end_sec"]) if sl else None)

        starts = []
        ends = []
        for idx in range(len(beats)):
            s = segs[idx]
            if s is None:
                starts.append(None)
                ends.append(None)
                continue
            first_start = s[0] - lead_trimmed
            last_end = s[1] - lead_trimmed
            # Pad ketat: jeda antar scene ~0.25s (bukan 0.35+), supaya total
            # VO tetap 35-45dtk dan jeda "menjiplak" tidak terlalu lama.
            lead_pad = 0.12 if idx == 0 else 0.1
            tail_pad = 0.4 if idx == len(beats) - 1 else 0.22
            start = max(0.0, first_start - lead_pad)
            end = min(final_dur, last_end + tail_pad)
            starts.append(start)
            ends.append(end)

        cursor = 0
        results = []
        for idx, (bid, _, audio_file) in enumerate(beats):
            seg = events[cursor:cursor + len(targets[idx])]
            cursor += len(targets[idx])
            start_sec = starts[idx]
            end_sec = ends[idx]
            if not seg or start_sec is None or end_sec is None:
                continue

            out_rel = audio_file if audio_file else f"audio/{slug}/{bid}.mp3"
            out = root / "public" / out_rel
            out.parent.mkdir(parents=True, exist_ok=True)
            extract_segment(full_norm, out, start_sec, end_sec)

            words_frames = []
            for k, ev in enumerate(seg):
                src_word = targets[idx][k] if k < len(targets[idx]) else ev["w"]
                s_sec = max(0.0, ev["start_sec"] - lead_trimmed - start_sec)
                e_sec = max(s_sec + 0.04, ev["end_sec"] - lead_trimmed - start_sec)
                start_f = max(0, round(s_sec * fps))
                end_f = max(start_f + 1, round(e_sec * fps))
                words_frames.append({"w": src_word, "start": start_f, "end": end_f})

            scene_dur = max(0.0, end_sec - start_sec)
            _write_words(
                out,
                {
                    "scene": bid,
                    "fps": fps,
                    "voice": voice,
                    "rate": rate,
                    "duration_sec": round(scene_dur, 3),
                    "words": words_frames,
                },
            )
            results.append((bid, out, scene_dur, len(words_frames)))
        return results


async def synth_per_scene(
    beats: list[tuple[str, str, str]],
    root: Path,
    slug: str,
    voice: str,
    rate: str,
    pitch: str,
    fps: int,
    normalize: bool,
):
    """Mode fallback: tiap scene digenerate & dinormalisasi terpisah."""
    results = []
    with tempfile.TemporaryDirectory() as tmpdir:
        for bid, voiceover, audio_file in beats:
            out_rel = audio_file if audio_file else f"audio/{slug}/{bid}.mp3"
            out = root / "public" / out_rel
            out.parent.mkdir(parents=True, exist_ok=True)

            raw_mp3 = Path(tmpdir) / f"{bid}.mp3"
            events = await _stream_words(voiceover, voice, rate, pitch, raw_mp3)
            lead_trimmed, final_dur = postprocess_audio(raw_mp3, out, normalize)

            words_frames = []
            for ev in events:
                s_sec = max(0.0, ev["start_sec"] - lead_trimmed)
                e_sec = max(s_sec + 0.04, ev["end_sec"] - lead_trimmed)
                start_f = max(0, round(s_sec * fps))
                end_f = max(start_f + 1, round(e_sec * fps))
                words_frames.append({"w": ev["w"], "start": start_f, "end": end_f})

            _write_words(
                out,
                {
                    "scene": bid,
                    "fps": fps,
                    "voice": voice,
                    "rate": rate,
                    "duration_sec": round(final_dur, 3),
                    "words": words_frames,
                },
            )
            results.append((bid, out, final_dur, len(words_frames)))
    return results


async def run_all(args):
    slug = args.slug
    root = Path(__file__).resolve().parent.parent
    src = root / "src" / f"{slug}.ts"
    if not src.exists():
        sys.stderr.write(f"File tidak ditemukan: {src}\n")
        sys.exit(1)

    text = src.read_text()
    fps = extract_fps(text)
    beats = [b for b in find_beats(text) if b[1].strip()]
    if not beats:
        sys.stderr.write(f"Tidak ditemukan beat dengan voiceover di {src}\n")
        sys.exit(1)

    normalize = not args.no_norm
    # Flag --per-scene: generate tiap scene terpisah (lebih kecil, koneksi lebih stabil,
    # tiap scene bisa punya jeda/intonasi sendiri). Mode kontinu dipakai sebagai default.
    if args.per_scene:
        results = await synth_per_scene(
            beats, root, slug, args.voice, args.rate, args.pitch, fps, normalize
        )
        mode = "per-scene"
    else:
        try:
            results = await synth_continuous(
                beats, root, slug, args.voice, args.rate, args.pitch, fps, normalize
            )
            mode = "kontinu"
        except RuntimeError as err:
            sys.stderr.write(f"⚠ {err}\nFallback ke mode per-scene.\n")
            results = await synth_per_scene(
                beats, root, slug, args.voice, args.rate, args.pitch, fps, normalize
            )
            mode = "per-scene"

    for bid, out, dur, n_words in results:
        print(f"{slug}/{bid} -> {out.relative_to(root)} ({dur:.2f}s, {n_words} kata) [{mode}]")
    print("Selesai.")


def main():
    parser = argparse.ArgumentParser(description="Generate edge-tts VO + WordBoundary JSON")
    parser.add_argument("slug", help="Nama file topik di src/<slug>.ts")
    parser.add_argument("--voice", default="id-ID-ArdiNeural", help="Nama voice edge-tts")
    parser.add_argument("--rate", default="+0%", help="Kecepatan bicara (natural = +0%%)")
    parser.add_argument("--pitch", default="+0Hz", help="Pitch suara")
    parser.add_argument("--per-scene", action="store_true", help="Generate tiap scene terpisah")
    parser.add_argument("--no-norm", action="store_true", help="Lewati trim silence & loudnorm ffmpeg")
    args = parser.parse_args()
    asyncio.run(run_all(args))


if __name__ == "__main__":
    main()
