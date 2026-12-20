# Sling length and angle

`slingLength({ loadT, spacingLengthM, solve, legs?, spacingWidthM?, equalised? })`

`solve` says what you know: `{ from: 'length', legLengthM }`, `{ from: 'angle', angleFromHorizontalDeg }` or `{ from: 'headroom', headroomM }`. The other two are worked out.

## Method
1. Reach d is the horizontal distance from the hook to a pick point: half the spacing for a 2-leg bridle, half the diagonal of the pick-point rectangle for a 4-leg bridle.
2. Geometry: θ = acos(d ÷ L), headroom h = √(L² − d²).
3. Leg tension T = W ÷ (n × sin θ). The angle factor 1 ÷ sin θ is the multiplier in ASME B30.9 sling tables.
4. A rigid 4-leg bridle counts n = 2, because two diagonal legs can end up carrying the load. Pass `equalised: true` only with an equaliser or adjustable legs.

## Example
- 10 t load, pick points 6 m apart, 5 m legs → reach 3 m, headroom 4 m, sin θ = 0.8.
- Tension per leg = 10 ÷ (2 × 0.8) = 6.25 t.

## Ratings
- 60° or more from horizontal: good.
- 45° to 60°: acceptable, with a warning below 45°.
- Below 30°: not acceptable. Use longer slings or a spreader beam.

## Limits
- Assumes the centre of gravity is under the hook, at the centre of the pick points. For an offset CoG, legs carry unequal loads: see [centre of gravity](centre-of-gravity.md).
- Check each leg's tension against the sling's WLL with [`slingCapacity`](sling-capacity.md).

Try it online: https://mecharyan.com/tools/rigging/sling-length-calculator/
