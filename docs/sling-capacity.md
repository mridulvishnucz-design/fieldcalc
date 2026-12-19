# Sling capacity

`slingCapacity({ sling, hitch, loadT? })`

## Sling types
| Type | Single-leg vertical WLL | Source |
|---|---|---|
| Wire rope | MBF = d² × Rr × K ÷ 1000 (kN); WLL = MBF × termination ÷ design factor ÷ g | EN 12385-4 (K), EN 13411 (termination) |
| Grade 8 chain | table by size, 6–32 mm | EN 818-4 |
| Webbing / round sling | the rated WLL you enter; colour code returned | EN 1492-1 / -2 |

- K is 0.356 for 6×19 / 6×36 IWRC and 0.330 for fibre core.
- Termination efficiency: ferrule 0.9, hand splice 0.8, socket 1.0.
- The default design factor is 5.

## Hitch (mode factor, uniform load method; EN 13414-1, EN 818-4)
| Hitch | 0–45° | 45–60° | > 60° |
|---|---|---|---|
| Vertical | 1.0 | | |
| Choker | 0.8 | | |
| Basket, legs vertical | 2.0 | | |
| Basket inclined / 2-leg | 1.4 | 1.0 | not permitted |
| 3- or 4-leg | 2.1 | 1.5 | not permitted |

Angles are measured from the vertical.

## Bending (wire rope only)
When `bendDiameterMm` is given, capacity is reduced by efficiency(D/d) ÷ efficiency(25). Efficiency comes from the Wire Rope Users Manual curve. Below D/d 4 a warning is issued.

## Examples
- 13 mm grade 8 chain, 2-leg at 45° → 5.3 × 1.4 = **7.42 t**. Published tables round this to 7.5 t.
- 20 mm 1770 IWRC rope → MBF **252 kN**, which matches EN 12385-4.

## Limits
- The uniform load method assumes the load is evenly shared and the centre of gravity is below the hook.
- For 3- and 4-leg slings it assumes only part of the legs carry the load. Calculate unsymmetric lifts separately.
- Does not cover temperature, chemical exposure or wear. The certificate and the marked WLL always govern.
