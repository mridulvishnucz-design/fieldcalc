import { test } from 'node:test';
import assert from 'node:assert/strict';
import { centreOfGravity, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

test('two equal weights balance halfway', () => {
  const r = centreOfGravity({ items: [{ weightT: 2, x: 0 }, { weightT: 2, x: 4 }] });
  close(r.values.x, 2);
  close(r.values.totalWeightT, 4);
});

test('pump skid example in three axes', () => {
  const r = centreOfGravity({
    items: [
      { name: 'Base skid', weightT: 4, x: 3, y: 1, z: 0.15 },
      { name: 'Pump', weightT: 2.5, x: 2, y: 1, z: 0.8 },
      { name: 'Motor', weightT: 1.8, x: 4.2, y: 1, z: 0.7 },
      { name: 'Piping', weightT: 0.6, x: 3, y: 1.4, z: 1.2 },
    ],
  });
  close(r.values.totalWeightT, 8.9);
  close(r.values.x, (12 + 5 + 7.56 + 1.8) / 8.9);
  close(r.values.y, (4 + 2.5 + 1.8 + 0.84) / 8.9);
  close(r.values.z, (0.6 + 2 + 1.26 + 0.72) / 8.9);
});

test('splits the load between two lifting points', () => {
  const r = centreOfGravity({ items: [{ weightT: 10, x: 3 }], liftPointsX: { a: 0, b: 10 } });
  close(r.values.loadBT ?? 0, 3);
  close(r.values.loadAT ?? 0, 7);
});

test('warns when the CoG is outside the lifting points', () => {
  const r = centreOfGravity({ items: [{ weightT: 10, x: 12 }], liftPointsX: { a: 0, b: 10 } });
  assert.ok((r.values.loadAT ?? 0) < 0);
  assert.ok(r.warnings.some((w) => w.includes('tip')));
});

test('rejects empty and weightless input', () => {
  assert.throws(() => centreOfGravity({ items: [] }), InputError);
  assert.throws(() => centreOfGravity({ items: [{ weightT: 0, x: 1 }] }), InputError);
  assert.throws(() => centreOfGravity({ items: [{ weightT: 1, x: 1 }], liftPointsX: { a: 2, b: 2 } }), InputError);
});
