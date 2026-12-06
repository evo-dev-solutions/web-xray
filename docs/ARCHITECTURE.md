# Architecture

## Flow

```
textarea ──► DOMParser (text/html) ──► analyze(doc, source) ──► Report ──► renderReport (DOM)
                                                       └──► hints(report) ──► advice list
```

1. The user pastes HTML or loads an example.
2. `DOMParser` builds a document. Scripts do not run and nothing is fetched.
3. `analyze` walks the document once for element count and depth, then queries headings, images, scripts, stylesheets, forms, inputs and links.
4. `hints` turns the report into keys such as `alt` or `blocking`. The interface translates each key.

## Checks

| Check                  | Rule                                                                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Elements and depth     | Every element under `documentElement`; depth counts ancestors up to the root.                                                                       |
| Blocking scripts       | A `script` inside `head` without `defer`, `async` or `type="module"`.                                                                               |
| Images without alt     | No `alt` attribute at all. `alt=""` is accepted as decorative.                                                                                      |
| Inputs without a label | Not inside a `label`, no `for` pointing at a label, and no `aria-label`, `aria-labelledby` or `title`. Hidden and submit inputs are skipped. |
| Links without text     | No text, no `aria-label`, and no `img` inside.                                                                                                      |
| Skipped headings       | A heading more than one level deeper than the previous heading.                                                                                     |
| Single h1              | Exactly one `h1` expected.                                                                                                                          |

Thresholds for "large" (more than 1,500 elements) and "deep" (more than 15 levels) are constants in `src/analyze.ts`.

## Testing

- Unit: `tests/unit/analyze.test.ts` covers each check with small HTML fixtures; `tests/unit/i18n.test.ts` checks the dictionaries.
- End to end: `tests/e2e/app.test.ts` runs the built app in Chromium: first-visit dialog, pasted analysis, French switch, and a guard that no external request is made while analysing.
