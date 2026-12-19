import React from 'react';
import {Enter} from './Enter';

/**
 * Masukkan daftar (pill, kartu, label) satu per satu dengan jeda tetap.
 * Delay = delay + index * step (frame). Memakai Enter preset rise supaya
 * kurva masuknya sama dengan primitif lain.
 */
export const Stagger: React.FC<{
  index: number;
  delay?: number;
  step?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({index, delay = 0, step = 3, distance = 18, children, style}) => (
  <Enter delay={delay + index * step} duration={9} distance={distance} style={style}>
    {children}
  </Enter>
);
