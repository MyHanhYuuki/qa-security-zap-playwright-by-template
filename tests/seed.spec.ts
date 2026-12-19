import { test, expect } from './fixtures';

/**
 * Smoke check + seed: the web under test answers at baseURL and is OWASP Juice Shop (page title), so a wrong BASE_URL
 * fails here (C-02). Juice Shop has no test id attribute on its home page (setup-env row "Thuộc tính test id": không có),
 * so the base topic's second smoke (test id found) is removed (tooling-security-web-api.md section 6).
 */
test('seed: web under test is reachable @smoke', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok(), 'trang chủ trả mã 2xx').toBeTruthy();
  await expect(page, 'tiêu đề trang là của OWASP Juice Shop').toHaveTitle(/OWASP Juice Shop/);
});
