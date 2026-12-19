# Shackle and eyebolt

`shackleEyebolt({ shackle?: { loadT, sideLoadAngleDeg? }, eyebolt?: { ratedWllT, loadT, angleDeg?, type } })`

## Shackle
- Required WLL = load ÷ side-load factor (0° = 1.0, 45° = 0.7, 90° = 0.5).
- The result is the next size up from the standard steps, 0.5 t to 150 t.

## Eyebolt
- **Shoulder eyebolt:** capacity = rated WLL × angle factor (0° = 1.0, 45° = 0.30, 90° = 0.25). Angled loads must be in the plane of the eye.
- **Plain shank eyebolt:** in-line loading only. Any angle is refused.

## Source
These factors are typical manufacturer guidance, in line with ASME B30.26 practice. Your supplier's data and the marked WLL govern.
