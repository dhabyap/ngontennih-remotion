import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {alpha, colors, FONT} from '../../theme/tokens';

/**
 * Neo-brutalism: blok-blok warna solid, garis hitam tebal, shadow offset,
 * grid/halftone, dan stempel — berbeda dari backdrop "orb blur" lama.
 */

export type NeoPalette = {
  bg: string;
  ink: string;
  accent: string;
  accent2: string;
  paper: string;
};

/** Palet solid per variant (scene index). */
export const NEO_PALETTES: NeoPalette[] = [
  {bg: '#FFE84A', ink: '#0B0B0B', accent: '#FF4D6A', accent2: '#2C6FFF', paper: '#F4F7FB'},
  {bg: '#9BE8FF', ink: '#0B0B0B', accent: '#FF4D6A', accent2: '#FFC857', paper: '#F4F7FB'},
  {bg: '#FF9DE0', ink: '#0B0B0B', accent: '#2C6FFF', accent2: '#0B0B0B', paper: '#FFF3B8'},
  {bg: '#C5FF5D', ink: '#0B0B0B', accent: '#FF4D6A', accent2: '#2C6FFF', paper: '#F4F7FB'},
  {bg: '#FFB13C', ink: '#0B0B0B', accent: '#FF4D6A', accent2: '#0B0B0B', paper: '#FFF3B8'},
  {bg: '#10141C', ink: '#F4F7FB', accent: '#FFE84A', accent2: '#FF4D6A', paper: '#F4F7FB'},
  {bg: '#FF4D6A', ink: '#F4F7FB', accent: '#FFE84A', accent2: '#2C6FFF', paper: '#F4F7FB'},
];

export const paletteFor = (variant: number): NeoPalette => NEO_PALETTES[variant % NEO_PALETTES.length];

/** Shadow offset tebal khas neo-brutalism. */
export const hardShadow = (color: string, px = 10): string => `8px 8px 0 0 ${color}`;

/**
 * Backdrop neo-brutal: grid halus, 3 bentuk solid (kotak/silang/lingkaran)
 * yang bergeser & berputar pelan, plus garis halftone diagonal.
 * Deterministik (tidak pakai Math.random).
 */
export const NeoBackdrop: React.FC<{variant: number; frame: number}> = ({variant, frame}) => {
  const p = paletteFor(variant);
  const t = frame / 30;
  const drift = Math.sin(t * 0.7 + variant) * 22;
  const rot = t * 8 + variant * 31;
  const crossY = (frame * 3 + variant * 173) % 900;
  return (
    <div style={{position: 'absolute', inset: 0, background: p.bg, overflow: 'hidden'}}>
      {/* grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${alpha(p.ink, 0.08)} 2px, transparent 2px), linear-gradient(90deg, ${alpha(p.ink, 0.08)} 2px, transparent 2px)`,
          backgroundSize: '64px 64px',
        }}
      />
      {/* bentuk solid */}
      <div
        style={{
          position: 'absolute',
          width: 340,
          height: 340,
          left: -90 + drift,
          top: 130,
          background: p.accent,
          transform: `rotate(${rot * 0.2}deg)`,
          boxShadow: hardShadow(p.ink),
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 260,
          height: 260,
          right: -60,
          bottom: 420,
          borderRadius: '50%',
          border: `14px solid ${p.accent2}`,
          background: 'transparent',
          transform: `rotate(-${rot * 0.3}deg)`,
        }}
      />
      {/* silang plus */}
      {/* garis berjalan tipis (dekat atas, tidak menabrak teks) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 60 + crossY * 0.2,
          height: 4,
          background: p.ink,
          opacity: 0.35,
        }}
      />
      {/* strip diagonal tipis di pojok kiri bawah */}
      <div
        style={{
          position: 'absolute',
          left: -120,
          bottom: -40,
          width: 520,
          height: 150,
          background: `repeating-linear-gradient(45deg, ${alpha(p.ink, 0.55)} 0 14px, transparent 14px 38px)`,
          transform: 'rotate(-4deg)',
        }}
      />
      {/* vignette tipis biar teks tetap kontras */}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 38%, transparent 42%, ${alpha(p.ink, 0.12)} 100%)`}} />
    </div>
  );
};

/** Blok judul gaya neo-brutal: card solid + shadow offset + border tebal. */
export const NeoTitleBlock: React.FC<{children: React.ReactNode; variant: number}> = ({children, variant}) => {
  const p = paletteFor(variant);
  const frame = useCurrentFrame();
  const slide = interpolate(frame, [0, 14], [60, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tilt = Math.sin(frame * 0.09) * 1.2;
  return (
    <div
      style={{
        display: 'inline-block',
        background: p.paper,
        border: `6px solid ${p.ink}`,
        boxShadow: `12px 12px 0 0 ${p.ink}`,
        padding: '18px 34px',
        transform: `translateX(${slide}px) rotate(${-1.2 + tilt * 0.3}deg)`,
        textAlign: 'center',
      }}
    >
      {children}
    </div>
  );
};

/** Stempel kotak solid "label callout" neo-brutal: border tebal + shadow offset. */
export const NeoCallout: React.FC<{
  label: string;
  lx: number;
  ly: number;
  tx: number;
  ty: number;
  color: string;
  frame: number;
  delay?: number;
  side?: 'left' | 'right';
}> = ({label, lx, ly, tx, ty, color, frame, delay = 8, side = 'left'}) => {
  const p = interpolate(frame - delay, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e = 1 - Math.pow(1 - p, 3);
  const hx = lx + (tx - lx) * e;
  const hy = ly + (ty - ly) * e;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: FONT}}>
      <svg width={1020} height={850} viewBox="0 0 1020 850" style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={lx} y1={ly} x2={hx} y2={hy} stroke={color} strokeWidth={6} strokeLinecap="butt" opacity={0.95 * p} />
        <rect x={tx - 12} y={ty - 12} width={24} height={24} fill={color} stroke="#0B0B0B" strokeWidth={3} opacity={e} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: lx,
          top: ly,
          transform: `translate(${side === 'left' ? '-100%' : '0%'}, -50%) translateX(${(1 - e) * 40}px)`,
          opacity: e,
          background: '#F4F7FB',
          border: `5px solid #0B0B0B`,
          boxShadow: '8px 8px 0 0 #0B0B0B',
          padding: '8px 18px',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 0.5,
          color: '#0B0B0B',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Bar perbandingan neo-brutal: 2 kolom card dengan fill blok solid. */
export const NeoCompare: React.FC<{
  a: {label: string; value: number; note: string};
  b: {label: string; value: number; note: string};
  progress: number;
  variant: number;
}> = ({a, b, progress, variant}) => {
  const p = paletteFor(variant);
  const rows = [a, b];
  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        right: 84,
        top: 640,
        display: 'flex',
        gap: 18,
        fontFamily: FONT,
      }}
    >
      {rows.map((row, i) => {
        const fill = Math.min(1, Math.max(0, (progress - i * 0.15) / 0.4));
        const active = i === 1;
        return (
          <div
            key={row.label}
            style={{
              flex: 1,
              background: p.paper,
              border: `5px solid ${p.ink}`,
              boxShadow: hardShadow(p.ink, 8),
              padding: 14,
              transform: `scale(${0.94 + 0.06 * fill})`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 8}}>
              <span style={{fontSize: 22, fontWeight: 900, color: p.ink, letterSpacing: 0.5}}>{row.label}</span>
              <span style={{fontSize: 22, fontWeight: 900, color: active ? p.accent : p.ink}}>{row.note}</span>
            </div>
            <div style={{height: 22, background: alpha(p.ink, 0.15), border: `3px solid ${p.ink}`, overflow: 'hidden'}}>
              <div
                style={{
                  height: '100%',
                  width: `${row.value * fill * 100}%`,
                  background: active ? p.accent : p.ink,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Rantai conditioning neo-brutal: 3 chip + panah blok. */
export const NeoChain: React.FC<{progress: number; variant: number}> = ({progress, variant}) => {
  const p = paletteFor(variant);
  const steps = ['MEONG', 'KAMU NELOEK', 'DIA ULANGI'];
  const active = Math.min(2, Math.floor(progress * 3.4));
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: 706,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        fontFamily: FONT,
      }}
    >
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <div
            style={{
              padding: '10px 16px',
              background: i === active ? p.accent : p.paper,
              border: `5px solid ${p.ink}`,
              boxShadow: '6px 6px 0 0 #0B0B0B',
              color: i === active ? p.ink : p.ink,
              fontSize: 24,
              fontWeight: 900,
              whiteSpace: 'nowrap',
              transform: `scale(${i === active ? 1.08 : 0.96}) rotate(${i === active ? -2 : 0}deg)`,
            }}
          >
            {s}
          </div>
          {i < steps.length - 1 && (
            <div
              style={{
                width: 0,
                height: 0,
                borderTop: '16px solid transparent',
                borderBottom: '16px solid transparent',
                borderLeft: `22px solid ${i < active ? p.accent : alpha(p.ink, 0.6)}`,
              }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

/** Bar volume neo-brutal: 5 kolom blok dengan tick. */
export const NeoVolume: React.FC<{frame: number; progress: number; variant: number}> = ({frame, progress, variant}) => {
  const p = paletteFor(variant);
  const t = frame / 30;
  const bars = [0, 1, 2, 3, 4].map((i) => {
    const base = 0.28 + i * 0.15;
    const pulse = 0.5 + 0.5 * Math.sin(t * (7 + i * 1.3) + i * 1.7);
    return Math.min(1, base + 0.25 * pulse);
  });
  return (
    <div
      style={{
        position: 'absolute',
        right: 70,
        bottom: 56,
        height: 210,
        display: 'flex',
        alignItems: 'flex-end',
        gap: 12,
        fontFamily: FONT,
      }}
    >
      {bars.map((h, i) => (
        <div key={i} style={{width: 32, border: `5px solid ${p.ink}`, boxShadow: '6px 6px 0 0 #0B0B0B', background: p.paper, position: 'relative', height: 210}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: `${210 * h * (0.45 + 0.55 * Math.min(1, progress * 1.8))}px`,
              background: i >= 3 ? p.accent : p.ink,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export {colors};

/**
 * Thumbnail neo-brutalism (1080×1350 rasio 4:5 TikTok/Shorts).
 * Background flat solid per-palet, kartu solid dengan border + shadow offset tebal,
 * judul besar, stempel icon, dan baris CTA. Bisa dipakai sebagai cover grid atau
 * diekspor PNG via remotion still / remotion still.
 */
export const NeoThumbnail: React.FC<{
  /** Judul di thumbnail (maks 6 kata). */
  title: string;
  /** Icon emoji (beat.icon s01 atau meta). */
  icon?: string;
  /** Baris CTA di kartu (opsional, contoh 'MAIN 10 MNT'). */
  cta?: string;
  no_katalog?: number;
  variant?: number;
}> = ({title, icon, cta, no_katalog, variant = 0}) => {
  const p = paletteFor(variant);
  const pad = (n: number) => String(n).padStart(2, '0');
  // Wrap title ke baris yang masuk akal: 1-2 baris, tiap baris max ~22 karakter
  const words = title.split(' ').filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 22 && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  const fontSize = lines.length >= 3 ? 64 : lines.length === 2 ? 88 : 112;
  return (
    <div style={{position: 'relative', width: 1080, height: 1350, background: p.bg, overflow: 'hidden', fontFamily: FONT}}>
      {/* grid halus */}
      <div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: `linear-gradient(${alpha(p.ink, 0.08)} 2px, transparent 2px), linear-gradient(90deg, ${alpha(p.ink, 0.08)} 2px, transparent 2px)`,
          backgroundSize: '64px 64px',
        }}
      />
      {/* bentuk solid dekoratif */}
      <div style={{position: 'absolute', width: 240, height: 240, left: -60, top: -50, background: p.accent, border: `8px solid ${p.ink}`, boxShadow: '12px 12px 0 0 ' + p.ink, transform: 'rotate(-8deg)'}} />
      <div style={{position: 'absolute', width: 300, height: 300, right: -80, bottom: 220, borderRadius: '50%', border: `16px solid ${p.accent2}`, background: 'transparent', transform: 'rotate(12deg)'}} />
      <div style={{position: 'absolute', left: -100, bottom: -30, width: 460, height: 130, background: `repeating-linear-gradient(45deg, ${alpha(p.ink, 0.45)} 0 14px, transparent 14px 38px)`, transform: 'rotate(-4deg)'}} />

      {/* kartu utama: icon + badge + judul besar */}
      <div
        style={{
          position: 'absolute', left: 70, right: 70, top: 300, bottom: 260,
          background: p.paper,
          border: `10px solid ${p.ink}`,
          boxShadow: '22px 22px 0 0 ' + p.ink,
          padding: '44px 56px',
          transform: 'rotate(-1.2deg)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* baris atas: icon + badge */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28}}>
          <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
            {icon && (
              <div style={{width: 84, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, background: p.accent2, border: `6px solid ${p.ink}`, boxShadow: '6px 6px 0 0 ' + p.ink, borderRadius: '50%', transform: 'rotate(-6deg)'}}>{icon}</div>
            )}
            <div style={{background: p.accent, border: `5px solid ${p.ink}`, boxShadow: '4px 4px 0 0 ' + p.ink, padding: '6px 18px', fontSize: 26, fontWeight: 900, color: NEO_INK, letterSpacing: 1, transform: 'rotate(-2deg)'}}>
              BEDAH #{pad(no_katalog ?? 0)}
            </div>
          </div>
          <div style={{fontSize: 28, fontWeight: 900, color: NEO_INK, opacity: 0.5, letterSpacing: 2}}>CARITAU</div>
        </div>

        {/* judul besar — selalu tampil di tengah kartu */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: 120,
            fontSize,
            fontWeight: 900,
            color: NEO_INK,
            lineHeight: 0.95,
            letterSpacing: -2,
            wordBreak: 'break-word',
          }}
        >
          {lines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>

        {/* CTA strip di bawah kartu */}
        {cta && (
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 24}}>
            <div style={{background: NEO_INK, color: '#F4F7FB', border: '4px solid ' + NEO_INK, boxShadow: '6px 6px 0 0 ' + p.accent, padding: '10px 22px', fontSize: 30, fontWeight: 900, letterSpacing: 0.5, transform: 'rotate(-1.5deg)'}}>
              {cta}
            </div>
          </div>
        )}
      </div>

      {/* footer: garis + brand */}
      <div style={{position: 'absolute', left: 80, right: 80, bottom: 200, height: 12, background: p.ink}} />
      <div style={{position: 'absolute', left: 80, bottom: 140, fontSize: 24, fontWeight: 800, color: p.ink, opacity: 0.55, letterSpacing: 3}}>
        CARITAU.AI — BEDAH SAINS SETIAP HARI
      </div>
    </div>
  );
};

// ───────────────────────── Neo-brutalism v2 (konsisten satu bahasa visual) ─────────────────────────
// Aturan: warna solid datar, border hitam 5–6px, shadow offset keras (tanpa blur/glow/gradient),
// teks HITAM di atas kertas/warna terang, sudut tajam, sedikit miring seperti stiker.

export const NEO_INK = '#0B0B0B';
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

/** Subjudul: stiker hitam bertepi, teks terang. Terbaca di semua warna latar. */
export const NeoSubtitle: React.FC<{children: React.ReactNode; variant: number; delay?: number}> = ({children, variant, delay = 6}) => {
  const p = paletteFor(variant);
  const frame = useCurrentFrame();
  const e = easeOut((frame - delay) / 10);
  return (
    <div
      style={{
        display: 'inline-block',
        marginTop: 22,
        padding: '8px 22px',
        background: NEO_INK,
        color: '#FFFFFF',
        border: `4px solid ${NEO_INK}`,
        boxShadow: `6px 6px 0 0 ${p.accent}`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 34,
        lineHeight: 1.2,
        opacity: e,
        transform: `translateY(${(1 - e) * 22}px) rotate(-1.5deg)`,
      }}
    >
      {children}
    </div>
  );
};

/** Penanda babak "03/07": kotak kertas bertepi + shadow keras. */
export const NeoChapter: React.FC<{index: number; total: number; variant: number}> = ({index, total, variant}) => {
  const p = paletteFor(variant);
  const frame = useCurrentFrame();
  const e = easeOut((frame - 4) / 8);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div
      style={{
        padding: '4px 14px',
        background: p.paper,
        border: `4px solid ${NEO_INK}`,
        boxShadow: `5px 5px 0 0 ${NEO_INK}`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 26,
        color: NEO_INK,
        letterSpacing: 1,
        opacity: e,
        transform: `rotate(2deg) scale(${0.8 + 0.2 * e})`,
      }}
    >
      {pad(index + 1)}<span style={{opacity: 0.45}}> / {pad(total)}</span>
    </div>
  );
};

/** Progress bar neo: balok solid bertepi hitam, tanpa glow. */
export const NeoProgress: React.FC<{ratio: number; variant: number}> = ({ratio, variant}) => {
  const p = paletteFor(variant);
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 14, background: p.paper, borderBottom: `4px solid ${NEO_INK}`}}>
      <div style={{height: '100%', width: `${clamp01(ratio) * 100}%`, background: p.accent, borderRight: `4px solid ${NEO_INK}`}} />
    </div>
  );
};

/** Angka besar neo (hitung-naik) di kartu kertas miring + stiker unit. */
export const NeoNumber: React.FC<{
  value: number;
  suffix?: string;
  unit: string;
  label?: string;
  icon?: string;
  progress: number;
  variant: number;
}> = ({value, suffix = '', unit, label, icon, progress, variant}) => {
  const p = paletteFor(variant);
  const frame = useCurrentFrame();
  const enter = easeOut(frame / 10);
  const count = Math.round(value * easeOut(progress * 3.2));
  const land = Math.max(0, 1 - Math.max(0, progress - 0.28) * 14);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: 90, fontFamily: FONT}}>
      <div style={{position: 'relative', transform: `translateY(${(1 - enter) * 70}px) rotate(-2.5deg) scale(${0.9 + 0.1 * enter + 0.05 * land})`, opacity: enter}}>
        <div style={{background: p.paper, border: `8px solid ${NEO_INK}`, boxShadow: `18px 18px 0 0 ${NEO_INK}`, padding: '26px 54px 30px', textAlign: 'center'}}>
          {label && (
            <div style={{display: 'inline-block', background: p.accent, color: NEO_INK, border: `4px solid ${NEO_INK}`, padding: '4px 18px', fontSize: 30, fontWeight: 900, letterSpacing: 1, marginBottom: 6}}>
              {label}
            </div>
          )}
          <div style={{fontSize: 330, fontWeight: 900, color: NEO_INK, lineHeight: 0.95, letterSpacing: -12}}>
            {count}
            {suffix && <span style={{fontSize: 100, letterSpacing: -2}}>{suffix}</span>}
          </div>
          <div style={{display: 'inline-block', marginTop: 10, background: NEO_INK, color: '#FFFFFF', padding: '8px 24px', fontSize: 34, fontWeight: 800, lineHeight: 1.2, maxWidth: 640}}>{unit}</div>
        </div>
        {icon && (
          <div style={{position: 'absolute', right: -58, top: -64, width: 128, height: 128, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 74, background: p.accent2, border: `6px solid ${NEO_INK}`, boxShadow: `8px 8px 0 0 ${NEO_INK}`, borderRadius: '50%', transform: `rotate(${12 + Math.sin(frame * 0.12) * 5}deg)`}}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

/** Checklist neo: kartu kertas bertepi, kotak centang terisi berurutan, burst CTA di akhir. */
export const NeoChecklist: React.FC<{items: string[]; progress: number; variant: number; burst?: string}> = ({items, progress, variant, burst}) => {
  const p = paletteFor(variant);
  const frame = useCurrentFrame();
  const burstIn = easeOut((progress - 0.62) / 0.12);
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 70, right: 150, top: 96, display: 'flex', flexDirection: 'column', gap: 22}}>
        {items.map((it, i) => {
          const enter = easeOut((progress - (0.04 + i * 0.17)) / 0.1);
          const checked = progress > 0.16 + i * 0.17;
          return (
            <div
              key={it}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '18px 26px',
                background: p.paper,
                border: `6px solid ${NEO_INK}`,
                boxShadow: `10px 10px 0 0 ${NEO_INK}`,
                opacity: enter,
                transform: `translateX(${(1 - enter) * -120}px) rotate(${i % 2 ? 1.2 : -1.2}deg)`,
              }}
            >
              <div style={{flex: '0 0 62px', height: 62, background: checked ? p.accent : '#FFFFFF', border: `6px solid ${NEO_INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: NEO_INK}}>{checked ? '✓' : ''}</div>
              <div style={{fontSize: 38, fontWeight: 900, color: NEO_INK, lineHeight: 1.12}}>{it}</div>
            </div>
          );
        })}
      </div>
      {burst && burstIn > 0 && (
        <div style={{position: 'absolute', right: 120, bottom: 20, transform: `rotate(${-8 + Math.sin(frame * 0.2) * 2}deg) scale(${0.5 + 0.5 * burstIn})`, opacity: burstIn}}>
          <div style={{padding: '16px 34px', background: p.accent2, border: `7px solid ${NEO_INK}`, boxShadow: `12px 12px 0 0 ${NEO_INK}`, fontSize: 64, fontWeight: 900, color: p.accent2 === NEO_INK ? '#FFFFFF' : NEO_INK, letterSpacing: -1}}>
            {burst}
          </div>
        </div>
      )}
    </div>
  );
};
