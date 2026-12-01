// Shared bits for the labs hub: lab data, one renderer, DPR cap, context loss, reduced motion.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const SITE = 'https://seethesystems.com';
export const RED = '#d01212';
export const INK = '#1a1f1a';
export const PAPER = '#f4f1e8';

// The seven labs on the live hub (How Textures Work is not on the hub yet).
// Applied lists name the model shown in the lagoon; only Geometry's meadow is a live page so far.
export const LABS = [
  { id: 'geometry', name: 'Seen Geometry', sub: 'Linear algebra for graphics', href: '/seen-geometry/',
    idea: 'The matrix math behind 3D graphics.', watch: 'the red basis arrow',
    applied: [['Meadow island', '/seen-geometry/applied/01-instanced-field.html', true], ['Camera rig', null], ['Robot arm joints', null]] },
  { id: 'physics', name: 'Physics Lab', sub: 'Mechanics, waves, circuits, light', href: '/physics-lab/',
    idea: 'Numbers that change as you play.', watch: 'the red bob',
    applied: [['Playground swing', null], ['Flashlight circuit', null], ['Fridge magnet', null]] },
  { id: 'light', name: 'Light Lab', sub: 'Lenses, apertures, rays', href: '/light-lab/',
    idea: 'An opening cuts a beam; a lens bends it.', watch: 'the red focus',
    applied: [['Reading glasses', null], ['Camera aperture', null], ['Bike reflector', null]] },
  { id: 'machines', name: 'How Machines Work', sub: 'Gears, levers, linkages', href: '/how-machines-work/',
    idea: 'A gear train passes rotation tooth to tooth.', watch: 'the red gear',
    applied: [['Bike drivetrain', null], ['Hand egg beater', null], ['Clock train', null]] },
  { id: 'atoms', name: 'How Atoms Work', sub: 'Elements, bonds, crystals', href: '/how-atoms-work/',
    idea: 'The smallest piece that keeps the chemistry.', watch: 'the red atom',
    applied: [['Table salt', null], ['Neon sign', null], ['Phone battery', null]] },
  { id: 'soft', name: 'Soft Matter Lab', sub: 'Waves, cloth, flow, tension', href: '/soft-matter-lab/',
    idea: 'The crest travels. The water stays.', watch: 'the red float',
    applied: [['Tent canopy', null], ['Harbor wall', null], ['Honey drip', null]] },
  { id: 'surfaces', name: 'How Surfaces Work', sub: 'Mirror, matte, wet, sheen', href: '/how-surfaces-work/',
    idea: 'Same light, different finish.', watch: 'the red tile',
    applied: [['Wet road at night', null], ['Road sign', null], ['Car paint', null]] },
];
export const labUrl = (lab) => SITE + lab.href;

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isPhone = () => matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;

// One renderer per page. Phone DPR capped at 1.5, desktop at 2.
export function makeRenderer(canvas, { alpha = false, shadows = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  return renderer;
}

// Animation loop that pauses on context loss / hidden tab and resumes on restore.
export function runLoop(renderer, frame, { onLost, onRestored } = {}) {
  const canvas = renderer.domElement;
  let raf = 0, alive = true, last = performance.now(), t = 0;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = Math.max(last, now);
    if (!reduceMotion) t += dt;
    frame(t, dt);
  };
  const start = () => { if (!raf && alive) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); alive = false; stop(); document.body.classList.add('ctx-lost'); onLost && onLost(); });
  canvas.addEventListener('webglcontextrestored', () => { alive = true; document.body.classList.remove('ctx-lost'); onRestored && onRestored(); start(); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
  return { start, stop, get time() { return t; } };
}

export function fitRenderer(renderer, camera, el = renderer.domElement.parentElement) {
  const w = el.clientWidth, h = el.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 2));
  renderer.setSize(w, h, false);
  if (camera) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
  return { w, h };
}

export function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export const go = (url) => { if (!window.__noNav) location.href = url; };

// Soft studio reflections; rebuilt after a lost GPU context comes back (render targets lose their pixels).
export function roomEnv(renderer, apply) {
  const gen = () => { const pm = new THREE.PMREMGenerator(renderer); apply(pm.fromScene(new RoomEnvironment(), 0.04).texture); pm.dispose(); };
  gen(); renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(gen, 0));
}
