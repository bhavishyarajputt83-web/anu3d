'use strict';
/* Anu3D web app: custom canvas 3D ball-and-stick renderer. No CDN, no tracking. */
const A = window.Anu3D;
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let molecules = [], current = null, lang = 'hi';
let yaw = 0.6, pitch = -0.35, zoom = 1, autoRotate = true, showLabels = true, showBonds = true;
let dragging = false, lastX = 0, lastY = 0, moved = 0, projected = [], selectedAtom = -1;
const pointers = new Map(); let pinchDist = 0;

function t(m, key) { return lang === 'hi' ? m[key + '_hi'] : m[key + '_en']; }

async function load() {
  try {
    const res = await fetch('data/molecules.json');
    if (!res.ok) throw new Error(res.status);
    molecules = (await res.json()).molecules;
  } catch (e) {
    document.getElementById('molList').innerHTML =
      '<p class="error">Data load nahi hua. Agar file:// se khola hai to <code>npm run serve</code> chalakar http://localhost:8000 kholein. GitHub Pages par ye seedha chalta hai.</p>';
    return;
  }
  renderList(''); select(molecules[0]); requestAnimationFrame(frame);
}

function renderList(q) {
  const list = document.getElementById('molList');
  list.innerHTML = '';
  molecules.filter(m => {
    const s = (m.name_en + ' ' + m.name_hi + ' ' + m.formula + ' ' + m.id).toLowerCase();
    return s.includes(q.toLowerCase());
  }).forEach(m => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mol-btn' + (current && m.id === current.id ? ' active' : '');
    b.innerHTML = `<strong>${m.formula}</strong><span>${t(m, 'name')}</span>`;
    b.onclick = () => select(m);
    list.appendChild(b);
  });
  if (!list.children.length) list.innerHTML = '<p class="error">Koi molecule nahi mila / No molecule found.</p>';
}

function select(m) {
  current = m; selectedAtom = -1; yaw = 0.6; pitch = -0.35; zoom = 1;
  document.getElementById('atomInfo').textContent = '';
  renderList(document.getElementById('search').value);
  updateInfo();
}

function updateInfo() {
  if (!current) return;
  const counts = A.composition(current);
  document.getElementById('molName').textContent = t(current, 'name');
  document.getElementById('molFormula').textContent = current.formula;
  document.getElementById('molMass').textContent = current.molar_mass.toFixed(3) + ' g/mol' +
    (current.id === 'sodium-chloride' ? (lang === 'hi' ? ' (प्रति NaCl इकाई)' : ' (per NaCl unit)') : '');
  document.getElementById('molAtoms').textContent =
    Object.entries(counts).map(([el, n]) => `${el} × ${n}`).join(', ');
  document.getElementById('molFacts').textContent = t(current, 'facts');
  document.getElementById('molUses').textContent = t(current, 'uses');
  document.getElementById('molGeometry').textContent = current.geometry;
  const legend = document.getElementById('legend');
  legend.innerHTML = Object.keys(counts).map(el => {
    const e = A.ELEMENTS[el];
    return `<span class="chip"><i style="background:${e.color}"></i>${el} — ${lang === 'hi' ? e.name_hi : e.name_en} (${e.number})</span>`;
  }).join('');
  document.querySelectorAll('[data-hi]').forEach(el => { el.textContent = el.dataset[lang]; });
  document.getElementById('langToggle').textContent = lang === 'hi' ? 'English' : 'हिन्दी';
}

function frame() {
  if (autoRotate && !dragging) yaw += 0.008;
  draw();
  requestAnimationFrame(frame);
}

function draw() {
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!current) return;
  const c = A.centroid(current.atoms);
  const radius = Math.max(A.boundingRadius(current.atoms), 1.2);
  const scale = (Math.min(W, H) / 2 - 46) / radius * zoom;
  projected = current.atoms.map(a => {
    const p = [a.position[0] - c[0], a.position[1] - c[1], a.position[2] - c[2]];
    const r = A.rotatePoint(p, yaw, pitch);
    return { ...A.projectPoint(r, scale, W / 2, H / 2, 16), element: a.element };
  });
  const order = projected.map((p, i) => i).sort((i, j) => projected[i].depth - projected[j].depth);
  if (showBonds) {
    const bonds = [...current.bonds].sort((b1, b2) =>
      (projected[b1.a].depth + projected[b1.b].depth) - (projected[b2.a].depth + projected[b2.b].depth));
    for (const b of bonds) drawBond(projected[b.a], projected[b.b], b.order);
  }
  for (const i of order) drawAtom(projected[i], i);
}

function drawBond(p, q, order) {
  const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const offsets = order === 1 ? [0] : order === 2 ? [-3.2, 3.2] : [-4.6, 0, 4.6];
  ctx.strokeStyle = 'rgba(200,210,225,0.9)'; ctx.lineWidth = order === 1 ? 5 : 3; ctx.lineCap = 'round';
  for (const o of offsets) {
    ctx.beginPath(); ctx.moveTo(p.x + nx * o, p.y + ny * o); ctx.lineTo(q.x + nx * o, q.y + ny * o); ctx.stroke();
  }
}

function drawAtom(p, i) {
  const e = A.ELEMENTS[p.element];
  const r = Math.max(9, e.radius * 30 * p.factor * Math.min(zoom, 1.6));
  const grad = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.15, p.x, p.y, r);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, e.color); grad.addColorStop(1, shade(e.color));
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = i === selectedAtom ? 3.5 : 1.2;
  ctx.strokeStyle = i === selectedAtom ? '#ffd43b' : 'rgba(0,0,0,0.45)'; ctx.stroke();
  p.screenR = r;
  if (showLabels) {
    ctx.fillStyle = (p.element === 'H' || p.element === 'Cl') ? '#1a1a1a' : '#ffffff';
    ctx.font = `bold ${Math.max(11, r * 0.72)}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.element, p.x, p.y + 0.5);
  }
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.floor(v * 0.45));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/* Interaction: drag rotate, wheel/pinch zoom, click atom */
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
  if (pointers.size === 2) {
    const [p1, p2] = [...pointers.values()];
    pinchDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
  }
});
canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [p1, p2] = [...pointers.values()];
    const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    if (pinchDist) zoom = clamp(zoom * d / pinchDist, 0.45, 3);
    pinchDist = d; moved += 10; return;
  }
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  moved += Math.abs(dx) + Math.abs(dy);
  yaw += dx * 0.01; pitch = clamp(pitch + dy * 0.01, -1.5, 1.5);
  lastX = e.clientX; lastY = e.clientY;
});
function endPointer(e) {
  pointers.delete(e.pointerId);
  if (pointers.size === 0) {
    if (moved < 6) pickAtom(e);
    dragging = false;
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  zoom = clamp(zoom * (e.deltaY < 0 ? 1.1 : 0.9), 0.45, 3);
}, { passive: false });
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

function pickAtom(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * canvas.width / rect.width;
  const y = (e.clientY - rect.top) * canvas.height / rect.height;
  let best = -1, bestD = Infinity;
  projected.forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < Math.max(p.screenR || 14, 16) && d < bestD) { bestD = d; best = i; }
  });
  selectedAtom = best;
  const box = document.getElementById('atomInfo');
  if (best >= 0) {
    const el = A.ELEMENTS[projected[best].element];
    box.textContent = lang === 'hi'
      ? `${el.symbol} — ${el.name_hi} (${el.name_en}) · परमाणु क्रमांक ${el.number} · परमाणु द्रव्यमान ${el.mass} u`
      : `${el.symbol} — ${el.name_en} (${el.name_hi}) · Atomic number ${el.number} · Atomic mass ${el.mass} u`;
  } else box.textContent = '';
}

/* Controls */
function toggle(id, get, set) {
  const btn = document.getElementById(id);
  btn.onclick = () => { set(!get()); btn.setAttribute('aria-pressed', String(get())); btn.classList.toggle('off', !get()); };
}
toggle('autoRotate', () => autoRotate, v => autoRotate = v);
toggle('toggleLabels', () => showLabels, v => showLabels = v);
toggle('toggleBonds', () => showBonds, v => showBonds = v);
document.getElementById('resetView').onclick = () => { yaw = 0.6; pitch = -0.35; zoom = 1; selectedAtom = -1; };
document.getElementById('search').addEventListener('input', e => renderList(e.target.value));
document.getElementById('langToggle').onclick = () => {
  lang = lang === 'hi' ? 'en' : 'hi';
  document.documentElement.lang = lang;
  renderList(document.getElementById('search').value); updateInfo();
};

load();
