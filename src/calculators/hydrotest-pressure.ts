import { type CalcResult, fmt, requireNonNegative, requirePositive, InputError } from '../types.ts';

export interface HydrotestInput {
  /** Internal design pressure P, bar g. */
  designPressureBar: number;
  /** Allowable stress at test temperature ST, MPa (ASME B31.3 Table A-1 / A-1M). */
  allowableStressTestMpa: number;
  /** Allowable stress at design temperature S, MPa. */
  allowableStressDesignMpa: number;
  /** Height from the highest point to the lowest point of the system, m. Default 0. */
  staticHeadM?: number;
  /** Specific gravity of the test fluid. Default 1 (water). */
  specificGravity?: number;
  /** Pipe outside diameter, mm. Needed for the hoop stress and yield checks. */
  odMm?: number;
  /** Nominal wall thickness, mm. */
  wallMm?: number;
  /** Mill under-tolerance, %. Default 12.5. */
  millTolerancePct?: number;
  /** Specified minimum yield strength, MPa. Omit to skip the yield check. */
  yieldMpa?: number;
}

export interface HydrotestValues {
  /** Stress ratio ST/S actually used (capped at 6.5). */
  stressRatio: number;
  /** Minimum hydrostatic test pressure at the highest point, bar g. */
  testPressureBar: number;
  staticHeadBar: number;
  /** Pressure at the lowest point, bar g. */
  lowPointPressureBar: number;
  /** Hoop stress at the lowest point, MPa. */
  hoopStressMpa?: number;
  /** Internal pressure that brings the hoop stress to yield, bar g. */
  yieldPressureBar?: number;
  /** Pneumatic test range per para. 345.5.4, bar g. */
  pneumaticMinBar: number;
  pneumaticMaxBar: number;
}

/**
 * Hydrostatic test pressure for metallic process piping, ASME B31.3 para. 345.4.2:
 * PT = 1.5 × P × ST/S, with ST/S not more than 6.5. Also reports static head,
 * a Barlow hoop stress check against yield and the pneumatic range (1.1P to the
 * lower of 1.33P and 90 % of the yield pressure, para. 345.5.4).
 */
export function hydrotestPressure(input: HydrotestInput): CalcResult<HydrotestValues> {
  const P = requirePositive('designPressureBar', input.designPressureBar);
  const ST = requirePositive('allowableStressTestMpa', input.allowableStressTestMpa);
  const S = requirePositive('allowableStressDesignMpa', input.allowableStressDesignMpa);
  const h = requireNonNegative('staticHeadM', input.staticHeadM ?? 0);
  const sg = requirePositive('specificGravity', input.specificGravity ?? 1);
  const steps: string[] = [];
  const warnings: string[] = [];

  const raw = ST / S;
  const ratio = Math.min(raw, 6.5);
  const PT = 1.5 * P * ratio;
  const headBar = 0.0980665 * sg * h;
  const low = PT + headBar;
  steps.push(`Stress ratio ST/S = ${fmt(ST, 1)} ÷ ${fmt(S, 1)} = ${fmt(raw, 3)}${raw > 6.5 ? ', capped at 6.5' : ''}`);
  steps.push(`PT = 1.5 × P × ST/S = 1.5 × ${fmt(P)} × ${fmt(ratio, 3)} = ${fmt(PT)} bar g (para. 345.4.2)`);
  steps.push(`Static head = 0.0981 × SG × h = 0.0981 × ${fmt(sg, 3)} × ${fmt(h, 1)} = ${fmt(headBar)} bar → lowest point ${fmt(low)} bar g`);
  if (raw > 6.5) warnings.push('ST/S is above 6.5, so 6.5 is used (para. 345.4.2).');

  const values: HydrotestValues = {
    stressRatio: ratio,
    testPressureBar: PT,
    staticHeadBar: headBar,
    lowPointPressureBar: low,
    pneumaticMinBar: 1.1 * P,
    pneumaticMaxBar: 1.33 * P,
  };

  if (input.odMm !== undefined && input.wallMm !== undefined) {
    const D = requirePositive('odMm', input.odMm);
    const t = requirePositive('wallMm', input.wallMm);
    const mt = requireNonNegative('millTolerancePct', input.millTolerancePct ?? 12.5);
    if (mt >= 100) throw new InputError('millTolerancePct must be below 100.');
    const tm = t * (1 - mt / 100);
    values.hoopStressMpa = ((low / 10) * D) / (2 * tm);
    steps.push(`Wall after mill tolerance = ${fmt(t)} × (1 − ${fmt(mt, 1)} %) = ${fmt(tm)} mm; hoop stress = P × D ÷ 2t = ${fmt(low / 10, 3)} × ${fmt(D, 1)} ÷ (2 × ${fmt(tm)}) = ${fmt(values.hoopStressMpa, 1)} MPa`);
    if (input.yieldMpa !== undefined && input.yieldMpa > 0) {
      const SY = input.yieldMpa;
      const Py = ((2 * SY * tm) / D) * 10;
      values.yieldPressureBar = Py;
      values.pneumaticMaxBar = Math.min(1.33 * P, 0.9 * Py);
      steps.push(`Pressure at yield = 2 × SY × t ÷ D = 2 × ${fmt(SY, 0)} × ${fmt(tm)} ÷ ${fmt(D, 1)} = ${fmt(Py)} bar g`);
      if (low > Py) {
        warnings.push(
          `At the lowest point the hoop stress would exceed yield. Para. 345.4.2 allows the test pressure to be reduced to the highest pressure that does not exceed yield (about ${fmt(Py - headBar)} bar g at the top here). Check longitudinal stress too, or test in sections.`,
        );
      }
      if (values.pneumaticMaxBar < values.pneumaticMinBar) warnings.push('The pneumatic range is empty: 90 % of the yield pressure is below 1.1 × P.');
    }
  }
  steps.push(`Pneumatic test: ${fmt(values.pneumaticMinBar)} to ${fmt(values.pneumaticMaxBar)} bar g (para. 345.5.4)`);
  if (h > 0) warnings.push(`Set the test so the highest point sees at least ${fmt(PT)} bar g; a gauge at the lowest point should read ${fmt(low)} bar g.`);
  warnings.push('Take ST and S from the B31.3 edition in your specification for the exact material.');
  return { values, steps, warnings };
}
