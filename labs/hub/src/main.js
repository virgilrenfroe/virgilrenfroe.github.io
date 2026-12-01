// See the Systems · Labs hub. Golden-hour atoll: seven labs around one lagoon.
import { createHub } from './shared/island-core.js';
import { labUrl, SITE, go, webglOk } from './shared/common.js';

const ORDER = ['geometry', 'physics', 'light', 'machines', 'atoms', 'soft', 'surfaces'];
const rail = document.getElementById('rail'), pop = document.getElementById('pop');
const links = [...rail.querySelectorAll('a')];

let hub = null;
if (webglOk()) {
  try {
    hub = createHub({
      canvas: document.getElementById('scene'), shape: 'atoll', light: 'golden', clouds: true, cloudColor: '#fff3e2', order: ORDER,
      appliedOffset: (p) => p.clone().normalize().multiplyScalar(-3.45),
      appliedFace: (p) => Math.atan2(-p.x, -p.z), appliedSize: 1.9,
      faceCamera: (p) => Math.atan2(-p.x, -p.z) + Math.PI,
      treeKeep: () => true, trees: 60, modelScale: 1.15,
      turnToActive: true, turnOffset: Math.PI, focus: 0.3, focusZoom: 0, noDrift: true,
      deskCam: { dist: 37, pitch: 0.62, target: [0, -4.4, 0], shift: -4.4, fov: 34 },
      phoneCam: { dist: 66, pitch: 0.92, target: [0, -5.2, 0], fov: 34 },
      onPick: (i) => { if (hub.active === i) go(labUrl(hub.districts[i].lab)); else hub.setActive(i); },
    });
  } catch (e) { hub = null; }
}
if (!hub) { document.body.classList.add('no-gl'); }
else {
  const labs = hub.districts.map((d) => d.lab);
  const lagoonLine = (lab) => { const [n, h, live] = lab.applied[0]; return live ? `<b>In the lagoon:</b> <a href="${SITE + h}">${n}</a> · open it` : `<b>In the lagoon:</b> ${n}`; };
  links.forEach((a, i) => {
    const wake = () => { hub.touch(); hub.setActive(i); };
    a.addEventListener('mouseenter', wake); a.addEventListener('focus', wake);
  });
  // phone: swipe cards, one per lab
  const cards = document.createElement('div'); cards.className = 'cards'; cards.setAttribute('aria-label', 'The seven labs');
  const dots = document.createElement('div'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
  document.body.append(cards, dots);
  labs.forEach((lab, i) => { const c = document.createElement('article'); c.className = 'card';
    c.innerHTML = `<p class="no">Lab <b>0${i + 1}</b> / 07 · ${lab.sub}</p><h2>${lab.name}</h2><p>${lab.idea}</p><div class="row"><span class="watch">Watch <span class="red">${lab.watch}</span></span><a class="open" href="${labUrl(lab)}">Open →</a></div><p class="ap">${lagoonLine(lab)}</p>`;
    cards.appendChild(c); dots.appendChild(document.createElement('i')); });
  let fromScroll = false;
  cards.addEventListener('scroll', () => { const w = cards.firstElementChild.getBoundingClientRect().width + 10; const i = Math.round(cards.scrollLeft / w); fromScroll = true; hub.touch(); hub.setActive(Math.max(0, Math.min(6, i))); fromScroll = false; }, { passive: true });
  hub.onActive((i) => {
    links.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    if (i < 0) return;
    const lab = labs[i];
    pop.innerHTML = `<p class="no">Lab 0${i + 1} · ${lab.sub}</p><h2>${lab.name}</h2><p>${lab.idea}</p><p class="watch">Watch <span class="red">${lab.watch}</span></p><div class="row"><a class="open" href="${labUrl(lab)}">Open the lab →</a><span class="ap">${lagoonLine(lab)}</span></div>`;
    const r = links[i].getBoundingClientRect(); const left = Math.min(innerWidth - 350, Math.max(20, r.left + r.width / 2 - 165)); pop.style.left = left + 'px'; pop.style.setProperty('--nub', (r.left + r.width / 2 - left - 7) + 'px');
    if (!fromScroll && hub.phone) { const c = cards.children[i]; cards.scrollTo({ left: c.offsetLeft - (innerWidth - c.offsetWidth) / 2, behavior: 'smooth' }); }
  });
  if (hub.active < 0) hub.setActive(0);
}
