# TWD Project Patterns

## Project Configuration

- **Framework**: React 19 (Create React App / react-scripts 5, non-Vite)
- **Base path**: /
- **Dev server port**: 3000
- **App URL**: http://localhost:3000
- **Dev command**: npm run serve:dev
- **Default branch**: main
- **Entry point**: src/index.js (manual `initTWD` block behind `process.env.NODE_ENV === "development"`)
- **Public folder**: public
- **Closing run**: full suite

Test files are discovered with webpack's `require.context("./", true, /\.twd\.test\.ts$/)`
in `src/index.js` — new tests must use the `.twd.test.ts` suffix to be picked up.
Coverage: twd-cli starts `npm run start:coverage` (`@cypress/instrument-cra`) via `webServer` and reads it with `npx nyc report`. json-server still has to be started separately (`npm run serve`).

### Runner Commands

twd-cli drives its own headless browser and starts the CRA server from `twd.config.json` `webServer`. json-server still has to be up (`npm run serve`).

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should render the list"
npx twd-cli run --test "should create" --test "should show the error"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should render the list"
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
// Project-specific imports go here (added by user)
```

## Visit Paths

```typescript
await twd.visit("/");
await twd.visit("/todos");
```

## Standard beforeEach / afterEach

```typescript
beforeEach(() => {
  twd.clearRequestMockRules();
  twd.clearComponentMocks();
});

afterEach(() => {
  twd.clearRequestMockRules();
});
```

## API Service Types

Service/API types are located in: `src/api`

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.
Requests go to relative `/api/...` URLs, proxied by CRA (`"proxy"` in package.json) to json-server on port 3001 (`npm run serve`).

## Portals and Dialogs

Use `screenDomGlobal` instead of `screenDom` for elements rendered in portals (modals, dropdowns, tooltips):

```typescript
import { screenDomGlobal } from "twd-js";
const modal = screenDomGlobal.getByRole("dialog");
```
