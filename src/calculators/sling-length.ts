import { type CalcResult, fmt, requireNonNegative, requirePositive, InputError } from '../types.ts';

/** What is known about the bridle; the other two of length, angle and headroom are solved. */
export type SlingLengthSolve =
  | { from: 'length'; legLengthM: number }
  | { from: 'angle'; angleFromHorizontalDeg: number }
  | { from: 'headroom'; headroomM: number };

export interface SlingLengthInput {
  /** Load weight, t. */
  loadT: number;
  /** 2-leg bridle (pick points in a line) or 4-leg bridle (rectangular pick points). Default 2. */
  legs?: 2 | 4;
  /** Distance between pick points along the length, m. */
  spacingLengthM: number;
  /** Distance between pick points across the width, m. Needed for 4 legs. */
  spacingWidthM?: number;
  /** 4-leg bridle only: true when all four legs share the load (equaliser or adjustable legs). Default false. */
  equalised?: boolean;
  solve: SlingLengthSolve;
}

export interface SlingLengthValues {
  /** Sling angle measured from the horizontal, degrees. */
  angleFromHorizontalDeg: number;
  legLengthM: number;
  /** Vertical distance from the pick points to the hook, m. */
  headroomM: number;
  /** Horizontal distance from the hook to each pick point, m. */
  reachM: number;
  /** 1 ÷ sin θ. */
  angleFactor: number;
  /** Legs assumed to carry the load. */
  loadBearingLegs: number;
  tensionPerLegT: number;
  rating: 'good' | 'acceptable' | 'too flat';
}

const DEG = Math.PI / 180;

/**
 * Solves sling leg length, sling angle or headroom for a 2-leg or 4-leg bridle,
 * then the tension in each leg. Assumes the centre of gravity is under the hook,
 * at the centre of the pick points.
 */
export function slingLength(input: SlingLengthInput): CalcResult<SlingLengthValues> {
  const W = requireNonNegative('loadT', input.loadT);
  const legs = input.legs ?? 2;
  if (legs !== 2 && legs !== 4) throw new InputError('legs must be 2 or 4');
  const sx = requirePositive('spacingLengthM', input.spacingLengthM);
  const sy = legs === 4 ? requirePositive('spacingWidthM', input.spacingWidthM ?? NaN) : 0;
  const d = legs === 4 ? Math.hypot(sx, sy) / 2 : sx / 2;
  const steps = [
    legs === 4
      ? `Reach d = √(${fmt(sx)}² + ${fmt(sy)}²) ÷ 2 = ${fmt(d, 3)} m (half the diagonal)`
      : `Reach d = ${fmt(sx)} ÷ 2 = ${fmt(d, 3)} m`,
  ];

  let L: number, a: number, h: number;
  const s = input.solve;
  if (s.from === 'length') {
    L = requirePositive('legLengthM', s.legLengthM);
    if (L <= d) throw new InputError(`legLengthM must be more than the reach of ${fmt(d, 3)} m, or the sling cannot reach the hook`);
    a = Math.acos(d / L);
    h = Math.sqrt(L * L - d * d);
    steps.push(`θ = acos(d ÷ L) = acos(${fmt(d, 3)} ÷ ${fmt(L, 3)}) = ${fmt(a / DEG, 1)}°`, `Headroom h = √(L² − d²) = ${fmt(h, 3)} m`);
  } else if (s.from === 'angle') {
    const deg = s.angleFromHorizontalDeg;
    if (!(deg > 0 && deg < 90)) throw new InputError('angleFromHorizontalDeg must be between 0 and 90');
    a = deg * DEG;
    L = d / Math.cos(a);
    h = d * Math.tan(a);
    steps.push(`L = d ÷ cos θ = ${fmt(L, 3)} m`, `Headroom h = d × tan θ = ${fmt(h, 3)} m`);
  } else {
    h = requirePositive('headroomM', s.headroomM);
    L = Math.hypot(h, d);
    a = Math.atan2(h, d);
    steps.push(`L = √(h² + d²) = ${fmt(L, 3)} m`, `θ = atan(h ÷ d) = ${fmt(a / DEG, 1)}°`);
  }

  const n = legs === 4 && input.equalised ? 4 : 2;
  const factor = 1 / Math.sin(a);
  const T = W / (n * Math.sin(a));
  // Round off float noise so that exactly 60° or 45° gets the rating it should.
  const deg = Math.round((a / DEG) * 1e9) / 1e9;
  steps.push(
    `Angle factor = 1 ÷ sin θ = ${fmt(factor, 3)}`,
    `Tension per leg T = W ÷ (n × sin θ) = ${fmt(W)} ÷ (${n} × ${fmt(Math.sin(a), 3)}) = ${fmt(T)} t`,
  );

  const warnings: string[] = [];
  if (legs === 4 && !input.equalised) warnings.push('Rigid 4-leg bridle: only 2 legs are assumed to carry the load. Count all 4 only with an equaliser or adjustable legs.');
  if (deg < 30) warnings.push('Angle below 30° from horizontal is not acceptable: use longer slings or a spreader beam.');
  else if (deg < 45) warnings.push('Angle below 45° from horizontal: leg tension is high. 60° or more is preferred.');

  return {
    values: {
      angleFromHorizontalDeg: deg,
      legLengthM: L,
      headroomM: h,
      reachM: d,
      angleFactor: factor,
      loadBearingLegs: n,
      tensionPerLegT: T,
      rating: deg >= 60 ? 'good' : deg >= 45 ? 'acceptable' : 'too flat',
    },
    steps,
    warnings,
  };
}
