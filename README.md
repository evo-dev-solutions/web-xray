# Web X-Ray

[![CI](https://github.com/evo-dev-solutions/web-xray/actions/workflows/ci.yml/badge.svg)](https://github.com/evo-dev-solutions/web-xray/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](tsconfig.json)
[![Zero runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen.svg)](package.json)

**Web X-Ray looks inside a web page.** Paste its HTML and see how big the document is, how deep it nests, what its heading outline looks like, and which hints matter: blocking scripts in the head, images without alt text, inputs without labels, links with no text.

> Everything runs in your browser. Nothing is fetched from the network: only the HTML you paste is analysed. It is a teaching tool, not a full audit.

Live demo: <https://evo-dev-solutions.netlify.app/web-xray/> (English by default, French via the **FR** button or `?lang=fr`).

![Web X-Ray in English](docs/screenshots/desktop.png)

![Web X-Ray in French](docs/screenshots/desktop-fr.png)

## What you can do

- **Paste** any HTML, or **load** one of the two examples (a clean article and a page with problems).
- **Read the structure**: element count, maximum nesting depth, images, scripts, stylesheets, forms, byte size.
- **Read the outline**: every heading in order, with skipped levels counted.
- **Read the hints**: what to fix, ordered by how much it matters.

## Quick start

```bash
npm install
npm run dev        # watch build into dist/
npm run build      # production build
npm test           # unit tests (node:test + linkedom)
npm run test:e2e   # browser tests (Playwright; set CHROME_PATH to use a local Chrome)
npm run check      # typecheck, lint, unit tests, build, e2e
```

## Design

| Part      | File                         | Notes                                                                              |
| --------- | ---------------------------- | ---------------------------------------------------------------------------------- |
| Analysis  | `src/analyze.ts`             | pure functions over any Document-like object; `hints()` turns a report into advice |
| Examples  | `src/examples.ts`            | two bilingual sample pages                                                         |
| Interface | `src/main.ts`, `src/i18n.ts` | DOMParser (no scripts, no network), results via `textContent`, English and French  |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the rules of each check and the test plan.

## Limits

- Static HTML only: no JavaScript execution, no CSS layout, no network requests, no real browser timings.
- Hints are heuristics. A blocking script in the head is reported even if it is tiny; an empty link may have an accessible name from its context.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and run `npm run check` first. Security reports: see [SECURITY.md](SECURITY.md).

## Licence

MIT. See [LICENSE](LICENSE).

Open source by Evo Dev Solutions: Engineering the extraordinary.
