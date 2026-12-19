# Tandem lift

`tandemLift({ loadT, pickSpanM, cogFromAM, craneA, craneB, weightContingencyPct?, loadTransferPct?, maxChartUsePct? })`

## Method
1. Design load W = load × (1 + contingency). The default contingency is 5 %.
2. Statics give each crane's share: B = W × a ÷ L, and A = W − B.
3. Gross load on each crane = share × (1 + load-transfer allowance) + hook and rigging. The default allowance is 10 %, covering out-of-level lifting and unequal hoisting.
4. Each crane's utilisation = gross ÷ chart capacity, checked against the tandem limit (default 75 %).

## Example
- 100 t load, 10 m span, CoG 4 m from A → shares 60 t and 40 t.
- With 10 % allowance and 2 t hooks → gross loads 68 t and 46 t.

## Limits
- The method assumes rigid pick points on a level beam.
- Tandem lifts are critical lifts. They need an engineered lift plan, a single lift supervisor and a trial lift.
