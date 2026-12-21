import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import type {IllustrationProps} from '../registry';
import {FONT} from '../../theme/tokens';
import {NeoCallout, NeoChain, NeoVolume, paletteFor, NEO_PALETTES} from '../neo/NeoOverlay';

// Ilustrasi 3D topik Kucing dalam mode NEO-BRUTALISM.
// Tiap scene punya SETTING kamera, objek, dan HUD yang berbeda — bukan
// satu adegan kucing melayang yang dipakai terus-menerus.
//
// - s01 HOOK  : meja kerja, laptop menyala, kucing menatap layar, ledakan "MEONG!"
// - s02 MASALAH: dua panel (kucing lain = pelan vs kamu = keras), pita suara
// - s03 BAGIAN_1: papan pengkondisian, rantai meong → neloeek → ulang
// - s04 BAGIAN_2: meteran volume, kucing makin menganga, bar makin tinggi
// - s05 BAGIAN_3: badan & ekor sebagai sinyal, ekor + gesekan disorot

const W = 1020;
const H = 850;

type Assets = {cat: THREE.Group; laptop: THREE.Group; wave: THREE.Group};

let cachePromise: Promise<Assets> | null = null;

const loadOnce = (): Promise<Assets> => {
  if (cachePromise) return cachePromise;
  const loader = new GLTFLoader();
  const load = (file: string) =>
    new Promise<THREE.Group>((resolve, reject) => {
      loader.load(staticFile(file), (gltf) => resolve(gltf.scene), undefined, reject);
    });
  cachePromise = Promise.all([
    load('assets/kucing/cat.glb'),
    load('assets/kucing/laptop.glb'),
    load('assets/kucing/wave.glb'),
  ]).then(([cat, laptop, wave]) => ({cat, laptop, wave}));
  return cachePromise;
};

const get = (root: THREE.Object3D, name: string) => root.getObjectByName(name) ?? null;

// ── Neo-brutal 3D: shading datar 3 tingkat (toon) + kontur hitam tebal (inverted hull). ──
let toonGradient: THREE.DataTexture | null = null;
const getToonGradient = (): THREE.DataTexture => {
  if (toonGradient) return toonGradient;
  const data = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  toonGradient = tex;
  return tex;
};

const OUTLINE_WIDTH = 0.045;
const toToon = (m: THREE.Material): THREE.Material => {
  const src = m as THREE.MeshStandardMaterial;
  if (!src.color) return m;
  const toon = new THREE.MeshToonMaterial({
    color: src.color.clone(),
    gradientMap: getToonGradient(),
    transparent: src.transparent,
    opacity: src.opacity,
    side: src.side,
  });
  if (src.emissive) {
    toon.emissive = src.emissive.clone();
    toon.emissiveIntensity = src.emissiveIntensity ?? 1;
  }
  return toon;
};

const makeOutlineMaterial = (): THREE.MeshBasicMaterial => {
  const mat = new THREE.MeshBasicMaterial({color: '#0B0B0B', side: THREE.BackSide});
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `vec3 transformed = position + normalize(normal) * ${OUTLINE_WIDTH.toFixed(4)};`,
    );
  };
  return mat;
};

const cloneWithMaterials = (scene: THREE.Group): THREE.Group => {
  const copy = scene.clone(true);
  // Kumpulkan dulu: menambah anak (hull) saat traverse akan ikut terkunjungi dan ikut di-toon-kan.
  const meshes: THREE.Mesh[] = [];
  copy.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.material) meshes.push(mesh);
  });
  for (const mesh of meshes) {
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toToon) : toToon(mesh.material as THREE.Material);
    const first = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const opaque = !first.transparent || first.opacity >= 0.99;
    if (opaque && mesh.geometry?.attributes?.normal) {
      const hull = new THREE.Mesh(mesh.geometry, makeOutlineMaterial());
      hull.name = `${mesh.name}__outline`;
      hull.renderOrder = -1;
      mesh.add(hull);
    }
  }
  return copy;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const setNodeOpacity = (root: THREE.Object3D, name: string, opacity: number) => {
  const node = get(root, name);
  if (!node) return;
  node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((raw) => {
      const m = raw as THREE.MeshStandardMaterial;
      m.transparent = opacity < 0.999;
      m.opacity = opacity;
      m.depthWrite = opacity >= 0.999;
    });
  });
};

const setNodeColor = (root: THREE.Object3D, name: string, color: string) => {
  const node = get(root, name);
  if (!node) return;
  node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((raw) => {
      const m = raw as THREE.MeshStandardMaterial;
      m.color.set(color);
      m.emissive.set(color);
    });
  });
};

// ── Kamera per scene ────────────────────────────────────────────────────────

type CamSpec = {pos: [number, number, number]; target: [number, number, number]; fov: number};

/** Setiap scene punya framing berbeda; tidak ada satu kamera yang dipakai semua. */
const cameraFor = (id: string, frame: number, progress: number): CamSpec => {
  const t = frame / 30;
  switch (id) {
    // s01: long shot meja kerja, dolly masuk perlahan
    case 's01':
      return {pos: [0, 0.1, 8.4 - clamp01(frame / 160) * 1.2], target: [0, -0.15, 0], fov: 42};
    // s02: close-up kepala (cutaway pita suara)
    case 's02':
      return {pos: [0, 0.35, 5.1], target: [0, 0.15, 0.2], fov: 44};
    // s03: medium, sedikit sweep kiri-kanan mengikuti rantai
    case 's03':
      return {pos: [-0.7 + progress * 1.4, 0.1, 6.9 - progress * 0.4], target: [0, -0.1, 0], fov: 42};
    // s04: low angle "kamera meteran", nendang saat volume puncak
    case 's04':
      return {pos: [0.2, -0.2, 6.4], target: [0, -0.15, 0], fov: 46};
    // s05: orbit perlahan mengelilingi badan/ekor
    case 's05':
      return {pos: [Math.sin(t * 0.5 + 1.2) * 2.4, 0.5, 5.6 + Math.cos(t * 0.5 + 1.2) * 0.6], target: [0, -0.6, 0], fov: 42};
    default:
      return {pos: [0, 0.2, 7.2], target: [0, 0, 0], fov: 42};
  }
};

const CameraRig: React.FC<{cam: CamSpec}> = ({cam}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
  c.lookAt(cam.target[0], cam.target[1], cam.target[2]);
  if (Math.abs(c.fov - cam.fov) > 0.01) {
    c.fov = cam.fov;
    c.updateProjectionMatrix();
  }
  return null;
};

const toScreen = (x: number, y: number, cam: CamSpec) => {
  const k = H / (2 * cam.pos[2] * Math.tan((cam.fov * Math.PI) / 360));
  return {x: W / 2 + (x - cam.target[0]) * k, y: H / 2 - (y - cam.target[1]) * k};
};

// ── Scene 1: meja kerja + meong ─────────────────────────────────────────────
const SceneHook: React.FC<{frame: number; accent: string; assets: Assets}> = ({frame, accent, assets}) => {
  const t = frame / 30;
  const cat = useMemo(() => cloneWithMaterials(assets.cat), [assets]);
  const laptop = useMemo(() => cloneWithMaterials(assets.laptop), [assets]);
  const cam = cameraFor('s01', frame, 0);

  // Kucing duduk tenang menatap laptop, meong kecil-kecilan
  const meow = clamp01(0.55 + 0.45 * Math.sin(t * 5));
  const head = get(cat, 'head');
  if (head) {
    head.position.y = 0.55 + Math.sin(t * 3) * 0.12;
    head.rotation.y = -0.5; // menatap layar
    head.rotation.z = Math.sin(t * 2) * 0.08;
  }
  const mouth = get(cat, 'mouth');
  if (mouth) mouth.scale.set(0.18 + meow * 0.08, 0.05 + meow * 0.22, 0.11);
  const tail = get(cat, 'tail');
  if (tail) tail.rotation.z = Math.sin(t * 2.2) * 0.5;
  const body = get(cat, 'body');
  if (body) body.scale.set(1.02, 1.2 * (1 + Math.sin(t * 1.8) * 0.02), 0.88);

  cat.position.set(0.9, -0.4, 0.4);
  cat.rotation.y = -0.55; // menghadap laptop di kiri

  // Laptop kerja di meja
  laptop.position.set(-1.75, -2.05, 0.6);
  laptop.rotation.y = 0.5;
  const screen = get(laptop, 'screen') as THREE.Mesh | null;
  if (screen) screen.material = screen.material; // no-op keep ref
  if (screen) {
    const m = screen.material as THREE.MeshStandardMaterial;
    m.emissiveIntensity = 0.6 + 0.25 * Math.sin(t * 7);
  }

  // Meja (box solid)
  const deskY = -2.2;
  return (
    <>
      <CameraRig cam={cam} />
      <mesh position={[-1.2, deskY, 0.5]}>
        <boxGeometry args={[4.6, 0.24, 2.6]} />
        <meshToonMaterial gradientMap={getToonGradient()} color="#C98B4B" />
      </mesh>
      {/* kaki meja */}
      <mesh position={[-2.9, deskY - 0.9, 0.5]}><boxGeometry args={[0.18, 1.8, 0.18]} /><meshToonMaterial gradientMap={getToonGradient()} color="#8A5A2B" /></mesh>
      <mesh position={[0.5, deskY - 0.9, 0.5]}><boxGeometry args={[0.18, 1.8, 0.18]} /><meshToonMaterial gradientMap={getToonGradient()} color="#8A5A2B" /></mesh>
      <primitive object={laptop} />
      <primitive object={cat} />
      {/* gelembung meong kecil */}
      <mesh position={[0.4, 1.15, 1.2]} rotation={[0, 0, t * 1.4]}>
        <torusGeometry args={[0.5, 0.05, 10, 40]} />
        <meshToonMaterial gradientMap={getToonGradient()} color={accent} emissive={accent} emissiveIntensity={1.4} transparent opacity={0.5 + 0.4 * meow} />
      </mesh>
      <mesh position={[0.4, 1.15, 1.0]} rotation={[0, 0, -t * 1.0]}>
        <torusGeometry args={[0.9, 0.04, 10, 44]} />
        <meshToonMaterial gradientMap={getToonGradient()} color={accent} emissive={accent} emissiveIntensity={1.2} transparent opacity={0.28 + 0.3 * meow} />
      </mesh>
    </>
  );
};

// ── Scene 2: close-up pita suara + compare ─────────────────────────────────
const SceneCutaway: React.FC<{frame: number; progress: number; accent: string; assets: Assets}> = ({frame, progress, accent, assets}) => {
  const t = frame / 30;
  const cat = useMemo(() => cloneWithMaterials(assets.cat), [assets]);
  const cam = cameraFor('s02', frame, progress);
  const meow = clamp01(0.5 + 0.5 * Math.sin(t * 4.5));

  // Hanya kepala, badan disembunyikan dari pandangan kamera
  cat.position.set(0, -0.15, 0.4);
  cat.rotation.y = 0;
  for (const nm of ['body', 'chest', 'pawL', 'pawR', 'tail', 'collar', 'whiskers']) {
    const node = get(cat, nm);
    if (node) node.visible = false;
  }
  // Head cutaway
  setNodeOpacity(cat, 'headMesh', 0.4);
  setNodeOpacity(cat, 'muzzle', 0.15);
  setNodeOpacity(cat, 'mouth', 0.2);
  const eyeL = get(cat, 'eyeL');
  const eyeR = get(cat, 'eyeR');
  if (eyeL) eyeL.visible = false;
  if (eyeR) eyeR.visible = false;
  const earL = get(cat, 'earL');
  const earR = get(cat, 'earR');
  if (earL) earL.visible = false;
  if (earR) earR.visible = false;

  const head = get(cat, 'head');
  if (head) head.rotation.y = Math.sin(t * 0.9) * 0.12;

  // Pita suara berdenyut
  const folds = get(cat, 'vocalFolds') as THREE.Mesh | null;
  if (folds) {
    folds.visible = true;
    const m = folds.material as THREE.MeshStandardMaterial;
    m.color.set(accent);
    m.emissive.set(accent);
    m.emissiveIntensity = 0.8 + 1.2 * meow;
    folds.scale.setScalar(1 + 0.2 * meow);
  } else {
    // Fallback: bikin pita suara dari primitive
  }
  const cavity = get(cat, 'mouthCavity') as THREE.Mesh | null;
  if (cavity) {
    cavity.visible = true;
    const m = cavity.material as THREE.MeshStandardMaterial;
    m.emissiveIntensity = 0.35 + 0.4 * meow;
  }
  const throat = get(cat, 'throat');
  if (throat) throat.visible = true;

  const mouth = get(cat, 'mouth');
  if (mouth) {
    mouth.position.y = -0.32 - meow * 0.06;
    mouth.scale.set(0.18 + meow * 0.08, 0.05 + meow * 0.3, 0.11);
  }
  return (
    <>
      <CameraRig cam={cam} />
      <primitive object={cat} />
      <pointLight position={[0, 0.1, 0.9]} intensity={1.4} color={accent} distance={2.6} />
      {/* Gelombang meong keluar dari kepala */}
      {[0, 1, 2].map((k) => {
        const ph = ((t * 0.55 + k / 3) % 1);
        return (
          <mesh key={k} position={[0, 0.4 + ph * 0.5, 1.4 + ph * 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.5 + ph * 1.4, 0.035, 10, 40]} />
            <meshToonMaterial gradientMap={getToonGradient()} color={accent} emissive={accent} emissiveIntensity={1.2} transparent opacity={(1 - ph) * 0.7} />
          </mesh>
        );
      })}
    </>
  );
};

// ── Scene 3: papan conditioning + rantai ──────────────────────────────────
const SceneLearning: React.FC<{frame: number; progress: number; accent: string; assets: Assets}> = ({frame, progress, accent, assets}) => {
  const t = frame / 30;
  const cat = useMemo(() => cloneWithMaterials(assets.cat), [assets]);
  const cam = cameraFor('s03', frame, progress);
  const meow = clamp01(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 6)));

  cat.position.set(0, -0.35 + Math.sin(t * 2.8) * 0.08, 0);
  const head = get(cat, 'head');
  if (head) {
    head.position.y = 0.55 + Math.sin(t * 3.2) * 0.1;
    head.rotation.y = Math.sin(t * 1.8) * 0.25;
    head.rotation.z = Math.sin(t * 2.4) * 0.15;
  }
  const mouth = get(cat, 'mouth');
  if (mouth) mouth.scale.set(0.18 + meow * 0.08, 0.05 + meow * 0.26, 0.11);
  const tail = get(cat, 'tail');
  if (tail) tail.rotation.z = Math.sin(t * 3.4) * 0.9;

  const activeStep = Math.min(2, Math.floor(progress * 3.4));
  return (
    <>
      <CameraRig cam={cam} />
      <primitive object={cat} />
    </>
  );
};

// ── Scene 4: meteran volume ─────────────────────────────────────────────────
const SceneVolume: React.FC<{frame: number; progress: number; accent: string; assets: Assets}> = ({frame, progress, accent, assets}) => {
  const t = frame / 30;
  const cat = useMemo(() => cloneWithMaterials(assets.cat), [assets]);
  const cam = cameraFor('s04', frame, progress);
  const level = clamp01(0.15 + progress * 0.85);
  const meow = clamp01(0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 8 * level)));

  cat.position.set(0, -0.3, 0);
  cat.rotation.x = 0.08;
  const head = get(cat, 'head');
  if (head) {
    head.position.y = 0.55 + level * 0.15;
    head.rotation.z = -0.15 - level * 0.3;
    head.rotation.y = Math.sin(t * 2) * 0.1;
  }
  const mouth = get(cat, 'mouth');
  if (mouth) mouth.scale.set(0.2 + level * 0.2, 0.06 + level * 0.5, 0.12);
  const tail = get(cat, 'tail');
  if (tail) tail.rotation.z = Math.sin(t * 5 * level) * 1.3;
  const earL = get(cat, 'earL');
  const earR = get(cat, 'earR');
  if (earL) earL.rotation.z = 0.22 + level * 0.4;
  if (earR) earR.rotation.z = -0.22 - level * 0.4;

  return (
    <>
      <CameraRig cam={cam} />
      <primitive object={cat} />
      {/* Ledakan ring suara di atas kepala, besar sesuai level */}
      {[0, 1, 2, 3].map((k) => {
        const ph = ((t * 0.8 * (0.4 + level) + k / 4) % 1);
        const size = 0.6 + ph * 2.0 * (0.4 + level * 1.4);
        return (
          <mesh key={k} position={[0, 1.5, 1.0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[size, 0.05, 10, 44]} />
            <meshToonMaterial gradientMap={getToonGradient()} color={accent} emissive={accent} emissiveIntensity={1.4} transparent opacity={(1 - ph) * 0.6 * level} />
          </mesh>
        );
      })}
    </>
  );
};

// ── Scene 5: sinyal badan & ekor ────────────────────────────────────────────
const SceneBody: React.FC<{frame: number; progress: number; accent: string; assets: Assets}> = ({frame, progress, accent, assets}) => {
  const t = frame / 30;
  const cat = useMemo(() => cloneWithMaterials(assets.cat), [assets]);
  const cam = cameraFor('s05', frame, progress);
  const sway = Math.sin(t * 1.6);

  cat.position.set(0, -0.55, 0);
  cat.rotation.y = sway * 0.35;

  const tail = get(cat, 'tail');
  if (tail) tail.rotation.z = 1.2 + Math.sin(t * 2.4) * 0.8;
  const head = get(cat, 'head');
  if (head) {
    head.position.y = 0.55 + Math.sin(t * 2.2) * 0.08;
    head.rotation.y = -sway * 0.4;
    head.rotation.z = Math.sin(t * 1.5) * 0.1;
  }
  // Mata terpejam (slow blink)
  const cyc = frame % 90;
  const blink = cyc > 72 && cyc < 80 ? 0.08 : cyc > 64 ? 0.4 : 1;
  const eyeL = get(cat, 'eyeL');
  const eyeR = get(cat, 'eyeR');
  if (eyeL) eyeL.scale.y = blink;
  if (eyeR) eyeR.scale.y = blink;
  const mouth = get(cat, 'mouth');
  if (mouth) mouth.scale.set(0.16, 0.05, 0.1);
  const body = get(cat, 'body');
  if (body) body.rotation.z = sway * 0.06;

  // Sinyal "gesekan": dua busur di sisi badan
  return (
    <>
      <CameraRig cam={cam} />
      <primitive object={cat} />
      {/* Highlight ekor: bola cahaya di ujung ekor */}
      <mesh position={[1.9 + sway * 0.1, -0.7, -0.4]}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshToonMaterial gradientMap={getToonGradient()} color={accent} emissive={accent} emissiveIntensity={1.3} transparent opacity={0.9} />
      </mesh>
      {/* Highlight gesekan: dua arc di badan */}
      {[-0.75, 0.75].map((x, i) => (
        <mesh key={i} position={[x, -1.5, 0.85]} rotation={[0, Math.PI / 2 + sway * 0.2, 0]}>
          <torusGeometry args={[0.55, 0.045, 10, 32, Math.PI * 0.7]} />
          <meshToonMaterial gradientMap={getToonGradient()} color={accent} emissive={accent} emissiveIntensity={1.1} transparent opacity={0.5 + 0.4 * Math.sin(t * 3 + i)} />
        </mesh>
      ))}
    </>
  );
};

// ── Komponen utama ──────────────────────────────────────────────────────────

export const KucingIllustration: React.FC<IllustrationProps> = ({accent, beatId, progress}) => {
  const frame = useCurrentFrame();
  const id = beatId ?? 's01';
  const prog = clamp01(progress);
  const [assets, setAssets] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender('load kucing neo assets'));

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

  const cam = cameraFor(id, frame, prog);
  const variant = ['s01', 's02', 's03', 's04', 's05'].indexOf(id);
  const pal = variant >= 0 ? paletteFor(variant) : NEO_PALETTES[0];

  const overlay = () => {
    if (id === 's01') {
      const mouth = toScreen(0.4, 1.0, cam);
      return (
        <>
          <NeoCallout label="MEONG!" lx={mouth.x} ly={mouth.y - 60} tx={mouth.x} ty={mouth.y} color={pal.accent} frame={frame} delay={6} />
          <NeoCallout label="KAMU KERJA" lx={200} ly={560} tx={toScreen(-1.9, -1.8, cam).x} ty={toScreen(-1.9, -1.8, cam).y} color={pal.accent2} frame={frame} delay={20} side="right" />
        </>
      );
    }
    if (id === 's02') {
      const folds = toScreen(0, 0.1, cam);
      return (
        <>
          <NeoCallout label="PITA SUARA" lx={folds.x + 40} ly={folds.y - 80} tx={folds.x} ty={folds.y} color={pal.accent} frame={frame} delay={8} />
          <NeoCallout label="KERAS" lx={folds.x - 340} ly={folds.y + 120} tx={folds.x} ty={folds.y} color={pal.accent2} frame={frame} delay={20} side="right" />
        </>
      );
    }
    if (id === 's03') {
      return <NeoChain progress={prog} variant={variant} />;
    }
    if (id === 's04') {
      const mouth = toScreen(0, 0.2, cam);
      return (
        <>
          <NeoCallout label="VOLUME NAIK" lx={mouth.x + 320} ly={mouth.y - 100} tx={mouth.x} ty={mouth.y} color={pal.accent} frame={frame} delay={8} side="right" />
          <NeoVolume frame={frame} progress={prog} variant={variant} />
        </>
      );
    }
    if (id === 's05') {
      const tailTip = toScreen(1.4, -1.0, cam);
      const body = toScreen(-0.6, -1.3, cam);
      return (
        <>
          <NeoCallout label="EKOR" lx={tailTip.x - 200} ly={tailTip.y} tx={tailTip.x} ty={tailTip.y} color={pal.accent} frame={frame} delay={8} />
          <NeoCallout label="GESER BADAN" lx={body.x - 180} ly={body.y - 60} tx={body.x} ty={body.y} color={pal.accent2} frame={frame} delay={24} />
          <div style={{position: 'absolute', left: W / 2, top: 128, transform: 'translateX(-50%)', fontFamily: FONT, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: pal.ink, background: pal.paper, border: '4px solid ' + pal.ink, padding: '8px 18px', boxShadow: '6px 6px 0 0 ' + pal.ink}}>
            SLOW BLINK = AMAN
          </div>
        </>
      );
    }
    return null;
  };

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ThreeCanvas width={W} height={H} camera={{position: [0, 0.2, 7.2], fov: 42}} gl={{alpha: true, antialias: true}}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 8]} intensity={1.5} color="#FFFFFF" />
        <pointLight position={[-5, 2, 5]} intensity={0.8} color="#FFFFFF" />
        {id === 's01' ? <SceneHook frame={frame} accent={accent} assets={assets} /> :
         id === 's02' ? <SceneCutaway frame={frame} progress={prog} accent={accent} assets={assets} /> :
         id === 's03' ? <SceneLearning frame={frame} progress={prog} accent={accent} assets={assets} /> :
         id === 's04' ? <SceneVolume frame={frame} progress={prog} accent={accent} assets={assets} /> :
         <SceneBody frame={frame} progress={prog} accent={accent} assets={assets} />}
      </ThreeCanvas>
      {overlay()}
    </div>
  );
};
