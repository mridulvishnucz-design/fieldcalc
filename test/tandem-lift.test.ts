import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tandemLift, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

const base = {
  loadT: 100, weightContingencyPct: 0, pickSpanM: 10, cogFromAM: 4, loadTransferPct: 10,
  craneA: { chartCapacityT: 100, hookAndRiggingT: 2 },
  craneB: { chartCapacityT: 100, hookAndRiggingT: 2 },
};

test('shares follow statics, then allowance and hook weight are added', () => {
  const r = tandemLift(base);
  close(r.values.shareAT, 60);
  close(r.values.shareBT, 40);
  close(r.values.grossAT, 68);
  close(r.values.grossBT, 46);
  close(r.values.utilisationA, 0.68);
  assert.equal(r.values.ok, true);
  close(r.values.minChartAT, 68 / 0.75);
});

test('weight contingency scales the design load', () => {
  close(tandemLift({ ...base, weightContingencyPct: 5 }).values.designLoadT, 105);
});

test('flags a crane above the tandem limit', () => {
  const r = tandemLift({ ...base, craneA: { chartCapacityT: 80, hookAndRiggingT: 2 } });
  assert.equal(r.values.ok, false);
  assert.ok(r.warnings.some((w) => w.includes('tandem limit')));
});

test('always says it is a critical lift', () => {
  assert.ok(tandemLift(base).warnings.some((w) => w.includes('critical lift')));
});

test('rejects a CoG outside the pick points', () => {
  assert.throws(() => tandemLift({ ...base, cogFromAM: 11 }), InputError);
  assert.throws(() => tandemLift({ ...base, cogFromAM: -1 }), InputError);
});
