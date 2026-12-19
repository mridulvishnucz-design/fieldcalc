# Steel weight

`steelWeight({ shape, ...dimensions, lengthM?, quantity?, densityKgM3? })`

Mass per metre = A × ρ ÷ 10⁶ (kg/m, with A in mm² and ρ in kg/m³).

| Shape | Area A |
|---|---|
| `plate`, `flat` | w × t |
| `round-bar` | π/4 × d² |
| `square-bar` | a² |
| `equal-angle` | (2L − t) × t |
| `rectangular-hollow` | 2t × (B + H − 2t) |

**Example:** 10 mm plate = 78.5 kg/m².

**Limits:** angles and hollow sections ignore root, toe and corner radii, so they differ slightly from rolled-section tables. Use the manufacturer's table mass where it matters.
