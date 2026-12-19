import { type CalcResult, fmt, requireNonNegative, requirePositive, InputError } from '../types.ts';

export interface PipeWeightInput {
  /** Outside diameter, mm. */
  odMm: number;
  /** Wall thickness, mm. */
  wallMm: number;
  /** Material density, kg/m³. Default 7850 (carbon steel). */
  densityKgM3?: number;
  /** Length of one pipe, m. Default 1. */
  lengthM?: number;
  /** Number of pipes. Default 1. */
  quantity?: number;
}

export interface PipeWeightValues {
  idMm: number;
  massKgPerM: number;
  totalMassKg: number;
  totalLengthM: number;
  /** Internal volume, litres per metre. */
  volumeLPerM: number;
  totalVolumeL: number;
  /** Pipe plus fresh water (1 kg/L), kg per metre. Useful for hydrotest and support loads. */
  waterFilledKgPerM: number;
  /** Outside surface area, m² per metre (for painting and insulation). */
  outsideAreaM2PerM: number;
  totalOutsideAreaM2: number;
}

/**
 * Mass, volume and surface area of a round pipe.
 *
 * Mass per metre = π × (OD − t) × t × ρ ÷ 10⁶ (exact for a hollow circle:
 * the mean circumference times the wall thickness times density).
 */
export function pipeWeight(input: PipeWeightInput): CalcResult<PipeWeightValues> {
  const od = requirePositive('odMm', input.odMm);
  const t = requirePositive('wallMm', input.wallMm);
  const rho = requirePositive('densityKgM3', input.densityKgM3 ?? 7850);
  const len = requireNonNegative('lengthM', input.lengthM ?? 1);
  const qty = requireNonNegative('quantity', input.quantity ?? 1);
  if (2 * t >= od) throw new InputError('wallMm must be less than half of odMm.');

  const idMm = od - 2 * t;
  const massKgPerM = (Math.PI * (od - t) * t * rho) / 1e6;
  const volumeLPerM = ((Math.PI / 4) * idMm * idMm) / 1000;
  const outsideAreaM2PerM = (Math.PI * od) / 1000;
  const totalLengthM = len * qty;

  const steps = [
    `ID = OD − 2t = ${fmt(od)} − 2 × ${fmt(t)} = ${fmt(idMm)} mm`,
    `Mass = π × (OD − t) × t × ρ ÷ 10⁶ = π × ${fmt(od - t)} × ${fmt(t)} × ${rho} ÷ 10⁶ = ${fmt(massKgPerM, 3)} kg/m`,
    `Internal volume = π/4 × ID² ÷ 1000 = ${fmt(volumeLPerM, 3)} L/m`,
    `Outside area = π × OD ÷ 1000 = ${fmt(outsideAreaM2PerM, 4)} m²/m`,
    `Total length = ${fmt(len)} m × ${qty} = ${fmt(totalLengthM)} m → ${fmt(massKgPerM * totalLengthM, 1)} kg`,
  ];

  return {
    values: {
      idMm,
      massKgPerM,
      totalMassKg: massKgPerM * totalLengthM,
      totalLengthM,
      volumeLPerM,
      totalVolumeL: volumeLPerM * totalLengthM,
      waterFilledKgPerM: massKgPerM + volumeLPerM,
      outsideAreaM2PerM,
      totalOutsideAreaM2: outsideAreaM2PerM * totalLengthM,
    },
    steps,
    warnings: [],
  };
}
