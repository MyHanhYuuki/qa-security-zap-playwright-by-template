import { test as base, expect, type BrowserContext, type BrowserContextOptions } from '@playwright/test';
import { Evidence } from '../utils/evidence';
import { guardContext, guardRequest } from '../utils/target-guard';

/*
 * Shared fixtures of the starter. Project-specific fixtures (Page Objects, "logged in" preconditions, test accounts)
 * are added at step 0 / step 3 (tooling-web-api-playwright.md section 6), next to the ones below.
 */
type Fixtures = {
  /** Annotated screenshots + video per test case (active only with EVIDENCE=1). */
  evidence: Evidence;
  /** A SECOND, independent browser session with the C-47 guard attached (e.g. two users at once). Closed after the test. */
  newContext: (options?: BrowserContextOptions) => Promise<BrowserContext>;
};

export const test = base.extend<Fixtures>({
  /**
   * C-47: every request of any method (navigation, page resources, XHR / fetch) and every WebSocket to a target outside
   * qa-targets.json is aborted before it leaves the machine; this applies to every page of the test's context.
   */
  context: async ({ context }, use) => {
    await use(await guardContext(context));
  },

  /** C-47 for the `request` fixture (API tests): absolute URLs outside the list are rejected before sending. */
  request: async ({ request }, use) => {
    await use(guardRequest(request));
  },

  newContext: async ({ browser }, use) => {
    const contexts: BrowserContext[] = [];
    await use(async (options) => {
      // eslint-disable-next-line no-restricted-properties -- the one place that creates contexts; the guard is attached here
      const context = await guardContext(await browser.newContext(options));
      contexts.push(context);
      return context;
    });
    for (const c of contexts) await c.close();
  },

  /**
   * CPU_THROTTLE=<n> (e.g. 4): slow the test's own page down n times (Chromium CDP), to reproduce races that only
   * show on a slow CI machine (a race once seen only on CI). Opt-in only: normal runs and CI are unchanged.
   * Pages opened later in the test (2nd tab, newContext) are not throttled.
   */
  page: async ({ page, browserName }, use) => {
    const rate = Number(process.env.CPU_THROTTLE ?? 0);
    if (rate > 1 && browserName === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    }
    await use(page);
  },

  evidence: [
    async ({ page }, use, testInfo) => {
      const evidence = new Evidence(page, testInfo);
      await use(evidence);
      await evidence.finish(page);
    },
    { auto: true },
  ],
});

export { expect };
