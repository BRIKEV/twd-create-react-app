# TWD Project Patterns

## Project Configuration

- **Framework**: React 19 (Create React App / react-scripts 5, non-Vite)
- **Base path**: /
- **Dev server port**: 3000
- **App URL**: http://localhost:3000
- **Dev command**: npm start
- **Default branch**: main
- **Entry point**: src/index.js (manual `initTWD` block behind `process.env.NODE_ENV === "development"`)
- **Public folder**: public
- **Test lint**: npm run lint:twd
- **App lint**: npm run lint
- **Closing run**: full suite

Test files are discovered with webpack's `require.context("./", true, /\.twd\.test\.ts$/)`
in `src/index.js` — new tests must use the `.twd.test.ts` suffix to be picked up.
Coverage: twd-cli starts `npm run start:ci` (`@cypress/instrument-cra`) via `webServer`; print it with `npm run coverage:report`.
Every request is mocked, so json-server is only needed to use the app by hand (`npm run serve:dev`).

### Runner Commands

twd-cli drives its own headless browser and starts the CRA server from `webServer` in `twd.config.json`. A dev server that is already up is used and left running.

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should display the todo list"
npx twd-cli run --test "should create" --test "should delete"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should display the todo list"

# Lint TWD tests, applying the safe fixes (no dev server needed)
npx twd-lint --fix
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
```

## Visit Paths

```typescript
await twd.visit("/");
await twd.visit("/todos");
await twd.visit("/settings");
```

`twd.visit()` goes through React Router and mounts the page again, even on the same path, so no state reset is needed between tests.

## Loaders and Actions

React Router runs the loader again after every action. Mock the `GET` with the new data before the click that triggers a `POST` or `DELETE`. A failed action returns `{ error }`, shown with `role="alert"`; a failed loader shows `LoadError` with a "Try again" button.

## Standard beforeEach / afterEach

```typescript
beforeEach(() => {
  twd.clearRequestMockRules();
});

afterEach(() => {
  twd.clearRequestMockRules();
});
```

## Settings Tabs

The three panels of `/settings` are always mounted and the closed ones are `hidden`. Role queries ignore them, so open the tab first. `getByLabelText` finds their fields anyway. A tab with unsaved changes has "(edited)" in its accessible name, so match tabs with a regular expression: `{ name: /Profile/ }`.

## API Service Types

Service/API types are located in: `src/api`

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.
Requests go to relative `/api/...` URLs, proxied by CRA (`"proxy"` in package.json) to json-server on port 3001 (`npm run serve`).

## Contract Validation

`twd.config.json` validates mocks under `/api` against `contracts/todos-3.0.json` in strict `error` mode. A create answers 201 and a delete 200 with `{}`, as json-server does.

## Portals and Dialogs

Use `screenDomGlobal` instead of `screenDom` for elements rendered in portals (modals, dropdowns, tooltips):

```typescript
import { screenDomGlobal } from "twd-js";
const modal = screenDomGlobal.getByRole("dialog");
```
