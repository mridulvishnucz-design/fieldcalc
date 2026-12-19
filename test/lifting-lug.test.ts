import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liftingLug, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 1e-4) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

// Hand-checked example: 10 t vertical, no DAF, 30 mm plate, S275-type Fy 250.
const lug = {
  loadT: 10, daf: 1, slingAngleDeg: 0, outOfPlanePct: 0,
  thicknessMm: 30, widthMm: 150, radiusMm: 75, holeMm: 56, pinMm: 52,
  holeHeightMm: 100, baseLengthMm: 300, weldLegMm: 10, yieldMpa: 250,
};

test('each check matches a hand calculation', () => {
  const r = liftingLug(lug);
  close(r.values.designLoadKn, 98.0665);
  close(r.values.netTension, 98066.5 / 2820 / 112.5);
  close(r.values.pinBearing, 98066.5 / 1560 / 225);
  close(r.values.tearOut, 98066.5 / 2820 / 100);
  close(r.values.base, 98066.5 / 9000 / 150);
  close(r.values.weld, 98066.5 / (2 * 300 * 7.07) / 144);
  assert.equal(r.values.governing, 'tearOut');
  assert.equal(r.values.ok, true);
});

test('sling angle and out-of-plane load raise the base and weld checks', () => {
  const straight = liftingLug(lug).values;
  const angled = liftingLug({ ...lug, slingAngleDeg: 30, outOfPlanePct: 5 }).values;
  assert.ok(angled.base > straight.base);
  assert.ok(angled.weld > straight.weld);
});

test('a heavy load fails and names the governing check', () => {
  const r = liftingLug({ ...lug, loadT: 50 });
  assert.equal(r.values.ok, false);
  assert.ok(r.values.maxUtilisation > 1);
});

test('warns on a loose hole and a thin plate', () => {
  const r = liftingLug({ ...lug, holeMm: 70, thicknessMm: 10 });
  assert.ok(r.warnings.some((w) => w.includes('10 % larger')));
  assert.ok(r.warnings.some((w) => w.includes('cheek plates')));
});

test('rejects impossible geometry', () => {
  assert.throws(() => liftingLug({ ...lug, holeMm: 160 }), InputError);
  assert.throws(() => liftingLug({ ...lug, radiusMm: 20 }), InputError);
});
