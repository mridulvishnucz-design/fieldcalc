import { type CalcResult, fmt, requireNonNegative, requirePositive, InputError } from '../types.ts';

/** Section shape and its dimensions, all in mm. */
export type SteelShape =
  | { shape: 'plate'; widthMm: number; thicknessMm: number }
  | { shape: 'flat'; widthMm: number; thicknessMm: number }
  | { shape: 'round-bar'; diameterMm: number }
  | { shape: 'square-bar'; sideMm: number }
  | { shape: 'equal-angle'; legMm: number; thicknessMm: number }
  | { shape: 'rectangular-hollow'; heightMm: number; widthMm: number; thicknessMm: number };

export type SteelWeightInput = SteelShape & {
  /** Length of one piece, m. Default 1. */
  lengthM?: number;
  /** Number of pieces. Default 1. */
  quantity?: number;
  /** Density, kg/m³. Default 7850 (carbon steel). */
  densityKgM3?: number;
};

export interface SteelWeightValues {
  areaMm2: number;
  massKgPerM: number;
  pieceMassKg: number;
  totalMassKg: number;
}

/** Cross-section area in mm². Angles and hollow sections ignore corner radii. */
export function sectionArea(s: SteelShape): { areaMm2: number; formula: string } {
  switch (s.shape) {
    case 'plate':
    case 'flat': {
      const w = requirePositive('widthMm', s.widthMm);
      const t = requirePositive('thicknessMm', s.thicknessMm);
      return { areaMm2: w * t, formula: `A = w × t = ${fmt(w, 1)} × ${fmt(t, 1)}` };
    }
    case 'round-bar': {
      const d = requirePositive('diameterMm', s.diameterMm);
      return { areaMm2: (Math.PI / 4) * d * d, formula: `A = π/4 × d² = π/4 × ${fmt(d, 1)}²` };
    }
    case 'square-bar': {
      const a = requirePositive('sideMm', s.sideMm);
      return { areaMm2: a * a, formula: `A = a² = ${fmt(a, 1)}²` };
    }
    case 'equal-angle': {
      const l = requirePositive('legMm', s.legMm);
      const t = requirePositive('thicknessMm', s.thicknessMm);
      if (t >= l) throw new InputError('thicknessMm must be less than legMm.');
      return { areaMm2: (2 * l - t) * t, formula: `A = (2L − t) × t = (2 × ${fmt(l, 1)} − ${fmt(t, 1)}) × ${fmt(t, 1)}` };
    }
    case 'rectangular-hollow': {
      const h = requirePositive('heightMm', s.heightMm);
      const b = requirePositive('widthMm', s.widthMm);
      const t = requirePositive('thicknessMm', s.thicknessMm);
      if (2 * t >= Math.min(h, b)) throw new InputError('thicknessMm must be less than half of the smaller side.');
      return { areaMm2: 2 * t * (b + h - 2 * t), formula: `A = 2t × (B + H − 2t) = 2 × ${fmt(t, 1)} × (${fmt(b, 1)} + ${fmt(h, 1)} − 2 × ${fmt(t, 1)})` };
    }
  }
}

/** Mass of plates, bars, flats, angles and hollow sections. */
export function steelWeight(input: SteelWeightInput): CalcResult<SteelWeightValues> {
  const rho = requirePositive('densityKgM3', input.densityKgM3 ?? 7850);
  const len = requireNonNegative('lengthM', input.lengthM ?? 1);
  const qty = requireNonNegative('quantity', input.quantity ?? 1);
  const { areaMm2, formula } = sectionArea(input);
  const massKgPerM = (areaMm2 * rho) / 1e6;
  const warnings: string[] = [];
  if (input.shape === 'equal-angle') warnings.push('Root and toe radii are ignored, so the result differs slightly from rolled-section tables (usually a little lower).');
  if (input.shape === 'rectangular-hollow') warnings.push('Corner radii are ignored, so the result is slightly above hollow-section table values.');
  return {
    values: { areaMm2, massKgPerM, pieceMassKg: massKgPerM * len, totalMassKg: massKgPerM * len * qty },
    steps: [
      `${formula} = ${fmt(areaMm2, 1)} mm²`,
      `Mass = A × ρ ÷ 10⁶ = ${fmt(areaMm2, 1)} × ${rho} ÷ 10⁶ = ${fmt(massKgPerM, 3)} kg/m`,
      `Total = ${fmt(massKgPerM, 3)} × ${fmt(len)} m × ${qty} = ${fmt(massKgPerM * len * qty, 1)} kg`,
    ],
    warnings,
  };
}
