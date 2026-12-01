// Parametric workbench island: one renderer, seven lab districts, an applied piece that rises when a district wakes.
import * as THREE from 'three';
import { LABS, roomEnv, makeRenderer, runLoop, fitRenderer, isPhone, reduceMotion } from './common.js';
import { BUILDERS, canopy, PAL, mat, bladeGeometry } from './props.js';
import { APPLIED } from './applied.js';

const hash = (n) => { const s = Math.sin(n * 127.1 + 1.3) * 43758.5453; return s - Math.floor(s); };
const tmp = new THREE.Object3D();
const ease = (x) => x * x * (3 - 2 * x);

export const LIGHTS = {
  noon:   { hemi: ['#fdf7e6', '#6b7a55', 1.25], sun: ['#fff1d6', 2.4], sunPos: [-8, 14, 6], env: 0.45, fog: '#e9ecdd', grass: ['#3f6b30', '#c3d470'] },
  golden: { hemi: ['#ffe9c9', '#6a5a3e', 0.85], sun: ['#ffb46e', 3.4], sunPos: [-16, 6.5, 4], env: 0.35, fog: '#f3dcc0', grass: ['#47682c', '#d9c96a'] },
  morning:{ hemi: ['#eef3f2', '#73806a', 1.35], sun: ['#fff8ec', 1.9], sunPos: [6, 12, 9], env: 0.5, fog: '#e6ebe6', grass: ['#3d6a3a', '#b8d27a'] },
  dusk:   { hemi: ['#aeb6d8', '#2e2e3c', 0.5], sun: ['#f0a08c', 0.9], sunPos: [14, 3.5, -6], env: 0.16, fog: '#cfc9d2', grass: ['#2f4f32', '#8fa864'], lamps: true },
  crisp:  { hemi: ['#ffffff', '#7d8a62', 1.15], sun: ['#ffffff', 2.9], sunPos: [-3, 18, 4], env: 0.55, fog: '#eef0e4', grass: ['#3b6a2e', '#cfe07a'] },
};

// ---------- island shapes: top outline, district spots, grass sampler ----------
function shapeSpec(kind) {
  if (kind === 'atoll') {
    const R = 8.4, r = 3.0, spots = LABS.map((_, i) => { const a = (i / 7) * Math.PI * 2 + 0.25; return [Math.cos(a) * 5.75, Math.sin(a) * 5.75]; });
    const outer = new THREE.Shape(); for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2, kk = 1 + 0.035 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9 + 1); outer[k ? 'lineTo' : 'moveTo'](Math.cos(a) * R * kk, Math.sin(a) * R * kk); }
    const hole = new THREE.Path(); for (let k = 0; k <= 64; k++) { const a = -(k / 64) * Math.PI * 2, kk = 1 + 0.06 * Math.sin(a * 3); hole[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * kk, Math.sin(a) * r * kk); }
    outer.holes.push(hole);
    return { shape: outer, R, spots, inside: (x, z) => { const d = Math.hypot(x, z); return d < R - 0.3 && d > r + 0.35; }, lagoon: r, soilScale: [1, 1], padR: 1.45, extentW: 2 * R, extentD: 2 * R };
  }
  if (kind === 'strip') {
    const A = 15.5, B = 4.6, spots = LABS.map((_, i) => [-12.6 + i * 4.2, (i % 2 ? 0.55 : -0.55)]);
    const s = new THREE.Shape(); for (let k = 0; k <= 120; k++) { const a = (k / 120) * Math.PI * 2, kk = 1 + 0.03 * Math.sin(a * 7) + 0.02 * Math.sin(a * 13 + 2); s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * A * kk, Math.sin(a) * B * kk); }
    return { shape: s, R: A, spots, inside: (x, z) => (x * x) / ((A - 0.4) ** 2) + (z * z) / ((B - 0.35) ** 2) < 1, soilScale: [A / 7.2, B / 7.2], padR: 1.55, extentW: 2 * A, extentD: 2 * B };
  }
  if (kind === 'hex') {
    const r = 2.75, spots = [[0, 0]]; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; spots.push([Math.cos(a) * r * Math.sqrt(3) * 1.06, Math.sin(a) * r * Math.sqrt(3) * 1.06]); }
    return { hex: true, tileR: r, spots, R: 8.2, inside: () => true, padR: 1.5, extentW: 17, extentD: 17 };
  }
  const R = 7.2, spots = [[0, 0]]; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; spots.push([Math.cos(a) * 4.3, Math.sin(a) * 4.3]); }
  const s = new THREE.Shape(); for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2, kk = 1 + 0.035 * Math.sin(a * 5) + 0.02 * Math.sin(a * 11 + 1); s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * R * kk, Math.sin(a) * R * kk); }
  return { shape: s, R, spots, inside: (x, z) => Math.hypot(x, z) < R - 0.3, soilScale: [1, 1], padR: 1.55, extentW: 2 * R, extentD: 2 * R };
}

function soilCone(R, seed = 1, h = 5.2) {
  const g = new THREE.ConeGeometry(R * 0.98, h, 28, 5, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), hh = hash(i * 1.7 + Math.round(y * 10) + seed); const k = 1 + (hh - 0.5) * 0.28 * (y < h / 2 - 0.1 ? 1 : 0.2); p.setXYZ(i, x * k, y + (hh - 0.5) * 0.35, z * k); }
  g.computeVertexNormals();
  const c = []; for (let i = 0; i < p.count; i++) { const col = new THREE.Color('#4f4438').lerp(new THREE.Color('#8b6b48'), THREE.MathUtils.clamp((p.getY(i) + h / 2) / h, 0, 1)); c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return g;
}

export function createHub(cfg) {
  const phone = isPhone();
  const L = LIGHTS[cfg.light || 'noon'];
  const canvas = cfg.canvas;
  const renderer = makeRenderer(canvas, { alpha: true }); renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(L.fog, 40, 90);
  roomEnv(renderer, (t) => { scene.environment = t; }); scene.environmentIntensity = L.env;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300);
  scene.add(new THREE.HemisphereLight(...L.hemi));
  const sun = new THREE.DirectionalLight(L.sun[0], L.sun[1]); sun.position.set(...L.sunPos); sun.castShadow = true;
  const sm = phone ? 1024 : 2048; sun.shadow.mapSize.set(sm, sm);
  const spec = shapeSpec(cfg.shape || 'disc');
  const ext = Math.max(spec.extentW, spec.extentD) / 2 + 1.5;
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 70 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  sun.position.multiplyScalar(ext / 8); scene.add(sun);

  const island = new THREE.Group(); scene.add(island);
  const grassTop = mat(PAL.grass, { roughness: 0.95 });
  const tiles = [];
  if (spec.hex) {
    // seven floating hex tiles: one shape, seven matrices
    const r = spec.tileR;
    const topGeo = new THREE.CylinderGeometry(r, r, 0.5, 6, 1).rotateY(Math.PI / 6);
    const tops = new THREE.InstancedMesh(topGeo, grassTop, 7);
    const soilG = soilCone(r * 1.0, 3, 3.6); soilG.rotateX(Math.PI);
    const soils = new THREE.InstancedMesh(soilG, mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), 7);
    const rims = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.16, 6, 1, true).rotateY(Math.PI / 6), mat('#6b4a2f', { side: THREE.DoubleSide }), 7);
    spec.spots.forEach(([x, z], i) => tiles.push({ x, z, base: -0.15 * hash(i * 3), y: 0 }));
    tops.receiveShadow = true; soils.castShadow = true;
    island.add(tops, soils, rims);
    spec.updateTiles = () => { tiles.forEach((t, i) => { tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1);
      tmp.position.set(t.x, t.y - 0.25, t.z); tmp.updateMatrix(); tops.setMatrixAt(i, tmp.matrix);
      tmp.position.set(t.x, t.y - 0.3, t.z); tmp.updateMatrix(); rims.setMatrixAt(i, tmp.matrix);
      tmp.position.set(t.x, t.y - 0.5 - 1.8, t.z); tmp.rotation.set(0, i, 0); tmp.updateMatrix(); soils.setMatrixAt(i, tmp.matrix); });
      tops.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = soils.instanceMatrix.needsUpdate = true; };
    const ap = r * Math.cos(Math.PI / 6) * 0.9; spec.inside = (x, z) => spec.spots.some(([sx, sz]) => { const dx = x - sx, dz = z - sz; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; if (dx * Math.cos(a) + dz * Math.sin(a) > ap) return false; } return true; });
    spec.updateTiles();
  } else {
    const topGeo = new THREE.ExtrudeGeometry(spec.shape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.12, bevelSegments: 1, curveSegments: 4 }).rotateX(Math.PI / 2);
    const top = new THREE.Mesh(topGeo, grassTop); top.position.y = 0; top.receiveShadow = true; top.castShadow = true;
    const rimGeo = new THREE.ExtrudeGeometry(spec.shape, { depth: 0.22, bevelEnabled: false }).rotateX(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, mat('#6b4a2f')); rim.position.y = -0.5; rim.scale.set(1.012, 1, 1.012);
    const soilG = soilCone(7.2, 1); soilG.rotateX(Math.PI);
    const soil = new THREE.Mesh(soilG, mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide }));
    soil.scale.set(spec.soilScale[0], 1, spec.soilScale[1]); soil.position.y = -0.7 - 2.6; soil.castShadow = true;
    island.add(top, rim, soil);
    if (spec.lagoon) {
      const wg = new THREE.CircleGeometry(spec.lagoon + 0.2, 48, 0).rotateX(-Math.PI / 2);
      const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: '#3f8fa3', roughness: 0.08, metalness: 0.1 })); water.position.y = -0.22; island.add(water);
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(spec.lagoon + 0.2, spec.lagoon * 0.6, 0.6, 32), mat('#c9b88e')); bed.position.y = -0.55; island.add(bed);
      // stepping stones across the lagoon, instanced
      const st = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 7), mat(PAL.stone), 9);
      for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.4, rr = 0.6 + (k % 3) * 0.75; tmp.position.set(Math.cos(a) * rr, -0.17, Math.sin(a) * rr); tmp.rotation.set(0, k, 0); tmp.updateMatrix(); st.setMatrixAt(k, tmp.matrix); }
      island.add(st);
    }
  }

  // ---------- districts: idea model on a pad, applied piece waiting under a plinth ----------
  const districts = [];
  const pads = new THREE.InstancedMesh(new THREE.CylinderGeometry(spec.padR, spec.padR + 0.1, 0.16, 28), mat(PAL.stone, { roughness: 0.9 }), 7);
  const plinths = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.85, 0.95, 1, 24).translate(0, -0.5, 0), mat(cfg.plinthColor || '#e8e1cf', { roughness: 0.6 }), 7);
  const order = cfg.order || LABS.map((l) => l.id);
  order.forEach((id, i) => {
    const lab = LABS.find((l) => l.id === id);
    const [x, z] = spec.spots[i];
    const pos = new THREE.Vector3(x, 0, z);
    const holder = new THREE.Group(); holder.position.copy(pos); island.add(holder);
    const model = BUILDERS[id](); const ms = (cfg.modelScale || 1.25);
    model.group.scale.setScalar(ms); model.group.position.y = 0.08;
    const face = cfg.faceCamera ? cfg.faceCamera(pos) : -Math.atan2(z, x) + Math.PI / 2 + 0.25;
    model.group.rotation.y = (x === 0 && z === 0) ? 0.35 : face;
    holder.add(model.group);
    let extra = null;
    if (id === 'soft' && cfg.canopy !== false) { extra = canopy(); extra.group.position.set(0.6, 0.08, 0.9); extra.group.scale.setScalar(0.8); holder.add(extra.group); model.group.position.add(new THREE.Vector3(-0.2, 0, -0.3)); }
    // where the applied piece rises: beside the pad, toward the viewer side
    const off = cfg.appliedOffset ? cfg.appliedOffset(pos, i) : new THREE.Vector3(0, 0, 1).multiplyScalar(spec.padR + 1.0);
    const aPos = pos.clone().add(off);
    const aHolder = new THREE.Group(); aHolder.position.copy(aPos); if (cfg.appliedFace) aHolder.rotation.y = cfg.appliedFace(pos, i); island.add(aHolder);
    const app = APPLIED[id](); const b = new THREE.Box3().setFromObject(app.group), sz = b.getSize(new THREE.Vector3());
    const as = (cfg.appliedSize || 1.45) / Math.max(sz.x, sz.z, sz.y * 0.9); app.group.scale.setScalar(as); app.group.position.y = 0.02;
    const aInner = new THREE.Group(); aInner.add(app.group); aHolder.add(aInner);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(spec.padR + 0.15, spec.padR + 0.15, 2.4, 16), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.0; hit.userData.idx = i; holder.add(hit);
    districts.push({ lab, holder, model, extra, app, aHolder, aInner, aPos, hit, pos, lift: 0, wake: 0, speed: 0.3, t: hash(i) * 10, at: 0 });
  });
  pads.receiveShadow = true; plinths.receiveShadow = true; plinths.castShadow = true; island.add(pads, plinths);

  // ---------- paths, grass, flowers, trees, rocks (instanced) ----------
  const avoid = (x, z) => districts.some((d) => Math.hypot(x - d.pos.x, z - d.pos.z) < spec.padR + 0.2 || Math.hypot(x - d.aPos.x, z - d.aPos.z) < 1.05);
  const yAt = (x, z) => { if (!spec.hex) return 0; let best = 0, bd = 1e9; tiles.forEach((t) => { const d = Math.hypot(x - t.x, z - t.z); if (d < bd) { bd = d; best = t; } }); return best; };
  const windU = { value: 0 };
  const windy = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.uTime = windU; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 root = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]); float ph = root.x * 0.7 + root.z * 0.45;
      transformed.x += position.y * position.y * (0.18 * sin(uTime * 1.7 + ph) + 0.08); transformed.z += position.y * position.y * 0.08 * sin(uTime * 1.3 + ph * 1.3);`); }; return m; };
  const area = spec.extentW * spec.extentD;
  const sample = (pad = 0) => { for (let k = 0; k < 40; k++) { const x = (Math.random() - 0.5) * spec.extentW, z = (Math.random() - 0.5) * spec.extentD; if (spec.inside(x, z) && !avoid(x, z) && (pad === 0 || spec.inside(x * (1 + pad / 8), z * (1 + pad / 8)))) return [x, z]; } return null; };
  const grassInst = [];
  {
    const N = Math.round((phone ? 5500 : 15000) * Math.min(1.6, area / 210));
    const grass = new THREE.InstancedMesh(bladeGeometry(), windy(mat(0xffffff, { side: THREE.DoubleSide, flatShading: false, roughness: 0.85 })), N);
    const c = new THREE.Color(), c0 = new THREE.Color(L.grass[0]), c1 = new THREE.Color(L.grass[1]); let n = 0;
    const tileOf = [];
    for (let k = 0; k < N * 3 && n < N; k++) { const p = sample(); if (!p) continue; const [x, z] = p;
      tmp.position.set(x, 0, z); tmp.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * 6.3, (Math.random() - 0.5) * 0.3); tmp.scale.set(1.3, 0.22 + Math.random() * 0.28, 1.3); tmp.updateMatrix();
      grass.setMatrixAt(n, tmp.matrix); grass.setColorAt(n, c.copy(c0).lerp(c1, Math.random() * 0.9)); if (spec.hex) tileOf.push(tiles.indexOf(yAt(x, z))); n++; }
    grass.count = n; grass.receiveShadow = true; island.add(grass); grassInst.push({ mesh: grass, tileOf });
    const F = Math.round((phone ? 300 : 700) * Math.min(1.6, area / 210));
    const flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0).scale(1, 0.5, 1).translate(0, 0.35, 0), windy(mat(0xffffff)), F); let m = 0;
    const fc = ['#ffffff', '#f2d16b', '#d7b8e6', '#f0efe6']; const ftile = [];
    for (let k = 0; k < F * 3 && m < F; k++) { const p = sample(); if (!p) continue; tmp.position.set(p[0], 0, p[1]); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.8 + Math.random() * 0.6); tmp.updateMatrix(); flowers.setMatrixAt(m, tmp.matrix); flowers.setColorAt(m, c.set(fc[m % 4])); if (spec.hex) ftile.push(tiles.indexOf(yAt(p[0], p[1]))); m++; }
    flowers.count = m; island.add(flowers); grassInst.push({ mesh: flowers, tileOf: ftile });
    // trees at the edges, away from the camera side
    const treeParts = [new THREE.CylinderGeometry(0.07, 0.1, 0.6, 6).translate(0, 0.3, 0), new THREE.ConeGeometry(0.55, 0.9, 7).translate(0, 0.9, 0), new THREE.ConeGeometry(0.42, 0.75, 7).translate(0, 1.3, 0), new THREE.ConeGeometry(0.3, 0.6, 7).translate(0, 1.65, 0)];
    const tcol = ['#6a4a32', '#2f5a3a', '#3a6a40', '#4f7d45'];
    const spots = []; const keep = cfg.treeKeep || ((x, z) => z < 2.2);
    for (let k = 0; spots.length < (cfg.trees ?? 46) && k < 3000; k++) { const x = (hash(k * 3.1) - 0.5) * spec.extentW, z = (hash(k * 5.3) - 0.5) * spec.extentD;
      if (!spec.inside(x, z) || avoid(x, z) || !keep(x, z)) continue; if (!spec.hex && spec.inside(x * 1.12, z * 1.12)) continue; spots.push([x, z, 0.45 + hash(k) * 0.45]); }
    const treeTile = spots.map(([x, z]) => tiles.indexOf(yAt(x, z)));
    treeParts.forEach((g, pi) => { const im = new THREE.InstancedMesh(g, mat(tcol[pi]), spots.length);
      spots.forEach(([x, z, s], i) => { tmp.position.set(x, 0, z); tmp.rotation.set(0, s * 9, 0); tmp.scale.setScalar(s); tmp.updateMatrix(); im.setMatrixAt(i, tmp.matrix); });
      im.castShadow = true; im.receiveShadow = true; island.add(im); grassInst.push({ mesh: im, tileOf: treeTile }); });
    tmp.scale.setScalar(1); tmp.rotation.set(0, 0, 0);
    // floating rocks around the island
    const fr = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.4, 0), mat('#7a5d40'), 10);
    for (let i = 0; i < 10; i++) { const a = i * 0.65 + 1, rx = spec.extentW / 2 + 1 + hash(i) * 2.2, rz = spec.extentD / 2 + 1 + hash(i) * 2.2; tmp.position.set(Math.cos(a) * rx, -1.5 - hash(i * 4) * 3, Math.sin(a) * rz); tmp.rotation.set(i, i * 2, 0); tmp.scale.setScalar(0.5 + hash(i * 9)); tmp.updateMatrix(); fr.setMatrixAt(i, tmp.matrix); }
    tmp.scale.setScalar(1); tmp.rotation.set(0, 0, 0); island.add(fr);
  }
  // paths between districts (instanced stepping stones)
  {
    const st = []; const ds = districts;
    const link = (a, b) => { const d = a.distanceTo(b), n = Math.floor(d / 0.42); for (let k = 0; k < n; k++) { const t = k / n; const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; if (!avoid(x, z) && spec.inside(x, z)) st.push([x + (hash(k + a.x) - 0.5) * 0.15, z + (hash(k + a.z) - 0.5) * 0.15, hash(k * 7 + b.x)]); } };
    for (let i = 0; i < ds.length - 1; i++) link(ds[i].pos, ds[i + 1].pos);
    if (cfg.shape !== 'strip') link(ds[ds.length - 1].pos, ds[cfg.shape === 'disc' || cfg.shape === 'hex' ? 1 : 0].pos);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 7), mat(PAL.stone, { roughness: 0.9 }), Math.max(1, st.length));
    st.forEach(([x, z, h], i) => { tmp.position.set(x, 0.02, z); tmp.rotation.set(0, h * 6, 0); tmp.scale.setScalar(0.8 + h * 0.5); tmp.updateMatrix(); im.setMatrixAt(i, tmp.matrix); });
    tmp.scale.setScalar(1); tmp.rotation.set(0, 0, 0); im.receiveShadow = true; im.count = st.length; if (!spec.hex) island.add(im);
  }
  // dusk: lanterns along the paths, one shape drawn many times
  let lanterns = null, wakeLight = null;
  if (L.lamps) {
    const pts = []; districts.forEach((d, i) => { for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + i; const x = d.pos.x + Math.cos(a) * (spec.padR + 0.35), z = d.pos.z + Math.sin(a) * (spec.padR + 0.35); if (spec.inside(x, z) && Math.hypot(x - d.aPos.x, z - d.aPos.z) > 1.2) pts.push([x, z, i]); } });
    const post = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6).translate(0, 0.45, 0), mat(PAL.ink), pts.length);
    lanterns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 1).translate(0, 0.95, 0), new THREE.MeshStandardMaterial({ color: '#ffd889', emissive: '#ffa63d', emissiveIntensity: 2.2, toneMapped: false }), pts.length);
    pts.forEach(([x, z, i], k) => { tmp.position.set(x, yAt(x, z).y || 0, z); tmp.updateMatrix(); post.setMatrixAt(k, tmp.matrix); lanterns.setMatrixAt(k, tmp.matrix); });
    post.castShadow = true; island.add(post, lanterns);
    wakeLight = new THREE.PointLight('#ffd49a', 0, 7, 1.4); island.add(wakeLight);
  }
  // clouds: low-poly puffs, instanced
  if (cfg.clouds) {
    const n = 14, cl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: cfg.cloudColor || '#fffaf0', roughness: 1, flatShading: true, transparent: true, opacity: 0.92, fog: false }), n * 4);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + hash(i), r = ext + 18 + hash(i * 3) * 14, y = 6 + hash(i * 5) * 9;
      for (let k = 0; k < 4; k++) { tmp.position.set(Math.cos(a) * r + (k - 1.5) * 1.1, y + (k % 2) * 0.4, Math.sin(a) * r + hash(i + k) * 0.8); const s = 0.8 + hash(i * 7 + k) * 0.7; tmp.scale.set(s * 1.4, s * 0.55, s); tmp.updateMatrix(); cl.setMatrixAt(i * 4 + k, tmp.matrix); } }
    tmp.scale.setScalar(1); scene.add(cl);
  }

  // ---------- the red marker ----------
  const marker = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: PAL.red, roughness: 0.35 });
  if ((cfg.marker || 'pin') === 'pin') { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 20).rotateX(Math.PI), redMat); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), redMat); ball.position.y = 0.3; marker.add(cone, ball); cone.castShadow = true; }
  else { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.035, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: PAL.red })); marker.add(ring); marker.userData.ring = true; }
  island.add(marker);
  const markerPos = new THREE.Vector3(0, 3, 0);

  // ---------- state + camera ----------
  let active = -1; const listeners = [];
  const setActive = (i) => { if (i === active) return; active = i; districts.forEach((d, j) => { d.model.setActive(j === i); d.app.setActive(j === i); }); listeners.forEach((f) => f(i)); };
  const cam = { yaw: cfg.yaw ?? -0.35, pitch: 0.62, dist: 22, target: new THREE.Vector3(), userYaw: 0, focus: 0 };
  const curTarget = new THREE.Vector3(), curPos = new THREE.Vector3(); let first = true;
  const framing = () => { const f = (phone || innerWidth / innerHeight < 0.8) ? cfg.phoneCam : cfg.deskCam; cam.base = f; cam.pitch = f.pitch; cam.dist = f.dist; camera.fov = f.fov || 34; cam.target.set(...f.target); };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hits = districts.map((d) => d.hit);
  const pick = (x, y) => { const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(hits, false)[0]; return h ? h.object.userData.idx : -1; };
  const v = new THREE.Vector3();
  const project = (p) => { v.copy(p).applyMatrix4(island.matrixWorld).project(camera); const r = canvas.getBoundingClientRect(); return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height, v.z < 1]; };
  let dragging = false, lx = 0, ly = 0, moved = 0, touched = false;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; });
  addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointermove', (e) => {
    if (dragging && (e.buttons || e.pointerType !== 'mouse')) { const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy); if (cfg.drag !== false && (e.pointerType === 'mouse' || cfg.touchDrag)) { cam.userYaw -= dx * 0.005; cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.003, 0.25, 1.2); } lx = e.clientX; ly = e.clientY; touched = true; return; }
    if (e.pointerType === 'mouse') { const i = pick(e.clientX, e.clientY); canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; if (i >= 0) { touched = true; setActive(i); } }
  });
  canvas.addEventListener('click', (e) => { if (moved > 6) return; const i = pick(e.clientX, e.clientY); if (i < 0) return; touched = true; cfg.onPick ? cfg.onPick(i, e) : setActive(i); });
  const onResize = () => { fitRenderer(renderer, camera, canvas.parentElement); framing(); scene.fog.near = cam.dist - 6; scene.fog.far = cam.dist + 50; };
  addEventListener('resize', onResize); onResize();
  if (cfg.tour !== false) { let k = 0; setInterval(() => { if (!touched && !reduceMotion) { k = (k + 1) % 7; setActive(k); } }, cfg.tourMs || 4200); }

  const hub = { districts, setActive, get active() { return active; }, onActive: (f) => listeners.push(f), project, pick, camera, renderer, scene, island, phone, touch: () => { touched = true; }, cam, spec };
  runLoop(renderer, (t, dt) => {
    windU.value = t;
    const k6 = reduceMotion ? 1 : Math.min(1, dt * 6 || 1), k3 = reduceMotion ? 1 : Math.min(1, dt * 3 || 1);
    // camera: optional focus on the active district, optional turn to bring it to the front
    const base = cam.base; let yaw = cam.yaw + cam.userYaw; if (!touched && !reduceMotion && !cfg.noDrift) yaw += 0.2 * Math.sin(t * 0.08);
    const A = active >= 0 ? districts[active] : null;
    if (A && cfg.turnToActive) { const want = Math.atan2(A.pos.x, A.pos.z) + (cfg.turnOffset || 0); let dy = want - (cam.turnYaw ?? want); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.turnYaw = (cam.turnYaw ?? want) + dy * k3 * 0.6; yaw = cam.turnYaw + cam.userYaw; }
    const focusAmt = A && cfg.focus ? (typeof cfg.focus === 'number' ? cfg.focus : 1) : 0;
    cam.focus += (focusAmt - cam.focus) * k3;
    const tgt = v.copy(cam.target); if (A && cfg.focus) { const fp = A.pos.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0); tgt.lerp(fp.add(new THREE.Vector3(...(cfg.focusOffset || [0, 0, 0]))), cam.focus); }
    if (base.shift) { tgt.x += Math.cos(yaw) * base.shift; tgt.z -= Math.sin(yaw) * base.shift; }
    const dist = cam.dist * (1 - cam.focus * (cfg.focusZoom || 0));
    const pos = new THREE.Vector3(tgt.x + Math.sin(yaw) * Math.cos(cam.pitch) * dist, tgt.y + Math.sin(cam.pitch) * dist, tgt.z + Math.cos(yaw) * Math.cos(cam.pitch) * dist);
    if (first || reduceMotion) { curTarget.copy(tgt); curPos.copy(pos); first = false; } else { curTarget.lerp(tgt, k3); curPos.lerp(pos, k3); }
    camera.position.copy(curPos); camera.lookAt(curTarget);
    island.position.y = reduceMotion ? 0 : Math.sin(t * 0.5) * 0.12;
    districts.forEach((d, i) => {
      const on = i === active;
      d.lift += ((on ? (cfg.lift ?? 0.35) : 0) - d.lift) * k6;
      d.wake += ((on ? 1 : 0) - d.wake) * (reduceMotion ? 1 : Math.min(1, dt * (cfg.wakeRate || 2.2) || 1));
      if (!on && d.wake < 0.02) d.wake = 0;
      d.speed += ((on ? 1.3 : 0.25) - d.speed) * k3; d.t += dt * d.speed; d.at += dt * d.wake;
      if (spec.hex) { tiles[i].y = tiles[i].base + d.lift; d.holder.position.y = tiles[i].y; d.aHolder.position.y = tiles[i].y; }
      else d.holder.position.y = d.lift;
      d.model.update(reduceMotion ? 1.2 : d.t); if (d.extra) d.extra.update(reduceMotion ? 1 : d.t);
      // applied piece: rises through its plinth (or springs up) as the district wakes
      const w = ease(Math.min(1, d.wake * 1.02));
      if ((cfg.wakeMode || 'rise') === 'build') { const s = w < 0.001 ? 0.0001 : w * (1 + 0.12 * Math.sin(w * Math.PI)); d.aInner.scale.setScalar(s); d.aInner.rotation.y = (1 - w) * 2.5; d.aInner.position.y = 0.12; }
      else { d.aInner.scale.setScalar(Math.max(0.0001, 0.3 + 0.7 * w)); d.aInner.position.y = -1.6 * (1 - w) + 0.12 * w; }
      d.aInner.visible = d.wake > 0.02;
      d.app.update(reduceMotion ? 1.2 : d.at);
      tmp.position.set(d.aPos.x, (spec.hex ? tiles[i].y : 0) + 0.04 + 0.1 * w - (cfg.plinthSink ?? 0.35) * (1 - w), d.aPos.z); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 0.04 + 0.12 * w, 1); if (d.wake < 0.02) tmp.scale.setScalar(0.0001); tmp.updateMatrix(); tmp.position.y += 0; plinths.setMatrixAt(i, tmp.matrix);
      tmp.position.set(d.pos.x, (spec.hex ? tiles[i].y : 0), d.pos.z); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); pads.setMatrixAt(i, tmp.matrix);
    });
    plinths.instanceMatrix.needsUpdate = true; pads.instanceMatrix.needsUpdate = true;
    if (spec.hex) { spec.updateTiles(); grassInst.forEach(({ mesh, tileOf }) => { if (!mesh.userData.base) { mesh.userData.base = mesh.instanceMatrix.array.slice(); } const a = mesh.instanceMatrix.array, b0 = mesh.userData.base; for (let k = 0; k < mesh.count; k++) { const ti = tileOf[k]; a[k * 16 + 13] = b0[k * 16 + 13] + (ti >= 0 ? tiles[ti].y : 0); } mesh.instanceMatrix.needsUpdate = true; }); }
    if (A) {
      const ty = spec.hex ? tiles[active].y : A.lift;
      if (marker.userData.ring) { markerPos.lerp(v.set(A.aPos.x, ty + 0.25, A.aPos.z), k6); marker.position.copy(markerPos); marker.scale.setScalar(1 + 0.05 * Math.sin(t * 4)); }
      else { markerPos.lerp(v.set(A.pos.x, 2.7 + ty, A.pos.z), k6); marker.position.set(markerPos.x, markerPos.y + Math.sin(t * 3) * 0.12, markerPos.z); marker.rotation.y = t * 1.5; }
      marker.visible = true;
      if (wakeLight) { wakeLight.position.set(A.pos.x, ty + 2.2, A.pos.z); wakeLight.intensity += (9 - wakeLight.intensity) * k3; }
    } else marker.visible = false;
    cfg.onFrame && cfg.onFrame(t, dt, hub);
    renderer.render(scene, camera);
  });
  const qLab = new URLSearchParams(location.search).get('lab'); if (qLab !== null) setTimeout(() => { touched = true; setActive(+qLab); }, 0);
  return hub;
}
