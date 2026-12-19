# Contributing

Thanks for helping. Engineers and developers are both welcome.

## Reporting a wrong number
Open an issue with four things:
1. the inputs;
2. what fieldcalc gave;
3. what you expected;
4. the reference: the standard and clause or table, a handbook page, or a certificate.

## Adding or changing a calculator
1. Put the formula in `src/calculators/<name>.ts` as a pure function that returns `CalcResult`. Units go in the names, like `massKgPerM`.
2. Put reference tables in `src/data/` with a comment naming the source and edition. Record facts such as dimensions and ratings; do not paste copyrighted standard text.
3. Add tests in `test/` that check against at least one published value.
4. Add a page in `docs/` with the formula, its source, its limits and one worked example.
5. Run `npm run check` before opening a pull request.

Keep it dependency-free. Throw `InputError` for bad input rather than returning NaN.
