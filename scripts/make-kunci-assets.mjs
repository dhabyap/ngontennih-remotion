// Generate 3D assets (GLB) untuk topik Kunci Rumah — versi diorama detail.
// Jalankan: node scripts/make-kunci-assets.mjs
import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';
import path from 'path';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => { this.result = b; this.onloadend && this.onloadend(); });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = 'data:application/octet-stream;base64,' + Buffer.from(b).toString('base64');
      this.onloadend && this.onloadend();
    });
  }
};

const OUT = path.resolve('public/assets/kunci');
fs.mkdirSync(OUT, {recursive: true});

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.55, metalness: 0.08, ...opts});
const mesh = (name, geometry, material, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
  const m = new THREE.Mesh(geometry, material);
  m.name = name;
  m.position.set(...pos);
  m.scale.set(...scale);
  m.rotation.set(...rot);
  return m;
};

const GOLD = '#F2C14E';
const GOLD_DARK = '#C99A2E';
const CREAM = '#E9F0F8';
const WOOD = '#6E4A30';
const WOOD_LIGHT = '#8C5B3C';
const DOOR = '#E6DFD2';
const DARK = '#0B1018';
const FLOOR = '#9A6B45';
const WALL = '#D8C7AE';

function buildKey(withFace) {
  const g = new THREE.Group();
  g.name = withFace ? 'keychar' : 'key';
  const gold = mat(GOLD, {metalness: 0.6, roughness: 0.3, emissive: GOLD, emissiveIntensity: 0.18});
  const goldDark = mat(GOLD_DARK, {metalness: 0.55, roughness: 0.35});

  g.add(mesh('bow', new THREE.TorusGeometry(0.3, 0.085, 12, 32), gold, [0, 0.72, 0]));
  g.add(mesh('ring', new THREE.TorusGeometry(0.12, 0.035, 10, 24), goldDark, [0, 1.04, 0]));
  g.add(mesh('shaft', new THREE.CylinderGeometry(0.07, 0.07, 1.05, 16), gold, [0, -0.12, 0]));
  g.add(mesh('tooth1', new THREE.BoxGeometry(0.26, 0.1, 0.1), gold, [0.17, -0.38, 0]));
  g.add(mesh('tooth2', new THREE.BoxGeometry(0.2, 0.1, 0.1), goldDark, [0.14, -0.56, 0]));

  if (withFace) {
    const white = mat('#F6FBFF', {emissive: '#A9E7FF', emissiveIntensity: 0.4, roughness: 0.2});
    const pupil = mat(DARK, {roughness: 0.2});
    const mouthMat = mat('#3A0F1A', {roughness: 0.5});
    for (const side of [-1, 1]) {
      const eye = new THREE.Group();
      eye.name = side < 0 ? 'eyeL' : 'eyeR';
      eye.position.set(0.12 * side, 0.02, 0.38);
      eye.add(mesh(`eyeWhite${side}`, new THREE.SphereGeometry(1, 16, 16), white, [0, 0, 0], [0.11, 0.13, 0.08]));
      eye.add(mesh(`pupil${side}`, new THREE.SphereGeometry(1, 12, 12), pupil, [0, 0, 0.06], [0.055, 0.07, 0.05]));
      g.add(eye);
    }
    g.add(mesh('mouth', new THREE.SphereGeometry(1, 14, 14), mouthMat, [0, -0.18, 0.38], [0.09, 0.06, 0.07]));
  }
  return g;
}

function buildDoor() {
  const g = new THREE.Group();
  g.name = 'door';
  const wood = mat(WOOD, {roughness: 0.65});
  const doorMat = mat(DOOR, {roughness: 0.62});
  const gold = mat(GOLD, {metalness: 0.6, roughness: 0.3, emissive: GOLD, emissiveIntensity: 0.25});
  const dark = mat(DARK, {roughness: 0.4});

  g.add(mesh('frameL', new THREE.BoxGeometry(0.16, 2.7, 0.22), wood, [-0.82, 0, 0]));
  g.add(mesh('frameR', new THREE.BoxGeometry(0.16, 2.7, 0.22), wood, [0.82, 0, 0]));
  g.add(mesh('frameT', new THREE.BoxGeometry(1.8, 0.16, 0.22), wood, [0, 1.43, 0]));
  g.add(mesh('panel', new THREE.BoxGeometry(1.48, 2.6, 0.1), doorMat, [0, 0, 0]));
  // panel lines (2 kotak panel di permukaan pintu)
  const lineMat = mat('#CBBFAA', {roughness: 0.7});
  for (const cy of [0.55, -0.55]) {
    for (const [w, h] of [[0.95, 0.78]]) {
      g.add(mesh(`panelTop${cy}`, new THREE.BoxGeometry(w, 0.04, 0.02), lineMat, [0, cy + h / 2, 0.07]));
      g.add(mesh(`panelBot${cy}`, new THREE.BoxGeometry(w, 0.04, 0.02), lineMat, [0, cy - h / 2, 0.07]));
      g.add(mesh(`panelL${cy}`, new THREE.BoxGeometry(0.04, h, 0.02), lineMat, [-w / 2, cy, 0.07]));
      g.add(mesh(`panelR${cy}`, new THREE.BoxGeometry(0.04, h, 0.02), lineMat, [w / 2, cy, 0.07]));
    }
  }
  g.add(mesh('threshold', new THREE.BoxGeometry(1.8, 0.08, 0.36), mat(GOLD_DARK, {metalness: 0.35, roughness: 0.5}), [0, -1.38, 0.06]));
  g.add(mesh('lockPlate', new THREE.CylinderGeometry(0.15, 0.15, 0.06, 24), gold, [0.48, 0.05, 0.12], [1, 1, 1], [Math.PI / 2, 0, 0]));
  g.add(mesh('keyhole', new THREE.CylinderGeometry(0.04, 0.04, 0.08, 12), dark, [0.48, 0.05, 0.15], [1, 1, 1], [Math.PI / 2, 0, 0]));
  g.add(mesh('handle', new THREE.SphereGeometry(0.09, 16, 16), gold, [0.48, -0.18, 0.16]));
  // engsel
  for (const hy of [-0.9, 0.9]) g.add(mesh(`hinge${hy}`, new THREE.BoxGeometry(0.08, 0.22, 0.08), gold, [-0.74, hy, 0.08]));
  return g;
}

function buildRing() {
  const g = new THREE.Group();
  g.name = 'ring';
  g.add(
    mesh(
      'pulseRing',
      new THREE.TorusGeometry(1, 0.022, 10, 56),
      mat(GOLD, {emissive: GOLD, emissiveIntensity: 1.0, transparent: true, opacity: 0.5}),
    ),
  );
  return g;
}

function buildBase() {
  const g = new THREE.Group();
  g.name = 'base';
  const wood = mat(WOOD_LIGHT, {roughness: 0.6});
  const felt = mat('#7A2F2A', {roughness: 0.9});
  const gold = mat(GOLD, {metalness: 0.5, roughness: 0.35, emissive: GOLD, emissiveIntensity: 0.2});
  g.add(mesh('tray', new THREE.CylinderGeometry(0.62, 0.46, 0.16, 32), wood, [0, 0, 0]));
  g.add(mesh('trayRim', new THREE.TorusGeometry(0.62, 0.035, 10, 40), gold, [0, 0.08, 0], [1, 1, 1], [Math.PI / 2, 0, 0]));
  g.add(mesh('trayFelt', new THREE.CylinderGeometry(0.52, 0.52, 0.03, 32), felt, [0, 0.085, 0]));
  return g;
}

function buildRoom() {
  const g = new THREE.Group();
  g.name = 'room';
  const floorMat = mat(FLOOR, {roughness: 0.78});
  const grooveMat = mat('#6F4A2E', {roughness: 0.8});
  const wallMat = mat(WALL, {roughness: 0.88});
  const wood = mat(WOOD, {roughness: 0.62});
  const woodLight = mat(WOOD_LIGHT, {roughness: 0.62});
  const fabric = mat('#B44A3C', {roughness: 0.92});
  const gold = mat(GOLD, {metalness: 0.6, roughness: 0.32});
  const lampMat = mat('#FFE2A8', {emissive: '#FFD27A', emissiveIntensity: 1.2, roughness: 0.4});
  const glass = mat('#7ACCEC', {emissive: '#4AA9D4', emissiveIntensity: 0.35, roughness: 0.15, transparent: true, opacity: 0.85});

  // lantai + papan kayu (grooves) + dinding
  g.add(mesh('floor', new THREE.BoxGeometry(13, 0.18, 8), floorMat, [0, -2.02, 1.2]));
  for (let i = 0; i < 9; i++) {
    g.add(mesh(`plankGap${i}`, new THREE.BoxGeometry(13, 0.012, 0.03), grooveMat, [0, -1.925, -1.8 + i * 0.55]));
  }
  g.add(mesh('wallBack', new THREE.BoxGeometry(13, 4.8, 0.2), wallMat, [0, 0.38, -2.3]));
  g.add(mesh('wallRight', new THREE.BoxGeometry(0.2, 4.8, 8), wallMat, [4.4, 0.38, 1.2]));
  g.add(mesh('baseboard', new THREE.BoxGeometry(13, 0.24, 0.14), wood, [0, -1.86, -2.16]));
  g.add(mesh('rugBorder', new THREE.BoxGeometry(4.5, 0.04, 2.9), mat('#7A2F2A', {roughness: 0.9}), [0.5, -1.925, 0.6]));
  g.add(mesh('rug', new THREE.BoxGeometry(4.1, 0.045, 2.5), fabric, [0.5, -1.918, 0.6]));

  // jendela di dinding belakang (di atas konsol)
  const win = new THREE.Group();
  win.name = 'window';
  win.add(mesh('winFrameT', new THREE.BoxGeometry(1.7, 0.12, 0.14), wood, [0, 0.85, 0]));
  win.add(mesh('winFrameB', new THREE.BoxGeometry(1.7, 0.12, 0.14), wood, [0, -0.85, 0]));
  win.add(mesh('winFrameL', new THREE.BoxGeometry(0.12, 1.7, 0.14), wood, [-0.8, 0, 0]));
  win.add(mesh('winFrameR', new THREE.BoxGeometry(0.12, 1.7, 0.14), wood, [0.8, 0, 0]));
  win.add(mesh('winBarV', new THREE.BoxGeometry(0.07, 1.7, 0.08), wood, [0, 0, 0]));
  win.add(mesh('winBarH', new THREE.BoxGeometry(1.7, 0.07, 0.08), wood, [0, 0, 0]));
  win.add(mesh('winGlass', new THREE.BoxGeometry(1.5, 1.5, 0.04), glass, [0, 0, -0.02]));
  win.add(mesh('winSill', new THREE.BoxGeometry(1.9, 0.1, 0.3), woodLight, [0, -0.95, 0.14]));
  win.position.set(1.65, 0.85, -2.16);
  g.add(win);

  // meja konsol
  const table = new THREE.Group();
  table.name = 'console';
  table.add(mesh('tableTop', new THREE.BoxGeometry(3.0, 0.16, 1.25), woodLight, [0, 0.86, 0]));
  for (const [dx, dz] of [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]]) {
    table.add(mesh('tableLeg', new THREE.BoxGeometry(0.16, 0.9, 0.16), wood, [dx, 0.4, dz]));
  }
  table.add(mesh('tableDrawer', new THREE.BoxGeometry(1.4, 0.3, 0.06), wood, [0, 0.68, 0.63]));
  table.add(mesh('drawerKnob', new THREE.SphereGeometry(0.07, 12, 12), gold, [0, 0.68, 0.68]));
  table.add(mesh('bookA', new THREE.BoxGeometry(0.42, 0.1, 0.3), mat('#2E4057', {roughness: 0.7}), [-1.15, 0.98, 0.05]));
  table.add(mesh('bookB', new THREE.BoxGeometry(0.38, 0.08, 0.27), mat('#7A3E2A', {roughness: 0.7}), [-1.12, 1.07, 0.02], [1, 1, 1], [0, 0.2, 0]));
  table.position.set(1.65, -1.95, -1.6);
  g.add(table);

  // lampu meja
  const lamp = new THREE.Group();
  lamp.name = 'lamp';
  lamp.add(mesh('lampBase', new THREE.CylinderGeometry(0.18, 0.22, 0.08, 20), gold, [0, 0.05, 0]));
  lamp.add(mesh('lampStem', new THREE.CylinderGeometry(0.035, 0.035, 0.55, 10), gold, [0, 0.35, 0]));
  lamp.add(mesh('lampShade', new THREE.ConeGeometry(0.32, 0.36, 20, 1, true), lampMat, [0, 0.74, 0]));
  lamp.position.set(2.8, -1.02, -1.75);
  g.add(lamp);

  return g;
}

function buildCoat() {
  const g = new THREE.Group();
  g.name = 'coat';
  const cloth = mat('#35506B', {roughness: 0.9});
  const clothDark = mat('#243A52', {roughness: 0.9});
  const wood = mat(WOOD, {roughness: 0.6});
  const gold = mat(GOLD, {metalness: 0.6, roughness: 0.3});
  // papan gantungan + hook
  g.add(mesh('coatHookBoard', new THREE.BoxGeometry(0.16, 0.4, 0.06), wood, [0, 0.66, 0]));
  g.add(mesh('coatHook', new THREE.TorusGeometry(0.07, 0.022, 8, 16, Math.PI), gold, [0, 0.6, 0.06], [1, 1, 1], [0, 0, Math.PI]));
  // mantel
  g.add(mesh('coatBody', new THREE.BoxGeometry(0.72, 1.35, 0.22), cloth, [0, -0.12, 0]));
  g.add(mesh('coatShoulder', new THREE.BoxGeometry(0.95, 0.2, 0.26), cloth, [0, 0.5, 0]));
  g.add(mesh('coatCollar', new THREE.BoxGeometry(0.36, 0.2, 0.24), clothDark, [0, 0.64, 0]));
  for (const side of [-1, 1]) {
    g.add(mesh(`sleeve${side}`, new THREE.CylinderGeometry(0.12, 0.1, 1.0, 14), cloth, [0.48 * side, 0.05, 0], [1, 1, 1], [0, 0, -0.12 * side]));
    g.add(mesh(`cuff${side}`, new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14), clothDark, [0.55 * side, -0.46, 0]));
  }
  // saku + isi saku (celah gelap)
  g.add(mesh('pocketFlap', new THREE.BoxGeometry(0.3, 0.06, 0.24), clothDark, [0.18, -0.25, 0.01]));
  g.add(mesh('pocket', new THREE.BoxGeometry(0.24, 0.2, 0.23), clothDark, [0.18, -0.37, 0.01]));
  // tombol
  for (const by of [0.2, -0.05, -0.3]) g.add(mesh(`button${by}`, new THREE.SphereGeometry(0.035, 10, 10), gold, [0, by, 0.12]));
  return g;
}

function buildBag() {
  const g = new THREE.Group();
  g.name = 'bag';
  const leather = mat('#8C4A2F', {roughness: 0.62});
  const leatherDark = mat('#6B3621', {roughness: 0.65});
  const gold = mat(GOLD, {metalness: 0.6, roughness: 0.32});
  g.add(mesh('bagBody', new THREE.BoxGeometry(0.95, 1.05, 0.42), leather, [0, 0.55, 0]));
  g.add(mesh('bagFlap', new THREE.BoxGeometry(0.97, 0.38, 0.46), leatherDark, [0, 0.92, 0.01]));
  g.add(mesh('bagPocket', new THREE.BoxGeometry(0.55, 0.36, 0.08), leatherDark, [0, 0.28, 0.24]));
  g.add(mesh('bagClasp', new THREE.BoxGeometry(0.12, 0.1, 0.06), gold, [0, 0.72, 0.26]));
  g.add(mesh('bagHandle', new THREE.TorusGeometry(0.24, 0.035, 10, 24, Math.PI), leatherDark, [0, 1.12, 0], [1, 1, 1], [0, 0, 0]));
  g.add(mesh('bagStrapL', new THREE.BoxGeometry(0.07, 1.0, 0.06), leatherDark, [-0.32, 0.95, -0.2], [1, 1, 1], [0.1, 0, 0.08]));
  g.add(mesh('bagStrapR', new THREE.BoxGeometry(0.07, 1.0, 0.06), leatherDark, [0.32, 0.95, -0.2], [1, 1, 1], [0.1, 0, -0.08]));
  return g;
}

function buildHooks() {
  const g = new THREE.Group();
  g.name = 'hooks';
  const wood = mat(WOOD_LIGHT, {roughness: 0.62});
  const woodDark = mat(WOOD, {roughness: 0.62});
  const gold = mat(GOLD, {metalness: 0.6, roughness: 0.3, emissive: GOLD, emissiveIntensity: 0.15});
  // papan + lis
  g.add(mesh('hookBoard', new THREE.BoxGeometry(1.75, 0.42, 0.09), wood, [0, 0, 0]));
  g.add(mesh('hookBoardEdge', new THREE.BoxGeometry(1.83, 0.08, 0.12), woodDark, [0, 0.21, 0]));
  g.add(mesh('hookBoardEdgeB', new THREE.BoxGeometry(1.83, 0.08, 0.12), woodDark, [0, -0.21, 0]));
  [-0.6, -0.2, 0.2, 0.6].forEach((hx, i) => {
    g.add(mesh(`hookStem${i}`, new THREE.CylinderGeometry(0.028, 0.028, 0.18, 10), gold, [hx, 0.04, 0.12], [1, 1, 1], [Math.PI / 2, 0, 0]));
    g.add(mesh(`hookTip${i}`, new THREE.TorusGeometry(0.06, 0.026, 8, 16, Math.PI), gold, [hx, -0.01, 0.2], [1, 1, 1], [0, 0, 0.2]));
  });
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
      reject,
      {binary: true},
    );
  });

await exportScene(buildKey(false), 'key.glb');
await exportScene(buildKey(true), 'keychar.glb');
await exportScene(buildDoor(), 'door.glb');
await exportScene(buildRing(), 'ring.glb');
await exportScene(buildBase(), 'base.glb');
await exportScene(buildRoom(), 'room.glb');
await exportScene(buildCoat(), 'coat.glb');
await exportScene(buildBag(), 'bag.glb');
await exportScene(buildHooks(), 'hooks.glb');
console.log('Kunci 3D assets (detail) written to', OUT);
