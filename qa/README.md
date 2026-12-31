# Quality checks
Baseline: UmbralSC 3.9, single HTML application. No build or migration required. Run on Ubuntu 24.04 / Node 22. CI does not deploy.
- Playwright: five smoke checks plus four functional cases (theme persistence, global search boundaries, fleet filter/reset, mobile menu).
- ESLint: parse5 extracts executable inline scripts in memory; JSON data excluded. Syntax errors block; initial rule findings are warnings, including possible cross-script globals. HTML line references are retained. External scripts and inline event attributes are not covered.
- Lighthouse: mobile and desktop HTML/JSON reports; performance, accessibility, best practices, SEO. Baseline only, no score gates. External resource availability may affect scores.
Local: install Node 22 and Python 3; npm install --no-save --package-lock=false @playwright/test@1.51.1 eslint@9.22.0 globals@16.0.0 parse5@7.2.1 lighthouse@12.3.0; node qa/lint-inline.mjs; npx playwright install chromium; start python -m http.server 8000 separately; npx playwright test qa. See workflow for Lighthouse commands.
Review each PR: scope, regressions, console errors, accessibility, data persistence, authorization, secrets, and evidence. Record severity, file/line, reproduction and fix. Do not approve on unexecuted tests.
Run #7 passed five smoke checks; expanded suite and Lighthouse results pending CI. Version 3.10 is not validated by this baseline.
