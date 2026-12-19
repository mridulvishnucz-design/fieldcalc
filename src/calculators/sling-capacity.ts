import { type CalcResult, G, InputError, fmt, requireNonNegative, requirePositive } from '../types.ts';
import {
  GRADE8_CHAIN_WLL_T,
  TERMINATION_EFFICIENCY,
  type Termination,
  WIRE_ROPE_K,
  type WireRopeConstruction,
  bendingEfficiency,
  webbingColour,
} from '../data/rigging.ts';

export type SlingSpec =
  | {
      type: 'wire-rope';
      /** Nominal rope diameter d, mm. */
      diameterMm: number;
      /** Rope grade Rr, N/mm². Typical: 1770, 1960, 2160. */
      gradeNmm2: number;
      construction: WireRopeConstruction;
      termination: Termination;
      /** Design factor. Default 5. */
      safetyFactor?: number;
      /** Diameter of the pin or edge the rope bends around, mm. Omit or 0 for none. */
      bendDiameterMm?: number;
    }
  | { type: 'chain-grade8'; /** Nominal chain size, mm (EN 818-4 sizes). */ sizeMm: number }
  | { type: 'webbing'; /** Rated vertical WLL from the label, t. */ wllT: number };

export type Hitch =
  | { kind: 'vertical' }
  | { kind: 'choker' }
  | { kind: 'basket-vertical' }
  | { kind: 'basket-inclined'; angleFromVerticalDeg: number }
  | { kind: 'two-leg'; angleFromVerticalDeg: number }
  | { kind: 'three-or-four-leg'; angleFromVerticalDeg: number };

export interface SlingCapacityInput {
  sling: SlingSpec;
  hitch: Hitch;
  /** Load to lift, t. Optional: when given, the result says whether it is enough. */
  loadT?: number;
}

export interface SlingCapacityValues {
  /** Single-leg vertical working load limit, t. */
  wllT: number;
  /** Mode factor for the hitch (uniform load method). */
  modeFactor: number;
  /** Bending (D/d) reduction factor, 1 when not applicable. */
  bendFactor: number;
  /** Rated capacity in this hitch, t. */
  capacityT: number;
  /** Minimum breaking force, kN (wire rope only). */
  minBreakingForceKn?: number;
  /** Share of capacity used by `loadT`, 0–1+. */
  utilisation?: number;
  ok?: boolean;
  colour?: string;
}

/**
 * Uniform load method mode factors.
 * Source: EN 13414-1 (wire rope slings) and EN 818-4 (chain slings):
 * choker 0.8; basket 2.0 vertical, 1.4 at 0–45°, 1.0 at 45–60°;
 * 2-leg 1.4 / 1.0; 3- and 4-leg 2.1 / 1.5. Angles above 60° are not permitted.
 */
export function modeFactor(hitch: Hitch): number {
  switch (hitch.kind) {
    case 'vertical':
      return 1;
    case 'choker':
      return 0.8;
    case 'basket-vertical':
      return 2;
    case 'basket-inclined':
    case 'two-leg':
    case 'three-or-four-leg': {
      const a = requireNonNegative('angleFromVerticalDeg', hitch.angleFromVerticalDeg);
      if (a > 60) return 0;
      const multi = hitch.kind === 'three-or-four-leg';
      return a <= 45 ? (multi ? 2.1 : 1.4) : multi ? 1.5 : 1;
    }
  }
}

export function slingCapacity(input: SlingCapacityInput): CalcResult<SlingCapacityValues> {
  const { sling, hitch } = input;
  const steps: string[] = [];
  const warnings: string[] = [];
  let wllT: number;
  let bendFactor = 1;
  let minBreakingForceKn: number | undefined;
  let colour: string | undefined;

  if (sling.type === 'wire-rope') {
    const d = requirePositive('diameterMm', sling.diameterMm);
    const grade = requirePositive('gradeNmm2', sling.gradeNmm2);
    const sf = requirePositive('safetyFactor', sling.safetyFactor ?? 5);
    const k = WIRE_ROPE_K[sling.construction];
    const term = TERMINATION_EFFICIENCY[sling.termination];
    minBreakingForceKn = (d * d * grade * k) / 1000;
    wllT = (minBreakingForceKn * term) / sf / G;
    steps.push(`Minimum breaking force = d² × Rr × K ÷ 1000 = ${fmt(d, 1)}² × ${grade} × ${k} ÷ 1000 = ${fmt(minBreakingForceKn, 1)} kN`);
    steps.push(`WLL = MBF × termination ${term} ÷ design factor ${sf} ÷ g = ${fmt(wllT)} t`);
    const D = requireNonNegative('bendDiameterMm', sling.bendDiameterMm ?? 0);
    if (D > 0) {
      const ratio = D / d;
      bendFactor = Math.min(1, bendingEfficiency(ratio) / bendingEfficiency(25));
      steps.push(
        `D/d = ${fmt(ratio, 1)}: bending efficiency ${fmt(bendingEfficiency(ratio) * 100, 0)} % against ${fmt(bendingEfficiency(25) * 100, 0)} % at D/d 25 (usual rating basis) → factor ${fmt(bendFactor)}`,
      );
      if (ratio < 4) warnings.push('D/d below 4 seriously weakens wire rope and can kink it permanently. Use a larger pin, a thimble or edge protection.');
    }
    warnings.push('Calculated from rope data. The WLL marked on the sling governs.');
  } else if (sling.type === 'chain-grade8') {
    const w = GRADE8_CHAIN_WLL_T[sling.sizeMm];
    if (w === undefined) throw new InputError(`No EN 818-4 grade 8 rating for ${sling.sizeMm} mm chain.`);
    wllT = w;
    steps.push(`Grade 8 chain ${sling.sizeMm} mm single-leg WLL = ${w} t (EN 818-4)`);
  } else {
    wllT = requirePositive('wllT', sling.wllT);
    colour = webbingColour(wllT);
    steps.push(`Webbing / round sling rated ${wllT} t vertical (EN 1492)${colour ? `, colour ${colour}` : ''}`);
  }

  const mf = modeFactor(hitch);
  if (mf === 0) warnings.push('More than 60° from vertical is not permitted.');
  const capacityT = wllT * mf * bendFactor;
  steps.push(`Capacity = WLL × mode factor ${fmt(mf, 1)}${bendFactor < 1 ? ` × D/d factor ${fmt(bendFactor)}` : ''} = ${fmt(capacityT)} t`);

  const values: SlingCapacityValues = { wllT, modeFactor: mf, bendFactor, capacityT };
  if (minBreakingForceKn !== undefined) values.minBreakingForceKn = minBreakingForceKn;
  if (colour !== undefined) values.colour = colour;
  if (input.loadT !== undefined) {
    const load = requireNonNegative('loadT', input.loadT);
    values.utilisation = capacityT > 0 ? load / capacityT : Infinity;
    values.ok = capacityT >= load;
    steps.push(`Load ${fmt(load)} t ${values.ok ? '≤' : '>'} capacity ${fmt(capacityT)} t → ${values.ok ? 'OK' : 'NOT OK'}`);
  }
  return { values, steps, warnings };
}
