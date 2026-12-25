'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const A = require('../src/anu3d.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'molecules.json'), 'utf8'));
const byId = Object.fromEntries(data.molecules.map(m => [m.id, m]));

test('library has 10 molecules, all valid', () => {
  assert.strictEqual(data.molecules.length, 10);
  for (const m of data.molecules) assert.deepStrictEqual(A.validateMolecule(m), [], m.id);
});

test('expected molecules present', () => {
  for (const id of ['water','carbon-dioxide','methane','ammonia','glucose','benzene','ethanol','oxygen','nitrogen','sodium-chloride'])
    assert.ok(byId[id], id);
});

test('compositions match formulas', () => {
  assert.deepStrictEqual(A.composition(byId.water), { O: 1, H: 2 });
  assert.deepStrictEqual(A.composition(byId.methane), { C: 1, H: 4 });
  assert.deepStrictEqual(A.composition(byId.glucose), { C: 6, O: 6, H: 12 });
  assert.deepStrictEqual(A.composition(byId.benzene), { C: 6, H: 6 });
  assert.deepStrictEqual(A.composition(byId.ethanol), { C: 2, O: 1, H: 6 });
  assert.deepStrictEqual(A.composition(byId['sodium-chloride']), { Na: 4, Cl: 4 });
});

test('molar masses accurate (g/mol)', () => {
  const expected = { water: 18.015, 'carbon-dioxide': 44.009, methane: 16.043, ammonia: 17.031,
    oxygen: 31.998, nitrogen: 28.014, benzene: 78.114, ethanol: 46.069, glucose: 180.156 };
  for (const [id, mass] of Object.entries(expected)) {
    const calc = A.molarMassFromCounts(A.composition(byId[id]));
    assert.ok(Math.abs(calc - mass) < 0.01, `${id}: calc ${calc} vs ${mass}`);
    assert.ok(Math.abs(byId[id].molar_mass - mass) < 0.01, `${id} stored molar_mass`);
  }
  // NaCl: per formula unit, not per 2x2x2 fragment
  assert.ok(Math.abs(A.molarMassFromCounts({ Na: 1, Cl: 1 }) - 58.443) < 0.01);
});

test('geometry: water bent ~104.5°, CO2 linear, methane tetrahedral ~109.5°', () => {
  const w = byId.water.atoms;
  assert.ok(Math.abs(A.angleDeg(w[1].position, w[0].position, w[2].position) - 104.5) < 1.5);
  const c = byId['carbon-dioxide'].atoms;
  assert.ok(Math.abs(A.angleDeg(c[0].position, c[1].position, c[2].position) - 180) < 0.1);
  const m = byId.methane.atoms;
  for (let i = 1; i <= 4; i++) for (let j = i + 1; j <= 4; j++)
    assert.ok(Math.abs(A.angleDeg(m[i].position, m[0].position, m[j].position) - 109.47) < 1, `H${i}-C-H${j}`);
  const n = byId.ammonia.atoms;
  assert.ok(Math.abs(A.angleDeg(n[1].position, n[0].position, n[2].position) - 107.8) < 2);
});

test('bond lengths in sane ranges', () => {
  for (const m of data.molecules) for (const b of m.bonds) {
    const d = A.distance(m.atoms[b.a].position, m.atoms[b.b].position);
    assert.ok(d > 0.8 && d < 3.2, `${m.id} bond ${b.a}-${b.b} = ${d.toFixed(2)} Å`);
  }
});

test('3D rotation preserves distances; projection centres origin', () => {
  const p = [1, 2, 3], q = [-2, 0.5, 1];
  const rp = A.rotatePoint(p, 0.7, -0.4), rq = A.rotatePoint(q, 0.7, -0.4);
  assert.ok(Math.abs(A.distance(p, q) - A.distance(rp, rq)) < 1e-9);
  const proj = A.projectPoint([0, 0, 0], 100, 200, 150, 14);
  assert.strictEqual(proj.x, 200); assert.strictEqual(proj.y, 150);
  const near = A.projectPoint([1, 0, 3], 100, 0, 0, 14);
  const far = A.projectPoint([1, 0, -3], 100, 0, 0, 14);
  assert.ok(near.x > far.x, 'perspective: nearer point projects larger');
});

test('validator catches bad data', () => {
  const bad = { id: 'x', formula: 'Xx', atoms: [{ element: 'Xx', position: [0, 0] }], bonds: [{ a: 0, b: 0, order: 9 }] };
  assert.ok(A.validateMolecule(bad).length >= 3);
});
