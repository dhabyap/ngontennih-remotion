import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {FONT} from '../../theme/tokens';
import type {IllustrationProps} from '../registry';

// Ilustrasi 3D topik Kunci Rumah — diorama ruangan detail (asset GLB di public/assets/kunci/).
// Asset dibuat oleh: node scripts/make-kunci-assets.mjs

const W = 1020;
const H = 850;

type Assets = {
  key: THREE.Group;
  keychar: THREE.Group;
  door: THREE.Group;
  ring: THREE.Group;
  base: THREE.Group;
  room: THREE.Group;
  coat: THREE.Group;
  bag: THREE.Group;
  hooks: THREE.Group;
};

let cachePromise: Promise<Assets> | null = null;
const loadOnce = (): Promise<Assets> => {
  if (cachePromise) return cachePromise;
  const loader = new GLTFLoader();
  const load = (file: string) =>
    new Promise<THREE.Group>((resolve, reject) => {
      loader.load(staticFile(file), (g) => resolve(g.scene), undefined, reject);
    });
  cachePromise = Promise.all([
    load('assets/kunci/key.glb'),
    load('assets/kunci/keychar.glb'),
    load('assets/kunci/door.glb'),
    load('assets/kunci/ring.glb'),
    load('assets/kunci/base.glb'),
    load('assets/kunci/room.glb'),
    load('assets/kunci/coat.glb'),
    load('assets/kunci/bag.glb'),
    load('assets/kunci/hooks.glb'),
  ]).then(([key, keychar, door, ring, base, room, coat, bag, hooks]) => ({
    key,
    keychar,
    door,
    ring,
    base,
    room,
    coat,
    bag,
    hooks,
  }));
  return cachePromise;
};

const get = (root: THREE.Object3D, name: string) => root.getObjectByName(name) ?? null;

const cloneWithMaterials = (scene: THREE.Group): THREE.Group => {
  const copy = scene.clone(true);
  copy.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.material) {
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((m) => m.clone())
        : (mesh.material as THREE.Material).clone();
    }
  });
  return copy;
};

const Callout: React.FC<{text: string; tx: number; ty: number; lx: number; ly: number; accent: string}> = ({
  text,
  tx,
  ty,
  lx,
  ly,
  accent,
}) => (
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={tx} y1={ty} x2={lx} y2={ly} stroke={accent} strokeWidth={3} strokeDasharray="8 6" />
      <circle cx={tx} cy={ty} r={7} fill={accent} />
    </svg>
    <div
      style={{
        position: 'absolute',
        left: lx,
        top: ly,
        transform: 'translate(-50%, -50%)',
        background: 'rgba(10,14,20,0.9)',
        border: `2px solid ${accent}`,
        color: '#F4F7FB',
        fontFamily: FONT,
        fontSize: 22,
        fontWeight: 800,
        letterSpacing: 1.2,
        padding: '8px 16px',
        borderRadius: 10,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  </div>
);

const Stamp: React.FC<{text: string; color: string; progress: number; top?: number}> = ({text, color, progress, top = 80}) => {
  const p = Math.max(0, Math.min(1, (progress - 0.3) / 0.12));
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        right: 26,
        top,
        transform: `rotate(-8deg) scale(${1.35 - 0.35 * p})`,
        opacity: p,
        border: `5px solid ${color}`,
        color,
        background: 'rgba(10,14,20,0.72)',
        fontFamily: FONT,
        fontSize: 36,
        fontWeight: 900,
        letterSpacing: 2,
        padding: '8px 18px',
        borderRadius: 12,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

const KunciRig: React.FC<{frame: number; id: string; assets: Assets; accent: string; progress: number}> = ({
  frame,
  id,
  assets,
  accent,
  progress,
}) => {
  const t = frame / 30;

  const key = useMemo(() => cloneWithMaterials(assets.key), [assets]);
  const keychar = useMemo(() => cloneWithMaterials(assets.keychar), [assets]);
  const door = useMemo(() => cloneWithMaterials(assets.door), [assets]);
  const base = useMemo(() => cloneWithMaterials(assets.base), [assets]);
  const room = useMemo(() => cloneWithMaterials(assets.room), [assets]);
  const coat = useMemo(() => cloneWithMaterials(assets.coat), [assets]);
  const bag = useMemo(() => cloneWithMaterials(assets.bag), [assets]);
  const hooks = useMemo(() => cloneWithMaterials(assets.hooks), [assets]);
  const keys = useMemo(() => [0, 1, 2, 3, 4].map(() => cloneWithMaterials(assets.key)), [assets]);
  const rings = useMemo(() => [0, 1, 2, 3].map(() => cloneWithMaterials(assets.ring)), [assets]);

  // sembunyikan jendela untuk scene rak kunci (biar fokus)
  const win = get(room, 'window');
  if (win) win.visible = id !== 's06';

  // kedip maskot
  const cyc = frame % 80;
  const blink = cyc > 72 ? 0.12 : 1;
  const blinkChar = () => {
    for (const nm of ['eyeL', 'eyeR']) {
      const eye = get(keychar, nm);
      if (eye) eye.scale.y = blink;
    }
  };

  // lampu meja berdenyut lembut + handle pintu menyala
  const lamp = get(room, 'lamp') as THREE.Object3D | null;
  if (lamp) lamp.rotation.y = Math.sin(t * 0.7) * 0.05;
  if (id === 's02' || id === 's04' || id === 's07') blinkChar();
  const handle = get(door, 'handle') as THREE.Mesh | null;
  if (handle) {
    const m = handle.material as THREE.MeshStandardMaterial;
    m.emissiveIntensity = 0.5 + 0.45 * Math.sin(t * 5);
  }

  const shiftX = id === 's03' || id === 's01' || id === 's02' || id === 's07' ? -1.1 : id === 's04' ? 1.4 : id === 's06' ? -0.25 : 0;
  const baseZoom = id === 's03' ? 1.12 : id === 's06' ? 1.06 : id === 's01' ? 1.04 : 1;
  const camScale = baseZoom * (1 + 0.08 * Math.max(0, Math.min(1, progress)));

  const keyScale = 0.36;
  const keyBaseY = -1.01 + 0.66 * keyScale; // berdiri di atas meja

  const ringPos: [number, number, number] =
    id === 's01' ? [1.35, -0.55, -1.25] : id === 's04' ? [-1.27, -0.57, -1.45] : id === 's02' ? [1.15, -0.5, -1.25] : [1.65, -0.62, -1.6];
  const ringCount = id === 's05' || id === 's06' ? 0 : id === 's01' ? 4 : 3;
  const ringSpeed = 0.06;

  return (
    <group position={[shiftX, 0, 0]} scale={camScale} rotation={[0, Math.sin(t * 0.9) * 0.05, 0]}>
      {/* diorama ruangan */}
      <primitive object={room} />

      {/* pintu + kunci di lubang (semua scene, realistis) */}
      <group position={[-1.75, -0.62, -1.95]} scale={1}>
        <primitive object={door} />
      </group>

      {/* tas di lantai (properti ruangan) */}
      <group position={[1.0, -2.04, -0.55]} scale={0.72}>
        <primitive object={bag} />
      </group>

      {/* nampan home base di atas konsol */}
      <group position={[1.65, -0.93, -1.6]} scale={0.85}>
        <primitive object={base} />
      </group>

      {/* ── s01 hook: kunci berdiri di meja dekat nampan ── */}
      {id === 's01' && (
        <group position={[1.35, keyBaseY + Math.sin(t * 3) * 0.02, -1.25]} rotation={[0.08, t * 1.8, 0.3 + Math.sin(t * 2) * 0.04]} scale={keyScale}>
          <primitive object={key} />
        </group>
      )}

      {/* ── s02 masalah: maskot di meja, kunci berantakan di konsol ── */}
      {id === 's02' && (
        <>
          <group
            position={[1.1, -0.68 + Math.abs(Math.sin(t * 2.6)) * 0.06, -1.25]}
            rotation={[0, Math.sin(t * 1.8) * 0.5 + t * 1.1, Math.sin(t * 3.2) * 0.16]}
            scale={0.52}
          >
            <primitive object={keychar} />
          </group>
          {keys.slice(0, 2).map((k, i) => (
            <group
              key={i}
              position={[1.95 + i * 0.28, -0.97, -1.25 - i * 0.22]}
              rotation={[-Math.PI / 2, 0, 0.3 + i * 0.9]}
              scale={0.3}
            >
              <primitive object={k} />
            </group>
          ))}
        </>
      )}

      {/* ── s03 bagian 1: kunci turun masuk ke nampan ── */}
      {id === 's03' && (
        <group
          position={[1.65, -0.6 + Math.sin(t * 3) * 0.02, -1.6]}
          rotation={[0, t * 1.4, Math.sin(t * 2.2) * 0.06]}
          scale={keyScale}
        >
          <primitive object={key} />
        </group>
      )}

      {/* ── s04 bagian 2: kunci terpasang di lubang pintu + maskot di lantai ── */}
      {id === 's04' && (
        <>
          <group position={[-1.27, -0.57, -1.64]} rotation={[Math.PI / 2, 0, 0]} scale={0.25}>
            <primitive object={key} />
          </group>
          <group
            position={[-0.55, -1.69 + Math.abs(Math.sin(t * 2.6)) * 0.07, -1.2]}
            rotation={[0, Math.sin(t * 1.8) * 0.5, Math.sin(t * 3.2) * 0.16]}
            scale={0.5}
          >
            <primitive object={keychar} />
          </group>
        </>
      )}

      {/* ── s05 bagian 3: kunci di tiga tempat (saku mantel, meja, tas) ── */}
      {id === 's05' && (
        <>
          <group position={[-0.35, 0.35, -2.15]} scale={1.0}>
            <primitive object={coat} />
          </group>
          <group position={[-0.19, 0.03, -1.9]} rotation={[0.1, 0.3, 0.22]} scale={0.24}>
            <primitive object={key} />
          </group>
          <group position={[1.65, -0.6 + Math.sin(t * 3) * 0.02, -1.6]} rotation={[0, t * 1.4, Math.sin(t * 2.2) * 0.06]} scale={0.34}>
            <primitive object={key} />
          </group>
          <group position={[1.0, -1.78, -0.42]} rotation={[0.35, 0.4, -0.2]} scale={0.24}>
            <primitive object={key} />
          </group>
        </>
      )}

      {/* ── s06 bagian 4: 4 kunci tergantung di rak papan kayu ── */}
      {id === 's06' && (
        <>
          <group position={[0.05, 0.55, -2.16]} scale={0.95}>
            <primitive object={hooks} />
          </group>
          {[-0.6, -0.2, 0.2, 0.6].map((hx, i) => {
            const wx = 0.05 + hx * 0.95;
            return (
              <group
                key={i}
                position={[wx, 0.588 - 0.72 * 0.26, -1.94]}
                rotation={[Math.PI * 0.03, 0, Math.sin(t * 2.4 + i * 1.3) * 0.08]}
                scale={0.26}
              >
                <primitive object={keys[i]} />
              </group>
            );
          })}
        </>
      )}

      {/* ── s07 CTA: nampan + kunci di nampan + maskot di meja ── */}
      {id === 's07' && (
        <>
          <group position={[1.65, -0.6 + Math.sin(t * 3.2) * 0.03, -1.6]} rotation={[0, t * 1.5, Math.sin(t * 2.2) * 0.06]} scale={0.34}>
            <primitive object={key} />
          </group>
          <group
            position={[1.1, -0.72 + Math.abs(Math.sin(t * 3.2)) * 0.12, -1.25]}
            rotation={[0, Math.sin(t * 1.8) * 0.5 + t * 0.8, Math.sin(t * 3.2) * 0.18]}
            scale={0.52}
          >
            <primitive object={keychar} />
          </group>
        </>
      )}

      {/* ring pulsa */}
      {rings.slice(0, ringCount).map((r, k) => {
        const phase = ((frame * ringSpeed + k / Math.max(1, ringCount)) % 1 + 1) % 1;
        const radius = 0.28 + phase * 1.35;
        const ringMesh = get(r, 'pulseRing') as THREE.Mesh | null;
        if (ringMesh) {
          const m = ringMesh.material as THREE.MeshStandardMaterial;
          m.opacity = (1 - phase) * 0.75;
          m.transparent = true;
          m.color.set(accent);
          m.emissive.set(accent);
        }
        return (
          <group key={k} position={ringPos} scale={radius}>
            <primitive object={r} />
          </group>
        );
      })}
    </group>
  );
};

const overlayFor = (id: string, accent: string, progress: number) => {
  if (id === 's01')
    return <Callout text="KUNCI" tx={549} ty={540} lx={790} ly={300} accent={accent} />;
  if (id === 's02')
    return <Callout text="AUTOPILOT" tx={516} ty={528} lx={790} ly={260} accent={accent} />;
  if (id === 's03')
    return <Callout text="LOKASI KUNCI" tx={585} ty={513} lx={790} ly={260} accent={accent} />;
  if (id === 's04')
    return <Callout text="EFEK PINTU" tx={520} ty={509} lx={810} ly={250} accent={accent} />;
  if (id === 's05')
    return (
      <>
        <Callout text="SAKU" tx={487} ty={433} lx={230} ly={240} accent={accent} />
        <Callout text="MEJA" tx={720} ty={513} lx={860} ly={340} accent={accent} />
        <Callout text="TAS" tx={657} ty={701} lx={330} ly={740} accent={accent} />
      </>
    );
  if (id === 's06')
    return (
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 26}}>
        <div style={{textAlign: 'center', fontFamily: FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'rgba(10,14,20,0.82)', border: `3px solid ${accent}`, borderRadius: 20, padding: '10px 26px 14px'}}>
          <div style={{fontSize: 104, fontWeight: 900, color: accent, letterSpacing: -2, lineHeight: 0.95}}>4</div>
          <div style={{fontSize: 34, fontWeight: 800, color: '#F4F7FB', letterSpacing: 2, lineHeight: 1}}>HAL SEKALIGUS</div>
        </div>
      </div>
    );
  if (id === 's07')
    return <Callout text="1 TEMPAT" tx={585} ty={516} lx={790} ly={670} accent={accent} />;
  return null;
};

export const KunciIllustration: React.FC<IllustrationProps> = ({accent, beatId, progress}) => {
  const frame = useCurrentFrame();
  const id = beatId ?? 's01';
  const [assets, setAssets] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender('load kunci 3d assets'));

  useEffect(() => {
    let cancelled = false;
    loadOnce()
      .then((a) => {
        if (!cancelled) {
          setAssets(a);
          continueRender(handle);
        }
      })
      .catch(() => continueRender(handle));
    return () => {
      cancelled = true;
    };
  }, [handle]);

  if (!assets) return null;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ThreeCanvas width={W} height={H} camera={{position: [0, 0.1, 7.4], fov: 42}} gl={{alpha: true, antialias: true}}>
        <ambientLight intensity={0.68} />
        <directionalLight position={[5, 7, 8]} intensity={1.35} color="#FFF5E6" />
        <pointLight position={[-5, 2, 5]} intensity={0.9} color={accent} />
        <pointLight position={[3.4, 0.3, -0.4]} intensity={1.0} color="#FFD27A" />
        <KunciRig frame={frame} id={id} assets={assets} accent={accent} progress={progress} />
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 16, top: 14, fontFamily: FONT, fontSize: 18, fontWeight: 800, letterSpacing: 2, color: 'rgba(244,247,251,0.55)', border: '1px solid rgba(244,247,251,0.28)', borderRadius: 999, padding: '5px 12px', background: 'rgba(10,14,20,0.55)'}}>
        ILUSTRASI
      </div>
      {overlayFor(id, accent, progress)}
      {id === 's04' && <Stamp text="RESET!" color={accent} progress={progress} />}
      {id === 's06' && <Stamp text="PENUH!" color="#FF6B6B" progress={progress} top={140} />}
    </div>
  );
};
