import React from 'react';
import {alpha} from '../../../theme/tokens';
import {suaraColors} from '../../../theme/suara';

// ── Kerangka SVG umum (viewBox 1000x800) ─────────────────────────────────────

export type HeadAnatomyProps = {
  /** Opakitas kulit (X-ray reveal memakai 0.06 → 0.9). */
  skinOpacity?: number;
  /** Opakitas tengkorak & jaringan internal. */
  boneOpacity?: number;
  /** Aktivitas getaran pita suara (0 = diam, 1 = bergetar). */
  vocal?: number;
  /** Aktivitas gelombang udara keluar dari mulut. */
  air?: number;
  /** Aktivitas gelombang getaran internal (tulang). */
  bone?: number;
  /** Tentukan kepala dilihat dari depan atau samping. */
  view?: 'front' | 'side';
};

/**
 * Kepala anatomi sederhana tapi konsisten untuk semua scene suara.
 * Bukan ilustrasi medis presisi — cukup struktur yang bisa dipahami
 * (mulut/pita suara, rongga leher, telinga, dan koklea sebagai titik tujuan).
 * Semua warna dari token; glow hanya 0.12–0.28 opakitas.
 */
export const HeadAnatomy: React.FC<HeadAnatomyProps> = ({
  skinOpacity = 1,
  boneOpacity = 0.55,
  vocal = 0,
  air = 0,
  bone = 0,
  view = 'front',
}) => {
  const cordOffset = vocal * 7; // getaran ilustratif diperlambat, bukan 100+ Hz
  const isSide = view === 'side';
  return (
    <svg
      viewBox="0 0 1000 800"
      preserveAspectRatio="xMidYMid meet"
      width="100%"
      height="100%"
      role="img"
      aria-label="Ilustrasi kepala manusia dengan dua jalur penghantaran suara"
    >
      <defs>
        <linearGradient id="suara-skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0C6AC" />
          <stop offset="100%" stopColor="#E0A88A" />
        </linearGradient>
        <linearGradient id="suara-bone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={suaraColors.skull} stopOpacity="0.95" />
          <stop offset="100%" stopColor={suaraColors.skullShadow} stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Aura lembut di belakang kepala (opsional, opakitas rendah) */}
      <circle cx={isSide ? 640 : 500} cy={400} r={300} fill={suaraColors.air} opacity={0.05 + 0.05 * air} />

      {/* Kulit */}
      <g opacity={skinOpacity}>
        {isSide ? (
          <>
            <path
              d="M 560 140 C 700 150 790 260 780 400 C 772 540 700 640 560 660 C 470 670 400 620 392 520 L 388 300 C 390 200 460 140 560 140 Z"
              fill="url(#suara-skin)"
            />
            {/* Telinga */}
            <path
              d="M 760 360 C 830 350 860 420 840 470 C 825 505 780 510 762 480 C 750 460 756 410 760 380 Z"
              fill="url(#suara-skin)"
            />
            {/* Mulut + pita suara */}
            <path d="M 470 520 C 520 560 620 570 700 540 C 640 585 540 590 470 520 Z" fill="#7A3B45" />
            <path
              d={`M 500 500 Q ${500 + cordOffset} 540 560 545 Q ${540 - cordOffset} 520 500 500 Z`}
              fill={suaraColors.boneSoft}
            />
          </>
        ) : (
          <>
            <path
              d="M 500 150 C 640 150 720 250 720 400 C 720 560 640 680 500 700 C 360 680 280 560 280 400 C 280 250 360 150 500 150 Z"
              fill="url(#suara-skin)"
            />
            <path
              d="M 300 430 C 240 430 220 500 250 540 C 275 575 330 570 350 540 C 365 515 350 460 340 440 Z"
              fill="url(#suara-skin)"
            />
            <path
              d="M 700 430 C 760 430 780 500 750 540 C 725 575 670 570 650 540 C 635 515 650 460 660 440 Z"
              fill="url(#suara-skin)"
            />
            {/* Mulut */}
            <path d="M 420 540 Q 500 590 580 540 Q 500 575 420 540 Z" fill="#7A3B45" />
            <path
              d={`M 445 540 Q 500 ${540 + cordOffset} 555 540 Q 500 ${540 - cordOffset} 445 540 Z`}
              fill={suaraColors.boneSoft}
            />
          </>
        )}
      </g>

      {/* Tengkorak & jaringan (X-ray reveal) */}
      <g opacity={boneOpacity}>
        {isSide ? (
          <>
            <path
              d="M 600 220 C 700 240 760 330 750 440 C 740 540 680 610 590 620 C 660 540 680 420 650 320 C 630 250 620 220 600 220 Z"
              fill="url(#suara-bone)"
            />
            {/* Koklea (titik tujuan kedua jalur) */}
            <g transform="translate(700 470)">
              <path
                d="M 0 0 C 26 -22 62 -18 66 14 C 70 44 40 62 14 52 C -10 44 -18 20 0 -2 C 14 -18 34 -14 38 -2"
                fill="none"
                stroke={suaraColors.boneSoft}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <circle cx={20} cy={20} r={7} fill={suaraColors.boneSoft} opacity={0.85} />
            </g>
          </>
        ) : (
          <>
            <path
              d="M 500 200 C 630 210 700 310 700 430 C 700 560 620 660 500 675 C 380 660 300 560 300 430 C 300 310 370 210 500 200 Z"
              fill="url(#suara-bone)"
            />
            <g transform="translate(500 470)">
              <path
                d="M 0 0 C 26 -22 62 -18 66 14 C 70 44 40 62 14 52 C -10 44 -18 20 0 -2 C 14 -18 34 -14 38 -2"
                fill="none"
                stroke={suaraColors.boneSoft}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <circle cx={20} cy={20} r={7} fill={suaraColors.boneSoft} opacity={0.85} />
            </g>
          </>
        )}
      </g>

      {/* Pita suara menyala sebagai sumber getaran */}
      <path
        d={isSide ? 'M 500 500 Q 560 545 640 520' : 'M 445 540 Q 500 540 555 540'}
        fill="none"
        stroke={suaraColors.boneSoft}
        strokeWidth={4 + 6 * vocal}
        strokeLinecap="round"
        opacity={0.5 + 0.5 * vocal}
      />

      {/* Arah jalur udara (keluar dari mulut) */}
      {air > 0 &&
        (isSide ? (
          <path
            d="M 620 540 C 700 600 820 620 900 600"
            fill="none"
            stroke={suaraColors.air}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.75 * air}
            strokeDasharray="14 18"
          />
        ) : (
          <path
            d="M 470 580 C 380 660 240 680 120 650"
            fill="none"
            stroke={suaraColors.air}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.75 * air}
            strokeDasharray="14 18"
          />
        ))}

      {/* Arah jalur tulang (dari tenggorokan ke koklea) */}
      {bone > 0 && (
        <path
          d={isSide ? 'M 640 560 C 700 560 720 520 700 480' : 'M 500 620 C 520 560 520 500 500 470'}
          fill="none"
          stroke={suaraColors.bone}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.8 * bone}
          strokeDasharray="12 16"
        />
      )}
    </svg>
  );
};
