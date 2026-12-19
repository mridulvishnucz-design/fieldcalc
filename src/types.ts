/**
 * Every calculator returns the same shape: the numbers, the working that
 * produced them, and any warnings a competent person should read.
 */
export interface CalcResult<V> {
  /** Computed values. Units are in each field's name (for example `massKgPerM`). */
  values: V;
  /** Human-readable working, one line per step, in the order it was done. */
  steps: string[];
  /** Conditions that need attention. An empty array does not mean a lift or design is approved. */
  warnings: string[];
}

/** Standard gravity, m/s² (ISO 80000-3). Used to convert kN to tonnes-force. */
export const G = 9.80665;

/** Thrown when an input is missing, out of range or not a finite number. */
export class InputError extends RangeError {
  override name = 'InputError';
}

export function requirePositive(name: string, value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new InputError(`${name} must be a positive number (got ${String(value)}).`);
  }
  return value;
}

export function requireNonNegative(name: string, value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new InputError(`${name} must be zero or a positive number (got ${String(value)}).`);
  }
  return value;
}

/** Fixed-decimal formatting for working lines, independent of locale. */
export function fmt(n: number, decimals = 2): string {
  return Number.isFinite(n) ? n.toFixed(decimals) : '–';
}
