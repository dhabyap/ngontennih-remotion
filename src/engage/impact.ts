// Momen "hit": shake, flash, dan punch-in. Fungsi murni, mudah dites.
export type Hit = {f: number; power?: number};

/** 0..1, melesat naik pada frame hit lalu meluruh cepat. */
export const impactAt = (frame: number, hits: Hit[]): number => {
  let v = 0;
  for (const h of hits) {
    const d = frame - h.f;
    if (d < 0 || d > 20) continue;
    v = Math.max(v, (h.power ?? 1) * Math.exp(-d / 5));
  }
  return v;
};

/** Offset shake deterministik (tanpa random supaya render konsisten). */
export const shakeOffset = (frame: number, power: number) => ({
  x: Math.sin(frame * 2.7) * 14 * power,
  y: Math.cos(frame * 3.3) * 10 * power,
  r: Math.sin(frame * 1.9) * 0.5 * power,
});
