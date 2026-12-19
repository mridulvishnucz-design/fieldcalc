import { type CalcResult, fmt, requireNonNegative, requirePositive, InputError } from '../types.ts';

export interface TandemCrane {
  /** Capacity from the crane's load chart at the planned radius and configuration, t. */
  chartCapacityT: number;
  /** Hook block, rigging and anything else hanging on this crane, t. Default 0. */
  hookAndRiggingT?: number;
}

export interface TandemLiftInput {
  /** Load weight, t. */
  loadT: number;
  /** Weight uncertainty allowance, %. Default 5. */
  weightContingencyPct?: number;
  /** Distance between the two pick points, m. */
  pickSpanM: number;
  /** Distance from pick point A to the load's centre of gravity, m. */
  cogFromAM: number;
  /** Load-transfer allowance for out-of-level lifting and unequal hoisting, %. Default 10. */
  loadTransferPct?: number;
  /** Maximum share of chart capacity allowed for each crane, %. Default 75. */
  maxChartUsePct?: number;
  craneA: TandemCrane;
  craneB: TandemCrane;
}

export interface TandemLiftValues {
  designLoadT: number;
  shareAT: number;
  shareBT: number;
  grossAT: number;
  grossBT: number;
  utilisationA: number;
  utilisationB: number;
  /** Smallest chart capacity each crane needs to stay within the limit, t. */
  minChartAT: number;
  minChartBT: number;
  ok: boolean;
}

/**
 * Load share between two cranes lifting one load, by statics:
 * B = W × a ÷ L and A = W − B, then each share is increased by the
 * load-transfer allowance and its hook and rigging weight are added.
 */
export function tandemLift(input: TandemLiftInput): CalcResult<TandemLiftValues> {
  const w = requirePositive('loadT', input.loadT);
  const unc = requireNonNegative('weightContingencyPct', input.weightContingencyPct ?? 5);
  const L = requirePositive('pickSpanM', input.pickSpanM);
  const a = input.cogFromAM;
  if (!Number.isFinite(a) || a < 0 || a > L) throw new InputError('cogFromAM must lie between 0 and pickSpanM: otherwise one crane would be lifted off.');
  const k = 1 + requireNonNegative('loadTransferPct', input.loadTransferPct ?? 10) / 100;
  const lim = requirePositive('maxChartUsePct', input.maxChartUsePct ?? 75);
  const capA = requirePositive('craneA.chartCapacityT', input.craneA.chartCapacityT);
  const capB = requirePositive('craneB.chartCapacityT', input.craneB.chartCapacityT);
  const hA = requireNonNegative('craneA.hookAndRiggingT', input.craneA.hookAndRiggingT ?? 0);
  const hB = requireNonNegative('craneB.hookAndRiggingT', input.craneB.hookAndRiggingT ?? 0);

  const W = w * (1 + unc / 100);
  const shareBT = (W * a) / L;
  const shareAT = W - shareBT;
  const grossAT = shareAT * k + hA;
  const grossBT = shareBT * k + hB;
  const utilisationA = grossAT / capA;
  const utilisationB = grossBT / capB;
  const ok = utilisationA * 100 <= lim && utilisationB * 100 <= lim;

  const steps = [
    `Design load W = ${fmt(w)} × (1 + ${unc} %) = ${fmt(W)} t`,
    `Crane B share = W × a ÷ L = ${fmt(W)} × ${fmt(a)} ÷ ${fmt(L)} = ${fmt(shareBT)} t; crane A = W − B = ${fmt(shareAT)} t`,
    `Gross on A = ${fmt(shareAT)} × ${fmt(k)} + ${fmt(hA)} = ${fmt(grossAT)} t → ${fmt(utilisationA * 100, 1)} % of ${fmt(capA, 1)} t`,
    `Gross on B = ${fmt(shareBT)} × ${fmt(k)} + ${fmt(hB)} = ${fmt(grossBT)} t → ${fmt(utilisationB * 100, 1)} % of ${fmt(capB, 1)} t`,
  ];
  const warnings: string[] = [];
  if (!ok) warnings.push(`A crane is above the ${lim} % tandem limit: choose a bigger crane or reduce the radius.`);
  warnings.push('Tandem lifts are critical lifts: an engineered lift plan, one lift supervisor and a trial lift are required.');

  return {
    values: {
      designLoadT: W,
      shareAT,
      shareBT,
      grossAT,
      grossBT,
      utilisationA,
      utilisationB,
      minChartAT: grossAT / (lim / 100),
      minChartBT: grossBT / (lim / 100),
      ok,
    },
    steps,
    warnings,
  };
}
