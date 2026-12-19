# Lifting lug (pad-eye), preliminary

`liftingLug({ loadT, thicknessMm, widthMm, radiusMm, holeMm, pinMm, holeHeightMm, baseLengthMm, weldLegMm, yieldMpa, daf?, slingAngleDeg?, outOfPlanePct?, weldStrengthMpa? })`

## Checks
Utilisation = stress ÷ allowable. The allowables are ASD-style, in the manner of AISC 360 and ASME BTH-1.

| Check | Stress | Allowable |
|---|---|---|
| Net tension at the hole | P ÷ ((W − Dh) t) | 0.45 Fy |
| Pin bearing | P ÷ (Dp t) | 0.9 Fy |
| Tear-out | P ÷ (2 (R − Dh/2) t) | 0.4 Fy |
| Base (axial + in-plane + out-of-plane bending) | Pv/A + Ph·H/Z + Po·H/Z₂ | 0.6 Fy |
| Fillet welds, both sides | resultant on throat 0.707 s | 0.3 Fexx |

The design load is load × DAF (default 1.25). It is split into vertical and in-plane horizontal parts by the sling angle. A default 5 % out-of-plane load is added.

## Limits
- This is a preliminary check only. Cheek plates, the parent structure and local shell stresses, plus fatigue and brittle fracture, are not covered.
- The final design must be checked by a qualified engineer, for example to ASME BTH-1.
