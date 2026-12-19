import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hydrotestPressure, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

test('same stress at test and design temperature: PT = 1.5 × P', () => {
  const r = hydrotestPressure({ designPressureBar: 10, allowableStressTestMpa: 138, allowableStressDesignMpa: 138 });
  close(r.values.testPressureBar, 15, 1e-9);
  close(r.values.pneumaticMinBar, 11, 1e-9);
  close(r.values.pneumaticMaxBar, 13.3, 1e-9);
});

test('hot service raises PT by ST/S', () => {
  const r = hydrotestPressure({ designPressureBar: 20, allowableStressTestMpa: 138, allowableStressDesignMpa: 115 });
  close(r.values.stressRatio, 1.2, 1e-9);
  close(r.values.testPressureBar, 36, 1e-9);
});

test('ST/S is capped at 6.5', () => {
  const r = hydrotestPressure({ designPressureBar: 10, allowableStressTestMpa: 200, allowableStressDesignMpa: 20 });
  close(r.values.stressRatio, 6.5, 1e-9);
  close(r.values.testPressureBar, 97.5, 1e-9);
  assert.ok(r.warnings.some((w) => w.includes('6.5')));
});

test('10 m of water adds 0.98 bar at the low point', () => {
  const r = hydrotestPressure({ designPressureBar: 10, allowableStressTestMpa: 138, allowableStressDesignMpa: 138, staticHeadM: 10 });
  close(r.values.staticHeadBar, 0.981, 0.001);
  close(r.values.lowPointPressureBar, 15.981, 0.001);
});

test('hoop stress and yield pressure on 6" Sch 40', () => {
  const r = hydrotestPressure({
    designPressureBar: 10, allowableStressTestMpa: 138, allowableStressDesignMpa: 138,
    odMm: 168.3, wallMm: 7.11, yieldMpa: 240,
  });
  // t after 12.5 % mill tolerance = 6.221 mm; 1.5 MPa × 168.3 ÷ (2 × 6.221)
  close(r.values.hoopStressMpa ?? 0, 20.29, 0.01);
  close(r.values.yieldPressureBar ?? 0, 177.4, 0.1);
});

test('warns when the test would yield the pipe', () => {
  const r = hydrotestPressure({
    designPressureBar: 150, allowableStressTestMpa: 138, allowableStressDesignMpa: 138,
    odMm: 168.3, wallMm: 7.11, yieldMpa: 240,
  });
  assert.ok(r.warnings.some((w) => w.includes('exceed yield')));
});

test('rejects bad input', () => {
  assert.throws(() => hydrotestPressure({ designPressureBar: 0, allowableStressTestMpa: 1, allowableStressDesignMpa: 1 }), InputError);
  assert.throws(() => hydrotestPressure({ designPressureBar: 1, allowableStressTestMpa: 1, allowableStressDesignMpa: 1, odMm: 100, wallMm: 5, millTolerancePct: 100 }), InputError);
});
