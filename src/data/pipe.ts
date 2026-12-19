/**
 * Welded and seamless steel pipe dimensions.
 *
 * Source: ASME B36.10M (carbon and alloy steel pipe) and ASME B36.19M
 * (stainless steel pipe, "S" schedules). Values are outside diameter and
 * nominal wall thickness in millimetres. Dimensions are facts recorded from
 * the standard's tables; check the current edition for critical work.
 */

export type Schedule = '10S' | '10' | '40' | 'STD' | '80' | 'XS' | '160';

export interface PipeSize {
  /** Nominal pipe size, inches, as commonly written. */
  nps: string;
  /** Outside diameter, mm. */
  odMm: number;
  /** Nominal wall thickness by schedule, mm. Absent = not listed for this size. */
  wallMm: Partial<Record<Schedule, number>>;
}

// [NPS, OD, Sch 10S (≤12") or Sch 10 (≥14"), Sch 40, STD, Sch 80, XS, Sch 160]
const ROWS: ReadonlyArray<readonly [string, number, number, number, number, number, number, number]> = [
  ['1/2', 21.3, 2.11, 2.77, 2.77, 3.73, 3.73, 4.78],
  ['3/4', 26.7, 2.11, 2.87, 2.87, 3.91, 3.91, 5.56],
  ['1', 33.4, 2.77, 3.38, 3.38, 4.55, 4.55, 6.35],
  ['1-1/4', 42.2, 2.77, 3.56, 3.56, 4.85, 4.85, 6.35],
  ['1-1/2', 48.3, 2.77, 3.68, 3.68, 5.08, 5.08, 7.14],
  ['2', 60.3, 2.77, 3.91, 3.91, 5.54, 5.54, 8.74],
  ['2-1/2', 73.0, 3.05, 5.16, 5.16, 7.01, 7.01, 9.53],
  ['3', 88.9, 3.05, 5.49, 5.49, 7.62, 7.62, 11.13],
  ['4', 114.3, 3.05, 6.02, 6.02, 8.56, 8.56, 13.49],
  ['5', 141.3, 3.4, 6.55, 6.55, 9.53, 9.53, 15.88],
  ['6', 168.3, 3.4, 7.11, 7.11, 10.97, 10.97, 18.26],
  ['8', 219.1, 3.76, 8.18, 8.18, 12.7, 12.7, 23.01],
  ['10', 273.0, 4.19, 9.27, 9.27, 15.09, 12.7, 28.58],
  ['12', 323.8, 4.57, 10.31, 9.53, 17.48, 12.7, 33.32],
  ['14', 355.6, 6.35, 11.13, 9.53, 19.05, 12.7, 35.71],
  ['16', 406.4, 6.35, 12.7, 9.53, 21.44, 12.7, 40.49],
  ['18', 457.0, 6.35, 14.27, 9.53, 23.83, 12.7, 45.24],
  ['20', 508.0, 6.35, 15.09, 9.53, 26.19, 12.7, 50.01],
  ['24', 610.0, 6.35, 17.48, 9.53, 30.96, 12.7, 59.54],
];

export const PIPE_SIZES: readonly PipeSize[] = ROWS.map(([nps, odMm, s10, s40, std, s80, xs, s160]) => {
  const thin: Partial<Record<Schedule, number>> = parseNps(nps) <= 12 ? { '10S': s10 } : { '10': s10 };
  return { nps, odMm, wallMm: { ...thin, '40': s40, STD: std, '80': s80, XS: xs, '160': s160 } };
});

function parseNps(nps: string): number {
  const [whole, frac] = nps.split('-');
  const part = (s: string) => (s.includes('/') ? Number(s.split('/')[0]) / Number(s.split('/')[1]) : Number(s));
  return frac === undefined ? part(whole ?? '0') : part(whole ?? '0') + part(frac);
}

/**
 * Looks up OD and wall thickness for a nominal size and schedule.
 * `nps` accepts "6", "6\"", "1-1/2" or "1 1/2".
 */
export function pipeSize(nps: string, schedule: Schedule): { odMm: number; wallMm: number } | undefined {
  const key = nps.replace(/["”\s]+$/g, '').trim().replace(/\s+/, '-');
  const row = PIPE_SIZES.find((p) => p.nps === key);
  const wall = row?.wallMm[schedule];
  return row && wall !== undefined ? { odMm: row.odMm, wallMm: wall } : undefined;
}

/** Common material densities, kg/m³. */
export const DENSITY_KG_M3 = {
  carbonSteel: 7850,
  stainless304: 7930,
  stainless316: 7980,
  duplexStainless: 7800,
  crMoAlloySteel: 7860,
  castIron: 7200,
  aluminium: 2700,
  copper: 8960,
  brass: 8500,
} as const;
