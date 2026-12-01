// "See it applied" objects: the real thing each lab's idea shows up in. Same contract as props.js.
import * as THREE from 'three';
import { PAL, mat, bladeGeometry, canopy } from './props.js';

const tmp = new THREE.Object3D();
const shadow = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const hash = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

// Geometry → the meadow island (live applied piece): every blade one shape, its own matrix.
export function meadowPatch() {
  const group = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.75, 0.35, 18, 1), mat('#7a5a3a')); soil.position.y = -0.17;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.1, 0.06, 32), mat(PAL.grass)); top.position.y = 0.01;
  const N = 1800, blades = new THREE.InstancedMesh(bladeGeometry(), mat(0xffffff, { side: THREE.DoubleSide, flatShading: false, roughness: 0.85 }), N);
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) { const a = hash(i) * 6.283, r = Math.sqrt(hash(i + 0.5)) * 1.05; tmp.position.set(Math.cos(a) * r, 0.03, Math.sin(a) * r);
    tmp.rotation.set((hash(i * 2) - 0.5) * 0.4, hash(i * 3) * 6.3, (hash(i * 5) - 0.5) * 0.4); tmp.scale.set(1.4, 0.16 + hash(i * 7) * 0.2, 1.4); tmp.updateMatrix(); blades.setMatrixAt(i, tmp.matrix);
    blades.setColorAt(i, c.set('#3f6b30').lerp(new THREE.Color('#c3d470'), hash(i * 11))); }
  tmp.scale.set(1, 1, 1);
  const watch = 77; blades.setMatrixAt(watch, new THREE.Matrix4().compose(new THREE.Vector3(0.2, 0.03, 0.55), new THREE.Quaternion(), new THREE.Vector3(2.2, 0.5, 2.2)));
  const pine = [new THREE.ConeGeometry(0.28, 0.5, 7).translate(0, 0.45, 0), new THREE.ConeGeometry(0.2, 0.4, 7).translate(0, 0.7, 0), new THREE.CylinderGeometry(0.04, 0.05, 0.3, 6).translate(0, 0.15, 0)];
  const spots = [[-0.6, -0.3, 1], [-0.35, -0.65, 0.8], [0.55, -0.5, 1.15], [-0.75, 0.25, 0.7]];
  pine.forEach((g, k) => { const im = new THREE.InstancedMesh(g, mat(k === 2 ? '#6a4a32' : k ? '#4f7d45' : '#2f5a3a'), spots.length);
    spots.forEach(([x, z, s], i) => { tmp.position.set(x, 0.03, z); tmp.rotation.set(0, i, 0); tmp.scale.setScalar(s); tmp.updateMatrix(); im.setMatrixAt(i, tmp.matrix); }); group.add(im); });
  tmp.scale.setScalar(1); tmp.rotation.set(0, 0, 0);
  const F = 90, flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0).scale(1, 0.5, 1), mat(0xffffff), F);
  for (let i = 0; i < F; i++) { const a = hash(i * 13) * 6.283, r = Math.sqrt(hash(i * 17)) * 1.0; tmp.position.set(Math.cos(a) * r, 0.2 + hash(i) * 0.08, Math.sin(a) * r); tmp.updateMatrix(); flowers.setMatrixAt(i, tmp.matrix); flowers.setColorAt(i, c.set(['#ffffff', '#f2d16b', '#d7b8e6'][i % 3])); }
  group.add(soil, top, blades, flowers); shadow(group);
  const update = (t) => { group.rotation.y = t * 0.15; };
  const setActive = (on) => { blades.setColorAt(watch, on ? PAL.red : c.set('#7a9a40')); blades.instanceColor.needsUpdate = true; };
  setActive(false);
  return { group, update, setActive, radius: 1.2, label: 'Meadow island' };
}

// Physics → playground swing. The seat is a pendulum.
export function swing() {
  const group = new THREE.Group();
  const H = 1.7, W = 1.9;
  const wood = mat(PAL.woodDark), steel = mat(PAL.steel, { metalness: 0.7, roughness: 0.35 });
  const legs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, H / Math.cos(0.32), 8), steel, 4);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz], i) => { tmp.position.set(sx * W / 2, H / 2, sz * Math.tan(0.32) * H / 2); tmp.rotation.set(-sz * 0.32, 0, 0); tmp.updateMatrix(); legs.setMatrixAt(i, tmp.matrix); });
  tmp.rotation.set(0, 0, 0);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, W + 0.2, 10).rotateZ(Math.PI / 2), steel); bar.position.y = H;
  const pend = new THREE.Group(); pend.position.y = H;
  const L = 1.25, nl = 12;
  const links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.03, 0.009, 5, 10), mat(PAL.iron, { metalness: 0.8, roughness: 0.3 }), nl * 2);
  for (let s = 0; s < 2; s++) for (let k = 0; k < nl; k++) { tmp.position.set((s ? 1 : -1) * 0.28, -((k + 0.5) / nl) * L, 0); tmp.rotation.set(0, k % 2 ? Math.PI / 2 : 0, Math.PI / 2); tmp.scale.set(1, 1.8, 1); tmp.updateMatrix(); links.setMatrixAt(s * nl + k, tmp.matrix); }
  tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1);
  const seatMat = mat(PAL.ink, { roughness: 0.6 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.26), seatMat); seat.position.y = -L - 0.02;
  pend.add(links, seat);
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.35, 0.06, 32), mat('#c9b48a', { roughness: 1 })); ground.position.y = 0.03;
  group.add(legs, bar, pend, ground); shadow(group);
  const update = (t) => { pend.rotation.x = 0.55 * Math.sin(t * Math.sqrt(9.8 / L) * 0.75); };
  update(0.5);
  return { group, update, setActive: (on) => seatMat.color.copy(on ? PAL.red : PAL.ink), radius: 1.3, label: 'Playground swing' };
}

// Light → reading glasses. Rays through the left lens meet at the red focus.
export function glasses() {
  const group = new THREE.Group(); const inner = new THREE.Group(); inner.position.y = 0.9; group.add(inner);
  const frameMat = mat(PAL.ink, { roughness: 0.4, flatShading: false });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: PAL.glass, roughness: 0.03, transparent: true, opacity: 0.38, clearcoat: 1 });
  const rims = new THREE.InstancedMesh(new THREE.TorusGeometry(0.36, 0.04, 10, 40), frameMat, 2);
  const lenses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 32, 16).scale(1, 0.85, 0.14), glassMat, 2);
  [-0.45, 0.45].forEach((x, i) => { tmp.position.set(x, 0, 0); tmp.scale.set(1, 0.85, 1); tmp.updateMatrix(); rims.setMatrixAt(i, tmp.matrix); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); lenses.setMatrixAt(i, tmp.matrix); });
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16, Math.PI), frameMat); bridge.position.y = 0.06;
  const temples = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.04, 1.2).translate(0, 0, -0.6), frameMat, 2);
  [-1, 1].forEach((s, i) => { tmp.position.set(s * 0.82, 0.08, 0); tmp.rotation.set(0, s * 0.08, 0); tmp.updateMatrix(); temples.setMatrixAt(i, tmp.matrix); });
  tmp.rotation.set(0, 0, 0);
  const nr = 5, rays = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: PAL.lamp }), nr * 2);
  const F = new THREE.Vector3(-0.45, 0, -0.85), d = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < nr; i++) {
    const y = -0.24 + (i / (nr - 1)) * 0.48, a = new THREE.Vector3(-0.45, y, 1.0), b = new THREE.Vector3(-0.45, y, 0);
    [[a, b], [b, F.clone().add(new THREE.Vector3(0, -y * 0.35, -0.25 * 0)) ]].forEach(([p, q], k) => { d.subVectors(q, p); const len = d.length(); tmp.position.copy(p); tmp.quaternion.setFromUnitVectors(Z, d.normalize()); tmp.scale.set(1, 1, len); tmp.updateMatrix(); rays.setMatrixAt(i * 2 + k, tmp.matrix); });
  }
  tmp.quaternion.identity(); tmp.scale.set(1, 1, 1);
  const focusMat = new THREE.MeshBasicMaterial({ color: PAL.ink });
  const focus = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), focusMat); focus.position.copy(F);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.06, 28), mat(PAL.paper, { flatShading: false })); stand.position.y = 0.03;
  inner.add(rims, lenses, bridge, temples, rays, focus); group.add(stand); shadow(group); rays.castShadow = false; lenses.castShadow = false;
  inner.rotation.y = 0.5;
  const update = (t) => { inner.rotation.y = 0.5 + 0.35 * Math.sin(t * 0.4); inner.position.y = 0.9 + 0.04 * Math.sin(t * 1.1); };
  return { group, update, setActive: (on) => focusMat.color.copy(on ? PAL.red : PAL.ink), radius: 1.1, label: 'Reading glasses' };
}

// Machines → bike drivetrain. Chain links instanced; the small cog spins faster.
function flatGear(N, m, thick, material) {
  const g = new THREE.Group(), r = (m * N) / 2;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r - m, r - m, thick, Math.max(24, N * 2)).rotateX(Math.PI / 2), material);
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(m * 1.2, m * 2.0, thick), material, N);
  for (let k = 0; k < N; k++) { const a = (k / N) * Math.PI * 2; tmp.position.set(Math.cos(a) * (r - 0.1 * m), Math.sin(a) * (r - 0.1 * m), 0); tmp.rotation.set(0, 0, a - Math.PI / 2); tmp.updateMatrix(); teeth.setMatrixAt(k, tmp.matrix); }
  tmp.rotation.set(0, 0, 0);
  g.add(body, teeth); return { g, r };
}
export function bikeDrive() {
  const group = new THREE.Group(); const inner = new THREE.Group(); inner.position.y = 0.95; group.add(inner);
  const m = 0.055, brass = mat(PAL.steel, { metalness: 0.75, roughness: 0.3 }), cogMat = mat(PAL.iron, { metalness: 0.75, roughness: 0.3 });
  const big = flatGear(36, m, 0.05, brass), small = flatGear(14, m, 0.05, cogMat);
  const d = 1.55; big.g.position.set(-d / 2, 0, 0); small.g.position.set(d / 2, 0, 0);
  // spider arms on the chainring
  const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(big.r * 0.9, 0.08, 0.06).translate(big.r * 0.45, 0, 0), mat(PAL.ink, { metalness: 0.5, roughness: 0.4 }), 5);
  for (let k = 0; k < 5; k++) { tmp.rotation.set(0, 0, (k / 5) * Math.PI * 2); tmp.position.set(0, 0, 0.03); tmp.updateMatrix(); arms.setMatrixAt(k, tmp.matrix); }
  tmp.rotation.set(0, 0, 0); big.g.add(arms);
  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.05).translate(0, -0.37, 0.09), mat(PAL.ink, { metalness: 0.4 })); big.g.add(crank);
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.12).translate(0, -0.75, 0.2), mat(PAL.ink)); big.g.add(pedal);
  const r1 = big.r, r2 = small.r, phi = Math.acos((r1 - r2) / d);
  const C1 = new THREE.Vector2(-d / 2, 0), C2 = new THREE.Vector2(d / 2, 0);
  const at = (c, r, a) => new THREE.Vector2(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r);
  const P1 = at(C1, r1, phi), P2 = at(C2, r2, phi), P3 = at(C2, r2, -phi), P4 = at(C1, r1, -phi);
  const sL = P1.distanceTo(P2), a2 = r2 * 2 * phi, a1 = r1 * (2 * Math.PI - 2 * phi), Ltot = 2 * sL + a1 + a2;
  const point = (s) => { s = ((s % Ltot) + Ltot) % Ltot;
    if (s < sL) return [P1.clone().lerp(P2, s / sL), Math.atan2(P2.y - P1.y, P2.x - P1.x)]; s -= sL;
    if (s < a2) { const a = phi - s / r2; return [at(C2, r2, a), a - Math.PI / 2]; } s -= a2;
    if (s < sL) return [P3.clone().lerp(P4, s / sL), Math.atan2(P4.y - P3.y, P4.x - P3.x)]; s -= sL;
    const a = -phi - s / r1; return [at(C1, r1, a), a - Math.PI / 2]; };
  const nLinks = Math.round(Ltot / (m * Math.PI * 0.5)) ;
  const links = new THREE.InstancedMesh(new THREE.BoxGeometry(Ltot / nLinks * 0.92, 0.05, 0.075), mat(PAL.ink, { metalness: 0.6, roughness: 0.35 }), nLinks);
  const stay = new THREE.Mesh(new THREE.BoxGeometry(d, 0.06, 0.04).translate(0, 0, -0.12), mat(PAL.ink)); stay.rotation.z = 0.04;
  inner.add(big.g, small.g, links, stay);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.6), mat(PAL.woodDark)); stand.position.y = 0.03;
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.06).translate(0, 0.475, -0.2), mat(PAL.ink)); 
  group.add(stand, post); shadow(group);
  const update = (t) => {
    const s = t * 0.5;
    big.g.rotation.z = -s / r1; small.g.rotation.z = -s / r2;
    for (let i = 0; i < nLinks; i++) { const [p, ang] = point(s + (i / nLinks) * Ltot); tmp.position.set(p.x, p.y, 0); tmp.rotation.set(0, 0, ang); tmp.updateMatrix(); links.setMatrixAt(i, tmp.matrix); }
    links.instanceMatrix.needsUpdate = true; tmp.rotation.set(0, 0, 0);
  };
  update(0);
  return { group, update, setActive: (on) => cogMat.color.copy(on ? PAL.red : PAL.iron), radius: 1.2, label: 'Bike drivetrain' };
}

// Atoms → table salt. Every grain is a little cube, because the crystal is.
export function saltPile() {
  const group = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.06, 40), mat(PAL.ink, { flatShading: false, roughness: 0.3 })); plate.position.y = 0.03;
  const N = 420, grains = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), mat(0xffffff, { roughness: 0.25 }), N);
  for (let i = 0; i < N; i++) { const a = hash(i) * 6.283, r = Math.pow(hash(i * 3), 0.7) * 0.55, h = 0.36 * (1 - r / 0.58) * (0.8 + 0.2 * hash(i * 5));
    tmp.position.set(Math.cos(a) * r, 0.085 + Math.max(0, h) * hash(i * 7), Math.sin(a) * r); tmp.rotation.set(hash(i * 2) * 3, hash(i * 9) * 3, hash(i * 4) * 3); tmp.scale.setScalar(0.7 + hash(i * 6) * 0.8); tmp.updateMatrix(); grains.setMatrixAt(i, tmp.matrix);
    grains.setColorAt(i, new THREE.Color().setScalar(0.88 + hash(i * 8) * 0.12)); }
  tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1);
  const shaker = new THREE.Group(); shaker.position.set(0.55, 1.45, 0); shaker.rotation.z = 2.3;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.6, 24), new THREE.MeshPhysicalMaterial({ color: PAL.glass, roughness: 0.05, transparent: true, opacity: 0.45 }));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 24).translate(0, 0.38, 0), mat(PAL.steel, { metalness: 0.85, roughness: 0.25, flatShading: false }));
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 20).translate(0, -0.14, 0), mat(0xf4f4f0, { roughness: 0.8 }));
  shaker.add(fill, body, cap);
  const F = 30, falling = new THREE.InstancedMesh(grains.geometry, grains.material, F);
  const mouth = new THREE.Vector3(0, 0.46, 0).applyEuler(shaker.rotation).add(shaker.position);
  group.add(plate, grains, shaker, falling); shadow(group);
  const watch = F - 1;
  for (let i = 0; i < F; i++) falling.setColorAt(i, PAL.paper);
  const update = (t) => {
    for (let i = 0; i < F; i++) { const u = ((t * 0.6 + i / F) % 1), y = mouth.y - u * u * (mouth.y - 0.35);
      tmp.position.set(mouth.x - u * 0.45 + Math.sin(i * 7) * 0.03, y, Math.cos(i * 5) * 0.04); tmp.rotation.set(t * 3 + i, t * 2 + i, 0); tmp.updateMatrix(); falling.setMatrixAt(i, tmp.matrix); }
    falling.instanceMatrix.needsUpdate = true; tmp.rotation.set(0, 0, 0);
  };
  update(0.3);
  return { group, update, setActive: (on) => { falling.setColorAt(watch, on ? PAL.red : PAL.paper); falling.instanceColor.needsUpdate = true; }, radius: 1.1, label: 'Table salt' };
}

// Soft matter → tent canopy. The red guy line is the one taking the pull.
export function tent() {
  const group = new THREE.Group();
  const c = canopy(); c.group.scale.setScalar(1.35); group.add(c.group);
  const ropeMat = mat(PAL.ink); const redRope = mat(PAL.ink);
  const ropes = [];
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z], i) => {
    const top = new THREE.Vector3(x * 0.81, 1.21, z * 0.81), peg = new THREE.Vector3(x * 1.35, 0.02, z * 1.25);
    const d = new THREE.Vector3().subVectors(peg, top), len = d.length();
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 5).translate(0, -len / 2, 0), i === 1 ? redRope : ropeMat);
    rope.position.copy(top); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); group.add(rope); ropes.push(rope);
  });
  const pegs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.14, 6).rotateX(Math.PI), mat(PAL.steel, { metalness: 0.7 }), 4);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z], i) => { tmp.position.set(x * 1.35, 0.05, z * 1.25); tmp.updateMatrix(); pegs.setMatrixAt(i, tmp.matrix); });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.05, 32), mat('#7f9a52', { roughness: 1 })); ground.position.y = -0.01;
  group.add(pegs, ground); shadow(group);
  return { group, update: (t) => c.update(t), setActive: (on) => redRope.color.copy(on ? PAL.red : PAL.ink), radius: 1.5, label: 'Tent canopy' };
}

// Surfaces → wet road at night. The puddle is the mirror; the dry asphalt is matte.
export function wetRoad() {
  const group = new THREE.Group();
  const road = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.4), new THREE.MeshStandardMaterial({ color: '#2b2e31', roughness: 0.92 })); road.position.y = 0.04;
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40).scale(1.5, 0.75, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#15181b', roughness: 0.02, metalness: 0.2 }));
  puddle.position.set(0.15, 0.082, 0.18);
  const nd = 6, dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.005, 0.05), new THREE.MeshStandardMaterial({ color: '#e8e2cf', roughness: 0.6, emissive: '#3a372e' }), nd);
  for (let i = 0; i < nd; i++) { tmp.position.set(-1.1 + i * 0.44, 0.083, -0.15); tmp.updateMatrix(); dashes.setMatrixAt(i, tmp.matrix); }
  const curb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.12, 0.16), mat(PAL.stone), 6);
  for (let i = 0; i < 6; i++) { tmp.position.set(-1.08 + i * 0.432, 0.1, -0.76); tmp.updateMatrix(); curb.setMatrixAt(i, tmp.matrix); }
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.8, 8).translate(0, 0.9, 0), mat(PAL.ink, { metalness: 0.5 })); post.position.set(-0.75, 0, -0.85);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.5).translate(0, 0, 0.25), mat(PAL.ink)); arm.position.set(-0.75, 1.78, -0.85);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.12), new THREE.MeshStandardMaterial({ color: '#ffe7a8', emissive: '#ffd27a', emissiveIntensity: 2.2 }));
  head.position.set(-0.75, 1.75, -0.85 + 0.46);
  const lamp = new THREE.PointLight('#ffd9a0', 5, 3.2, 1.6); lamp.position.copy(head.position).add(new THREE.Vector3(0, -0.12, 0));
  const ringMat = new THREE.MeshBasicMaterial({ color: PAL.ink });
  const ringN = 28, ring = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.006, 0.014), ringMat, ringN);
  for (let i = 0; i < ringN; i++) { const a = (i / ringN) * Math.PI * 2; tmp.position.set(0.15 + Math.cos(a) * 0.82, 0.088, 0.18 + Math.sin(a) * 0.43); tmp.rotation.set(0, -a + Math.PI / 2, 0); tmp.updateMatrix(); ring.setMatrixAt(i, tmp.matrix); }
  tmp.rotation.set(0, 0, 0);
  group.add(road, puddle, dashes, curb, post, arm, head, lamp, ring); shadow(group); ring.castShadow = false;
  const update = (t) => { lamp.intensity = 5 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3); };
  return { group, update, setActive: (on) => ringMat.color.copy(on ? PAL.red : PAL.ink), radius: 1.4, label: 'Wet road at night' };
}

export const APPLIED = { geometry: meadowPatch, physics: swing, light: glasses, machines: bikeDrive, atoms: saltPile, soft: tent, surfaces: wetRoad };
