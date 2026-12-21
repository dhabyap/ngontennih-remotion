import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {colors, FONT} from '../../theme/tokens';
import type {IllustrationProps} from '../registry';

// Ilustrasi 3D topik magnet: magnet, pintu kulkas baja, domain, garis medan.
// Semua gerakan dihitung dari frame/progress (deterministik untuk Remotion).
//
// Konvensi "benang merah" lintas scene:
// - garis medan & debu besi selalu pakai cyan pucat (FIELD_LINE / IRON), tidak ikut accent scene;
// - debu besi selalu ada, kepadatan & kecepatannya mengikuti "kekuatan" magnet tiap scene;
// - camera sway dibatasi ±1,2° dan diredam di momen konten penting.

const W = 1020;
const H = 850;

const STEEL = '#46566B';
const STEEL_LIGHT = '#5C7089';
const RED = '#FF4D6A';
const BLUE = '#54C6EB';
const FIELD = '#7DF9FF';
const FIELD_LINE = '#8FE9FF';
const IRON = '#BFE7F5';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ── Objek dasar ──────────────────────────────────────────────────────────────

const Fridge: React.FC<{glow?: number}> = ({glow = 0}) => (
  <group position={[1.75, 0, 0]}>
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[2.5, 5.1, 0.6]} />
      <meshStandardMaterial color={STEEL} metalness={0.78} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0, 0.33]}>
      <boxGeometry args={[2.25, 4.8, 0.06]} />
      <meshStandardMaterial
        color={STEEL_LIGHT}
        metalness={0.62}
        roughness={0.24}
        emissive={FIELD}
        emissiveIntensity={0.22 * glow}
      />
    </mesh>
    <mesh position={[0, 1.15, 0.365]}>
      <boxGeometry args={[2.25, 0.035, 0.02]} />
      <meshStandardMaterial color="#2B3A4D" metalness={0.6} roughness={0.4} />
    </mesh>
    <mesh position={[-0.75, 1.85, 0.365]}>
      <boxGeometry args={[0.55, 0.13, 0.03]} />
      <meshStandardMaterial
        color={STEEL_LIGHT}
        metalness={0.85}
        roughness={0.2}
        emissive={FIELD}
        emissiveIntensity={0.35 * glow}
      />
    </mesh>
    <mesh position={[0.92, -0.55, 0.46]}>
      <cylinderGeometry args={[0.075, 0.075, 1.25, 16]} />
      <meshStandardMaterial color="#C7D2E0" metalness={0.9} roughness={0.2} />
    </mesh>
  </group>
);

const BarMagnet: React.FC<{
  position: [number, number, number];
  rotationZ?: number;
  scale?: number;
  glow?: number;
}> = ({position, rotationZ = 0, scale = 1, glow = 0}) => (
  <group position={position} rotation={[0, 0, rotationZ]} scale={scale}>
    <mesh position={[-0.33, 0, 0]}>
      <boxGeometry args={[0.64, 0.95, 0.26]} />
      <meshStandardMaterial
        color={BLUE}
        metalness={0.45}
        roughness={0.32}
        emissive={BLUE}
        emissiveIntensity={0.15 + 0.35 * glow}
      />
    </mesh>
    <mesh position={[0.33, 0, 0]}>
      <boxGeometry args={[0.64, 0.95, 0.26]} />
      <meshStandardMaterial
        color={RED}
        metalness={0.45}
        roughness={0.32}
        emissive={RED}
        emissiveIntensity={0.15 + 0.35 * glow}
      />
    </mesh>
    <mesh position={[0, 0.57, 0]}>
      <boxGeometry args={[1.36, 0.07, 0.12]} />
      <meshStandardMaterial color="#E8EEF7" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh position={[0, -0.57, 0]}>
      <boxGeometry args={[1.36, 0.07, 0.12]} />
      <meshStandardMaterial color="#0E141C" metalness={0.4} roughness={0.5} />
    </mesh>
  </group>
);

const DomainsGrid: React.FC<{align: number}> = ({align}) => {
  const cells = useMemo(
    () =>
      Array.from({length: 20}, (_, i) => ({
        col: i % 5,
        row: Math.floor(i / 5),
        rand: ((i * 53) % 170) - 85,
        delay: (i % 5) * 0.06 + Math.floor(i / 5) * 0.03,
      })),
    [],
  );
  return (
    <group position={[-1.15, 0.1, 1.25]} rotation={[0, 0.25, 0]}>
      {cells.map((c, i) => {
        const local = ease(clamp01((align - c.delay) / 0.55));
        const deg = c.rand * (1 - local);
        return (
          <group
            key={i}
            position={[(c.col - 2) * 0.66, (c.row - 1.5) * 0.6, 0]}
            rotation={[0, 0, (deg * Math.PI) / 180]}
          >
            <mesh position={[-0.14, 0, 0]}>
              <boxGeometry args={[0.28, 0.18, 0.09]} />
              <meshStandardMaterial
                color={BLUE}
                metalness={0.35}
                roughness={0.45}
                emissive={BLUE}
                emissiveIntensity={0.18 + 0.5 * local}
              />
            </mesh>
            <mesh position={[0.14, 0, 0]}>
              <boxGeometry args={[0.28, 0.18, 0.09]} />
              <meshStandardMaterial
                color={RED}
                metalness={0.35}
                roughness={0.45}
                emissive={RED}
                emissiveIntensity={0.18 + 0.5 * local}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const FieldParticles: React.FC<{frame: number; centerX?: number; radius?: number; count?: number}> = ({
  frame,
  centerX = -0.1,
  radius = 1.05,
  count = 44,
}) => {
  const seeds = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        lane: i % 5,
        offset: (i * 137.5) % 360,
        speed: 1.1 + (i % 3) * 0.35,
        size: 0.035 + (i % 4) * 0.012,
      })),
    [count],
  );
  return (
    <>
      {seeds.map((s, i) => {
        const t = (((frame * s.speed + s.offset) % 360) * Math.PI) / 180;
        const r = radius + s.lane * 0.16;
        const x = centerX + Math.cos(t) * r;
        const y = Math.sin(t) * (r * 1.1);
        const z = 0.45 + Math.sin(t * 2 + s.lane) * 0.12;
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[s.size, 10, 10]} />
            <meshStandardMaterial color={FIELD_LINE} emissive={FIELD_LINE} emissiveIntensity={1.8} roughness={0.25} />
          </mesh>
        );
      })}
    </>
  );
};

// Garis medan melengkung (tube 3D) dari kutub N (merah) ke kutub S (biru),
// dengan titik cahaya mengalir searah — "narator" arah medan.
const FieldLines: React.FC<{
  frame: number;
  progress: number;
  scale?: number;
  opacity?: number;
}> = ({frame, progress, scale = 1, opacity = 0.45}) => {
  const curves = useMemo(
    () =>
      [0.42, 0.6, 0.78, 0.96].map((lane) => {
        const pts = Array.from({length: 48}, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * 0.9, Math.sin(a) * lane, Math.sin(a * 2) * 0.12);
        });
        return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
      }),
    [],
  );
  // "menyambung" di awal scene dan "memutus" di akhir scene
  const reconnect = ease(clamp01(progress / 0.08)) * ease(clamp01((1 - progress) / 0.08));
  return (
    <group scale={scale * (0.94 + 0.06 * reconnect)} rotation={[0, 0, Math.sin(frame * 0.015) * 0.03]}>
      {curves.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c, 64, 0.012, 6, true]} />
          <meshStandardMaterial
            color={FIELD_LINE}
            emissive={FIELD_LINE}
            emissiveIntensity={1.0 + 0.4 * Math.sin(frame * 0.12 + i)}
            transparent
            opacity={opacity * reconnect * (0.66 + 0.34 * Math.sin(frame * 0.09 + i * 1.3))}
            metalness={0.2}
            roughness={0.4}
          />
        </mesh>
      ))}
      {/* flow dots: bergerak di kurva tertutup (seamless karena closed curve) */}
      {curves.map((c, ci) =>
        Array.from({length: 5}).map((_, di) => {
          const u = (frame * 0.011 * (1 + di * 0.1) + di * 0.2 + ci * 0.13) % 1;
          const pt = c.getPointAt(u);
          return (
            <mesh key={`flow-${ci}-${di}`} position={[pt.x, pt.y, pt.z + 0.055]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshBasicMaterial color="#F2FCFF" transparent opacity={0.7 * reconnect} />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

// Garis medan yang "menekan" masuk ke pintu kulkas.
const FieldBridges: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 1}) => {
  const curves = useMemo(
    () =>
      [-0.42, -0.12, 0.18, 0.48].map((y0) => {
        const pts = [
          new THREE.Vector3(0.62, y0, 0.48),
          new THREE.Vector3(0.86, y0 + 0.12, 0.42),
          new THREE.Vector3(1.12, y0 + 0.04, 0.38),
          new THREE.Vector3(1.38, y0 - 0.06, 0.37),
        ];
        return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      }),
    [],
  );
  return (
    <group position={[0, 0.02, 0]}>
      {curves.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c, 32, 0.01, 6, false]} />
          <meshStandardMaterial
            color={FIELD_LINE}
            emissive={FIELD_LINE}
            emissiveIntensity={1.0 + 0.4 * Math.sin(frame * 0.13 + i)}
            transparent
            opacity={0.45 * opacity}
          />
        </mesh>
      ))}
      {curves.map((c, i) =>
        Array.from({length: 3}).map((_, d) => {
          const u = (frame * 0.018 * (1 + d * 0.1) + d * 0.33 + i * 0.12) % 1;
          const pt = c.getPointAt(u);
          return (
            <mesh key={`bridge-${i}-${d}`} position={[pt.x, pt.y, pt.z]}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshBasicMaterial color="#F2FCFF" transparent opacity={0.75 * opacity} />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

// Cincin orbit miring di sekitar magnet (1 putaran penuh per scene via progress => seamless).
const OrbitRings: React.FC<{accent: string; frame: number; progress: number}> = ({
  accent,
  frame,
  progress,
}) => (
  <group>
    {[0, 1].map((i) => (
      <mesh
        key={i}
        rotation={[Math.PI / 2.25 + i * 0.22, progress * Math.PI * 2 * (i ? -1 : 1), 0]}
      >
        <torusGeometry args={[1.02 + i * 0.3, 0.012, 10, 72]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.4}
          transparent
          opacity={0.24 + 0.16 * Math.sin(frame * 0.1 + i * 1.6)}
        />
      </mesh>
    ))}
  </group>
);

// Debu besi 3D: kepadatan & kecepatan = indikator kekuatan magnet tiap scene.
const IronDust: React.FC<{frame: number; count: number; speed: number}> = ({frame, count, speed}) => {
  const seeds = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: (((i * 73) % 900) / 100) - 4.5,
        y: (((i * 139) % 600) / 100) - 3,
        z: (((i * 211) % 400) / 100) - 1.2,
        s: 0.016 + (i % 3) * 0.011,
        ph: i * 0.7,
      })),
    [count],
  );
  const t = frame * speed;
  return (
    <>
      {seeds.map((s, i) => {
        const y = (((((s.y + Math.sin(t * 0.02 + s.ph) * 0.24 * speed + 3) % 6) + 6) % 6) - 3);
        return (
          <mesh key={i} position={[s.x + Math.sin(t * 0.013 + s.ph) * 0.2, y, s.z]}>
            <sphereGeometry args={[s.s, 8, 8]} />
            <meshBasicMaterial color={IRON} transparent opacity={0.16 + 0.12 * Math.sin(frame * 0.05 + i)} />
          </mesh>
        );
      })}
    </>
  );
};

// Debu besi yang menempel di pintu kulkas di sekitar titik kontak magnet.
const StickyDust: React.FC<{count: number; active: number; frame: number}> = ({count, active, frame}) => {
  const shown = Math.round(count * clamp01(active));
  const seeds = useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const ang = (i * 2.399963) % (Math.PI * 2);
        const r = Math.sqrt((i + 0.5) / Math.max(1, count));
        return {
          dx: Math.cos(ang) * r,
          dy: Math.sin(ang) * r * 0.9,
          ph: i * 0.9,
          size: 0.012 + (i % 3) * 0.005,
        };
      }),
    [count],
  );
  return (
    <>
      {seeds.slice(0, shown).map((s, i) => (
        <mesh key={i} position={[0.86 + s.dx * 0.5, 0.15 + s.dy * 0.48, 0.375 + (i % 2) * 0.004]}>
          <sphereGeometry args={[s.size, 8, 8]} />
          <meshStandardMaterial
            color="#D7E3F2"
            metalness={0.8}
            roughness={0.28}
            emissive={FIELD_LINE}
            emissiveIntensity={0.25 + 0.15 * Math.sin(frame * 0.2 + s.ph)}
          />
        </mesh>
      ))}
    </>
  );
};

// Percikan saat magnet menempel (khusus s01).
const SparkBurst: React.FC<{t: number; accent: string}> = ({t, accent}) => {
  if (t <= 0 || t >= 1) return null;
  const count = 30;
  return (
    <>
      {Array.from({length: count}).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + (i % 3) * 0.4;
        const speed = 0.75 + (i % 4) * 0.3;
        const r = 0.32 + t * speed;
        const x = 0.52 + Math.cos(a) * r * 1.1;
        const y = 0.15 + Math.sin(a) * r * 0.9;
        const z = 0.62 + Math.sin(a * 2) * 0.24;
        const size = 0.032 * (1 - t) + 0.011;
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[size, 8, 8]} />
            <meshBasicMaterial color={accent} transparent opacity={(1 - t) * 0.9} />
          </mesh>
        );
      })}
    </>
  );
};

// ── Overlay HTML ─────────────────────────────────────────────────────────────

const OverlayLabel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      padding: '10px 18px',
      borderRadius: 14,
      background: 'rgba(10,14,20,0.62)',
      border: `1px solid ${colors.ink}22`,
      color: colors.ink,
      fontFamily: FONT,
      fontSize: 24,
      fontWeight: 700,
      letterSpacing: 1.5,
      ...style,
    }}
  >
    {children}
  </div>
);

const Legend: React.FC<{items: {text: string; ok: boolean}[]}> = ({items}) => (
  <div style={{position: 'absolute', left: 76, top: 130, display: 'flex', flexDirection: 'column', gap: 10}}>
    {items.map((it) => (
      <div
        key={it.text}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: FONT,
          fontSize: 23,
          fontWeight: 700,
          color: it.ok ? colors.good : colors.bad,
          background: 'rgba(10,14,20,0.58)',
          border: `1px solid ${it.ok ? colors.good : colors.bad}44`,
          padding: '8px 16px',
          borderRadius: 12,
        }}
      >
        <span>{it.ok ? '✓' : '✕'}</span>
        <span style={{color: colors.ink}}>{it.text}</span>
      </div>
    ))}
  </div>
);

// ── Scene utama ──────────────────────────────────────────────────────────────

export const MagnetIllustration: React.FC<IllustrationProps> = ({progress, accent, beatId}) => {
  const frame = useCurrentFrame();
  const id = beatId ?? 's01';
  const p = clamp01(progress);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.18);

  // Sway dibatasi (±1,2° Y, ±0,5° Z) dan diredam saat momen konten penting.
  const calm = interpolate(p, [0.3, 0.42, 0.78, 0.9], [1, 0.12, 0.12, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sway = Math.sin(frame * 0.012) * 0.022 * calm;
  const swayZ = Math.sin(frame * 0.009) * 0.009 * calm;

  const isStuckScene = id === 's04' || id === 's06';
  const magnetFlight = isStuckScene ? 1 : ease(clamp01(p / 0.45));
  const magnetStuck = isStuckScene || p >= 0.42;
  const contactGlow = magnetStuck ? 0.5 + 0.5 * pulse : 0;
  const sparkT = id === 's01' ? clamp01((p - 0.42) / 0.26) : 0;

  const domainsAlign = ease(clamp01((p - 0.15) / 0.5));
  const attractClose = ease(clamp01(p / 0.55));

  // Debu besi per scene: makin "kuat" medannya, makin padat & cepat.
  const dustCfg =
    id === 's02'
      ? {count: 14, speed: 0.42}
      : id === 's01'
        ? {count: 36, speed: 0.78}
        : id === 's03'
          ? {count: 30, speed: 0.66}
          : id === 's04'
            ? {count: 62, speed: 1.2}
            : id === 's05'
              ? {count: 58, speed: 1.15}
              : {count: 78, speed: 1.42};

  const magnetPos = (): [number, number, number] => {
    if (id === 's05') return [-1.45 + 0.72 * attractClose, 0.25, 0.55];
    const snap = id === 's01' && magnetStuck ? Math.sin(sparkT * Math.PI * 2) * 0.03 * (1 - sparkT) : 0;
    return [
      -2.7 + 2.72 * magnetFlight + snap,
      0.15 + Math.sin(frame * 0.07) * 0.02,
      0.55 + (1 - magnetFlight) * 1.15,
    ];
  };
  const magnetRot = id === 's01' && !magnetStuck ? -0.14 + (1 - magnetFlight) * 0.32 : 0;

  const fieldCenter: [number, number, number] = [0.0, 0.15, 0.55];
  const bridgeStrength =
    id === 's01' ? clamp01((p - 0.42) / 0.12) : id === 's04' || id === 's06' ? 1 : 0;
  const stickyStrength =
    id === 's01' ? clamp01((p - 0.42) / 0.32) : id === 's04' ? 0.7 + 0.3 * p : id === 's06' ? 1 : 0;
  const stickyCount = id === 's01' ? 44 : id === 's04' ? 64 : id === 's06' ? 80 : 0;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ThreeCanvas
        width={W}
        height={H}
        camera={{position: [0, 0, 7.1], fov: 42}}
        gl={{alpha: true, antialias: true}}
      >
        <ambientLight intensity={0.56} />
        <directionalLight position={[4, 6, 8]} intensity={1.25} color="#FFFFFF" />
        <pointLight position={[-5, 2, 5]} intensity={0.9} color={accent} />
        <pointLight position={[0, -3, 4]} intensity={0.55} color={FIELD} />

        <group rotation={[0, sway, swayZ]}>
          <IronDust frame={frame} count={dustCfg.count} speed={dustCfg.speed} />

          {id === 's01' && (
            <>
              <Fridge glow={contactGlow} />
              <BarMagnet position={magnetPos()} rotationZ={magnetRot} glow={contactGlow} />
              {magnetStuck && (
                <>
                  <mesh position={[0.52, 0.15, 0.62]}>
                    <torusGeometry args={[0.85 + 0.1 * pulse, 0.035, 12, 48]} />
                    <meshStandardMaterial
                      color={accent}
                      emissive={accent}
                      emissiveIntensity={1.2}
                      transparent
                      opacity={0.55 * pulse}
                    />
                  </mesh>
                  <mesh position={[0.52, 0.15, 0.62]}>
                    <torusGeometry args={[1.15 + 0.18 * sparkT, 0.018, 12, 48]} />
                    <meshStandardMaterial
                      color="#FFE4A8"
                      emissive="#FFE4A8"
                      emissiveIntensity={1.4}
                      transparent
                      opacity={0.42 * (1 - sparkT)}
                    />
                  </mesh>
                  <SparkBurst t={sparkT} accent={accent} />
                  <group position={fieldCenter}>
                    <FieldLines frame={frame} progress={p} scale={0.85} opacity={0.32} />
                  </group>
                  <FieldBridges frame={frame} opacity={bridgeStrength} />
                  <StickyDust count={stickyCount} active={stickyStrength} frame={frame} />
                </>
              )}
              <FieldParticles frame={frame} centerX={0.1} radius={0.95} count={24} />
            </>
          )}

          {id === 's02' && (
            <>
              <Fridge glow={0.4 + 0.2 * pulse} />
              <BarMagnet
                position={[-0.55 + 0.18 * Math.sin(frame * 0.06), 0.35, 0.8]}
                rotationZ={0.18 * Math.sin(frame * 0.05)}
                glow={0.4}
              />
              {/* tiga blok logam contoh: baja, aluminium, tembaga */}
              <mesh position={[-1.4, -1.75, 0.7]}>
                <boxGeometry args={[0.95, 0.38, 0.5]} />
                <meshStandardMaterial color={STEEL_LIGHT} metalness={0.8} roughness={0.28} />
              </mesh>
              <mesh position={[0.0, -1.75, 0.7]}>
                <boxGeometry args={[0.95, 0.38, 0.5]} />
                <meshStandardMaterial color="#B9C2CD" metalness={0.7} roughness={0.32} />
              </mesh>
              <mesh position={[1.4, -1.75, 0.7]}>
                <boxGeometry args={[0.95, 0.38, 0.5]} />
                <meshStandardMaterial color="#C98A5E" metalness={0.72} roughness={0.3} />
              </mesh>
              <group position={fieldCenter}>
                <OrbitRings accent={accent} frame={frame} progress={p} />
              </group>
            </>
          )}

          {id === 's03' && (
            <>
              <Fridge glow={0.35 * domainsAlign} />
              <DomainsGrid align={domainsAlign} />
              <BarMagnet
                position={[-2.55 + 0.35 * domainsAlign, 0.15, 1.15]}
                rotationZ={-0.12}
                glow={0.25 + 0.3 * domainsAlign}
              />
              <group position={fieldCenter}>
                <OrbitRings accent={accent} frame={frame} progress={p} />
              </group>
            </>
          )}

          {id === 's04' && (
            <>
              <Fridge glow={0.45 + 0.35 * pulse} />
              <BarMagnet position={magnetPos()} glow={0.55 + 0.3 * pulse} />
              <FieldParticles frame={frame} centerX={0.05} radius={0.9} count={32} />
              <mesh position={[0.68, 0.15, 0.44]}>
                <boxGeometry args={[0.16, 1.1, 0.42]} />
                <meshStandardMaterial
                  color={FIELD}
                  emissive={FIELD}
                  emissiveIntensity={0.9 + 0.5 * pulse}
                  transparent
                  opacity={0.55 + 0.25 * pulse}
                />
              </mesh>
              <group position={fieldCenter}>
                <FieldLines frame={frame} progress={p} scale={0.95} opacity={0.42} />
                <OrbitRings accent={accent} frame={frame} progress={p} />
              </group>
              <FieldBridges frame={frame} opacity={bridgeStrength} />
              <StickyDust count={stickyCount} active={stickyStrength} frame={frame} />
            </>
          )}

          {id === 's05' && (
            <>
              <BarMagnet position={[-1.55 + 0.78 * attractClose, 0.2, 0.55]} glow={0.35 + 0.3 * pulse} />
              <BarMagnet position={[1.55 - 0.78 * attractClose, 0.2, 0.55]} glow={0.35 + 0.3 * pulse} />
              <FieldParticles frame={frame} centerX={0} radius={0.65} count={28} />
              <group position={[0, 0.2, 0.55]}>
                <FieldLines frame={frame} progress={p} scale={1.05} opacity={0.4} />
                <OrbitRings accent={accent} frame={frame} progress={p} />
              </group>
              {attractClose > 0.7 && (
                <mesh position={[0, 0.2, 0.7]}>
                  <torusGeometry args={[0.5 + 0.08 * pulse, 0.028, 12, 40]} />
                  <meshStandardMaterial
                    color={accent}
                    emissive={accent}
                    emissiveIntensity={1.1}
                    transparent
                    opacity={0.6 * pulse}
                  />
                </mesh>
              )}
            </>
          )}

          {id === 's06' && (
            <>
              <Fridge glow={0.55 + 0.25 * pulse} />
              <BarMagnet position={magnetPos()} glow={0.6 + 0.25 * pulse} />
              <FieldParticles frame={frame} centerX={0.0} radius={0.85} count={56} />
              <group position={fieldCenter}>
                <FieldLines frame={frame} progress={p} scale={1.1} opacity={0.55} />
                <OrbitRings accent={accent} frame={frame} progress={p} />
              </group>
              <FieldBridges frame={frame} opacity={bridgeStrength} />
              <StickyDust count={stickyCount} active={stickyStrength} frame={frame} />
            </>
          )}
        </group>
      </ThreeCanvas>

      {/* Overlay tipis biar terbaca tanpa mengganggu 3D */}
      {id === 's01' && <OverlayLabel style={{right: 76, top: 130}}>PINTU KULKAS · BAJA</OverlayLabel>}
      {id === 's02' && (
        <Legend
          items={[
            {text: 'Besi / nikel / kobalt', ok: true},
            {text: 'Aluminium / tembaga', ok: false},
          ]}
        />
      )}
      {id === 's03' && (
        <OverlayLabel style={{left: 76, top: 130}}>DOMAIN MAGNET IKUT SEJAJAR</OverlayLabel>
      )}
      {id === 's04' && <OverlayLabel style={{right: 76, top: 130}}>MAGNET SEMENTARA</OverlayLabel>}
      {id === 's05' && (
        <OverlayLabel style={{left: 76, top: 130}}>🔵 S · 🔴 N · TARIK-MENARIK</OverlayLabel>
      )}
      {id === 's06' && <OverlayLabel style={{left: 76, top: 130}}>GARIS MEDAN LEWAT BAJA</OverlayLabel>}
    </div>
  );
};
