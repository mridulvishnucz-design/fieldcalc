import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slingLength, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

test('2-leg, 3-4-5 triangle: 6 m spacing, 5 m legs give 4 m headroom', () => {
  const r = slingLength({ loadT: 10, spacingLengthM: 6, solve: { from: 'length', legLengthM: 5 } });
  close(r.values.reachM, 3);
  close(r.values.headroomM, 4);
  close(Math.sin(r.values.angleFromHorizontalDeg * Math.PI / 180), 0.8);
  close(r.values.angleFactor, 1.25);
  close(r.values.tensionPerLegT, 6.25); // 10 ÷ (2 × 0.8)
  assert.equal(r.values.rating, 'acceptable');
});

test('60° from horizontal: tension is W ÷ √3, the usual 1.155 factor', () => {
  const r = slingLength({ loadT: 12, spacingLengthM: 4, solve: { from: 'angle', angleFromHorizontalDeg: 60 } });
  close(r.values.legLengthM, 4); // d = 2, L = 2 ÷ cos 60°
  close(r.values.headroomM, 2 * Math.sqrt(3));
  close(r.values.angleFactor, 2 / Math.sqrt(3));
  close(r.values.tensionPerLegT, 12 / Math.sqrt(3));
  assert.equal(r.values.rating, 'good');
  assert.equal(r.warnings.length, 0);
});

test('solving from headroom gives the same bridle back', () => {
  const r = slingLength({ loadT: 10, spacingLengthM: 6, solve: { from: 'headroom', headroomM: 4 } });
  close(r.values.legLengthM, 5);
});

test('4-leg bridle uses half the diagonal; rigid bridle counts 2 legs', () => {
  const r = slingLength({ loadT: 20, legs: 4, spacingLengthM: 8, spacingWidthM: 6, solve: { from: 'length', legLengthM: 5 * Math.SQRT2 } });
  close(r.values.reachM, 5);
  close(r.values.angleFromHorizontalDeg, 45);
  assert.equal(r.values.loadBearingLegs, 2);
  close(r.values.tensionPerLegT, 20 / (2 * Math.SQRT1_2));
  assert.ok(r.warnings.some((w) => w.includes('only 2 legs')));
  const eq = slingLength({ loadT: 20, legs: 4, spacingLengthM: 8, spacingWidthM: 6, equalised: true, solve: { from: 'length', legLengthM: 5 * Math.SQRT2 } });
  assert.equal(eq.values.loadBearingLegs, 4);
  close(eq.values.tensionPerLegT, r.values.tensionPerLegT / 2);
});

test('flat angles are warned about', () => {
  const r = slingLength({ loadT: 5, spacingLengthM: 10, solve: { from: 'angle', angleFromHorizontalDeg: 25 } });
  assert.equal(r.values.rating, 'too flat');
  assert.ok(r.warnings.some((w) => w.includes('below 30°')));
});

test('bad input is refused', () => {
  assert.throws(() => slingLength({ loadT: 5, spacingLengthM: 6, solve: { from: 'length', legLengthM: 3 } }), InputError);
  assert.throws(() => slingLength({ loadT: 5, spacingLengthM: 6, solve: { from: 'angle', angleFromHorizontalDeg: 90 } }), InputError);
  assert.throws(() => slingLength({ loadT: 5, legs: 4, spacingLengthM: 6, solve: { from: 'headroom', headroomM: 2 } }), InputError);
});
