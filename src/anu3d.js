'use strict';
/* Anu3D core library: 3D math, molecule validation, molar mass.
   Works in browser (window.Anu3D) and Node (module.exports). No dependencies. */

const ELEMENTS = {
  H:  { symbol: 'H',  number: 1,  name_en: 'Hydrogen', name_hi: 'हाइड्रोजन', mass: 1.008,  color: '#ffffff', radius: 0.31 },
  C:  { symbol: 'C',  number: 6,  name_en: 'Carbon',   name_hi: 'कार्बन',    mass: 12.011, color: '#3b3b3b', radius: 0.76 },
  N:  { symbol: 'N',  number: 7,  name_en: 'Nitrogen', name_hi: 'नाइट्रोजन', mass: 14.007, color: '#3050f8', radius: 0.71 },
  O:  { symbol: 'O',  number: 8,  name_en: 'Oxygen',   name_hi: 'ऑक्सीजन',  mass: 15.999, color: '#e03131', radius: 0.66 },
  Na: { symbol: 'Na', number: 11, name_en: 'Sodium',   name_hi: 'सोडियम',   mass: 22.990, color: '#ab5cf2', radius: 1.02 },
  Cl: { symbol: 'Cl', number: 17, name_en: 'Chlorine', name_hi: 'क्लोरीन',  mass: 35.45,  color: '#1fd11f', radius: 0.99 }
};

/** Rotate point [x,y,z] by yaw (Y axis) then pitch (X axis), radians. */
function rotatePoint(p, yaw, pitch) {
  const [x, y, z] = p;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = Math.cos(pitch), sx = Math.sin(pitch);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

/** Perspective projection. camera distance d (angstrom-ish units). */
function projectPoint(p, scale, cx, cy, distance) {
  const d = distance || 14;
  const f = d / (d - p[2]);
  return { x: cx + p[0] * scale * f, y: cy - p[1] * scale * f, depth: p[2], factor: f };
}

function centroid(atoms) {
  const c = [0, 0, 0];
  for (const a of atoms) { c[0] += a.position[0]; c[1] += a.position[1]; c[2] += a.position[2]; }
  return c.map(v => v / atoms.length);
}

function boundingRadius(atoms) {
  const c = centroid(atoms);
  let max = 0;
  for (const a of atoms) {
    const dx = a.position[0] - c[0], dy = a.position[1] - c[1], dz = a.position[2] - c[2];
    max = Math.max(max, Math.sqrt(dx * dx + dy * dy + dz * dz));
  }
  return max;
}

function distance(a, b) {
  const dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/** Angle ABC in degrees, points as [x,y,z]. */
function angleDeg(a, b, c) {
  const v1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const v2 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const m = Math.sqrt(v1[0] ** 2 + v1[1] ** 2 + v1[2] ** 2) * Math.sqrt(v2[0] ** 2 + v2[1] ** 2 + v2[2] ** 2);
  return Math.acos(Math.min(1, Math.max(-1, dot / m))) * 180 / Math.PI;
}

function composition(molecule) {
  const counts = {};
  for (const a of molecule.atoms) counts[a.element] = (counts[a.element] || 0) + 1;
  return counts;
}

/** Molar mass g/mol from standard atomic masses. For NaCl lattice fragment,
 *  pass formulaUnit counts instead (see molarMassFromCounts). */
function molarMassFromCounts(counts) {
  let total = 0;
  for (const [el, n] of Object.entries(counts)) {
    if (!ELEMENTS[el]) throw new Error('Unknown element: ' + el);
    total += ELEMENTS[el].mass * n;
  }
  return total;
}

function validateMolecule(m) {
  const errors = [];
  if (!m.id) errors.push('missing id');
  if (!m.formula) errors.push(m.id + ': missing formula');
  if (!Array.isArray(m.atoms) || m.atoms.length === 0) errors.push(m.id + ': no atoms');
  (m.atoms || []).forEach((a, i) => {
    if (!ELEMENTS[a.element]) errors.push(`${m.id}: atom ${i} unknown element ${a.element}`);
    if (!Array.isArray(a.position) || a.position.length !== 3 || a.position.some(v => !Number.isFinite(v)))
      errors.push(`${m.id}: atom ${i} bad position`);
  });
  (m.bonds || []).forEach((b, i) => {
    if (b.a === b.b) errors.push(`${m.id}: bond ${i} self-bond`);
    if (b.a < 0 || b.b < 0 || b.a >= m.atoms.length || b.b >= m.atoms.length)
      errors.push(`${m.id}: bond ${i} index out of range`);
    if (![1, 2, 3].includes(b.order)) errors.push(`${m.id}: bond ${i} bad order ${b.order}`);
  });
  return errors;
}

const api = { ELEMENTS, rotatePoint, projectPoint, centroid, boundingRadius, distance, angleDeg, composition, molarMassFromCounts, validateMolecule };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.Anu3D = api;
