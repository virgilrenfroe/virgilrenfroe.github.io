// One small working model per lab. Each returns { group, update(t, speed), setActive(on), radius }.
// Repeated parts are InstancedMesh. Red appears only on the active model's "thing to watch".
import * as THREE from 'three';

const C = (h) => new THREE.Color(h);
export const PAL = {
  red: C('#d01212'), ink: C('#1a1f1a'), paper: C('#f4f1e8'), cream: C('#efe9da'),
  brass: C('#c9a45a'), steel: C('#9aa3a6'), iron: C('#4a5054'), wood: C('#a8784c'), woodDark: C('#6e4a2e'),
  water: C('#3f8fa3'), waterDeep: C('#24566b'), stone: C('#b9b1a1'), stoneDark: C('#857d70'),
  glass: C('#cfe6ea'), lamp: C('#ffe7a8'), sodium: C('#cdd3cf'), chlorine: C('#7fae7a'),
  canvas: C('#e8dfc8'), grass: C('#5f8a3c'), grassTip: C('#b9d06a'), slate: C('#5d6870'), terracotta: C('#b8674a'),
};
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, flatShading: true, ...o });
const shadow = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const tmp = new THREE.Object3D();
const redSwap = (material, offColor) => (on) => material.color.copy(on ? PAL.red : offColor);

// ---------------- Machines: three meshing gears, teeth instanced ----------------
export function gears() {
  const group = new THREE.Group();
  const m = 0.085, thick = 0.16;
  const specs = [{ N: 24, c: PAL.brass }, { N: 12, c: PAL.steel, red: true }, { N: 18, c: PAL.brass }];
  const toothGeo = new THREE.BoxGeometry(m * 2.1, thick, m * 1.45);
  const gearObjs = [];
  specs.forEach((s) => {
    const r = (m * s.N) / 2;
    const g = new THREE.Group();
    const material = mat(s.c, { metalness: 0.55, roughness: 0.38 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r - m * 0.9, r - m * 0.9, thick, Math.max(24, s.N * 2)), material);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, thick * 1.6, 16), mat(PAL.iron, { metalness: 0.6, roughness: 0.4 }));
    const teeth = new THREE.InstancedMesh(toothGeo, material, s.N);
    for (let k = 0; k < s.N; k++) {
      const a = (k / s.N) * Math.PI * 2;
      tmp.position.set(Math.cos(a) * (r + m * 0.05), 0, Math.sin(a) * (r + m * 0.05));
      tmp.rotation.set(0, -a, 0); tmp.updateMatrix(); teeth.setMatrixAt(k, tmp.matrix);
    }
    // spokes as cut-outs are faked by four dark windows
    const win = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, thick * 1.02, 12), mat(PAL.iron, { metalness: 0.3 }), s.N >= 18 ? 5 : 0);
    for (let k = 0; k < win.count; k++) { const a = (k / win.count) * Math.PI * 2; tmp.position.set(Math.cos(a) * r * 0.55, 0, Math.sin(a) * r * 0.55); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); win.setMatrixAt(k, tmp.matrix); }
    g.add(body, hub, teeth, win);
    gearObjs.push({ g, r, N: s.N, material, off: s.c, red: !!s.red });
    group.add(g);
  });
  // layout: gear0 at origin, gear1 at angle phi1 from gear0, gear2 meshes gear0 at phi2
  const place = [[null, 0], [0, 0.0], [0, 2.35]];
  gearObjs[0].pos = new THREE.Vector3(0, 0, 0);
  for (let i = 1; i < 3; i++) {
    const [p, phi] = place[i], a = gearObjs[p], b = gearObjs[i];
    const d = (m * (a.N + b.N)) / 2;
    b.parent = a; b.phi = phi;
    b.pos = a.pos.clone().add(new THREE.Vector3(Math.cos(phi) * d, 0, Math.sin(phi) * d));
  }
  gearObjs.forEach((o) => o.g.position.copy(o.pos).setY(thick / 2 + 0.06));
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 1.9), mat(PAL.woodDark));
  plate.position.set(0.25, 0.03, 0.25); group.add(plate);
  // axle pins
  const pins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), mat(PAL.iron, { metalness: 0.7, roughness: 0.3 }), 3);
  gearObjs.forEach((o, i) => { tmp.position.copy(o.pos).setY(0.2); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); pins.setMatrixAt(i, tmp.matrix); });
  group.add(pins);
  group.position.set(-0.25, 0, -0.25);
  shadow(group);
  const update = (t) => {
    const th = [t * 0.6];
    for (let i = 1; i < 3; i++) { const o = gearObjs[i], P = o.parent; th[i] = o.phi + Math.PI + Math.PI / o.N - (P.N / o.N) * (th[0] - o.phi); }
    gearObjs.forEach((o, i) => { o.g.rotation.y = -th[i]; });
  };
  const red = gearObjs.find((o) => o.red);
  return { group, update, setActive: redSwap(red.material, red.off), radius: 1.3 };
}

// ---------------- Physics: pendulum wave, bobs + strings instanced ----------------
export function pendulums() {
  const group = new THREE.Group();
  const n = 9, span = 1.8, top = 1.55, mid = 4;
  const frameMat = mat(PAL.woodDark);
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, top + 0.05, 0.08), frameMat, 4);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz], i) => { tmp.position.set(sx * (span / 2 + 0.12), (top + 0.05) / 2, sz * 0.32); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); posts.setMatrixAt(i, tmp.matrix); });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(span + 0.4, 0.07, 0.07), frameMat); bar.position.set(0, top, 0);
  const bars2 = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.72), frameMat, 2);
  [-1, 1].forEach((sx, i) => { tmp.position.set(sx * (span / 2 + 0.12), top, 0); tmp.updateMatrix(); bars2.setMatrixAt(i, tmp.matrix); });
  const base = new THREE.Mesh(new THREE.BoxGeometry(span + 0.5, 0.06, 0.9), mat(PAL.wood)); base.position.y = 0.03;
  const bobMat = mat(0xffffff, { metalness: 0.5, roughness: 0.3, flatShading: false });
  const bobs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 16, 12), bobMat, n);
  const strings = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4).translate(0, -0.5, 0), mat(PAL.ink), n);
  const L = [], w = [];
  for (let i = 0; i < n; i++) { w[i] = (2 * Math.PI * (10 + i)) / 30; }
  const wmin = w[0];
  for (let i = 0; i < n; i++) L[i] = 1.25 * (wmin * wmin) / (w[i] * w[i]);
  for (let i = 0; i < n; i++) bobs.setColorAt(i, PAL.steel);
  group.add(posts, bar, bars2, base, bobs, strings);
  shadow(group);
  const update = (t) => {
    for (let i = 0; i < n; i++) {
      const x = -span / 2 + (i / (n - 1)) * span;
      const ang = 0.5 * Math.cos(w[i] * t * 2.0);
      tmp.position.set(x, top, 0); tmp.rotation.set(ang, 0, 0); tmp.scale.set(1, L[i], 1); tmp.updateMatrix(); strings.setMatrixAt(i, tmp.matrix);
      tmp.scale.set(1, 1, 1);
      tmp.position.set(x, top - Math.cos(ang) * L[i], Math.sin(ang) * L[i]); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); bobs.setMatrixAt(i, tmp.matrix);
    }
    bobs.instanceMatrix.needsUpdate = true; strings.instanceMatrix.needsUpdate = true;
  };
  const setActive = (on) => { bobs.setColorAt(mid, on ? PAL.red : PAL.steel); bobs.instanceColor.needsUpdate = true; };
  update(0);
  return { group, update, setActive, radius: 1.2 };
}

// ---------------- Light: optical bench, rays instanced ----------------
export function lightBench() {
  const group = new THREE.Group();
  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.16), mat(PAL.iron, { metalness: 0.6, roughness: 0.35 })); rail.position.y = 0.04;
  const feet = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.05, 0.5), mat(PAL.iron), 2);
  [-1.05, 1.05].forEach((x, i) => { tmp.position.set(x, 0.025, 0); tmp.updateMatrix(); feet.setMatrixAt(i, tmp.matrix); });
  const H = 0.55;
  const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.28), mat(PAL.ink)); lampBox.position.set(-1.1, H, 0);
  const lampFace = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.24), new THREE.MeshBasicMaterial({ color: PAL.lamp })); lampFace.rotation.y = Math.PI / 2; lampFace.position.set(-0.985, H, 0);
  const stands = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8).translate(0, 0.5, 0), mat(PAL.steel, { metalness: 0.7, roughness: 0.3 }), 3);
  const lensGeo = new THREE.SphereGeometry(0.26, 32, 16).scale(0.16, 1, 1);
  const lens = new THREE.Mesh(lensGeo, new THREE.MeshPhysicalMaterial({ color: PAL.glass, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.5, clearcoat: 1, flatShading: false }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.018, 8, 40), mat(PAL.ink, { metalness: 0.4 })); ring.rotation.y = Math.PI / 2;
  const lensG = new THREE.Group(); lensG.add(lens, ring);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.6, 0.6), mat(PAL.paper, { flatShading: false, roughness: 0.9 })); screen.position.set(1.08, H, 0);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: PAL.lamp, transparent: true, opacity: 0.85 })); spot.rotation.y = -Math.PI / 2; spot.position.set(1.06, H, 0);
  const focus = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: PAL.ink }));
  const nRay = 7, rays = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5).translate(0, 0.5, 0).rotateZ(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: PAL.lamp }), nRay * 2);
  group.add(rail, feet, lampBox, lampFace, stands, lensG, screen, spot, focus, rays);
  shadow(group); rays.castShadow = false; spot.castShadow = false; lens.castShadow = false;
  const f = 0.55, a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
  const seg = (i, p0, p1) => { d.subVectors(p1, p0); const len = d.length(); q.setFromUnitVectors(X, d.normalize()); tmp.position.copy(p0); tmp.quaternion.copy(q); tmp.scale.set(len, 1, 1); tmp.updateMatrix(); rays.setMatrixAt(i, tmp.matrix); tmp.scale.set(1, 1, 1); tmp.quaternion.identity(); };
  const update = (t) => {
    const xl = -0.25 + 0.22 * Math.sin(t * 0.7);
    lensG.position.set(xl, H, 0);
    [[-1.1, 0], [xl, 1], [1.08, 2]].forEach(([x, k]) => { tmp.position.set(x, 0.08, 0); tmp.scale.set(1, H - 0.12, 1); tmp.updateMatrix(); stands.setMatrixAt(k, tmp.matrix); tmp.scale.set(1, 1, 1); });
    stands.instanceMatrix.needsUpdate = true;
    const fx = xl + f; focus.position.set(fx, H, 0);
    let maxR = 0;
    for (let i = 0; i < nRay; i++) {
      const ang = (i / nRay) * Math.PI * 2, r = i === 0 ? 0 : 0.17;
      const y = Math.cos(ang) * r, z = Math.sin(ang) * r;
      a.set(-0.98, H + y, z); b.set(xl, H + y, z); seg(i * 2, a, b);
      const sx = 1.06, k = (sx - xl) / f; // param along to screen: at focus k=1
      const e = new THREE.Vector3(sx, H + y * (1 - k), z * (1 - k)); seg(i * 2 + 1, b, e);
      maxR = Math.max(maxR, Math.abs(r * (1 - k)));
    }
    rays.instanceMatrix.needsUpdate = true;
    const s = Math.max(0.02, maxR); spot.scale.set(s, s, 1);
  };
  update(0);
  const setActive = (on) => focus.material.color.copy(on ? PAL.red : PAL.ink);
  group.position.y = 0; return { group, update, setActive, radius: 1.3 };
}

// ---------------- Atoms: salt crystal, atoms and bonds instanced ----------------
export function lattice() {
  const group = new THREE.Group(), inner = new THREE.Group();
  const n = 4, s = 0.34, off = ((n - 1) * s) / 2;
  const big = [], small = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) ((i + j + k) % 2 ? small : big).push([i * s - off, j * s - off, k * s - off]);
  const naMat = mat(0xffffff, { flatShading: false, roughness: 0.35 }), clMat = mat(PAL.chlorine, { flatShading: false, roughness: 0.4 });
  const cl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 18, 12), clMat, big.length);
  const na = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 14, 10), naMat, small.length);
  big.forEach((p, i) => { tmp.position.set(...p); tmp.updateMatrix(); cl.setMatrixAt(i, tmp.matrix); });
  small.forEach((p, i) => { tmp.position.set(...p); tmp.updateMatrix(); na.setMatrixAt(i, tmp.matrix); });
  const bonds = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n - 1; k++) { bonds.push([[k, i, j], 'x'], [[i, k, j], 'y'], [[i, j, k], 'z']); }
  const bond = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.014, s, 5), mat(PAL.ink, { roughness: 0.5 }), bonds.length);
  bonds.forEach(([[a, b, c], ax], i) => {
    tmp.position.set(a * s - off, b * s - off, c * s - off);
    if (ax === 'x') { tmp.position.x += s / 2; tmp.rotation.set(0, 0, Math.PI / 2); }
    if (ax === 'y') { tmp.position.y += s / 2; tmp.rotation.set(0, 0, 0); }
    if (ax === 'z') { tmp.position.z += s / 2; tmp.rotation.set(Math.PI / 2, 0, 0); }
    tmp.updateMatrix(); bond.setMatrixAt(i, tmp.matrix);
  });
  tmp.rotation.set(0, 0, 0);
  const watchIdx = small.findIndex((p) => p[0] > 0 && p[1] > 0 && p[2] > 0);
  for (let i = 0; i < small.length; i++) na.setColorAt(i, PAL.sodium);
  inner.add(cl, na, bond); inner.position.y = off + 0.32; inner.rotation.set(0.35, 0.6, 0);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.1, 24), mat(PAL.woodDark)); stand.position.y = 0.05;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), mat(PAL.steel, { metalness: 0.7 })); rod.position.y = 0.25;
  group.add(stand, rod, inner); shadow(group);
  const update = (t) => {
    inner.rotation.y = 0.6 + t * 0.25;
    const p = small[watchIdx], j = 0.035 * Math.sin(t * 9);
    tmp.position.set(p[0] + j, p[1] - j * 0.6, p[2] + j * 0.4); tmp.updateMatrix(); na.setMatrixAt(watchIdx, tmp.matrix); na.instanceMatrix.needsUpdate = true;
  };
  const setActive = (on) => { na.setColorAt(watchIdx, on ? PAL.red : PAL.sodium); na.instanceColor.needsUpdate = true; };
  return { group, update, setActive, radius: 1.0 };
}

// ---------------- Soft matter: wave channel; the red float bobs in place ----------------
export function waterChannel() {
  const group = new THREE.Group();
  const Lx = 2.4, W = 0.7, D = 0.4;
  const wallMat = mat(PAL.stone);
  const walls = new THREE.InstancedMesh(new THREE.BoxGeometry(Lx + 0.2, D, 0.1), wallMat, 2);
  [-1, 1].forEach((s, i) => { tmp.position.set(0, D / 2, s * (W / 2 + 0.05)); tmp.updateMatrix(); walls.setMatrixAt(i, tmp.matrix); });
  const ends = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, D, W), wallMat, 2);
  [-1, 1].forEach((s, i) => { tmp.position.set(s * (Lx / 2 + 0.05), D / 2, 0); tmp.updateMatrix(); ends.setMatrixAt(i, tmp.matrix); });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(Lx, 0.04, W), mat(PAL.waterDeep)); floor.position.y = 0.02;
  // coping stones on top of the walls (instanced)
  const nc = 12, cope = new THREE.InstancedMesh(new THREE.BoxGeometry(Lx / nc - 0.015, 0.05, 0.16), mat(PAL.stoneDark), nc * 2);
  for (let i = 0; i < nc * 2; i++) { const s = i < nc ? -1 : 1, k = i % nc; tmp.position.set(-Lx / 2 + (k + 0.5) * (Lx / nc), D + 0.025, s * (W / 2 + 0.05)); tmp.updateMatrix(); cope.setMatrixAt(i, tmp.matrix); }
  const geo = new THREE.PlaneGeometry(Lx, W, 48, 6).rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(geo, mat(PAL.water, { roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.92 }));
  water.position.y = D * 0.62;
  const floatMat = mat(0xffffff, { flatShading: false, roughness: 0.4 });
  const nf = 5, floats = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 14, 10), floatMat, nf);
  for (let i = 0; i < nf; i++) floats.setColorAt(i, PAL.paper);
  const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, W - 0.06), mat(PAL.ink)); 
  group.add(walls, ends, floor, cope, water, floats, paddle); shadow(group); water.castShadow = false;
  const A = 0.045, k = 6.0, w = 3.2, base = geo.attributes.position.array.slice();
  const fx = [-0.8, -0.4, 0, 0.4, 0.8];
  const update = (t) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setY(i, A * Math.sin(k * x - w * t) * (0.6 + 0.4 * Math.min(1, (x + Lx / 2) / 0.6))); }
    p.needsUpdate = true; geo.computeVertexNormals();
    fx.forEach((x, i) => { tmp.position.set(x, D * 0.62 + A * Math.sin(k * x - w * t) * 0.95 + 0.02, 0); tmp.updateMatrix(); floats.setMatrixAt(i, tmp.matrix); });
    floats.instanceMatrix.needsUpdate = true;
    paddle.position.set(-Lx / 2 + 0.06 + 0.04 * Math.sin(-w * t + k * (-Lx / 2)), D * 0.6, 0);
  };
  const setActive = (on) => { floats.setColorAt(2, on ? PAL.red : PAL.paper); floats.instanceColor.needsUpdate = true; };
  update(0);
  return { group, update, setActive, radius: 1.3 };
}

// ---------------- Soft matter extra: cloth canopy on four posts ----------------
export function canopy() {
  const group = new THREE.Group();
  const S = 1.2, H = 0.9;
  const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.035, H, 8).translate(0, H / 2, 0), mat(PAL.woodDark), 4);
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  corners.forEach(([x, z], i) => { tmp.position.set(x * S / 2, 0, z * S / 2); tmp.updateMatrix(); posts.setMatrixAt(i, tmp.matrix); });
  const geo = new THREE.PlaneGeometry(S, S, 18, 18).rotateX(-Math.PI / 2);
  const cloth = new THREE.Mesh(geo, mat(PAL.canvas, { side: THREE.DoubleSide, roughness: 0.95 }));
  cloth.position.y = H;
  group.add(posts, cloth); shadow(group);
  const base = geo.attributes.position.array.slice();
  const update = (t) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2], u = 1 - Math.pow(2 * x / S, 2), v = 1 - Math.pow(2 * z / S, 2);
      const sag = -0.16 * u * v, rip = 0.025 * u * v * Math.sin(5 * x + 3 * t) * Math.cos(4 * z - 2 * t);
      p.setY(i, sag + rip);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  update(0);
  return { group, update, setActive: () => {}, radius: 0.9 };
}

// ---------------- Surfaces: tile field, roughness steps by column ----------------
export function tiles() {
  const group = new THREE.Group();
  const n = 5, s = 0.36, gap = 0.04, off = ((n - 1) * (s + gap)) / 2;
  const rough = [0.04, 0.22, 0.42, 0.66, 0.95];
  const rowCol = [PAL.slate, PAL.terracotta, PAL.cream, PAL.iron, PAL.stone];
  const geo = new THREE.BoxGeometry(s, 0.05, s);
  rough.forEach((r, c) => {
    const im = new THREE.InstancedMesh(geo, mat(0xffffff, { roughness: r, metalness: c === 0 ? 0.0 : 0.1, flatShading: false }), n);
    for (let row = 0; row < n; row++) { tmp.position.set(c * (s + gap) - off, 0.09, row * (s + gap) - off); tmp.updateMatrix(); im.setMatrixAt(row, tmp.matrix); im.setColorAt(row, rowCol[row]); }
    group.add(im);
  });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(n * (s + gap) + 0.1, 0.06, n * (s + gap) + 0.1), mat(PAL.ink)); bed.position.y = 0.03;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.05 }));
  // red frame marks the wet tile (column 0, row 2)
  const fm = mat(PAL.ink); const frame = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), fm, 4);
  const fs = s + 0.035, ft = 0.025;
  [[0, -fs / 2, fs + ft, ft], [0, fs / 2, fs + ft, ft], [-fs / 2, 0, ft, fs], [fs / 2, 0, ft, fs]].forEach(([x, z, w, d], i) => { tmp.position.set(-off + x, 0.125, z); tmp.scale.set(w, 0.02, d); tmp.updateMatrix(); frame.setMatrixAt(i, tmp.matrix); });
  tmp.scale.set(1, 1, 1);
  group.add(bed, ball, frame); shadow(group);
  const update = (t) => { const x = Math.sin(t * 0.5) * off; ball.position.set(x, 0.115 + 0.13, off * 0.5 * Math.cos(t * 0.35)); ball.rotation.z = -x / 0.13; };
  update(0);
  return { group, update, setActive: redSwap(fm, PAL.ink), radius: 1.2 };
}

// ---------------- Geometry: drafting table, instanced meadow tuft, sheared cube ----------------
export function bladeGeometry() {
  const seg = 3, w = 0.05, pos = [], idx = [];
  for (let j = 0; j <= seg; j++) { const t = j / seg, h = (w / 2) * (1 - t); if (j < seg) pos.push(-h, t, 0.1 * t * t, h, t, 0.1 * t * t); else pos.push(0, t, 0.1 * t * t); }
  for (let j = 0; j < seg - 1; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const a = (seg - 1) * 2; idx.push(a, a + 1, a + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function draftingTable() {
  const group = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 1.3), mat(PAL.wood)); top.position.y = 0.62;
  const paper = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.01, 1.05), mat(PAL.paper, { flatShading: false, roughness: 0.95 })); paper.position.y = 0.66;
  const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.6, 0.07), mat(PAL.woodDark), 4);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z], i) => { tmp.position.set(x * 0.85, 0.3, z * 0.55); tmp.updateMatrix(); legs.setMatrixAt(i, tmp.matrix); });
  // grid lines instanced (thin boxes)
  const gl = 15, grid = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.002, 0.006), new THREE.MeshBasicMaterial({ color: 0x9fb4b0 }), gl * 2);
  for (let i = 0; i < gl; i++) { tmp.position.set(0, 0.667, -0.49 + i * 0.07); tmp.scale.set(1.56, 1, 1); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); grid.setMatrixAt(i, tmp.matrix);
    tmp.position.set(-0.77 + i * 0.11, 0.667, 0); tmp.scale.set(1.0, 1, 1); tmp.rotation.set(0, Math.PI / 2, 0); tmp.updateMatrix(); grid.setMatrixAt(gl + i, tmp.matrix); }
  tmp.scale.set(1, 1, 1); tmp.rotation.set(0, 0, 0);
  // meadow tuft: instanced grass on a little disc (the live applied piece)
  const nb = 900, blades = new THREE.InstancedMesh(bladeGeometry(), mat(0xffffff, { side: THREE.DoubleSide, flatShading: false, roughness: 0.8 }), nb);
  const c = new THREE.Color();
  for (let i = 0; i < nb; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.34;
    tmp.position.set(0.48 + Math.cos(a) * r, 0.7, 0.12 + Math.sin(a) * r); tmp.rotation.set((Math.random() - 0.5) * 0.4, Math.random() * 6.3, (Math.random() - 0.5) * 0.4);
    const h = 0.1 + Math.random() * 0.12; tmp.scale.set(1, h, 1); tmp.updateMatrix(); blades.setMatrixAt(i, tmp.matrix);
    blades.setColorAt(i, c.copy(PAL.grass).lerp(PAL.grassTip, Math.random()));
  }
  tmp.scale.set(1, 1, 1); tmp.rotation.set(0, 0, 0);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.06, 20), mat(PAL.woodDark)); disc.position.set(0.48, 0.69, 0.12);
  // the transformed cube with its basis arrows
  const cubeG = new THREE.Group(); cubeG.position.set(-0.4, 0.67, 0);
  const cube = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.4, 0.4, 0.4).translate(0.2, 0.2, 0.2)), new THREE.LineBasicMaterial({ color: PAL.ink }));
  const ghost = new THREE.LineSegments(cube.geometry, new THREE.LineBasicMaterial({ color: 0x8a948a, transparent: true, opacity: 0.5 }));
  const arrow = (color, dir) => { const g = new THREE.Group(), m = mat(color, { flatShading: false });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8).translate(0, 0.25, 0), m), hd = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 12).translate(0, 0.545, 0), m);
    g.add(sh, hd); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); return { g, m }; };
  const ax = arrow(PAL.ink, new THREE.Vector3(1, 0, 0)), ay = arrow(PAL.ink, new THREE.Vector3(0, 1, 0)), az = arrow(PAL.ink, new THREE.Vector3(0, 0, 1));
  const shear = new THREE.Group(); shear.add(cube, ax.g); shear.matrixAutoUpdate = false;
  cubeG.add(ghost, shear, ay.g, az.g);
  group.add(top, paper, legs, grid, disc, blades, cubeG); shadow(group); grid.castShadow = false;
  const M = new THREE.Matrix4();
  const update = (t) => {
    const k = 0.45 * Math.sin(t * 0.9);
    // shear x by y, and turn the x basis around y: columns of the matrix are where the basis lands
    M.set(1, k, 0, 0, 0, 1, 0, 0, 0, 0.25 * Math.sin(t * 0.6), 1, 0, 0, 0, 0, 1);
    const R = new THREE.Matrix4().makeRotationY(0.3 * Math.sin(t * 0.5));
    shear.matrix.multiplyMatrices(R, M); shear.matrixWorldNeedsUpdate = true;
  };
  update(0);
  const setActive = (on) => ax.m.color.copy(on ? PAL.red : PAL.ink);
  return { group, update, setActive, radius: 1.2 };
}

export const BUILDERS = { geometry: draftingTable, physics: pendulums, light: lightBench, machines: gears, atoms: lattice, soft: waterChannel, surfaces: tiles };
