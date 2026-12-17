import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const PedasBagian2Illustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const releaseProgress = interpolate(progress, [0.15, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const leftHemisphere = 'M 150 200 Q 80 160 60 200 Q 80 240 150 200';
  const rightHemisphere = 'M 250 200 Q 320 160 340 200 Q 320 240 250 200';
  const endorphinColor = colors.good;
  const dopamineColor = '#A78BFA';
  // SMIL replacements
  const endoInnerR = (i: number) => 9 + 3 * Math.sin(frame / 15 + i * 0.6);
  const endoOuterR = (i: number) => 17 + 7 * Math.sin(frame / 22 + i * 0.4);
  const dopaInnerR = (i: number) => 9 + 3 * Math.sin(frame / 13 + i * 0.8);
  const dopaOuterR = (i: number) => 17 + 7 * Math.sin(frame / 20 + i * 0.6);
  const painDashOffset = 30 * Math.sin(frame / 15);
  const rewardDashOffset = 50 * Math.sin(frame / 30);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="chemGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="brainGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}20`} /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <path d={leftHemisphere} fill="#0F172A" stroke="#334155" strokeWidth="2" opacity="0.8" filter="url(#brainGlow)" />
      <path d={rightHemisphere} fill="#0F172A" stroke="#334155" strokeWidth="2" opacity="0.8" filter="url(#brainGlow)" />
      <ellipse cx="200" cy="200" rx="12" ry="30" fill="#1E293B" stroke="#334155" strokeWidth="1" opacity="0.5" />
      <g opacity={releaseProgress}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 + frame * 0.01;
          const radius = 80 + 20 * releaseProgress + 10 * Math.sin(frame / 3 + i);
          const x = 150 + radius * Math.cos(angle);
          const y = 200 + radius * 0.6 * Math.sin(angle);
          return (
            <g key={`endo-${i}`} filter="url(#chemGlow)">
              <circle cx={x} cy={y} r={endoInnerR(i)} fill={endorphinColor} opacity={0.8 * releaseProgress} />
              <circle cx={x} cy={y} r={endoOuterR(i)} fill="none" stroke={endorphinColor} strokeWidth="1.5" opacity={0.4 * releaseProgress} />
              <text x={x} y={y + 4} fill="#FFF" fontSize="10" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={0.9}>END</text>
            </g>
          );
        })}
        <text x="150" y="100" fill={endorphinColor} fontSize="20" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={releaseProgress}>ENDORPHIN 🎁</text>
        <text x="150" y="125" fill="#94A3B8" fontSize="16" fontFamily={FONT} textAnchor="middle" opacity={releaseProgress * 0.8}>penghilang sakit alami</text>
      </g>
      <g opacity={releaseProgress}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 + frame * 0.015 + Math.PI / 6;
          const radius = 80 + 20 * releaseProgress + 10 * Math.sin(frame / 2.5 + i);
          const x = 250 + radius * Math.cos(angle);
          const y = 200 + radius * 0.6 * Math.sin(angle);
          return (
            <g key={`dopa-${i}`} filter="url(#chemGlow)">
              <circle cx={x} cy={y} r={dopaInnerR(i)} fill={dopamineColor} opacity={0.8 * releaseProgress} />
              <circle cx={x} cy={y} r={dopaOuterR(i)} fill="none" stroke={dopamineColor} strokeWidth="1.5" opacity={0.4 * releaseProgress} />
              <text x={x} y={y + 4} fill="#FFF" fontSize="10" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={0.9}>DOP</text>
            </g>
          );
        })}
        <text x="250" y="100" fill={dopamineColor} fontSize="20" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={releaseProgress}>DOPAMINE ⚡</text>
        <text x="250" y="125" fill="#94A3B8" fontSize="16" fontFamily={FONT} textAnchor="middle" opacity={releaseProgress * 0.8}>hormon kenikmatan</text>
      </g>
      <g opacity={interpolate(progress, [0, 0.3], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
        <path d="M 200 350 Q 200 300 200 250" fill="none" stroke={colors.bad} strokeWidth="6" strokeLinecap="round" strokeDasharray="10 5" strokeDashoffset={painDashOffset} opacity="0.6" />
        <text x="200" y="370" fill={colors.bad} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">SINYAL "SAKIT"</text>
      </g>
      <g opacity={releaseProgress}>
        <path d="M 150 200 Q 200 160 250 200" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="15 10" strokeDashoffset={rewardDashOffset} opacity="0.5" strokeLinecap="round" />
        <polygon points="250,200 235,190 235,210" fill={accent} opacity="0.7" />
        <text x="200" y="150" fill={accent} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">REWARD PATHWAY</text>
      </g>
      <text x="200" y="350" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">sakit → endorphin + dopamine = "high" gratis</text>
    </svg>
  );
};
