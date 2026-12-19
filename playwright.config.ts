import { defineConfig, devices } from '@playwright/test';
import { assertTargets, loadTargets } from './tests/utils/target-guard';

/*
 * Local .env (secrets only, optional: C-39). Node's built-in loader, no dotenv dependency.
 * No .env file → nothing to load; tests that need a password skip with a reason. Variables already set in the shell win.
 */
try {
  process.loadEnvFile();
} catch (e) {
  // only "no .env file" is expected; a malformed .env must fail loudly, not be ignored
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
}

/*
 * C-47: approved targets come from qa-targets.json (committed; QA_ALLOWED_TARGETS overrides on CI).
 * Base URLs: BASE_URL / API_BASE_URL, else the first / second approved target. No run starts when a base URL is outside
 * the list or the list is empty. Unit tests of the guard (--project=unit) need no target and skip this check.
 */
const targets = loadTargets().targets;
const WEB_BASE_URL = process.env.BASE_URL || targets[0];
const API_BASE_URL = (process.env.API_BASE_URL || targets[1] || targets[0] || '').replace(/\/+$/, '') || undefined;
// Main process: read the CLI; workers re-load this file without the CLI and inherit the flag. The fixture guard blocks
// off-list requests in every project anyway; this only skips the fail-fast check of base URLs.
if (process.argv.some((a, i, all) => a === '--project=unit' || (a === '--project' && all[i + 1] === 'unit'))) process.env.QA_UNIT_ONLY = '1';
if (process.env.QA_UNIT_ONLY !== '1') assertTargets([WEB_BASE_URL, API_BASE_URL]);

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  // CI: failures listed in the job log and annotated on the PR (github), HTML kept as an artifact.
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: WEB_BASE_URL,

    /* Test id attribute of the system under test (setup-env row "Thuộc tính test id"), used by page.getByTestId('...') */
    testIdAttribute: 'data-testid',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    /* Keep evidence for failed tests (used by executor-playwright triage & bug reports) */
    screenshot: 'only-on-failure',

    /* Evidence mode (npm run test:evidence): record a video of every test case.
       EVIDENCE_KEEP_VIDEOS=1: refresh screenshots + README only, keep the videos already saved
       (re-recording adds ~60 MB of new video blobs to git history for no new information). */
    video:
      process.env.EVIDENCE && !process.env.EVIDENCE_KEEP_VIDEOS ? { mode: 'on', size: { width: 1280, height: 720 } } : 'off',
  },

  /*
   * Projects. Web and API are separated by FILE NAME:
   *   chromium      = web specs, everything except *-api.spec.ts and unit tests
   *   api           = API specs (*-api.spec.ts): no browser
   *   api-teardown  = final sweep of the API run ledgers (runs after `api`; tests/api/*.teardown.ts, when the project has one)
   *   unit          = unit tests of shared code (tests/unit/*.unit.ts): no browser, no target
   * `npm test` / `npm run test:smoke` / the CI web job pass --project=chromium; API runs only when asked:
   * `npm run test:api`, `npm run test:run -- <feature>-api`, or the CI api job (.github/workflows/playwright.yml).
   */
  projects: [
    {
      name: 'chromium',
      testIgnore: ['**/*-api.spec.ts', '**/api/**', '**/unit/**'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testMatch: '**/*-api.spec.ts',
      /* No retries for the API: a retry repeats writes on the target (PW-24); reset the data inside the test instead */
      retries: 0,
      /* Sequential on a shared server (request budget, PW-24): one worker, file order */
      workers: 1,
      fullyParallel: false,
      timeout: 60_000,
      teardown: 'api-teardown',
      use: {
        baseURL: API_BASE_URL,
        trace: 'off',
        video: 'off',
        screenshot: 'off',
      },
    },
    {
      name: 'api-teardown',
      testMatch: '**/api/*.teardown.ts',
      retries: 0,
      workers: 1,
      use: { trace: 'off', video: 'off', screenshot: 'off' },
    },
    {
      name: 'unit',
      testMatch: '**/unit/*.unit.ts',
      retries: 0,
      use: { trace: 'off', video: 'off', screenshot: 'off' },
    },

    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
