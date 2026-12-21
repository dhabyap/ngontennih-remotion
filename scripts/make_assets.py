#!/usr/bin/env python3
"""
Generator asset default (SFX + BGM) untuk base Bedah.
Semua suara disintesis (tanpa sample pihak ketiga) -> aman dari masalah lisensi/copyright TikTok.

Pakai:   python3 scripts/make_assets.py
Output:  public/sfx/*.wav  dan  public/bgm/chill_loop.wav
Butuh:   numpy, scipy
"""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
rng = np.random.default_rng(7)  # deterministik: hasil selalu sama


def t_of(sec):
    return np.arange(int(SR * sec)) / SR


def lp(x, hz, order=4):
    return sosfilt(butter(order, hz, "low", fs=SR, output="sos"), x)


def hp(x, hz, order=4):
    return sosfilt(butter(order, hz, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=3):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def env(n, attack, release):
    a = max(1, int(SR * attack))
    r = max(1, int(SR * release))
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] = np.minimum(e[-r:], np.linspace(1, 0, r))
    return e


def norm(x, peak=0.89):
    m = np.max(np.abs(x)) or 1.0
    return x / m * peak


def save(path, x, peak=0.89):
    x = norm(x, peak)
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    wavfile.write(full, SR, (x * 32767).astype(np.int16))
    print(f"{path:28s} {len(x)/SR:5.2f}s")


# ── SFX ──────────────────────────────────────────────────────────────────────
def hik():
    """Suara cegukan: klik glotal + 'ik' bernada pendek, naik lalu mati mendadak."""
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    f = 190 + 120 * np.minimum(t / 0.06, 1.0) - 40 * np.clip((t - 0.1) / 0.1, 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    voiced = sum(np.sin(ph * k) / k for k in range(1, 9))
    voiced = bp(voiced, 350, 2600)
    breath = bp(rng.standard_normal(n), 900, 3800) * 0.35
    body = (voiced + breath) * np.exp(-t * 20)
    body *= np.clip(t / 0.004, 0, 1)
    body *= np.where(t > 0.17, np.clip(1 - (t - 0.17) / 0.015, 0, 1), 1)  # stop mendadak = "tutup pita suara"
    click = np.zeros(n)
    c = int(SR * 0.012)
    click[:c] = hp(rng.standard_normal(c), 2000) * np.linspace(1, 0, c) ** 2
    return body + 0.7 * click


def whoosh():
    n = int(SR * 0.5)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sweep = np.zeros(n)
    for i, cutoff in enumerate(np.geomspace(500, 7000, 6)):
        band = bp(noise, cutoff * 0.6, cutoff * 1.4)
        center = 0.1 + 0.06 * i
        sweep += band * np.exp(-((t - center) ** 2) / (2 * 0.07 ** 2))
    return sweep * env(n, 0.02, 0.15)


def pop():
    n = int(SR * 0.16)
    t = np.arange(n) / SR
    f = 120 + 520 * np.exp(-t * 38)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
    return s + 0.15 * hp(rng.standard_normal(n), 3000) * np.exp(-t * 90)


def tick():
    n = int(SR * 0.07)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1850 * t) * 0.6 + hp(rng.standard_normal(n), 3500) * 0.5) * np.exp(-t * 85)


def ding():
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 988 * t) * np.exp(-t * 6)
    s += 0.6 * np.sin(2 * np.pi * 1480 * t) * np.exp(-t * 8)
    s += 0.25 * np.sin(2 * np.pi * 2960 * t) * np.exp(-t * 14)
    return s * np.clip(t / 0.003, 0, 1)


def impact():
    n = int(SR * 0.45)
    t = np.arange(n) / SR
    f = 48 + 90 * np.exp(-t * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    s += 0.4 * lp(rng.standard_normal(n), 900) * np.exp(-t * 30)
    return s


def riser():
    """Naik 0.8 detik: dipakai sebelum reveal angka."""
    n = int(SR * 0.8)
    t = np.arange(n) / SR
    noise = bp(rng.standard_normal(n), 400, 6000)
    amp = (t / 0.8) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / 0.8) ** 2) / SR) * 0.35
    return (noise * 0.6 + tone) * amp * env(n, 0.01, 0.03)


# ── BGM ──────────────────────────────────────────────────────────────────────
def bgm_loop(bpm=84, bars=8):
    beat = 60.0 / bpm
    bar = beat * 4
    total = bar * bars
    tail = 2.5
    N = int(SR * (total + tail))
    out = np.zeros(N)

    def note_hz(m):
        return 440.0 * 2 ** ((m - 69) / 12)

    chords = [  # tiap chord 2 bar: Am7 - Fmaj7 - Cmaj7 - G6
        [57, 60, 64, 67],
        [53, 57, 60, 64],
        [48, 55, 59, 64],
        [55, 59, 62, 64],
    ]
    # pad hangat
    for ci, ch in enumerate(chords):
        start = int(SR * ci * 2 * bar)
        dur = 2 * bar + 1.2
        n = int(SR * dur)
        t = np.arange(n) / SR
        pad = np.zeros(n)
        for m in ch:
            for det in (-0.07, 0.0, 0.07):
                hz = note_hz(m) * 2 ** (det / 12)
                pad += np.sin(2 * np.pi * hz * t) + 0.35 * np.sin(2 * np.pi * 2 * hz * t)
        pad = lp(pad, 1400, 2) / (len(ch) * 3)
        pad *= env(n, 0.9, 1.2) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.15 * t))
        out[start:start + n] += pad[: N - start] * 0.9

    # pluck arpeggio 8th note
    for b in range(bars * 8):
        ch = chords[(b // 16) % 4]
        m = ch[[0, 2, 3, 2, 1, 2, 3, 2][b % 8]] + 12
        start = int(SR * b * beat / 2)
        n = int(SR * 0.45)
        t = np.arange(n) / SR
        hz = note_hz(m)
        p = (np.sin(2 * np.pi * hz * t) + 0.3 * np.sin(2 * np.pi * 2 * hz * t)) * np.exp(-t * 9)
        out[start:start + n] += p * (0.16 if b % 2 == 0 else 0.1)

    # kick halus di beat 1 dan 3
    for b in range(bars * 4):
        if b % 2:
            continue
        start = int(SR * b * beat)
        n = int(SR * 0.3)
        t = np.arange(n) / SR
        k = np.sin(2 * np.pi * np.cumsum(52 + 70 * np.exp(-t * 25)) / SR) * np.exp(-t * 11)
        out[start:start + n] += k * 0.55

    # hi-hat tipis di off-beat
    for b in range(bars * 4):
        start = int(SR * (b + 0.5) * beat)
        n = int(SR * 0.05)
        h = hp(rng.standard_normal(n), 7000) * np.exp(-np.arange(n) / SR * 90)
        out[start:start + n] += h * 0.07

    # lipat ekor ke awal -> loop mulus
    L = int(SR * total)
    looped = out[:L].copy()
    looped[: N - L] += out[L:]
    return lp(looped, 9000, 2)


if __name__ == "__main__":
    for name, fn in [("hik", hik), ("whoosh", whoosh), ("pop", pop), ("tick", tick),
                     ("ding", ding), ("impact", impact), ("riser", riser)]:
        save(f"sfx/{name}.wav", fn())
    # BGM dinormalisasi lebih pelan supaya VO selalu menang
    save("bgm/chill_loop.wav", bgm_loop(), peak=0.6)
