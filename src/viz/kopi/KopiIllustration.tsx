import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {colors, FONT} from '../../theme/tokens';
import type {IllustrationProps} from '../registry';

// Ilustrasi 3D topik kopi: adenosin vs kafein berebut reseptor.
// Semua gerakan deterministik dari frame/progress (aman untuk Remotion).
// Narasi visual: adenosin (biru abu, molekul "lelah") menempel reseptor =>
// kafein (amber, molekul "energi") bentuknya mirip lalu MENYAMAR & memblokir.
const W = 1020;
const H = 850;

const AD_C = '#7FA8CF'; // karbon adenosin (biru-abu = lelah)
const AD_N = '#5B8FBF'; // nitrogen adenosin
const AD_O = '#E06464'; // oksigen adenosin
const CF_C = '#E0A84C'; // karbon kafein (amber = energi)
const CF_N = '#D98A3A'; // nitrogen kafein
const CF_M = '#F4C878'; // metil kafein
const SOCKET = '#8FE9FF';
const STEAM = '#CFE3F2';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Atom = {pos: [number, number, number]; r: number; color: string; emissive?: string; ei?: number};

// ── Molekul generik (bola + silinder ikatan) ────────────────────────────────

const Bond: React.FC<{from: [number, number, number]; to: [number, number, number]; color: string; radius?: number}> = ({
  from,
  to,
  color,
  radius = 0.085,
}) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[radius, radius, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.1} />
    </mesh>
  );
};

const Molecule: React.FC<{atoms: Atom[]; bonds: [number, number][]}> = ({atoms, bonds}) => (
  <group>
    {bonds.map(([i, j], k) => (
      <Bond key={`b${k}`} from={atoms[i].pos} to={atoms[j].pos} color={atoms[i].color} />
    ))}
    {atoms.map((a, i) => (
      <mesh key={`a${i}`} position={a.pos}>
        <sphereGeometry args={[a.r, 18, 18]} />
        <meshStandardMaterial
          color={a.color}
          roughness={0.3}
          metalness={0.15}
          emissive={a.emissive ?? a.color}
          emissiveIntensity={a.ei ?? 0.15}
        />
      </mesh>
    ))}
  </group>
);

// Ring heksagonal + sisi samping (purin stilasi). `variant` membedakan adenosin vs kafein.
const useRingMolecule = (variant: 'adenosin' | 'kafein') =>
  useMemo(() => {
    const R = 0.55;
    const hex: [number, number, number][] = [0, 1, 2, 3, 4, 5].map((i) => {
      const ang = Math.PI / 2 + (i * Math.PI) / 3;
      return [Math.cos(ang) * R, Math.sin(ang) * R, 0];
    });
    const atoms: Atom[] = [];
    const bonds: [number, number][] = [];
    if (variant === 'adenosin') {
      // cincin purin (alternating C/N) + ekor ribose (gula) ke bawah
      hex.forEach((pos, i) => {
        atoms.push({pos, r: 0.26, color: i % 2 === 0 ? AD_C : AD_N, ei: 0.12});
        bonds.push([i, (i + 1) % 6]);
      });
      atoms.push({pos: [0, -R - 0.34, 0], r: 0.2, color: AD_C, ei: 0.1});
      atoms.push({pos: [0, -R - 0.72, 0], r: 0.24, color: AD_O, ei: 0.35, emissive: AD_O});
      bonds.push([3, 6]); // hex atom 3 (bawah) -> gula
      bonds.push([6, 7]);
    } else {
      // kafein: cincin purin + 3 gugus metil (bentuknya MIRIP adenosin = "menyamar")
      hex.forEach((pos, i) => {
        atoms.push({pos, r: 0.26, color: i % 2 === 0 ? CF_C : CF_N, ei: 0.5, emissive: i % 2 === 0 ? CF_C : CF_N});
        bonds.push([i, (i + 1) % 6]);
      });
      // metil menonjol di 3 sudut berselang (atas-kiri, atas-kanan, bawah)
      [0, 2, 4].forEach((ai, k) => {
        const base = hex[ai];
        const len = Math.hypot(base[0], base[1]) || 1;
        const dir: [number, number, number] = [(base[0] / len) * 0.3, (base[1] / len) * 0.3, 0];
        const mpos: [number, number, number] = [base[0] + dir[0], base[1] + dir[1], 0];
        atoms.push({pos: mpos, r: 0.17, color: CF_M, ei: 0.9, emissive: CF_M});
        bonds.push([ai, 6 + k]);
      });
    }
    return {atoms, bonds};
  }, [variant]);

// ── Reseptor (socket + membran neuron) ──────────────────────────────────────

const Receptor: React.FC<{active: number; color: string}> = ({active, color}) => (
  <group position={[0, -0.35, 0]}>
    {/* halo lembut di belakang socket (bukan blob gelap) */}
    <mesh position={[0, 0, -0.45]}>
      <circleGeometry args={[0.9, 40]} />
      <meshBasicMaterial color={color} transparent opacity={0.1} />
    </mesh>
    {/* socket: torus menghadap kamera */}
    <mesh>
      <torusGeometry args={[0.52, 0.1, 14, 40]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.4 + active * 1.6}
        roughness={0.3}
        metalness={0.2}
      />
    </mesh>
    {/* dinding dalam socket */}
    <mesh position={[0, 0, -0.18]}>
      <cylinderGeometry args={[0.44, 0.5, 0.36, 24, 1, true]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.15 + active * 0.6}
        roughness={0.4}
        metalness={0.15}
        side={THREE.DoubleSide}
        transparent
        opacity={0.85}
      />
    </mesh>
    {/* denyut sinyal saat aktif */}
    {[0, 1].map((k) => {
      const phase = (active - k * 0.5 + 1) % 1;
      if (active <= 0 || phase <= 0) return null;
      return (
        <mesh key={k} position={[0, 0, 0.05]}>
          <torusGeometry args={[0.52 + (1 - phase) * 0.7, 0.03, 10, 40]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.2}
            transparent
            opacity={0.5 * phase}
          />
        </mesh>
      );
    })}
  </group>
);

// ── Cangkir kopi + uap (hook) ───────────────────────────────────────────────

const CoffeeCup: React.FC<{frame: number; accent: string}> = ({frame, accent}) => (
  <group position={[0, -0.2, 0]}>
    {/* badan cangkir */}
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.78, 0.55, 1.15, 32]} />
      <meshStandardMaterial color="#2A2320" roughness={0.35} metalness={0.25} />
    </mesh>
    {/* bibir cangkir */}
    <mesh position={[0, 0.6, 0]}>
      <torusGeometry args={[0.78, 0.06, 12, 40]} />
      <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} roughness={0.3} metalness={0.3} />
    </mesh>
    {/* cairan kopi */}
    <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.7, 32]} />
      <meshStandardMaterial color="#3A2416" roughness={0.2} metalness={0.1} emissive="#1A0E06" emissiveIntensity={0.4} />
    </mesh>
    {/* gagang */}
    <mesh position={[0.95, 0.1, 0]}>
      <torusGeometry args={[0.32, 0.09, 12, 24, Math.PI]} />
      <meshStandardMaterial color="#2A2320" roughness={0.35} metalness={0.25} />
    </mesh>
    {/* uap naik */}
    {Array.from({length: 8}).map((_, i) => {
      const sx = (i % 4 - 1.5) * 0.3;
      const rise = (((frame * 0.5 + i * 22) % 100) / 100);
      return (
        <mesh key={i} position={[sx + Math.sin(frame * 0.04 + i) * 0.08, 0.75 + rise * 1.3, 0]}>
          <sphereGeometry args={[0.06 * (1 - rise * 0.5) + 0.03, 10, 10]} />
          <meshBasicMaterial color={STEAM} transparent opacity={0.28 * (1 - rise)} />
        </mesh>
      );
    })}
  </group>
);

// ── Partikel sinaps (latar) ─────────────────────────────────────────────────

const SynapseDust: React.FC<{frame: number; count: number}> = ({frame, count}) => {
  const seeds = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: (((i * 73) % 900) / 100) - 4.5,
        y: (((i * 139) % 620) / 100) - 3.1,
        z: (((i * 211) % 420) / 100) - 1.6,
        s: 0.02 + (i % 3) * 0.014,
        ph: i * 0.7,
      })),
    [count],
  );
  return (
    <>
      {seeds.map((s, i) => {
        const y = ((((s.y + Math.sin(frame * 0.02 + s.ph) * 0.3 + 3.1) % 6.2) + 6.2) % 6.2) - 3.1;
        return (
          <mesh key={i} position={[s.x + Math.sin(frame * 0.013 + s.ph) * 0.25, y, s.z]}>
            <sphereGeometry args={[s.s, 8, 8]} />
            <meshBasicMaterial color="#8FE9FF" transparent opacity={0.14 + 0.1 * Math.sin(frame * 0.05 + i)} />
          </mesh>
        );
      })}
    </>
  );
};

// ── Overlay HTML ─────────────────────────────────────────────────────────────

const OverlayLabel: React.FC<{children: React.ReactNode; style?: React.CSSProperties; color?: string}> = ({
  children,
  style,
  color = colors.ink,
}) => (
  <div
    style={{
      position: 'absolute',
      padding: '10px 18px',
      borderRadius: 14,
      background: 'rgba(10,14,20,0.62)',
      border: `1px solid ${color}33`,
      color,
      fontFamily: FONT,
      fontSize: 24,
      fontWeight: 800,
      letterSpacing: 1.5,
      ...style,
    }}
  >
    {children}
  </div>
);

// ── Scene utama ─────────────────────────────────────────────────────────────

export const KopiIllustration: React.FC<IllustrationProps> = ({progress, accent, beatId}) => {
  const frame = useCurrentFrame();
  const id = beatId ?? 's01';
  const p = clamp01(progress);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);

  const adeno = useRingMolecule('adenosin');
  const caffeine = useRingMolecule('kafein');

  // Sway halus dibatasi, diredam di momen konten penting.
  const calm = interpolate(p, [0.3, 0.42, 0.78, 0.9], [1, 0.14, 0.14, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sway = Math.sin(frame * 0.012) * 0.02 * calm;
  const swayZ = Math.sin(frame * 0.009) * 0.009 * calm;

  // animasi docking: molekul terbang dari +Z ke socket (z=0)
  const flight = ease(clamp01(p / 0.4));
  const docked = p >= 0.4;

  // s02: adenosin menumpuk lalu satu dock; s03: kafein dock (blok); s04: blok + antre
  const adenoActive = id === 's02' ? clamp01((p - 0.4) / 0.2) : 0;
  const caffeineActive = id === 's03' || id === 's04' ? (id === 's04' ? 1 : clamp01((p - 0.4) / 0.2)) : 0;

  const orbitT = (frame * 0.01) % 1;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ThreeCanvas width={W} height={H} camera={{position: [0, 0, 7.1], fov: 42}} gl={{alpha: true, antialias: true}}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 8]} intensity={1.25} color="#FFFFFF" />
        <pointLight position={[-5, 2, 5]} intensity={0.9} color={accent} />
        <pointLight position={[0, -3, 4]} intensity={0.55} color={SOCKET} />

        <group rotation={[0, sway, swayZ]}>
          <SynapseDust frame={frame} count={id === 's01' ? 30 : 44} />

          {/* s01 — hook: cangkir kopi + kafein mengorbit */}
          {id === 's01' && (
            <>
              <CoffeeCup frame={frame} accent={accent} />
              <group position={[0, 0.7, 0]} rotation={[0, frame * 0.012, 0]}>
                <Molecule atoms={caffeine.atoms} bonds={caffeine.bonds} />
                <mesh rotation={[Math.PI / 2.2, 0, 0]}>
                  <torusGeometry args={[1.05, 0.014, 10, 72]} />
                  <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.3} transparent opacity={0.3 + 0.14 * pulse} />
                </mesh>
              </group>
            </>
          )}

          {/* s02 — masalah: adenosin menumpuk, satu dock ke reseptor (sinyal ngantuk) */}
          {id === 's02' && (
            <>
              <Receptor active={adenoActive} color={AD_N} />
              {/* adenosin latar mengambang */}
              {[0, 1, 2].map((k) => {
                const a = ((frame * 0.008 + k * 2.1) % (Math.PI * 2));
                return (
                  <group key={k} position={[Math.cos(a) * 2.6 - 1.2, Math.sin(a * 1.3) * 1.1 + 0.4, 0.4]} rotation={[0, 0, Math.sin(frame * 0.03 + k) * 0.3]} scale={0.7}>
                    <Molecule atoms={adeno.atoms} bonds={adeno.bonds} />
                  </group>
                );
              })}
              {/* adenosin utama terbang & dock */}
              <group position={[0, -0.35, 1.6 * (1 - flight)]} rotation={[0, 0, Math.sin(frame * 0.04) * 0.25]} scale={0.92}>
                <Molecule atoms={adeno.atoms} bonds={adeno.bonds} />
              </group>
            </>
          )}

          {/* s03 — bagian_1: kafein menyamar (bentuk mirip) lalu dock & blokir */}
          {id === 's03' && (
            <>
              <Receptor active={caffeineActive} color={CF_C} />
              <group position={[0, -0.35, 1.6 * (1 - flight)]} rotation={[0, 0, Math.sin(frame * 0.05) * 0.2]} scale={0.92}>
                <Molecule atoms={caffeine.atoms} bonds={caffeine.bonds} />
              </group>
              {/* gugus metil berdenyut saat blokir */}
              {docked && (
                <mesh position={[0, -0.35, 0.1]}>
                  <torusGeometry args={[0.55 + 0.12 * pulse, 0.02, 10, 40]} />
                  <meshStandardMaterial color={CF_M} emissive={CF_M} emissiveIntensity={1.1} transparent opacity={0.4} />
                </mesh>
              )}
            </>
          )}

          {/* s04 — bagian_2: reseptor terblokir, adenosin antre di luar */}
          {id === 's04' && (
            <>
              <Receptor active={1} color={CF_C} />
              {/* kafein menetap di socket */}
              <group position={[0, -0.35, 0]} scale={0.92} rotation={[0, 0, Math.sin(frame * 0.04) * 0.08]}>
                <Molecule atoms={caffeine.atoms} bonds={caffeine.bonds} />
              </group>
              {/* adenosin yang gagal dock (memantul di luar) */}
              {[0, 1].map((k) => {
                const side = k === 0 ? -1 : 1;
                const approach = Math.sin(frame * 0.05 + k * Math.PI) * 0.5 + 0.5;
                const bounce = 1 - Math.max(0, Math.sin((frame * 0.05 + k * Math.PI) % Math.PI));
                return (
                  <group key={k} position={[side * (1.6 - approach * 0.5), -0.35 + Math.sin(frame * 0.05 + k) * 0.2, 1.3 - approach * 1.1]} rotation={[0, 0, side * 0.4]} scale={0.66}>
                    <Molecule atoms={adeno.atoms} bonds={adeno.bonds} />
                  </group>
                );
              })}
              {/* denyut "diblokir" */}
              {[0, 1].map((k) => {
                const phase = ((orbitT + k * 0.5) % 1);
                return (
                  <mesh key={k} position={[0, -0.35, 0.05]}>
                    <torusGeometry args={[0.5 + phase * 0.9, 0.025, 10, 40]} />
                    <meshStandardMaterial color={CF_C} emissive={CF_C} emissiveIntensity={1.1} transparent opacity={0.4 * (1 - phase)} />
                  </mesh>
                );
              })}
            </>
          )}
        </group>
      </ThreeCanvas>

      {/* Label konteks (tidak menimpa judul/karaoke) */}
      {id === 's01' && <OverlayLabel style={{right: 76, top: 130}} color={accent}>KAFEIN</OverlayLabel>}
      {id === 's02' && (
        <OverlayLabel style={{left: 76, top: 130}} color={AD_N}>ADENOSIN · SINYAL NGANTUK</OverlayLabel>
      )}
      {id === 's03' && (
        <OverlayLabel style={{left: 76, top: 130}} color={CF_C}>KAFEIN ≈ ADENOSIN · MENYAMAR</OverlayLabel>
      )}
      {id === 's04' && (
        <OverlayLabel style={{right: 76, top: 130}} color={CF_C}>RESEPTOR TERBLOKIR</OverlayLabel>
      )}
    </div>
  );
};
