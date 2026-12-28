# TWD + Create React App

Example of using [TWD (Test While Developing)](https://brikev.github.io/twd/) in a **Create React App** project. CRA uses Webpack instead of Vite, so TWD is initialized manually with `initTWD` from `twd-js/bundled` and test files are discovered with Webpack's `require.context` — no Vite plugin involved.

## What's inside

- **Create React App 5** (Webpack, JavaScript)
- **[react-router v7](https://reactrouter.com/)** with route [loaders and actions](https://reactrouter.com/start/data/route-object) (`src/pages/TodoList/loader.js`, `action.js`)
- **[twd-js](https://www.npmjs.com/package/twd-js)** in-browser tests in `src/twd-tests/` (written in TypeScript — CRA's Babel strips the types, no `typescript` package needed)
- **json-server** mock API on port 3001 (`data/`), proxied via the CRA `proxy` field
- **CI** with [twd-cli](https://www.npmjs.com/package/twd-cli) running the tests headlessly plus OpenAPI **contract validation** of the request mocks (`contracts/todos-3.0.json`, configured in `twd.config.json`)

## How TWD is wired into CRA

1. The mock service worker lives in `public/mock-sw.js` (installed with `npx twd-js init public`).
2. `src/index.js` loads all `*.twd.test.ts` files in development and boots the sidebar:

```js
if (process.env.NODE_ENV === "development") {
  const context = require.context("./", true, /\.twd\.test\.ts$/);

  const testModules = {};
  context.keys().forEach((key) => {
    testModules[key] = async () => Promise.resolve(context(key));
  });

  const { initTWD } = await import('twd-js/bundled');

  initTWD(testModules, {
    open: true,
    search: true,
    serviceWorker: true,
    serviceWorkerUrl: '/mock-sw.js',
  });
}
```

Open the app in dev mode and the TWD sidebar appears with the test suites ready to run.

See the full guide: [TWD Framework Integration — Create React App](https://brikev.github.io/twd/frameworks#create-react-app-cra).

## Scripts

| Script | What it does |
|--------|--------------|
| `npm run serve:dev` | json-server (port 3001) + CRA dev server (port 3000) in parallel |
| `npm run dev` / `npm start` | CRA dev server only (TWD sidebar appears in-browser) |
| `npm run serve:coverage` | Same as `serve:dev` but the dev server is istanbul-instrumented for coverage |
| `npm run start:coverage` | Instrumented CRA dev server only |
| `npm run serve` | json-server only |
| `npm test` | Jest unit tests (TWD browser tests are excluded via `--testPathIgnorePatterns`) |
| `npm run coverage:report` | nyc report (text + HTML in `coverage/`) from the last twd-cli run |
| `npm run build` | Production build |

## Running the TWD tests

**In the browser:** `npm run serve:dev`, open http://localhost:3000, and run the suites from the sidebar. API calls are intercepted by the mock service worker; anything unmocked falls through to json-server.

**Headless (what CI does):** start json-server, then let twd-cli start the CRA server from `webServer` in `twd.config.json`:

```bash
npm run serve
npx twd-cli run
```

`twd.config.json` points twd-cli at http://localhost:3000, starts `npm run start:coverage` when that URL is free, and validates every request mock against the OpenAPI spec in `contracts/todos-3.0.json`, writing a report to `.twd/contract-report.md`. The GitHub Actions workflow (`.github/workflows/ci.yml`) does exactly this on every push/PR to `main` and posts the contract report on PRs.

## Code coverage

The [TWD coverage guide](https://twd.dev/coverage) uses `vite-plugin-istanbul`, which doesn't apply to CRA — but twd-cli itself is bundler-agnostic: it just reads the standard istanbul `window.__coverage__` global at the end of a run. So the only CRA-specific piece is instrumentation, handled by [`@cypress/instrument-cra`](https://github.com/cypress-io/instrument-cra), which injects `babel-plugin-istanbul` into CRA's webpack config without ejecting (dev server only, via the `-r` require hook in `start:coverage`).

```bash
npm run serve            # json-server on port 3001
npx twd-cli run          # starts the instrumented CRA server, runs the suite, writes .nyc_output/out.json
npm run coverage:report  # text summary + browsable HTML in coverage/
```

Regular `npm run dev` stays uninstrumented. CI starts json-server, twd-cli starts the instrumented server via `webServer`, and the workflow prints the coverage table after the test step.

## CRA-specific gotchas

- **Jest picks up TWD tests.** CRA's Jest matches `*.twd.test.ts`, but those tests only run in the browser — the `test` script excludes them with `--testPathIgnorePatterns=src/twd-tests`.
- **ESLint flags chai-style assertions.** CRA's `react-app/jest` preset reports `jest/valid-expect` errors for TWD's `expect(...).to.deep.equal(...)` and breaks dev-server compilation. This project relaxes those rules for TWD test files via `eslintConfig.overrides` in `package.json` — see the [CRA guide](https://brikev.github.io/twd/frameworks#create-react-app-cra) for the exact snippet.
