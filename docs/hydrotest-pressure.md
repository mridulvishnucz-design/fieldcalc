# Hydrotest pressure (ASME B31.3)

`hydrotestPressure({ designPressureBar, allowableStressTestMpa, allowableStressDesignMpa, staticHeadM?, specificGravity?, odMm?, wallMm?, millTolerancePct?, yieldMpa? })`

## Formulas
- **Test pressure:** PT = 1.5 × P × ST/S, with ST/S capped at 6.5 (para. 345.4.2). PT applies at the highest point.
- **Static head:** 0.0980665 × SG × h bar, added at the lowest point.
- **Hoop stress (Barlow):** P × D ÷ 2t, using the wall after mill under-tolerance (default 12.5 %).
- **Yield pressure:** 2 × SY × t ÷ D. If the low point would exceed it, para. 345.4.2 allows PT to be reduced.
- **Pneumatic range (para. 345.5.4):** from 1.1 × P up to the lower of 1.33 × P and 90 % of the yield pressure.

## Example
P = 10 bar, ST = S = 138 MPa → **PT = 15 bar g**.

## Limits
- ST and S must come from Table A-1 / A-1M of the B31.3 edition in your specification.
- Longitudinal stress and occasional loads are not checked.
- This does not cover B31.1, B31.4, B31.8 or vessel codes.
