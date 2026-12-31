# Quality checks
Baseline: UmbralSC 3.9, single HTML application. No build or migration required.
The workflow serves a local copy, runs Chromium desktop/mobile smoke checks and uploads the report. It does not deploy.
Review each PR: scope, regressions, console errors, accessibility, data persistence, authorization, secrets, and evidence. Record severity, file/line, reproduction and fix. Do not approve on unexecuted tests.
Next: establish actual navigation/search/theme/storage selectors and add functional regression cases; inventory inline scripts before ESLint; establish Lighthouse baseline before enforcing budgets. Do not claim these checks are implemented yet.
Local: install Node 22 and Python 3; run npm install --no-save --package-lock=false @playwright/test@1.51.1; npx playwright install chromium; start python -m http.server 8000 in a separate terminal; run npx playwright test qa/smoke.spec.cjs.
