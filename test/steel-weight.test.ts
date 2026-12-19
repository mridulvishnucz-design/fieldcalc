import { test } from 'node:test';
import assert from 'node:assert/strict';
import { steelWeight, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

test('10 mm steel plate weighs 78.5 kg per square metre', () => {
  const r = steelWeight({ shape: 'plate', widthMm: 1000, thicknessMm: 10 });
  close(r.values.massKgPerM, 78.5, 1e-9);
});

test('20 mm round bar = 2.47 kg/m', () => {
  close(steelWeight({ shape: 'round-bar', diameterMm: 20 }).values.massKgPerM, 2.466, 0.001);
});

test('square bar, flat and totals', () => {
  close(steelWeight({ shape: 'square-bar', sideMm: 25 }).values.massKgPerM, 4.906, 0.001);
  const flat = steelWeight({ shape: 'flat', widthMm: 50, thicknessMm: 6, lengthM: 6, quantity: 4 });
  close(flat.values.pieceMassKg, 2.355 * 6, 0.001);
  close(flat.values.totalMassKg, 2.355 * 24, 0.001);
});

test('equal angle 50 × 50 × 6 (no radii) and its warning', () => {
  const r = steelWeight({ shape: 'equal-angle', legMm: 50, thicknessMm: 6 });
  close(r.values.areaMm2, 564, 1e-9);
  close(r.values.massKgPerM, 4.427, 0.001);
  assert.equal(r.warnings.length, 1);
});

test('rectangular hollow 100 × 50 × 5 (no corner radii)', () => {
  const r = steelWeight({ shape: 'rectangular-hollow', heightMm: 100, widthMm: 50, thicknessMm: 5 });
  close(r.values.areaMm2, 1400, 1e-9);
  close(r.values.massKgPerM, 10.99, 0.001);
});

test('stainless density', () => {
  close(steelWeight({ shape: 'plate', widthMm: 1000, thicknessMm: 1, densityKgM3: 7930 }).values.massKgPerM, 7.93, 1e-9);
});

test('rejects impossible sections', () => {
  assert.throws(() => steelWeight({ shape: 'equal-angle', legMm: 6, thicknessMm: 6 }), InputError);
  assert.throws(() => steelWeight({ shape: 'rectangular-hollow', heightMm: 40, widthMm: 20, thicknessMm: 10 }), InputError);
  assert.throws(() => steelWeight({ shape: 'round-bar', diameterMm: 0 }), InputError);
});
