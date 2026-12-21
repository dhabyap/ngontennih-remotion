import React from 'react';
import {alpha} from '../../../theme/tokens';
import {FONT} from '../../../theme/tokens';
import {suaraColors} from '../../../theme/suara';

export type HumanFaceProps = {
  expression?: 'neutral' | 'surprised' | 'confused' | 'humming' | 'smiling';
  /** 0..1 = kemunculan (scale/opacity) */
  appear: number;
  /** 0..1 = intensitas getaran mulut saat bersenandung */
  sing: number;
  accent: string;
};

const eye = (open: number, cx: number, cy: number) => <ellipse cx={cx} cy={cy} rx={17} ry={8 + 14 * open} fill="#0A0E14" />;

const brow = (raised: number, cx: number, cy: number) => (
  <path
    d={`M ${cx - 34} ${cy} Q ${cx} ${cy - 18 - 14 * raised} ${cx + 34} ${cy}`}
    fill="none"
    stroke="#2A1A16"
    strokeWidth={8}
    strokeLinecap="round"
  />
);

/** Wajah karakter sederhana (bukan emoji) dipakai di scene eksperimen & outro. */
export const HumanFace: React.FC<HumanFaceProps> = ({expression = 'neutral', appear, sing, accent}) => {
  const surprised = expression === 'surprised';
  const humming = expression === 'humming';
  const smiling = expression === 'smiling';
  const openEyes = surprised ? 1 : 0.9;
  const browUp = surprised ? 1 : expression === 'confused' ? 0.5 : 0;
  const mouthOpen = humming ? 0.35 + 0.25 * sing : surprised ? 0.5 : smiling ? 0 : 0.12;
  const mouthY = humming ? 600 + 8 * sing : 610;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${0.92 + 0.08 * appear})`,
        opacity: appear,
      }}
    >
      <svg viewBox="0 0 1000 800" width="100%" height="100%" aria-label="Ilustrasi wajah karakter">
        <ellipse cx={500} cy={420} rx={300} ry={330} fill={suaraColors.skin} />
        {/* telinga */}
        <circle cx={225} cy={430} r={58} fill={suaraColors.skin} />
        <circle cx={775} cy={430} r={58} fill={suaraColors.skin} />
        {/* mata */}
        {eye(openEyes, 400, 380)}
        {eye(openEyes, 600, 380)}
        {brow(browUp, 400, 300)}
        {brow(browUp, 600, 300)}
        {expression === 'confused' && (
          <path d="M 340 300 Q 400 280 460 310" fill="none" stroke="#2A1A16" strokeWidth={8} strokeLinecap="round" />
        )}
        {/* mulut */}
        {humming ? (
          <path
            d={`M 440 ${mouthY} Q 500 ${mouthY + 40 * sing} 560 ${mouthY} Q 500 ${mouthY + 20} 440 ${mouthY} Z`}
            fill="#8E3B45"
          />
        ) : (
          <path
            d={`M 440 ${mouthY} Q 500 ${mouthY + 120 * mouthOpen} 560 ${mouthY} Q 500 ${mouthY + 30} 440 ${mouthY} Z`}
            fill="#8E3B45"
          />
        )}
        {smiling && (
          <path d="M 430 590 Q 500 680 570 590" fill="none" stroke="#2A1A16" strokeWidth={10} strokeLinecap="round" />
        )}
        {/* getaran ringan saat bernyanyi */}
        {sing > 0.05 && (
          <g opacity={0.5 * sing}>
            <circle cx={500} cy={mouthY + 30 * sing} r={18 + 26 * sing} fill="none" stroke={accent} strokeWidth={4} />
          </g>
        )}
      </svg>
    </div>
  );
};

export {alpha, FONT, suaraColors};
