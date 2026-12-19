import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shackleEyebolt, InputError } from '../src/index.ts';

test('in-line 4 t picks the 4.75 t shackle', () => {
  const r = shackleEyebolt({ shackle: { loadT: 4 } });
  assert.equal(r.values.shackleSelectedWllT, 4.75);
});

test('a 45° side load needs WLL ÷ 0.7', () => {
  const r = shackleEyebolt({ shackle: { loadT: 7, sideLoadAngleDeg: 45 } });
  assert.equal(r.values.shackleRequiredWllT, 10);
  assert.equal(r.values.shackleSelectedWllT, 12);
});

test('exact step is accepted, above 150 t has no standard size', () => {
  assert.equal(shackleEyebolt({ shackle: { loadT: 8.5 } }).values.shackleSelectedWllT, 8.5);
  const big = shackleEyebolt({ shackle: { loadT: 151 } });
  assert.equal(big.values.shackleSelectedWllT, undefined);
  assert.ok(big.steps.some((s) => s.includes('above 150 t')));
});

test('shoulder eyebolt at 45° keeps 30 % of WLL', () => {
  const r = shackleEyebolt({ eyebolt: { ratedWllT: 2, loadT: 0.5, angleDeg: 45, type: 'shoulder' } });
  assert.ok(Math.abs((r.values.eyeboltCapacityT ?? 0) - 0.6) < 1e-12);
  assert.equal(r.values.eyeboltOk, true);
});

test('plain shank eyebolt at an angle is refused', () => {
  const r = shackleEyebolt({ eyebolt: { ratedWllT: 2, loadT: 0.1, angleDeg: 45, type: 'plain-shank' } });
  assert.equal(r.values.eyeboltOk, false);
  assert.equal(r.values.eyeboltCapacityT, 0);
});

test('needs something to check', () => {
  assert.throws(() => shackleEyebolt({}), InputError);
});
