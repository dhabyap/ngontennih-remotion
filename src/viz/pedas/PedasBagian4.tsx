import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const PedasBagian4Illustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const socialProgress = interpolate(progress, [0.1, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bounce = Math.sin(frame / 3) * 3;
  const characters = [
    {x: 100, label: 'Level 5', color: '#60A5FA', role: 'pemula'},
    {x: 200, label: 'Level 10', color: '#A78BFA', role: 'biasa'},
    {x: 300, label: 'Level 15', color: '#FBBF24', role: 'legenda'},
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="socialGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="auraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}30`} /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="350" rx="180" ry="30" fill="#1E293B" stroke="#334155" strokeWidth="2" opacity="0.5" />
      <rect x="50" y="220" width="300" height="130" rx="10" fill="#0D1420" stroke="#334155" strokeWidth="1" opacity="0.6" />
      <g opacity={socialProgress} transform={`translate(200, 260)`}>
        <ellipse cx="0" cy="10" rx="40" ry="15" fill={colors.bad} opacity="0.9" filter="url(#socialGlow)" />
        <ellipse cx="0" cy="0" rx="35" ry="12" fill="#FF6B35" />
        <text x="0" y="5" fill="#FFF" fontSize="14" fontFamily={FONT} fontWeight="800" textAnchor="middle">SAMBAL</text>
        {[0, 1, 2].map((i) => {
          const dy = Math.sin(frame / 20 + i * 0.8) * 8;
          return (
            <path key={`steam-${i}`} d={`M 0 0 Q ${-10 + i * 10} -20 ${5 - i * 5} ${-40 + dy}`} fill="none" stroke="#FFF" strokeWidth="2" opacity="0.4" strokeLinecap="round" />
          );
        })}
      </g>
      {characters.map((char, idx) => (
        <g key={char.x} opacity={socialProgress} transform={`translate(${char.x}, 220 + ${bounce * (idx % 2 === 0 ? 1 : -1)})`}>
          <circle cx="0" cy="-60" r="35" fill="#334155" stroke={char.color} strokeWidth="3" filter="url(#socialGlow)" />
          <g>
            <circle cx="-12" cy="-68" r="5" fill="#FFF" />
            <circle cx="12" cy="-68" r="5" fill="#FFF" />
            <circle cx="-11" cy="-68" r="2" fill={char.color} />
            <circle cx="13" cy="-68" r="2" fill={char.color} />
            <path d="M -10 -50 Q 0 -40 10 -50" fill="none" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
            {idx < 2 && (
              <g opacity={0.7 + 0.3 * Math.sin(frame / 2 + idx)}>
                <circle cx={-25} cy={-40} r={3} fill="#60A5FA" />
                <circle cx={25} cy={-35} r={2.5} fill="#60A5FA" />
              </g>
            )}
            {idx === 2 && (
              <g transform="translate(0, -95)">
                <path d="M -15 0 L -10 -15 L -5 0 L 0 -15 L 5 0 L 10 -15 L 15 0" fill="none" stroke="#FBBF24" strokeWidth="3" strokeLinejoin="round" />
                <circle cx="0" cy="-15" r="3" fill="#FBBF24" />
              </g>
            )}
          </g>
          <ellipse cx="0" cy="10" rx="25" ry="35" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          <text x="0" y="60" fill={char.color} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">{char.label}</text>
          <text x="0" y="80" fill="#94A3B8" fontSize="13" fontFamily={FONT} textAnchor="middle">{char.role}</text>
          {socialProgress > 0.5 && (
            <g opacity={interpolate(socialProgress, [0.5, 1], [0, 1], {extrapolateLeft: 'clamp'})}>
              <ellipse cx={idx === 0 ? -45 : idx === 1 ? 0 : 45} cy="-100" rx="55" ry="25" fill="#0F172A" stroke={char.color} strokeWidth="2" />
              <text x={idx === 0 ? -45 : idx === 1 ? 0 : 45} y="-103" fill="#E2E8F0" fontSize="14" fontFamily={FONT} textAnchor="middle" fontWeight="600">
                {idx === 0 ? '"Pedes banget!"' : idx === 1 ? '"Lumayan~"' : '"Kurang pedes nih"'}
              </text>
            </g>
          )}
        </g>
      ))}
      <g opacity={socialProgress} transform="translate(200, 60)">
        <g transform="translate(-80, 0)">
          <circle cx="0" cy="0" r="50" fill="url(#auraGrad)" stroke={accent} strokeWidth="2" strokeDasharray="6 4" opacity="0.5" />
          <text x="0" y="-10" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">BENIGN</text>
          <text x="0" y="12" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">MASOCHISM</text>
          <text x="0" y="38" fill="#94A3B8" fontSize="12" fontFamily={FONT} textAnchor="middle">nikmatin sakit aman</text>
        </g>
        <g transform="translate(80, 0)">
          <circle cx="0" cy="0" r="50" fill="url(#auraGrad)" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 4" opacity="0.5" />
          <text x="0" y="-10" fill="#FBBF24" fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">SOCIAL</text>
          <text x="0" y="12" fill="#FBBF24" fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">PROOF</text>
          <text x="0" y="38" fill="#94A3B8" fontSize="12" fontFamily={FONT} textAnchor="middle">"Temenku level 15"</text>
        </g>
      </g>
      <text x="200" y="382" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="600" textAnchor="middle">kimia + psikologi + sosial</text>
    </svg>
  );
};
