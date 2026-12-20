# fieldcalc

[![CI](https://github.com/mridulvishnucz-design/fieldcalc/actions/workflows/ci.yml/badge.svg)](https://github.com/mridulvishnucz-design/fieldcalc/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/mridulvishnucz-design/fieldcalc)](https://github.com/mridulvishnucz-design/fieldcalc/releases) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Tested, source-cited calculators for lifting, rigging and piping work.

Every calculator is a plain function. It takes inputs with units in their names, and returns three things:
- the numbers;
- the step-by-step working that produced them;
- warnings a competent person should read.

There are no dependencies, and it runs in Node and in the browser.

> **Safety notice.** fieldcalc helps you plan and check. It does not approve a lift or a design. Results must be checked by a competent person against the equipment's certificates, the manufacturer's data and the standards that apply to your site. The marked WLL on any lifting accessory always governs.

## Calculators

Want to use them without code? Each calculator runs free in the browser at [mecharyan.com/tools](https://mecharyan.com/tools/), along with many more.

| Calculator | Function | Based on | Try it |
|---|---|---|---|
| Sling capacity (wire rope, grade 8 chain, webbing; all hitches) | [`slingCapacity`](docs/sling-capacity.md) | EN 12385-4, EN 13414-1, EN 818-4, EN 1492 | [online](https://mecharyan.com/tools/rigging/sling-capacity-calculator/) |
| Shackle size and eyebolt angle check | [`shackleEyebolt`](docs/shackle-eyebolt.md) | Manufacturer guidance, ASME B30.26 practice | [online](https://mecharyan.com/tools/rigging/shackle-eyebolt-calculator/) |
| Lifting lug (pad-eye), preliminary | [`liftingLug`](docs/lifting-lug.md) | ASD allowables, AISC 360 / ASME BTH-1 style | [online](https://mecharyan.com/tools/rigging/lifting-lug-calculator/) |
| Sling length, angle and leg tension (2- and 4-leg bridles) | [`slingLength`](docs/sling-length.md) | Geometry, ASME B30.9 angle factor | [online](https://mecharyan.com/tools/rigging/sling-length-calculator/) |
| Tandem lift load share | [`tandemLift`](docs/tandem-lift.md) | Statics, common critical-lift practice | [online](https://mecharyan.com/tools/rigging/tandem-lift-calculator/) |
| Centre of gravity and lift-point split | [`centreOfGravity`](docs/centre-of-gravity.md) | Statics | [online](https://mecharyan.com/tools/rigging/centre-of-gravity-calculator/) |
| Pipe weight, volume and surface area | [`pipeWeight`](docs/pipe-weight.md) | ASME B36.10M / B36.19M dimensions | [online](https://mecharyan.com/tools/piping/pipe-weight-calculator/) |
| Steel plate, bar and section weight | [`steelWeight`](docs/steel-weight.md) | Geometry and density | [online](https://mecharyan.com/tools/structural/steel-weight-calculator/) |
| Hydrotest and pneumatic test pressure | [`hydrotestPressure`](docs/hydrotest-pressure.md) | ASME B31.3 para. 345.4.2 / 345.5.4 | [online](https://mecharyan.com/tools/oil-gas/hydrotest-pressure-calculator/) |

## Install

Install a release straight from GitHub:

```sh
npm install https://github.com/mridulvishnucz-design/fieldcalc/releases/download/v0.2.0/fieldcalc-0.2.0.tgz
```

Or track the latest code on `main`:

```sh
npm install github:mridulvishnucz-design/fieldcalc
```

The package is not on the npm registry yet.

## Use

```js
import { pipeWeight, pipeSize, slingCapacity } from 'fieldcalc';

const size = pipeSize('6', '40');               // { odMm: 168.3, wallMm: 7.11 }
const pipe = pipeWeight({ ...size, lengthM: 6, quantity: 10 });
pipe.values.massKgPerM;                          // 28.26
pipe.steps;                                      // working, line by line

const sling = slingCapacity({
  sling: { type: 'chain-grade8', sizeMm: 13 },
  hitch: { kind: 'two-leg', angleFromVerticalDeg: 45 },
  loadT: 7,
});
sling.values.capacityT;                          // 7.42
sling.values.ok;                                 // true
sling.warnings;                                  // []
```

Bad input (negative sizes, NaN, a wall thicker than the pipe, an unknown chain size) throws an `InputError`. It never returns a silent wrong number.

## How results are checked

- Every formula and table names its source in the code and in [docs/](docs/).
- Tests compare results with values published in the standards. For example, 6" Sch 40 = 28.26 kg/m (ASME B36.10M), and 20 mm 1770 IWRC rope MBF = 252 kN (EN 12385-4).
- Run them yourself with `npm test`.

Found a number that disagrees with a standard or a certificate? Please [open an issue](../../issues) with the reference. That is the most valuable contribution you can make.

## Roadmap

- **v0.1:** eight calculators.
- **v0.2:** adds sling length and angle.
- **Next:** weld heat input, crane wind speed, pipe wall thickness and lifting beam ([open issues](https://github.com/mridulvishnucz-design/fieldcalc/issues)).
- **Later:** pulling force, weld consumables, paint quantity, inch-dia, and a WordPress plugin.

## Development

```sh
npm install
npm run check   # type check + tests
npm run build   # emits dist/
```

Requires Node 22.18 or newer, because tests run TypeScript directly.

## Credits

The calculators started as the engineering tools on [mecharyan.com/tools](https://mecharyan.com/tools/). They were released as open source with Mecharyan Engineering LLP's permission.

## Licence

[MIT](LICENSE)
