# Centre of gravity

`centreOfGravity({ items: [{ weightT, x, y?, z? }], liftPointsX?: { a, b } })`

## Formulas
X = Σ(w·x) ÷ Σw, and the same for Y and Z.

With two lifting points at Xa and Xb:
- load at B = W × (X − Xa) ÷ (Xb − Xa);
- load at A = W − B.

A negative share means the CoG is outside the lifting points and the load would tip.

## Example
2 t at x = 0 and 2 t at x = 4 → **X = 2 m**.
