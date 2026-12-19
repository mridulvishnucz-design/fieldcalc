/**
 * Rigging reference data. Each table names its source; check the current
 * edition and the manufacturer's certificate, which always governs.
 */

/**
 * Grade 8 short-link chain, single-leg vertical WLL in tonnes, by nominal
 * chain diameter in mm. Source: EN 818-4 (chain slings, grade 8).
 */
export const GRADE8_CHAIN_WLL_T: Readonly<Record<number, number>> = {
  6: 1.12, 7: 1.5, 8: 2, 10: 3.15, 13: 5.3, 16: 8, 18: 10, 20: 12.5, 22: 15, 26: 21.2, 32: 31.5,
};

/**
 * Flat webbing and round sling colour code by vertical WLL in tonnes.
 * Source: EN 1492-1 and EN 1492-2. Ratings above 10 t are orange.
 */
export const WEBBING_COLOUR: Readonly<Record<number, string>> = {
  1: 'Violet', 2: 'Green', 3: 'Yellow', 4: 'Grey', 5: 'Red', 6: 'Brown', 8: 'Blue', 10: 'Orange',
};

export function webbingColour(wllT: number): string | undefined {
  return WEBBING_COLOUR[wllT] ?? (wllT > 10 ? 'Orange' : undefined);
}

/**
 * Minimum breaking force factor K for stranded wire rope, used in
 * Fmin (kN) = d² × Rr × K ÷ 1000. Source: EN 12385-4, rope classes 6×19 and 6×36.
 */
export const WIRE_ROPE_K = {
  /** 6×19 or 6×36 class, independent wire rope core (IWRC). */
  '6x36-iwrc': 0.356,
  /** 6×19 or 6×36 class, fibre core. */
  '6x36-fc': 0.33,
} as const;
export type WireRopeConstruction = keyof typeof WIRE_ROPE_K;

/**
 * Termination efficiency of a wire rope sling eye.
 * Source: EN 13411 series (ferrule-secured 90 %, hand-spliced 80 %, socketed 100 %).
 */
export const TERMINATION_EFFICIENCY = {
  ferrule: 0.9,
  'hand-splice': 0.8,
  socket: 1,
} as const;
export type Termination = keyof typeof TERMINATION_EFFICIENCY;

/**
 * Approximate efficiency of wire rope bent around a pin or edge of diameter
 * D, by ratio D/d (rope diameter d). Linear interpolation between points.
 * Source: Wire Rope Users Manual (Wire Rope Technical Board), D/d efficiency curve.
 */
export const BENDING_EFFICIENCY: ReadonlyArray<readonly [number, number]> = [
  [1, 0.5], [2, 0.65], [4, 0.75], [6, 0.79], [10, 0.83], [20, 0.88], [25, 0.89], [40, 0.92],
];

export function bendingEfficiency(ratio: number): number {
  const pts = BENDING_EFFICIENCY;
  const first = pts[0]!;
  const last = pts[pts.length - 1]!;
  if (ratio <= first[0]) return first[1];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (ratio <= b[0]) return a[1] + ((b[1] - a[1]) * (ratio - a[0])) / (b[0] - a[0]);
  }
  return last[1];
}
