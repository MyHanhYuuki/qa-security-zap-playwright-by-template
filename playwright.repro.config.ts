import { defineConfig } from '@playwright/test';

// Same .env handling as playwright.config.ts: only a missing file is ignored
try {
  process.loadEnvFile();
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
}

/**
 * Independent bug reproduction (bug-reporter step), separate from the test suite.
 *   npm run repro -- <feature>              → only tests/repro/<feature>.repro.ts (always pass the feature)
 *   npm run repro -- <feature> -g BUG-07    → one bug
 * Writes screenshots + README into qa-runs/<feature>/evidence/bugs/<ticket>_<BUG>/manual/.
 */
export default defineConfig({
  testDir: './tests/repro',
  testMatch: '**/*.repro.ts',
  timeout: 120_000,
  retries: 0,
  reporter: 'line',
  outputDir: 'test-results/repro',
  use: { headless: true, baseURL: process.env.BASE_URL ?? '<BASE_URL>' },
});
