import { type CalcResult, G, fmt, requireNonNegative, requirePositive, InputError } from '../types.ts';

export interface LiftingLugInput {
  /** Static load on this lug, t. */
  loadT: number;
  /** Dynamic amplification factor. Default 1.25. */
  daf?: number;
  /** Sling angle from vertical, in the plane of the lug, degrees. Default 0. */
  slingAngleDeg?: number;
  /** Out-of-plane load as a share of the design load, %. Default 5. */
  outOfPlanePct?: number;
  /** Plate thickness t, mm. */
  thicknessMm: number;
  /** Lug width at the hole W, mm. */
  widthMm: number;
  /** Outer radius around the hole R, mm. */
  radiusMm: number;
  /** Hole diameter Dh, mm. */
  holeMm: number;
  /** Shackle pin diameter Dp, mm. */
  pinMm: number;
  /** Height of the hole centre above the base H, mm. */
  holeHeightMm: number;
  /** Length of the lug base (weld length per side) Lb, mm. */
  baseLengthMm: number;
  /** Fillet weld leg size s, mm (both sides). */
  weldLegMm: number;
  /** Plate yield strength Fy, N/mm². */
  yieldMpa: number;
  /** Weld metal tensile strength Fexx, N/mm². Default 480 (E70). */
  weldStrengthMpa?: number;
}

export interface LiftingLugValues {
  designLoadKn: number;
  /** Utilisation (stress ÷ allowable) of each check. 1 = at the limit. */
  netTension: number;
  pinBearing: number;
  tearOut: number;
  base: number;
  weld: number;
  governing: 'netTension' | 'pinBearing' | 'tearOut' | 'base' | 'weld';
  maxUtilisation: number;
  ok: boolean;
}

/**
 * Preliminary pad-eye check with allowable-stress limits in the style of
 * AISC 360 (ASD) and ASME BTH-1: net tension 0.45 Fy, pin bearing 0.9 Fy,
 * tear-out shear 0.4 Fy, combined base stress 0.6 Fy, fillet weld 0.3 Fexx.
 */
export function liftingLug(input: LiftingLugInput): CalcResult<LiftingLugValues> {
  const P = requirePositive('loadT', input.loadT);
  const daf = requirePositive('daf', input.daf ?? 1.25);
  const th = (requireNonNegative('slingAngleDeg', input.slingAngleDeg ?? 0) * Math.PI) / 180;
  const oop = requireNonNegative('outOfPlanePct', input.outOfPlanePct ?? 5);
  const t = requirePositive('thicknessMm', input.thicknessMm);
  const Wl = requirePositive('widthMm', input.widthMm);
  const R = requirePositive('radiusMm', input.radiusMm);
  const Dh = requirePositive('holeMm', input.holeMm);
  const Dp = requirePositive('pinMm', input.pinMm);
  const H = requirePositive('holeHeightMm', input.holeHeightMm);
  const Lb = requirePositive('baseLengthMm', input.baseLengthMm);
  const s = requirePositive('weldLegMm', input.weldLegMm);
  const fy = requirePositive('yieldMpa', input.yieldMpa);
  const fe = requirePositive('weldStrengthMpa', input.weldStrengthMpa ?? 480);
  if (Dh >= Wl) throw new InputError('holeMm must be smaller than widthMm.');
  if (Dh / 2 >= R) throw new InputError('holeMm / 2 must be smaller than radiusMm.');

  const Pd = P * daf * G * 1000; // N
  const Pv = Pd * Math.cos(th);
  const Ph = Pd * Math.sin(th);
  const Po = (Pd * oop) / 100;
  const pct = (u: number) => `${fmt(u * 100, 0)} %`;
  const steps = [`Design load = ${fmt(P)} t × DAF ${daf} × g = ${fmt(Pd / 1000, 1)} kN (vertical ${fmt(Pv / 1000, 1)}, in-plane horizontal ${fmt(Ph / 1000, 1)}, out-of-plane ${fmt(Po / 1000, 1)} kN)`];

  const s1 = Pd / ((Wl - Dh) * t);
  const netTension = s1 / (0.45 * fy);
  steps.push(`Net tension: P ÷ ((W − Dh) × t) = ${fmt(s1, 1)} N/mm² vs 0.45 Fy = ${fmt(0.45 * fy, 0)} → ${pct(netTension)}`);

  const s2 = Pd / (Dp * t);
  const pinBearing = s2 / (0.9 * fy);
  steps.push(`Pin bearing: P ÷ (Dp × t) = ${fmt(s2, 1)} N/mm² vs 0.9 Fy = ${fmt(0.9 * fy, 0)} → ${pct(pinBearing)}`);

  const s3 = Pd / (2 * (R - Dh / 2) * t);
  const tearOut = s3 / (0.4 * fy);
  steps.push(`Tear-out: P ÷ (2 × (R − Dh/2) × t) = ${fmt(s3, 1)} N/mm² vs 0.4 Fy = ${fmt(0.4 * fy, 0)} → ${pct(tearOut)}`);

  const s4 = Pv / (Lb * t) + (Ph * H) / ((t * Lb * Lb) / 6) + (Po * H) / ((Lb * t * t) / 6);
  const base = s4 / (0.6 * fy);
  steps.push(`Lug base: Pv/A + Ph·H/Z + Po·H/Z₂ = ${fmt(s4, 1)} N/mm² vs 0.6 Fy = ${fmt(0.6 * fy, 0)} → ${pct(base)}`);

  const a = 0.707 * s;
  const Aw = 2 * Lb * a;
  const fa = Pv / Aw + (Ph * H) / ((2 * a * Lb * Lb) / 6) + (Po * H) / (Lb * a * (t + a));
  const fs = Math.hypot(Ph, Po) / Aw;
  const s5 = Math.hypot(fa, fs);
  const weld = s5 / (0.3 * fe);
  steps.push(`Weld (2 fillets, throat ${fmt(a, 1)} mm): resultant ${fmt(s5, 1)} N/mm² vs 0.3 × ${fe} = ${fmt(0.3 * fe, 0)} → ${pct(weld)}`);

  const checks = { netTension, pinBearing, tearOut, base, weld };
  const [governing, maxUtilisation] = (Object.entries(checks) as Array<[LiftingLugValues['governing'], number]>).reduce((m, c) => (c[1] > m[1] ? c : m));

  const warnings: string[] = [];
  if (Dp >= Dh) warnings.push('The pin does not fit the hole.');
  else if (Dh > 1.1 * Dp) warnings.push('The hole is more than 10 % larger than the pin, so bearing stress concentrates. Keep the hole close to the pin size.');
  if (t < 0.25 * Dp) warnings.push('The plate is thin for this pin: consider cheek plates.');
  warnings.push('Preliminary check only. The lug, any cheek plates and the structure it is welded to must be checked by a qualified engineer (for example to ASME BTH-1).');

  return {
    values: { designLoadKn: Pd / 1000, ...checks, governing, maxUtilisation, ok: maxUtilisation <= 1 },
    steps,
    warnings,
  };
}
