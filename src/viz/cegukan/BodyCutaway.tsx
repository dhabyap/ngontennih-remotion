import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {colors, FONT, alpha} from '../../theme/tokens';
import {cyclePhase} from './timing';
import type {IllustrationProps} from '../registry';

// ── Kamera: satu tubuh yang sama dipakai di semua scene mekanisme; yang pindah kamera-nya. ──
type Cam = {s: number; x: number; y: number};
const DRIFT = 0.05; // dorongan maju pelan sepanjang scene
const START: Cam = {s: 0.9, x: 510, y: 440};
const STOPS: Record<string, Cam> = {
  s02: {s: 1.45, x: 510, y: 470}, // dada: paru + diafragma
  s03: {s: 2.3, x: 510, y: 590}, // diafragma
  s04: {s: 2.7, x: 510, y: 600}, // diafragma kejang
  s05: {s: 3.5, x: 510, y: 275}, // naik lewat trakea ke pita suara
  s06: {s: 1.2, x: 510, y: 560}, // mundur: lambung + pemicu
};
const ORDER = ['s02', 's03', 's04', 's05', 's06'];
const CAM_FRAMES = 40;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const reveal = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

type Part = 'lungs' | 'diaphragm' | 'cords' | 'stomach';
type Lbl = {n: string; text: string; wx: number; wy: number; side: 'L' | 'R'; color: string; dy?: number};
type Stage = {focus: Part[]; chain: boolean; labels: Lbl[]};

const STAGES: Record<string, Stage> = {
  s02: {
    focus: ['lungs', 'diaphragm'],
    chain: true,
    labels: [
      {n: '1', text: 'PARU-PARU', wx: 590, wy: 470, side: 'R', color: colors.breathBlue},
      {n: '2', text: 'DIAFRAGMA', wx: 430, wy: 628, side: 'L', color: colors.diaphragm},
    ],
  },
  s03: {
    focus: ['diaphragm', 'lungs'],
    chain: true,
    labels: [
      {n: '2', text: 'DIAFRAGMA TURUN', wx: 440, wy: 645, side: 'L', color: colors.diaphragm},
      {n: '3', text: 'UDARA MASUK', wx: 590, wy: 520, side: 'R', color: colors.breathBlue},
    ],
  },
  s04: {
    focus: ['diaphragm'],
    chain: true,
    labels: [{n: '⚡', text: 'KEJANG MENDADAK', wx: 575, wy: 645, side: 'R', color: colors.diaphragm}],
  },
  s05: {
    focus: ['cords'],
    chain: true,
    labels: [
      {n: '4', text: 'PITA SUARA', wx: 478, wy: 250, side: 'L', color: colors.hiccupGold},
      {n: '5', text: 'TERTUTUP = HIK!', wx: 542, wy: 250, side: 'R', color: colors.hiccupGold, dy: 90},
    ],
  },
  s06: {
    focus: ['stomach', 'diaphragm'],
    chain: false,
    labels: [{n: '6', text: 'LAMBUNG PENUH', wx: 600, wy: 745, side: 'R', color: colors.stomach}],
  },
};

const TRIGGERS = ['🍜 MAKAN CEPAT', '🥤 SODA', '🍺 ALKOHOL', '😱 EMOSI'];

const CHAIN = [
  {t: 'DIAFRAGMA', at: 32, color: colors.diaphragm},
  {t: 'UDARA', at: 38, color: colors.breathBlue},
  {t: 'PITA SUARA', at: 42, color: colors.hiccupGold},
  {t: 'HIK!', at: 45, color: colors.ink},
];

export const BodyCutaway: React.FC<IllustrationProps> = ({progress, beatId}) => {
  const frame = useCurrentFrame();
  const id = beatId && STOPS[beatId] ? beatId : 's02';
  const idx = ORDER.indexOf(id);
  const stage = STAGES[id];

  // kamera: dari akhir scene sebelumnya ke stop ini, lalu terus maju pelan
  const prev = idx > 0 ? STOPS[ORDER[idx - 1]] : START;
  const prevS = idx > 0 ? prev.s * (1 + DRIFT) : prev.s;
  const e = ease(clamp01(frame / CAM_FRAMES));
  const target = STOPS[id];
  const camS = Math.exp(Math.log(prevS) * (1 - e) + Math.log(target.s) * e) * (1 + DRIFT * progress * e);
  const camX = prev.x + (target.x - prev.x) * e + Math.sin(frame * 0.04) * 5;
  const camY = prev.y + (target.y - prev.y) * e + Math.cos(frame * 0.035) * 4;
  const sw = (n: number) => n / camS; // tebal garis tetap terbaca di semua zoom
  const toScreen = (wx: number, wy: number): [number, number] => [510 + (wx - camX) * camS, 425 + (wy - camY) * camS];

  const {c, inhale, spasm, closure, airIn} = cyclePhase(frame);
  const bloat = id === 's06' ? reveal(progress, 0.15, 0.6) : 0;
  const op = (p: Part) => (stage.focus.includes(p) ? 1 : 0.32);

  // diafragma: turun saat napas, jatuh mendadak saat kejang, terdorong naik saat lambung penuh
  const endY = 660 + 14 * inhale + 12 * spasm - 16 * bloat;
  const ctrlY = 560 + 60 * inhale + 36 * spasm - 28 * bloat;
  const diaD = `M 352 ${endY} Q 510 ${ctrlY} 668 ${endY}`;
  const diaD2 = `M 372 ${endY + 22} Q 510 ${ctrlY + 36} 648 ${endY + 22}`;
  const lungSx = 1 + 0.05 * inhale - 0.02 * spasm;
  const lungSy = 1 + 0.07 * inhale - 0.03 * bloat;

  // partikel udara menyusuri trakea lalu masuk ke paru-paru
  const particles = [0, 1, 2, 3, 4, 5].map((i) => {
    const u = ((c - 3) / 30) * 1.5 - i * 0.13;
    if (airIn <= 0.02 || u < 0 || u > 1.5) return null;
    if (u <= 1) return {x: 510 + Math.sin(i * 2) * 5, y: 150 + 250 * u};
    const dir = i % 2 ? 1 : -1;
    const v = (u - 1) / 0.5;
    return {x: 510 + dir * 75 * v, y: 400 + 90 * v};
  });

  // pita suara
  const gap = 15 * (1 - closure);
  const soundT = c - 44;
  const env = soundT >= 0 ? Math.pow(Math.max(0, 1 - soundT / 26), 1.2) : 0;

  // label
  const labels = stage.labels.map((l, i) => {
    const [ax, ay] = toScreen(l.wx, l.wy);
    const ty = Math.min(740, Math.max(300, ay + (l.dy ?? 0)));
    const draw = reveal(progress, 0.1 + i * 0.16, 0.22 + i * 0.16);
    const txt = reveal(progress, 0.2 + i * 0.16, 0.3 + i * 0.16);
    const ex = l.side === 'L' ? 360 : 660;
    const tx = l.side === 'L' ? 50 : 910;
    return {l, ax, ay, ty, draw, txt, ex, tx};
  });

  const chainIn = stage.chain ? reveal(progress, 0.02, 0.12) : 0;
  const chainFade = c >= 72 ? 1 - reveal(c, 72, 90) : 1;

  return (
    <svg viewBox="0 0 1020 850" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <linearGradient id="bcFadeV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.08" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.9" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bcFadeH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.05" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.95" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="bcMaskV" maskUnits="userSpaceOnUse" x="0" y="0" width="1020" height="850"><rect width="1020" height="850" fill="url(#bcFadeV)" /></mask>
        <mask id="bcMaskH" maskUnits="userSpaceOnUse" x="0" y="0" width="1020" height="850"><rect width="1020" height="850" fill="url(#bcFadeH)" /></mask>
        <filter id="bcGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── dunia (ikut kamera) ── */}
      <g mask="url(#bcMaskV)"><g mask="url(#bcMaskH)"><g transform={`translate(510 425) scale(${camS}) translate(${-camX} ${-camY})`}>
        {/* siluet tubuh */}
        <ellipse cx="510" cy="105" rx="58" ry="70" fill={alpha(colors.ink, 0.03)} stroke={alpha(colors.muted, 0.5)} strokeWidth={sw(3)} />
        <path d="M 480 165 L 480 232 M 540 165 L 540 232" stroke={alpha(colors.muted, 0.5)} strokeWidth={sw(3)} fill="none" />
        <path
          d="M 480 232 C 420 236 350 248 326 292 C 316 330 318 430 316 520 C 314 620 336 720 366 800 L 654 800 C 684 720 706 620 704 520 C 702 430 704 330 694 292 C 670 248 600 236 540 232 Z"
          fill={alpha(colors.breathBlue, 0.035)}
          stroke={alpha(colors.muted, 0.5)}
          strokeWidth={sw(3)}
        />
        {/* tulang rusuk */}
        {[0, 1, 2, 3].map((k) => (
          <g key={k} stroke={alpha(colors.muted, 0.2)} strokeWidth={sw(3)} fill="none">
            <path d={`M 500 ${392 + k * 48} Q 420 ${382 + k * 48} 346 ${432 + k * 50}`} />
            <path d={`M 520 ${392 + k * 48} Q 600 ${382 + k * 48} 674 ${432 + k * 50}`} />
          </g>
        ))}

        {/* trakea + bronkus */}
        <g opacity={0.9}>
          <path d="M 510 232 L 510 400 M 510 400 Q 495 430 450 475 M 510 400 Q 525 430 570 475" stroke={alpha(colors.breathBlue, 0.28)} strokeWidth={sw(1) * 22} strokeLinecap="round" fill="none" />
          <path d="M 500 232 L 500 398 M 520 232 L 520 398" stroke={alpha(colors.breathBlue, 0.6)} strokeWidth={sw(2)} fill="none" />
        </g>

        {/* paru-paru */}
        <g opacity={op('lungs')} transform={`translate(510 350) scale(${lungSx} ${lungSy}) translate(-510 -350)`}>
          <path d="M 496 350 C 440 344 384 410 376 505 L 372 590 Q 374 628 416 630 Q 488 632 498 592 Z" fill={alpha(colors.breathBlue, 0.14)} stroke={colors.breathBlue} strokeWidth={sw(3.5)} />
          <path d="M 524 350 C 580 344 636 410 644 505 L 648 590 Q 646 628 604 630 Q 532 632 522 592 Z" fill={alpha(colors.breathBlue, 0.14)} stroke={colors.breathBlue} strokeWidth={sw(3.5)} />
        </g>

        {/* lambung (hanya relevan di scene pemicu) */}
        <g opacity={id === 's06' ? 1 : 0} transform={`translate(590 760) scale(${1 + 0.32 * bloat}) translate(-590 -760)`}>
          <path d="M 560 700 C 620 690 664 730 654 782 C 644 832 562 830 540 790 C 525 760 530 710 560 700 Z" fill={alpha(colors.stomach, 0.18)} stroke={colors.stomach} strokeWidth={sw(3.5)} />
        </g>
        {bloat > 0.05 && (
          <g opacity={op('stomach') * Math.min(1, bloat * 2)} stroke={colors.stomach} strokeWidth={sw(4)} fill="none" strokeLinecap="round">
            {[470, 510, 550].map((x, i) => {
              const bob = Math.sin(frame * 0.18 + i) * 6;
              return <path key={x} d={`M ${x} ${700 - bob} L ${x} ${672 - bob} M ${x - 9} ${684 - bob} L ${x} ${670 - bob} L ${x + 9} ${684 - bob}`} />;
            })}
          </g>
        )}

        {/* diafragma */}
        <g opacity={op('diaphragm')}>
          {spasm > 0.45 && <ellipse cx="510" cy={endY - 30} rx={150 + (spasm - 0.45) * 160} ry={36 + (spasm - 0.45) * 50} fill="none" stroke={colors.diaphragm} strokeWidth={sw(3)} opacity={(spasm - 0.45) * 0.9} />}
          <path d={diaD2} fill="none" stroke={alpha(colors.diaphragm, 0.45)} strokeWidth={sw(2.5)} strokeDasharray={`${sw(6)} ${sw(9)}`} />
          <path d={diaD} fill="none" stroke={colors.diaphragm} strokeWidth={sw(11 + 5 * spasm)} strokeLinecap="round" filter="url(#bcGlow)" />
        </g>

        {/* partikel udara */}
        {particles.map((p, i) => (p ? <circle key={i} cx={p.x} cy={p.y} r={sw(6.5)} fill={colors.breathBlue} opacity={0.35 + 0.65 * airIn} /> : null))}

        {/* pita suara */}
        <g opacity={op('cords')}>
          <rect x={478} y={243} width={510 - gap - 478} height={14} rx={7} fill={alpha(colors.hiccupGold, 0.9)} filter="url(#bcGlow)" />
          <rect x={510 + gap} y={243} width={542 - (510 + gap)} height={14} rx={7} fill={alpha(colors.hiccupGold, 0.9)} filter="url(#bcGlow)" />
          {closure > 0.5 &&
            [0, 1, 2].map((k) => {
              const t = clamp01((soundT - k * 5) / 22);
              return soundT - k * 5 >= 0 && t < 1 ? <circle key={k} cx={510} cy={236} r={14 + t * 70} fill="none" stroke={colors.hiccupGold} strokeWidth={sw(3)} opacity={0.7 * (1 - t)} /> : null;
            })}
        </g>
      </g></g></g>

      {/* ── HUD (ruang layar, tidak ikut zoom) ── */}
      {labels.map(({l, ax, ay, ty, draw, txt, ex, tx}, i) => (
        <g key={i} opacity={draw > 0 ? 1 : 0}>
          <path d={`M ${ax} ${ay} L ${ex} ${ty} L ${tx} ${ty}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} stroke={l.color} strokeWidth={3} fill="none" strokeLinejoin="round" />
          <circle cx={ax} cy={ay} r={16 * Math.min(1, draw * 3)} fill={l.color} />
          <text x={ax} y={ay + 7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={colors.bg} opacity={Math.min(1, draw * 3)}>{l.n}</text>
          <text x={tx} y={ty - 12} textAnchor={l.side === 'L' ? 'start' : 'end'} fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={-0.5} fill={colors.ink} stroke={colors.bg} strokeWidth={7} paintOrder="stroke" opacity={txt} transform={`translate(${l.side === 'L' ? (txt - 1) * 24 : (1 - txt) * 24} 0)`}>
            {l.text}
          </text>
        </g>
      ))}

      {/* suara hik: equalizer */}
      {env > 0.03 && (
        <g>
          <text x={690} y={104} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={46 + 8 * env} fill={colors.hiccupGold} stroke={colors.bg} strokeWidth={7} paintOrder="stroke">HIK!</text>
          {Array.from({length: 12}).map((_, i) => {
            const h = 8 + 70 * env * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + c * 0.9)));
            return <rect key={i} x={710 + i * 22} y={84 - h / 2} width={13} height={h} rx={6.5} fill={colors.hiccupGold} opacity={0.9} />;
          })}
        </g>
      )}

      {/* rantai sebab-akibat */}
      {stage.chain && (
        <g opacity={chainIn}>
          {CHAIN.map((n, i) => {
            const lit = c >= n.at && chainFade > 0;
            const x = 109 + i * 209;
            const pop = lit ? 1 + 0.08 * Math.max(0, 1 - (c - n.at) / 6) : 1;
            return (
              <g key={n.t}>
                <g transform={`translate(${x + 87} 805) scale(${pop}) translate(${-(x + 87)} -805)`}>
                  <rect x={x} y={776} width={175} height={56} rx={28} fill={lit ? alpha(n.color, 0.22 * chainFade + 0.04) : 'rgba(10,14,20,0.7)'} stroke={lit ? n.color : alpha(colors.muted, 0.5)} strokeWidth={3} opacity={lit ? 1 : 0.55 + 0.45 * (1 - chainFade)} />
                  <text x={x + 87} y={813} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={25} fill={lit ? n.color : colors.muted}>{n.t}</text>
                </g>
                {i < CHAIN.length - 1 && <text x={x + 192} y={814} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={c >= CHAIN[i + 1].at ? colors.ink : alpha(colors.muted, 0.6)}>›</text>}
              </g>
            );
          })}
        </g>
      )}

      {/* pemicu (scene lambung) */}
      {id === 's06' &&
        TRIGGERS.map((t, i) => {
          const a = reveal(progress, 0.12 + i * 0.12, 0.22 + i * 0.12);
          return (
            <g key={t} transform={`translate(${(a - 1) * -40} 0)`} opacity={a}>
              <rect x={40} y={330 + i * 78} width={250} height={58} rx={29} fill={alpha(colors.stomach, 0.14)} stroke={alpha(colors.stomach, 0.7)} strokeWidth={3} />
              <text x={165} y={369 + i * 78} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={25} fill={colors.ink}>{t}</text>
            </g>
          );
        })}
    </svg>
  );
};
