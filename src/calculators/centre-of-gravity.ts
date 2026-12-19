import { type CalcResult, fmt, requireNonNegative, InputError } from '../types.ts';

export interface CogItem {
  name?: string;
  /** Weight, t (any consistent unit works). */
  weightT: number;
  /** Position of the item's own centre of gravity, m. */
  x: number;
  y?: number;
  z?: number;
}

export interface CentreOfGravityInput {
  items: CogItem[];
  /** Optional: X positions of two lifting points, m, to split the load between them. */
  liftPointsX?: { a: number; b: number };
}

export interface CentreOfGravityValues {
  totalWeightT: number;
  x: number;
  y: number;
  z: number;
  /** Load at lifting point A and B, t. Negative means the load would tip. */
  loadAT?: number;
  loadBT?: number;
}

/** Combined centre of gravity of several items: X = Σ(w·x) ÷ Σw, and the same for Y and Z. */
export function centreOfGravity(input: CentreOfGravityInput): CalcResult<CentreOfGravityValues> {
  if (input.items.length === 0) throw new InputError('Give at least one item.');
  let W = 0;
  let mx = 0;
  let my = 0;
  let mz = 0;
  for (const [i, it] of input.items.entries()) {
    const w = requireNonNegative(`items[${i}].weightT`, it.weightT);
    const coords = [it.x, it.y ?? 0, it.z ?? 0];
    if (!coords.every(Number.isFinite)) throw new InputError(`items[${i}] has a coordinate that is not a number.`);
    W += w;
    mx += w * it.x;
    my += w * (it.y ?? 0);
    mz += w * (it.z ?? 0);
  }
  if (W <= 0) throw new InputError('Total weight must be more than zero.');
  const x = mx / W;
  const y = my / W;
  const z = mz / W;
  const steps = [
    `Total weight Σw = ${fmt(W, 3)} t`,
    `X = Σ(w·x) ÷ Σw = ${fmt(mx, 3)} ÷ ${fmt(W, 3)} = ${fmt(x, 3)} m`,
    `Y = Σ(w·y) ÷ Σw = ${fmt(my, 3)} ÷ ${fmt(W, 3)} = ${fmt(y, 3)} m`,
    `Z = Σ(w·z) ÷ Σw = ${fmt(mz, 3)} ÷ ${fmt(W, 3)} = ${fmt(z, 3)} m`,
  ];
  const warnings: string[] = [];
  const values: CentreOfGravityValues = { totalWeightT: W, x, y, z };

  if (input.liftPointsX) {
    const { a, b } = input.liftPointsX;
    if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) throw new InputError('liftPointsX needs two different numbers.');
    const loadB = (W * (x - a)) / (b - a);
    const loadA = W - loadB;
    values.loadAT = loadA;
    values.loadBT = loadB;
    steps.push(`Load at B = W × (X − Xa) ÷ (Xb − Xa) = ${fmt(loadB, 3)} t; load at A = W − B = ${fmt(loadA, 3)} t`);
    if (loadA < 0 || loadB < 0) warnings.push('The centre of gravity is outside the two lifting points: the load will tip. Move the lifting points.');
  }
  warnings.push(`Set the hook directly over X = ${fmt(x)} m, Y = ${fmt(y)} m, and keep lifting points above the CoG height (${fmt(z)} m) so the load hangs stable.`);
  return { values, steps, warnings };
}
