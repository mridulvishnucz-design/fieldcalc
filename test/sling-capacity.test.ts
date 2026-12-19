import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slingCapacity, modeFactor, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

test('wire rope MBF follows EN 12385-4: 20 mm, 1770 grade, IWRC = 252 kN', () => {
  const r = slingCapacity({
    sling: { type: 'wire-rope', diameterMm: 20, gradeNmm2: 1770, construction: '6x36-iwrc', termination: 'ferrule' },
    hitch: { kind: 'vertical' },
  });
  close(r.values.minBreakingForceKn ?? 0, 252.05, 0.01);
  // 252.05 × 0.9 ÷ 5 ÷ 9.80665
  close(r.values.wllT, 4.626, 0.001);
  assert.ok(r.warnings.some((w) => w.includes('governs')));
});

test('fibre-core 20 mm ferrule sling gives about 4.3 t vertical', () => {
  const r = slingCapacity({
    sling: { type: 'wire-rope', diameterMm: 20, gradeNmm2: 1770, construction: '6x36-fc', termination: 'ferrule' },
    hitch: { kind: 'vertical' },
  });
  close(r.values.wllT, 4.29, 0.01);
});

test('grade 8 chain 13 mm, 2-leg at 45° = 5.3 × 1.4', () => {
  const r = slingCapacity({ sling: { type: 'chain-grade8', sizeMm: 13 }, hitch: { kind: 'two-leg', angleFromVerticalDeg: 45 }, loadT: 7 });
  close(r.values.capacityT, 7.42, 1e-9);
  assert.equal(r.values.ok, true);
  close(r.values.utilisation ?? 0, 7 / 7.42, 1e-9);
});

test('webbing sling reports its EN 1492 colour', () => {
  const r = slingCapacity({ sling: { type: 'webbing', wllT: 5 }, hitch: { kind: 'choker' }, loadT: 5 });
  assert.equal(r.values.colour, 'Red');
  close(r.values.capacityT, 4, 1e-9);
  assert.equal(r.values.ok, false);
});

test('mode factors step at 45° and stop at 60°', () => {
  assert.equal(modeFactor({ kind: 'two-leg', angleFromVerticalDeg: 30 }), 1.4);
  assert.equal(modeFactor({ kind: 'two-leg', angleFromVerticalDeg: 50 }), 1);
  assert.equal(modeFactor({ kind: 'three-or-four-leg', angleFromVerticalDeg: 45 }), 2.1);
  assert.equal(modeFactor({ kind: 'three-or-four-leg', angleFromVerticalDeg: 60 }), 1.5);
  assert.equal(modeFactor({ kind: 'basket-inclined', angleFromVerticalDeg: 61 }), 0);
  assert.equal(modeFactor({ kind: 'basket-vertical' }), 2);
});

test('angle above 60° gives zero capacity and a warning', () => {
  const r = slingCapacity({ sling: { type: 'webbing', wllT: 2 }, hitch: { kind: 'two-leg', angleFromVerticalDeg: 70 } });
  assert.equal(r.values.capacityT, 0);
  assert.ok(r.warnings.some((w) => w.includes('60°')));
});

test('tight bend (D/d 2) reduces wire rope capacity and warns', () => {
  const r = slingCapacity({
    sling: { type: 'wire-rope', diameterMm: 20, gradeNmm2: 1770, construction: '6x36-iwrc', termination: 'ferrule', bendDiameterMm: 40 },
    hitch: { kind: 'vertical' },
  });
  close(r.values.bendFactor, 0.65 / 0.89, 1e-9);
  assert.ok(r.warnings.some((w) => w.includes('D/d below 4')));
});

test('rejects unknown chain size and bad numbers', () => {
  assert.throws(() => slingCapacity({ sling: { type: 'chain-grade8', sizeMm: 12 }, hitch: { kind: 'vertical' } }), InputError);
  assert.throws(() => slingCapacity({ sling: { type: 'webbing', wllT: 0 }, hitch: { kind: 'vertical' } }), InputError);
});
