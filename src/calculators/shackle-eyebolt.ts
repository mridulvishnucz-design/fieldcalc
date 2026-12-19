import { type CalcResult, fmt, requirePositive, InputError } from '../types.ts';

/**
 * Standard bow and dee shackle WLL steps, tonnes. Typical of
 * manufacturer catalogues for alloy screw-pin and bolt-type shackles.
 */
export const SHACKLE_WLL_STEPS_T: readonly number[] = [
  0.5, 0.75, 1, 1.5, 2, 3.25, 4.75, 6.5, 8.5, 9.5, 12, 13.5, 17, 25, 35, 55, 85, 120, 150,
];

/** Shackle side-load reduction by angle from the shackle's plane. Typical manufacturer guidance. */
export const SHACKLE_SIDE_LOAD_FACTOR = { 0: 1, 45: 0.7, 90: 0.5 } as const;
export type SideLoadAngle = keyof typeof SHACKLE_SIDE_LOAD_FACTOR;

/**
 * Shoulder eyebolt capacity as a share of rated WLL, by angle from the eyebolt axis,
 * when loaded in the plane of the eye. Typical manufacturer guidance (ASME B30.26 practice).
 * Plain shank eyebolts are only rated for vertical (in-line) loading.
 */
export const EYEBOLT_ANGLE_FACTOR = { 0: 1, 45: 0.3, 90: 0.25 } as const;
export type EyeboltAngle = keyof typeof EYEBOLT_ANGLE_FACTOR;

export interface ShackleEyeboltInput {
  /** Shackle: load on the shackle, t, and the side-load angle (default in line). */
  shackle?: { loadT: number; sideLoadAngleDeg?: SideLoadAngle };
  /** Eyebolt: rated WLL from the marking, load on it and the angle from its axis. */
  eyebolt?: { ratedWllT: number; loadT: number; angleDeg?: EyeboltAngle; type: 'shoulder' | 'plain-shank' };
}

export interface ShackleEyeboltValues {
  shackleRequiredWllT?: number;
  /** Smallest standard shackle that is enough. Absent when above the largest step. */
  shackleSelectedWllT?: number;
  eyeboltCapacityT?: number;
  eyeboltOk?: boolean;
  eyeboltUtilisation?: number;
}

/** Shackle size selection with side-load derating, and eyebolt angle check. */
export function shackleEyebolt(input: ShackleEyeboltInput): CalcResult<ShackleEyeboltValues> {
  if (!input.shackle && !input.eyebolt) throw new InputError('Give a shackle, an eyebolt or both.');
  const values: ShackleEyeboltValues = {};
  const steps: string[] = [];
  const warnings: string[] = [];

  if (input.shackle) {
    const load = requirePositive('shackle.loadT', input.shackle.loadT);
    const f = SHACKLE_SIDE_LOAD_FACTOR[input.shackle.sideLoadAngleDeg ?? 0];
    const reqd = load / f;
    values.shackleRequiredWllT = reqd;
    const pick = SHACKLE_WLL_STEPS_T.find((s) => s >= reqd - 1e-9);
    if (pick !== undefined) values.shackleSelectedWllT = pick;
    steps.push(`Shackle WLL needed = load ÷ side-load factor = ${fmt(load)} ÷ ${f} = ${fmt(reqd)} t → ${pick !== undefined ? `next standard size ${pick} t` : 'above 150 t, use a special shackle'}`);
  }

  if (input.eyebolt) {
    const e = input.eyebolt;
    const wll = requirePositive('eyebolt.ratedWllT', e.ratedWllT);
    const load = requirePositive('eyebolt.loadT', e.loadT);
    const angle = e.angleDeg ?? 0;
    if (e.type === 'plain-shank' && angle !== 0) {
      values.eyeboltCapacityT = 0;
      values.eyeboltOk = false;
      steps.push('Plain shank eyebolt loaded at an angle: not permitted.');
      warnings.push('Plain shank eyebolts must only be loaded in line with the shank. Use a shoulder eyebolt or a swivel hoist ring.');
    } else {
      const f = EYEBOLT_ANGLE_FACTOR[angle];
      const cap = wll * f;
      values.eyeboltCapacityT = cap;
      values.eyeboltUtilisation = load / cap;
      values.eyeboltOk = cap >= load;
      steps.push(`Eyebolt capacity at ${angle}° = rated WLL × ${f} = ${fmt(wll)} × ${f} = ${fmt(cap)} t → ${values.eyeboltOk ? 'OK' : 'NOT OK'} for ${fmt(load)} t`);
      if (angle !== 0) warnings.push('Angled loads must be in the plane of the eye. Use a shim to align the eye if needed.');
    }
  }
  warnings.push("Reduction factors are typical manufacturer guidance. Your supplier's data and the marked WLL govern.");
  return { values, steps, warnings };
}
