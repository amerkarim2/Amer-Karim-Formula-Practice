# Amer Karim - Formula Practice

A marked drill on the thing that actually loses marks in the physics and chemistry papers: taking a
formula and finding one variable from the others. Pick a formula, or let it pick one for you, type your
answer, and it marks it and shows the rearranged formula.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Nine formulas**: `V = I R`, `F = m a`, `v = u + a t`, `rho = m / V`, `P = W / t`, `Q = I t`,
  `Q = m c dT`, `v = f lambda` and `n = m / M`, each with its own variables and units.
- **A question**: the formula, the variable to find, the values given and the answer with its unit, worked
  out from the formula itself rather than a second copy of the algebra.
- **Marking with a tolerance**: a rounded reading is not a wrong reading, so a small percentage is
  allowed and the percentage off is reported with the answer, which is what tells a student whether they
  slipped or misunderstood.
- **The rearranged formula**: each formula carries every one of its rearrangements written out, so
  `V = I R` gives `I = V / R` and `R = V / I`, and `v = u + a t` gives `a = (v - u) / t`. A first version
  built this text by pasting the right-hand side and listing the other variables, which produced
  nonsense like "I = I R"; the forms are now written out and the test pins them.
- **A repeatable drill**: the random questions come from a seed, so the same seed gives the same five
  questions and a student can go back to the same set. One test asks for forty seeds and checks every
  question it can produce has a finite right answer that marks as right.
- Refusals: a formula or a variable that is not on the shelf, a missing given value, a negative tolerance,
  and a drill length outside one to fifty.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the formulas and every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/formula-practice.test.mjs` - the suite.

## License

MIT, Amer Karim.