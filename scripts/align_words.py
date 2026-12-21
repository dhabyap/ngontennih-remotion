#!/usr/bin/env python3
"""
Estimasi timestamp kata dari audio VO yang SUDAH ADA (tanpa jaringan, tanpa model).

Cara kerja (forced-alignment ringan):
  1. Decode mp3 -> envelope energi 10 ms -> deteksi segmen suara & jeda nyata.
  2. Pecah naskah jadi frasa di tanda baca (, . ? ! : ;).
  3. Cocokkan jeda terdeteksi dengan batas frasa (DP, monoton).
  4. Di dalam tiap segmen, bagi waktu ke kata menurut perkiraan jumlah suku kata.

Akurasi: batas kalimat/frasa mengikuti audio asli; posisi kata di dalam frasa
masih estimasi (biasanya meleset <= ~5 frame). Kalau punya timestamp asli dari
edge-tts (`scripts/tts.py --words`), file yang sama akan ditimpa dengan data presisi.

Pakai:  python3 scripts/align_words.py <slug> [--fps 30]
Output: public/audio/<slug>/sXX.words.json  (frame relatif ke AWAL audio)
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tts import find_beats  # noqa: E402

SR = 16000
HOP = 160  # 10 ms
ONES = {'0': 2, '1': 2, '2': 2, '3': 2, '4': 2, '5': 2, '6': 2, '7': 2, '8': 3, '9': 3}  # nol/satu/dua/.../sembilan


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def segments(x: np.ndarray):
    n = len(x) // HOP
    rms = np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-9
    db = 20 * np.log10(rms)
    speech = db > db.max() - 38
    segs, st = [], None
    for i, v in enumerate(speech):
        if v and st is None:
            st = i
        if not v and st is not None:
            segs.append([st, i])
            st = None
    if st is not None:
        segs.append([st, n])
    merged = [segs[0]]
    for a, b in segs[1:]:
        if a - merged[-1][1] < 6:  # jeda < 60 ms = napas biasa, bukan jeda frasa
            merged[-1][1] = b
        else:
            merged.append([a, b])
    return [(a / 100.0, b / 100.0) for a, b in merged]


def syllables(word: str) -> float:
    w = re.sub(r'[^0-9a-zA-Z]', '', word).lower()
    if not w:
        return 0.5
    if w.isdigit():  # "48" dibaca "empat puluh delapan"
        n = int(w)
        if n < 10:
            return ONES[w]
        if n < 100:
            t, o = divmod(n, 10)
            return (2 if t == 1 else 4 + 0) + (ONES[str(o)] if o else 0) + (0 if t == 1 else 0) + (2 if t > 1 else 2)
        return 2.0 * len(w)
    groups = re.findall(r'[aeiou]+', w)
    s = 0.0
    for g in groups:
        s += 1 if g in ('ai', 'au', 'oi', 'ua', 'ia', 'ie', 'ee', 'oo') else len(g) if len(g) <= 2 else 2
    return max(1.0, s) + 0.12 * len(w)


def phrases(words):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        if re.search(r'[.,?!:;…]$', w):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def match_gaps(phr, words, segs):
    """Kembalikan daftar segmen per frasa (jumlah sama), menggabung/membagi sesuai jeda nyata."""
    P, S = len(phr), len(segs)
    if S == P:
        return segs
    start, end = segs[0][0], segs[-1][1]
    weights = [sum(syllables(words[i]) for i in p) for p in phr]
    cum = np.cumsum(weights)
    pred = [start + (end - start) * c / cum[-1] for c in cum[:-1]]  # waktu batas frasa (perkiraan)
    gaps = [((segs[i][1] + segs[i + 1][0]) / 2, segs[i + 1][0] - segs[i][1]) for i in range(S - 1)]
    K, G = P - 1, S - 1
    if G > K:  # jeda lebih banyak dari frasa: pertahankan K jeda terpanjang
        keep = sorted(sorted(range(G), key=lambda i: -gaps[i][1])[:K])
        merged, a = [], segs[0][0]
        for i in range(G):
            if i in keep:
                merged.append((a, segs[i][1]))
                a = segs[i + 1][0]
        merged.append((a, segs[-1][1]))
        return merged
    # G < K: pilih subset batas frasa yang paling cocok dengan jeda (DP monoton)
    INF = 1e9
    dp = [[INF] * (G + 1) for _ in range(K + 1)]
    bk = [[None] * (G + 1) for _ in range(K + 1)]
    dp[0][0] = 0
    for k in range(K):
        for g in range(G + 1):
            if dp[k][g] >= INF:
                continue
            dp[k + 1][g] = min(dp[k + 1][g], dp[k][g])  # batas k tidak ada jeda
            if dp[k + 1][g] == dp[k][g]:
                bk[k + 1][g] = (g, False)
            if g < G:
                c = dp[k][g] + abs(pred[k] - gaps[g][0])
                if c < dp[k + 1][g + 1]:
                    dp[k + 1][g + 1] = c
                    bk[k + 1][g + 1] = (g, True)
    chosen, g, k = {}, G, K
    while k > 0:
        pg, used = bk[k][g]
        if used:
            chosen[k - 1] = pg
        g, k = pg, k - 1
    # bangun segmen: batas tanpa jeda -> dibagi sesuai prediksi
    bounds = [None] * K
    for kk, gi in chosen.items():
        bounds[kk] = (segs[gi][1], segs[gi + 1][0])
    out, a = [], start
    for kk in range(K):
        if bounds[kk]:
            out.append((a, bounds[kk][0]))
            a = bounds[kk][1]
        else:
            out.append((a, pred[kk]))
            a = pred[kk]
    out.append((a, end))
    return out


def align(vo: str, audio: Path, fps: int):
    words = vo.split()
    segs = segments(load(audio))
    phr = phrases(words)
    pseg = match_gaps(phr, words, segs)
    res = []
    for p, (a, b) in zip(phr, pseg):
        w = [syllables(words[i]) for i in p]
        w[-1] += 0.35  # pemanjangan di akhir frasa
        t = a
        total = sum(w)
        for i, wi in zip(p, w):
            d = (b - a) * wi / total
            res.append({'w': words[i], 'start': round(t * fps), 'end': round((t + d) * fps)})
            t += d
    return res, segs


def main():
    if len(sys.argv) < 2:
        print('Pakai: python3 scripts/align_words.py <slug> [--fps 30]')
        sys.exit(1)
    slug = sys.argv[1]
    fps = int(sys.argv[sys.argv.index('--fps') + 1]) if '--fps' in sys.argv else 30
    root = Path(__file__).resolve().parent.parent
    text = (root / 'src' / f'{slug}.ts').read_text()
    for bid, vo, audio_file in find_beats(text):
        audio = root / 'public' / (audio_file or f'audio/{slug}/{bid}.mp3')
        if not vo or not audio.exists() or audio.stat().st_size == 0:
            print(f'skip {slug}/{bid}')
            continue
        words, segs = align(vo, audio, fps)
        out = audio.with_suffix('.words.json')
        speech = {'start': round(segs[0][0] * fps), 'end': round(segs[-1][1] * fps)}
        out.write_text(json.dumps({'scene': bid, 'fps': fps, 'unit': 'frames_from_audio_start',
                                   'method': 'envelope-aligned', 'speech': speech, 'words': words}, ensure_ascii=False))
        print(f'{slug}/{bid}: {len(words)} kata, {len(segs)} segmen -> {out.relative_to(root)}')


if __name__ == '__main__':
    main()
