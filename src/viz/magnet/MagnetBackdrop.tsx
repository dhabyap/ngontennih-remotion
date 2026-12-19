import React from 'react';
import {alpha} from '../../theme/tokens';

// Background khusus topik magnet: medan magnetik berputar, partikel bergerak
// sepanjang loop medan, kilau conic sweep, dan debu besi yang melayang.
// Semua gerakan dihitung dari frame (deterministik).

const LOOPS = [
  {rx: 300, ry: 160},
  {rx: 390, ry: 215},
  {rx: 480, ry: 270},
  {rx: 570, ry: 325},
  {rx: 660, ry: 380},
];

export const MagnetBackdrop: React.FC<{
  accent: string;
  frame: number;
  variant: number;
  width: number;
  height: number;
  quiet?: boolean;
}> = ({accent, frame, variant, width, height, quiet = false}) => {
  const cx = width / 2;
  const cy = 560;
  const sway = Math.sin(frame * 0.012 + variant) * 3.5;
  const tilt = -20 + (variant % 3) * 7 + sway;

  const dust = Array.from({length: 40}, (_, i) => {
    const seedX = ((i * 197 + 13) % width + width) % width;
    const speed = 0.28 + (i % 3) * 0.16;
    const y = (((i * 151 + 37) % height) - frame * speed + height * 2) % height;
    const x = seedX + Math.sin(frame * 0.018 + i * 1.7) * 14;
    const size = 2 + (i % 3);
    const opacity = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(frame * 0.05 + i));
    return {x, y, size, opacity};
  });

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#070A10'}}>
      {/* Base gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 26%, ${alpha(accent, 0.12)} 0%, #0A0E14 52%, #04060A 100%)`,
        }}
      />

      {/* Conic light sweep */}
      <div
        style={{
          position: 'absolute',
          inset: -80,
          background: `conic-gradient(from ${frame * 0.7 + variant * 40}deg at 50% 30%, transparent 0deg, ${alpha(accent, 0.16)} 28deg, transparent 68deg, transparent 360deg)`,
          filter: 'blur(46px)',
          opacity: 0.75,
        }}
      />

      {/* Blurred glow orbs */}
      <div
        style={{
          position: 'absolute',
          width: 640,
          height: 640,
          left: variant % 2 === 0 ? -160 : width - 480,
          top: 60 + 26 * Math.sin(frame * 0.008 + variant),
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 40%, ${alpha(accent, 0.22)} 0%, transparent 62%)`,
          filter: 'blur(110px)',
          opacity: 0.75,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 520,
          height: 520,
          right: -140,
          bottom: 140,
          borderRadius: '50%',
          background: `radial-gradient(circle at 60% 60%, ${alpha('#54C6EB', 0.16)} 0%, transparent 62%)`,
          filter: 'blur(120px)',
          opacity: 0.7,
        }}
      />

      {/* Field loops + particles + sparks (SVG) */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0, opacity: quiet ? 0.25 : 1}}
      >
        <g transform={`rotate(${tilt} ${cx} ${cy})`}>
          {LOOPS.map((l, li) => (
            <ellipse
              key={`loop-${li}`}
              cx={cx}
              cy={cy}
              rx={l.rx}
              ry={l.ry}
              fill="none"
              stroke={accent}
              strokeWidth={1.6 - li * 0.15}
              strokeOpacity={0.17 - li * 0.022}
              strokeDasharray="10 16"
              strokeDashoffset={-frame * 2.2 - li * 11}
            />
          ))}
          {LOOPS.map((l, li) =>
            Array.from({length: 4}).map((_, di) => {
              const th = (((frame * (0.65 + di * 0.22) + di * 97 + li * 41) % 360) * Math.PI) / 180;
              const x = cx + Math.cos(th) * l.rx;
              const y = cy + Math.sin(th) * l.ry;
              const op = 0.28 + 0.34 * (0.5 + 0.5 * Math.sin(frame * 0.12 + di + li));
              return (
                <g key={`dot-${li}-${di}`}>
                  <circle cx={x} cy={y} r={6} fill={accent} opacity={op * 0.25} />
                  <circle cx={x} cy={y} r={2.4} fill="#FFFFFF" opacity={op * 0.85} />
                </g>
              );
            }),
          )}

          {/* Spark rays */}
          {Array.from({length: 14}).map((_, i) => {
            const a = (i / 14) * Math.PI * 2 + frame * 0.006;
            const r0 = 110 + 26 * Math.sin(frame * 0.05 + i);
            const r1 = r0 + 10 + 7 * Math.sin(frame * 0.21 + i * 2);
            return (
              <line
                key={`ray-${i}`}
                x1={cx + Math.cos(a) * r0}
                y1={cy + Math.sin(a) * r0 * 0.72}
                x2={cx + Math.cos(a) * r1}
                y2={cy + Math.sin(a) * r1 * 0.72}
                stroke={accent}
                strokeWidth={2}
                strokeOpacity={0.14 + 0.1 * Math.sin(frame * 0.08 + i)}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      </svg>

      {/* Floating iron dust */}
      {dust.map((d, i) => (
        <div
          key={`dust-${i}`}
          style={{
            position: 'absolute',
            left: d.x,
            top: d.y,
            width: d.size,
            height: d.size,
            borderRadius: '50%',
            background: '#BFE7F5',
            opacity: d.opacity,
          }}
        />
      ))}

      {/* Core glow netral — benang merah yang selalu hadir di semua scene */}
      <div
        style={{
          position: 'absolute',
          left: width / 2 - 280,
          top: 240,
          width: 560,
          height: 560,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(159,232,255,0.12) 0%, transparent 66%)',
          filter: 'blur(36px)',
        }}
      />

      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 44%, transparent 32%, rgba(3,5,9,0.72) 100%)',
        }}
      />

      {/* Subtle scanline */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'repeating-linear-gradient(0deg, transparent 0, transparent 3px, rgba(255,255,255,0.012) 3px, rgba(255,255,255,0.012) 4px)',
        }}
      />
    </div>
  );
};
