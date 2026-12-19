import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE, lerp} from './easing';

/** Normalized camera keyframe. `at` is a 0..1 position through the current scene. */
export type CameraKeyframe = {
  at: number;
  zoom: number;
  x?: number;
  y?: number;
  rotate?: number;
};

const sampleCamera = (keyframes: CameraKeyframe[], progress: number) => {
  const sorted = [...keyframes].sort((a, b) => a.at - b.at);
  if (sorted.length === 1) return sorted[0];
  if (progress <= sorted[0].at) return sorted[0];
  if (progress >= sorted[sorted.length - 1].at) return sorted[sorted.length - 1];

  for (let i = 0; i < sorted.length - 1; i++) {
    const from = sorted[i];
    const to = sorted[i + 1];
    if (progress < from.at || progress > to.at) continue;
    const span = Math.max(0.0001, to.at - from.at);
    const t = EASE.camera((progress - from.at) / span);
    // Interpolate zoom in log space so equal steps feel equal to the eye.
    const zoom = Math.exp(lerp(Math.log(Math.max(0.01, from.zoom)), Math.log(Math.max(0.01, to.zoom)), t));
    return {
      at: progress,
      zoom,
      x: lerp(from.x ?? 0, to.x ?? 0, t),
      y: lerp(from.y ?? 0, to.y ?? 0, t),
      rotate: lerp(from.rotate ?? 0, to.rotate ?? 0, t),
    };
  }
  return sorted[sorted.length - 1];
};

/**
 * Narrative camera move for the illustration layer.
 * Keyframes should describe the part being discussed, not cycle through generic presets.
 */
export const Camera: React.FC<{
  children: React.ReactNode;
  keyframes: CameraKeyframe[];
  durationInFrames: number;
}> = ({children, keyframes, durationInFrames}) => {
  const frame = useCurrentFrame();
  if (keyframes.length === 0) return <>{children}</>;
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const pose = sampleCamera(keyframes, progress);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translate3d(${pose.x ?? 0}px, ${pose.y ?? 0}px, 0) scale(${pose.zoom}) rotate(${pose.rotate ?? 0}deg)`,
        transformOrigin: '50% 50%',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
};
