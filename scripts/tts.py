#!/usr/bin/env python3
"""Generate TTS dari beats di src/<slug>.ts.
Pakai: python3 scripts/tts.py <slug>
Contoh: python3 scripts/tts.py cegukan
"""
import re
import subprocess
import sys
from pathlib import Path


def find_beats(text: str):
    """Pisahkan tiap blok beat di antara dua `id: 'sXX'`."""
    # Split pada titik di mana `id: 'sXX'` mulai (tapi tetap simpan di chunk berikutnya)
    parts = re.split(r"(?=\n\s*\{\s*id:\s*'s\d+')" , text)
    beats = []
    for p in parts:
        m = re.search(r"\{\s*id:\s*'(s\d+)'", p)
        if not m:
            continue
        block = p
        vo_m = re.search(r"voiceover:\s*'(.*?)'\s*,?\s*(?:\n|$)", block, re.DOTALL)
        af_m = re.search(r"audio_file:\s*'(.*?)'", block, re.DOTALL)
        beats.append((m.group(1), vo_m.group(1).strip() if vo_m else '', af_m.group(1) if af_m else ''))
    return beats


def main():
    if len(sys.argv) < 2:
        print("Pakai: python3 scripts/tts.py <slug>  (mis. cegukan, kacamata)")
        sys.exit(1)
    slug = sys.argv[1]
    src = Path('src') / f'{slug}.ts'
    text = src.read_text()
    beats = find_beats(text)

    root = Path(__file__).resolve().parent.parent
    for bid, voiceover, audio_file in beats:
        if not voiceover:
            print(f'skip {slug}/{bid}: tidak ada voiceover')
            continue
        out_rel = audio_file if audio_file else f'audio/{slug}/{bid}.mp3'
        out = root / 'public' / out_rel
        out.parent.mkdir(parents=True, exist_ok=True)
        print(f'{slug}/{bid} -> {out.relative_to(root)}')
        cmd = [
            sys.executable, '-m', 'edge_tts',
            '--text', voiceover,
            '--write-media', str(out),
            '--voice', 'id-ID-ArdiNeural',
            '--rate', '+5%',
            '--pitch', '+0Hz',
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            sys.stderr.write(res.stderr or res.stdout)
            sys.exit(res.returncode)
    print('Selesai.')


if __name__ == '__main__':
    main()
