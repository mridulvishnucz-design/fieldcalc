import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pipeWeight, pipeSize, InputError } from '../src/index.ts';

const close = (actual: number, expected: number, tol = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ${expected} ± ${tol}, got ${actual}`);

// Plain-end masses published in ASME B36.10M for carbon steel (7850 kg/m³).
const published: Array<[string, '40' | '80', number]> = [
  ['2', '40', 5.44],
  ['6', '40', 28.26],
  ['8', '80', 64.64],
];

for (const [nps, sch, kgm] of published) {
  test(`${nps}" Sch ${sch} matches the ASME B36.10M mass of ${kgm} kg/m`, () => {
    const size = pipeSize(nps, sch);
    assert.ok(size);
    close(pipeWeight({ odMm: size.odMm, wallMm: size.wallMm }).values.massKgPerM, kgm);
  });
}

test('totals scale with length and quantity', () => {
  const r = pipeWeight({ odMm: 168.3, wallMm: 7.11, lengthM: 6, quantity: 10 });
  close(r.values.totalLengthM, 60, 1e-9);
  close(r.values.totalMassKg, r.values.massKgPerM * 60, 1e-9);
  close(r.values.idMm, 154.08, 1e-9);
});

test('water-filled mass adds 1 kg per litre of bore', () => {
  const r = pipeWeight({ odMm: 114.3, wallMm: 6.02 });
  close(r.values.waterFilledKgPerM - r.values.massKgPerM, r.values.volumeLPerM, 1e-9);
});

test('stainless density changes the mass in proportion', () => {
  const cs = pipeWeight({ odMm: 60.3, wallMm: 2.77 }).values.massKgPerM;
  const ss = pipeWeight({ odMm: 60.3, wallMm: 2.77, densityKgM3: 7930 }).values.massKgPerM;
  close(ss / cs, 7930 / 7850, 1e-12);
});

test('pipeSize accepts common spellings and knows 10S vs 10', () => {
  assert.deepEqual(pipeSize('1 1/2', '40'), { odMm: 48.3, wallMm: 3.68 });
  assert.deepEqual(pipeSize('6"', 'STD'), { odMm: 168.3, wallMm: 7.11 });
  assert.equal(pipeSize('6', '10'), undefined);
  assert.equal(pipeSize('14', '10S'), undefined);
  assert.equal(pipeSize('14', '10')?.wallMm, 6.35);
});

test('rejects impossible input', () => {
  assert.throws(() => pipeWeight({ odMm: 10, wallMm: 5 }), InputError);
  assert.throws(() => pipeWeight({ odMm: -1, wallMm: 1 }), InputError);
  assert.throws(() => pipeWeight({ odMm: Number.NaN, wallMm: 1 }), InputError);
});
