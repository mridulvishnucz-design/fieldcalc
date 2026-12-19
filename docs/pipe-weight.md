# Pipe weight

`pipeWeight({ odMm, wallMm, densityKgM3?, lengthM?, quantity? })`

## Formula
Mass per metre = π × (OD − t) × t × ρ ÷ 10⁶  (kg/m, with OD and t in mm and ρ in kg/m³)

This is exact for a hollow circle: the mean circumference times the wall thickness times the density. ASME B36.10M uses the same relation for its plain-end mass column (0.0246615 × (D − t) × t for steel).

Other values:
- internal volume = π/4 × ID² ÷ 1000 (L/m);
- water-filled mass = pipe mass + 1 kg per litre;
- outside area = π × OD ÷ 1000 (m²/m).

## Sizes
`pipeSize(nps, schedule)` returns OD and wall from ASME B36.10M / B36.19M for ½" to 24", in schedules 10S (up to 12"), 10 (14" and up), 40, STD, 80, XS and 160.

## Example
6" Sch 40 carbon steel: OD 168.3, t 7.11 → **28.26 kg/m**. That matches the published value.

## Limits
- Plain-end pipe only. Coatings, linings, flanges and fittings are not included.
- Uses nominal wall thickness. Mill tolerance (typically −12.5 %) is not applied.
