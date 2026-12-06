# Contributing to Web X-Ray

Thank you for helping. Small, focused changes are easiest to review.

## Before you open a pull request

```bash
npm install
npm run check
```

`npm run check` runs the typecheck, the linter, the unit tests, the production build and the browser tests. CI runs the same steps.

## Guidelines

- Keep the analysis pure: `src/analyze.ts` takes a Document-like object and returns plain data. Do not read the page or the network from there.
- Every new user-facing string goes in **both** dictionaries in `src/strings.ts`. A unit test fails when the English and French keys differ.
- Do not add runtime dependencies. The app is a static page.
- Write text with `textContent`, never `innerHTML`, so pasted HTML is never executed.
- Add a unit test for each new check and an e2e test for each new control.

## Commit messages

Use the imperative mood (`Add label check for select elements`). Explain the why in the body when it is not obvious.
