# TWD + Create React App: a mini tutorial

A small app with todos and a settings page, built with [Create React App](https://create-react-app.dev/) (Webpack, React 19 and React Router 7) and tested with [TWD (Test While Developing)](https://twd.dev/). Use it to see what TWD gives you, one step at a time.

Create React App is deprecated, and new projects should start with something else. This repo is for the app you already have: TWD works in it as it is, with no eject and no migration.

![TWD sidebar next to the settings page of a Create React App project: a test edits the name in one tab and the weekly digest in another, saves both, and then all the tests pass](docs/twd-sidebar.gif)

Those are real tests, clicking through the real app in the browser. No backend is running: TWD mocks every request.

| Step | What you get |
|---|---|
| [1. Watch tests in the browser](#1-watch-tests-in-the-browser) | A sidebar next to your app that runs tests while you code |
| [2. Read a test](#2-read-a-test) | Mock the API, use the page, check the result |
| [3. Run them headlessly](#3-run-them-headlessly) | The same tests in the terminal, ready for CI |
| [4. Contract testing](#4-contract-testing) | Mocks that cannot drift from your OpenAPI spec |
| [5. Code coverage](#5-code-coverage) | Which lines your tests never reach |
| [6. Video of a test](#6-video-of-a-test) | A clip for whoever reviews your pull request |
| [7. All of it in CI](#7-all-of-it-in-ci) | Two short GitHub Actions workflows |

## Start

```sh
npm install
npm start
```

Open <http://localhost:3000>. The TWD sidebar is on the left.

You don't need an API to run the tests. To use the app by hand, run `npm run serve:dev` instead: it also starts a JSON Server on port 3001.

## 1. Watch tests in the browser

In the sidebar:

- Press **Run All**, or the play button next to one test.
- Set **Speed** to 300 or 600 ms to follow each step.
- Click through the log of a test to see every query, event and assertion.

Now edit [`src/twd-tests/todoList.twd.test.ts`](src/twd-tests/todoList.twd.test.ts) and save. The page reloads with your change, ready to run again.

### Add TWD to your own Create React App

The `twd()` plugin is for Vite, and Create React App uses Webpack. Four small pieces replace it.

**Start TWD in [`src/index.js`](src/index.js)**, before the app. Webpack's `require.context` finds the test files, so a new `*.twd.test.ts` file appears in the sidebar on its own:

```js
if (process.env.NODE_ENV === "development") {
  const context = require.context("./", true, /\.twd\.test\.ts$/);

  const testModules = {};
  context.keys().forEach((key) => {
    testModules[key] = async () => {
      return Promise.resolve(context(key));
    };
  });

  const { initTWD } = await import('twd-js/bundled');

  initTWD(testModules, {
    search: true, // filter box
    pace: true, // speed selector
  });
}
```

The production build removes the whole block.

**Keep the mock service worker in `public/`**. Create it with this command, and run it again when you update `twd-js`:

```sh
npx twd-js init public
```

Create React App copies `public/` into the build, so the `build` script deletes that file afterwards: `react-scripts build && rm -f build/mock-sw.js`.

**Keep Jest away from the TWD tests.** Both use names that end in `.test.ts`, but TWD tests only run in a browser. In Jest they fail with `Cannot find module 'twd-js/runner'`. The `test` script leaves them out:

```json
"test": "react-scripts test --testPathIgnorePatterns=src/twd-tests"
```

**Relax two groups of ESLint rules.** The `react-app/jest` preset takes TWD tests for Jest tests and reports lines like `expect(...).to.deep.equal(...)` as errors. See `overrides` under `eslintConfig` in [`package.json`](package.json).

The tests here are TypeScript in a JavaScript project. You don't have to install `typescript` for that, because Babel removes the types. Nothing checks them, though.

More: [Create React App setup](https://twd.dev/frameworks#create-react-app-cra).

## 2. Read a test

Most tests have three parts: mock, act and check. This is a shorter version of one in `todoList.twd.test.ts`:

```ts
it("should delete a todo", async () => {
  // 1. Mock the API, always before the visit
  await twd.mockRequest("getTodoList", {
    method: "GET",
    url: "/api/todos",
    response: todoListMock,
    status: 200,
  });
  await twd.mockRequest("deleteTodo", {
    method: "DELETE",
    url: "/api/todos/1",
    response: {},
    status: 200,
  });

  // 2. Use the page as a person would
  await twd.visit("/todos");
  await userEvent.click(await screenDom.findByRole("button", { name: "Delete Learn TWD" }));

  // 3. Check what happened
  await twd.waitForRequest("deleteTodo");
});
```

The queries come from [Testing Library](https://testing-library.com/docs/queries/about/), so they find elements by role, label or text. If you have React Testing Library tests, you already know them. The difference is that there is no `render`, no `act` and no router to wrap: the test visits the page in the running app.

This app loads and changes its data with React Router loaders and actions, and that affects the tests in three ways:

- **After an action, React Router runs the loader again.** The list on the screen comes from that second request. Mock `GET /api/todos` with the new list before you click, or the old one comes back.
- **`twd.waitFor` is for things that disappear.** A deleted todo is still on the page until that second request ends, so a check with `queryBy*` or `twd.notExists` can run too early.
- **`twd.visit("/todos")` uses the router.** It creates the page again, even when you are already on it, so forms and component state start clean in every test.

### A form with tabs

[`src/twd-tests/settings.twd.test.ts`](src/twd-tests/settings.twd.test.ts) tests a bigger form. It has three tabs, a bar that says which ones have unsaved changes, and one button to save them all.

![A TWD test records the settings page of a Create React App project: a new name in the Profile tab, a digest on Fridays in the Notifications tab, and a bar that says all changes are saved](docs/settings.gif)

Two ideas from those tests that you can use in your own forms:

- **Check the body of the request.** Only the edited tabs are sent, and `waitForRequest` returns what the app sent:

  ```ts
  const rule = await twd.waitForRequest("saveSettings");
  expect(rule.request).to.deep.equal(changes);
  ```

- **Test the failed save too.** One test mocks a 500, checks that the changes are still in the form, mocks a 200 and presses the button again.

More: [writing tests](https://twd.dev/writing-tests) and [API mocking](https://twd.dev/api-mocking).

## 3. Run them headlessly

```sh
npm run test:ci
```

[`twd-cli`](https://twd.dev/ci-execution) starts the dev server, runs the tests in headless Chrome and stops the server. It writes a report to `.twd/report/index.html`.

The server starts with `npm run start:ci`, which sets `BROWSER=none` so Create React App does not open a browser tab.

Some useful options:

```sh
# Only the tests whose name matches
npx twd-cli run --test "create a todo"

# Look for flaky tests: slow down the CPU and repeat
npx twd-cli run --cpu-throttle 6 --repeat 5
```

Lint the tests in seconds, without a browser:

```sh
npm run lint:twd
```

## 4. Contract testing

A mock can be wrong and the test still passes. To avoid that, `twd-cli` checks every mock against [`contracts/todos-3.0.json`](contracts/todos-3.0.json), the OpenAPI spec of the API.

Try it. In [`src/twd-tests/mocks/todoList.json`](src/twd-tests/mocks/todoList.json), add a field to the first todo that the API does not have:

```diff
  "id": "1",
+ "rocket": true,
  "title": "Learn TWD",
```

Run `npm run test:ci` again. The tests still pass, but the run now fails:

```
MOCK ✗ GET /todos (200): mock "getTodoList"
  → response[0].rocket: unexpected property "rocket"
```

The setup is in [`twd.config.json`](twd.config.json):

```json
"contracts": [
  {
    "source": "./contracts/todos-3.0.json",
    "baseUrl": "/api",
    "mode": "error",
    "strict": true
  }
]
```

You will also see warnings (⚠) for responses the spec does not describe, such as the 500 errors some tests use. They don't fail the run.

More: [contract testing](https://twd.dev/contract-testing).

## 5. Code coverage

`npm run test:ci` also collects coverage. Print it, and create a page in `coverage/index.html`, with:

```sh
npm run coverage:report
```

The TWD coverage guide uses a Vite plugin. Here [`@cypress/instrument-cra`](https://github.com/cypress-io/instrument-cra) does that job: it adds Istanbul to the Webpack config of Create React App, without ejecting. It needs one flag, in the `start:coverage` script:

```json
"start:coverage": "react-scripts -r @cypress/instrument-cra start"
```

If `npm start` is still running, stop it first. `twd-cli` would use that server, which has no coverage turned on.

Look at the uncovered lines rather than the total. In `src/pages/TodoList/TodoItem.js` they point to the message for a todo that could not be deleted, which no test has seen yet: a good first one to write yourself.

More: [coverage](https://twd.dev/coverage).

## 6. Video of a test

```sh
npx twd-cli run --record --test "create a todo"
```

This needs [ffmpeg](https://ffmpeg.org/) 8 or later. You get one clip per test in `.twd/report/recordings/`, without the sidebar.

In a pull request, add the `record` label. The recording workflow then records the tests the branch added and comments a link to the videos. See it in [#1](https://github.com/BRIKEV/twd-create-react-app/pull/1).

The size and speed of the clips are under `record` in `twd.config.json`.

More: [recording](https://twd.dev/recording).

## 7. All of it in CI

| Workflow | When it runs | What it does |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | Pushes and pull requests to `main` | Lints, runs the Jest and TWD tests, comments the contract report on the pull request and prints the coverage |
| [`twd-record.yml`](.github/workflows/twd-record.yml) | A pull request gets the `record` label | Records the tests the branch added and comments a link to the videos |

## Project structure

```
contracts/               # OpenAPI spec the mocks are checked against
public/mock-sw.js        # Service worker that answers the mocked requests
src/
├── api/                 # API client
├── components/          # Shared components
├── pages/               # Home, Todos and Settings, with their loaders and actions
├── AppRoutes.js         # Header, navigation and routes
├── index.js             # Starts TWD in development, then the app
└── twd-tests/           # TWD tests and their mocks
twd.config.json          # twd-cli: dev server, contracts, coverage and recording
```

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Builds for production, without TWD or its service worker |
| `npm test` | Runs the Jest tests in watch mode |
| `npm run lint` | Runs ESLint with the Create React App rules |
| `npm run serve` | Starts only the JSON Server |

## Learn more

- [TWD documentation](https://twd.dev/)
- [React documentation](https://react.dev/) and [React Router documentation](https://reactrouter.com/)
- The same idea in other frameworks: [VanJS](https://github.com/BRIKEV/twd-vanjs-example), [Vue](https://github.com/BRIKEV/twd-vue-example), [Solid](https://github.com/BRIKEV/twd-solid-example) and [Angular](https://github.com/BRIKEV/twd-angular-example)
