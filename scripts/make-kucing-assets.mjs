// Generate 3D assets (GLB) untuk topik Kucing.
// Jalankan: node scripts/make-kucing-assets.mjs
import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';
import path from 'path';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b;
      this.onloadend && this.onloadend();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = 'data:application/octet-stream;base64,' + Buffer.from(b).toString('base64');
      this.onloadend && this.onloadend();
    });
  }
};

const OUT = path.resolve('public/assets/kucing');
fs.mkdirSync(OUT, {recursive: true});

const mat = (color, opts = {}) =>
  new THREE.MeshStandardMaterial({color, roughness: 0.6, metalness: 0.05, ...opts});

const mesh = (name, geometry, material, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
  const m = new THREE.Mesh(geometry, material);
  m.name = name;
  m.position.set(...pos);
  m.scale.set(...scale);
  m.rotation.set(...rot);
  return m;
};

const FUR = '#4C5A6E';
const FUR_DARK = '#333F51';
const PINK = '#F28BA8';
const CREAM = '#E6EEF7';
const GOLD = '#F5C451';
const LAPTOP = '#3B4658';
const SCREEN = '#54C6EB';

// ── Kucing ──────────────────────────────────────────────────────────────────
function buildCat() {
  const g = new THREE.Group();
  g.name = 'cat';

  const fur = mat(FUR, {roughness: 0.62});
  const furDark = mat(FUR_DARK, {roughness: 0.65});
  const cream = mat(CREAM, {roughness: 0.8});
  const pink = mat(PINK, {roughness: 0.5});
  const collarMat = mat('#54C6EB', {emissive: '#54C6EB', emissiveIntensity: 0.6, roughness: 0.35});

  // badan
  g.add(mesh('body', new THREE.SphereGeometry(1, 28, 28), fur, [0, -1.35, 0], [1.02, 1.2, 0.88]));
  g.add(mesh('chest', new THREE.SphereGeometry(0.9, 20, 20), cream, [0, -1.45, 0.7], [0.42, 0.62, 0.3]));
  g.add(mesh('collar', new THREE.TorusGeometry(0.62, 0.06, 10, 40), collarMat, [0, -0.42, 0.1], [1, 1, 1], [Math.PI / 2, 0, 0]));

  // kaki depan (biar siluet duduk terbaca, bukan telur)
  g.add(mesh('pawL', new THREE.SphereGeometry(0.28, 18, 18), cream, [-0.46, -2.24, 0.55], [1, 0.7, 1.25]));
  g.add(mesh('pawR', new THREE.SphereGeometry(0.28, 18, 18), cream, [0.46, -2.24, 0.55], [1, 0.7, 1.25]));
  g.add(mesh('pawLLine', new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), furDark, [-0.46, -2.2, 0.82], [1, 1, 1], [0.5, 0, 0]));
  g.add(mesh('pawRLine', new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), furDark, [0.46, -2.2, 0.82], [1, 1, 1], [0.5, 0, 0]));

  // ekor
  const tail = new THREE.Group();
  tail.name = 'tail';
  tail.position.set(1.15, -1.55, -0.35);
  for (let s = 0; s < 4; s++) {
    tail.add(
      mesh(`tailSeg${s}`, new THREE.SphereGeometry(0.17 - s * 0.02, 16, 16), fur, [0.18 * s, 0.14 * s, 0], [1, 1, 1], [0, 0, -0.55]),
    );
  }
  g.add(tail);

  // kepala
  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 0.55, 0.1);
  head.add(mesh('headMesh', new THREE.SphereGeometry(1, 28, 28), fur, [0, 0, 0], [0.95, 0.86, 0.86]));

  // telinga
  const earL = new THREE.Group();
  earL.name = 'earL';
  earL.position.set(-0.52, 0.72, 0);
  earL.rotation.z = 0.22;
  earL.add(mesh('earLOuter', new THREE.ConeGeometry(0.32, 0.62, 18), furDark, [0, 0, 0]));
  earL.add(mesh('earLInner', new THREE.ConeGeometry(0.3, 0.5, 14), pink, [0, -0.04, 0.14], [0.6, 1, 0.6]));
  head.add(earL);

  const earR = new THREE.Group();
  earR.name = 'earR';
  earR.position.set(0.52, 0.72, 0);
  earR.rotation.z = -0.22;
  earR.add(mesh('earROuter', new THREE.ConeGeometry(0.32, 0.62, 18), furDark, [0, 0, 0]));
  earR.add(mesh('earRInner', new THREE.ConeGeometry(0.3, 0.5, 14), pink, [0, -0.04, 0.14], [0.6, 1, 0.6]));
  head.add(earR);

  // mata
  const eyeMat = mat('#F6FBFF', {emissive: '#A9E7FF', emissiveIntensity: 0.35, roughness: 0.2});
  const pupilMat = mat('#0B1018', {roughness: 0.2});
  for (const [side, name] of [
    [-1, 'L'],
    [1, 'R'],
  ]) {
    const eye = new THREE.Group();
    eye.name = `eye${name}`;
    eye.position.set(0.34 * side, 0.16, 0.76);
    eye.add(mesh(`eyeWhite${name}`, new THREE.SphereGeometry(1, 18, 18), eyeMat, [0, 0, 0], [0.17, 0.19, 0.1]));
    eye.add(mesh(`pupil${name}`, new THREE.SphereGeometry(1, 14, 14), pupilMat, [0, 0, 0.06], [0.09, 0.12, 0.06]));
    head.add(eye);
  }

  // moncong + hidung + mulut
  head.add(mesh('muzzle', new THREE.SphereGeometry(1, 20, 20), cream, [0, -0.22, 0.78], [0.44, 0.3, 0.22]));
  head.add(mesh('nose', new THREE.SphereGeometry(0.075, 14, 14), pink, [0, -0.12, 0.92]));
  head.add(mesh('mouth', new THREE.SphereGeometry(1, 16, 16), mat('#3A0F1A', {roughness: 0.5}), [0, -0.32, 0.94], [0.16, 0.06, 0.1]));

  // Bagian dalam kepala untuk scene cutaway "pita suara".
  const cavity = mat('#5A1220', {emissive: '#8B2333', emissiveIntensity: 0.35, roughness: 0.6});
  const fold = mat('#FF8FA3', {emissive: '#FF8FA3', emissiveIntensity: 0.9, roughness: 0.35});
  head.add(mesh('mouthCavity', new THREE.SphereGeometry(1, 20, 20), cavity, [0, -0.38, 0.25], [0.38, 0.42, 0.22]));
  head.add(mesh('throat', new THREE.CylinderGeometry(0.14, 0.18, 0.82, 16), cavity, [0, -0.62, 0.3], [1, 1, 1], [0.25, 0, 0]));
  head.add(mesh('vocalFolds', new THREE.TorusGeometry(0.16, 0.03, 10, 30), fold, [0, -0.5, 0.66], [1, 1, 1], [Math.PI / 2, 0, 0]));

  // kumis
  const whiskers = new THREE.Group();
  whiskers.name = 'whiskers';
  for (const side of [-1, 1]) {
    for (const [i, dy] of [-0.12, 0.12].entries()) {
      whiskers.add(
        mesh(
          `whisker${side}${i}`,
          new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6),
          cream,
          [0.5 * side + 0.22 * side, -0.2 + dy, 0.72],
          [1, 1, 1],
          [0, 0, Math.PI / 2 - 0.35 * side * (i === 0 ? 1 : -1)],
        ),
      );
    }
  }
  head.add(whiskers);
  g.add(head);

  return g;
}

// ── Laptop ──────────────────────────────────────────────────────────────────
function buildLaptop() {
  const g = new THREE.Group();
  g.name = 'laptop';
  const body = mat(LAPTOP, {roughness: 0.5, metalness: 0.2});
  g.add(mesh('base', new THREE.BoxGeometry(1.15, 0.07, 0.75), body, [0, 0, 0]));
  g.add(mesh('keyboard', new THREE.PlaneGeometry(0.98, 0.46), mat('#28374A', {emissive: '#54C6EB', emissiveIntensity: 0.18, roughness: 0.6}), [0, 0.045, 0.06], [1, 1, 1], [-Math.PI / 2, 0, 0]));
  g.add(mesh('trackpad', new THREE.BoxGeometry(0.3, 0.012, 0.18), mat('#4A5C74', {roughness: 0.5}), [0, 0.045, 0.28]));
  for (let r = 0; r < 4; r++) {
    g.add(mesh(`keyRow${r}`, new THREE.BoxGeometry(0.9, 0.012, 0.03), mat('#BFD8EA', {emissive: '#54C6EB', emissiveIntensity: 0.35, roughness: 0.5}), [0, 0.05, -0.12 + r * 0.09]));
  }
  const screenGroup = new THREE.Group();
  screenGroup.name = 'screenGroup';
  screenGroup.position.set(0, 0.42, -0.36);
  screenGroup.rotation.x = -0.32;
  screenGroup.add(mesh('screenFrame', new THREE.BoxGeometry(1.15, 0.78, 0.06), body, [0, 0, 0]));
  screenGroup.add(
    mesh('screen', new THREE.PlaneGeometry(1.0, 0.64), mat(SCREEN, {emissive: SCREEN, emissiveIntensity: 0.45, side: THREE.DoubleSide}), [0, 0, 0.05]),
  );
  g.add(screenGroup);
  return g;
}

// ── Mahkota ─────────────────────────────────────────────────────────────────
function buildCrown() {
  const g = new THREE.Group();
  g.name = 'crown';
  const gold = mat(GOLD, {emissive: GOLD, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.55});
  g.add(mesh('crownRing', new THREE.TorusGeometry(0.34, 0.055, 12, 36), gold, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const px = Math.cos(ang) * 0.3;
    const pz = Math.sin(ang) * 0.3;
    g.add(mesh(`crownPoint${i}`, new THREE.ConeGeometry(0.085, 0.24, 12), gold, [px, 0.16, pz]));
    g.add(mesh(`crownTip${i}`, new THREE.SphereGeometry(0.045, 10, 10), gold, [px, 0.3, pz]));
  }
  return g;
}

// ── Ring suara ──────────────────────────────────────────────────────────────
function buildWave() {
  const g = new THREE.Group();
  g.name = 'wave';
  g.add(
    mesh('waveRing', new THREE.TorusGeometry(1, 0.024, 10, 56), mat('#54C6EB', {emissive: '#54C6EB', emissiveIntensity: 1.1, transparent: true, opacity: 0.5})),
  );
  return g;
}

const exportScene = (obj, file) =>
  new Promise((resolve, reject) => {
    const scene = new THREE.Scene();
    scene.add(obj);
    new GLTFExporter().parse(
      scene,
      (res) => {
        fs.writeFileSync(path.join(OUT, file), Buffer.from(res));
        resolve();
      },
      (err) => reject(err),
      {binary: true},
    );
  });

await exportScene(buildCat(), 'cat.glb');
await exportScene(buildLaptop(), 'laptop.glb');
await exportScene(buildCrown(), 'crown.glb');
await exportScene(buildWave(), 'wave.glb');
console.log('Kucing 3D assets written to', OUT);