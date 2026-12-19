// ESLint (Bài 11): chỉ bật các luật bắt lỗi hay gặp của code test Playwright, KHÔNG bật bộ "recommended" đầy đủ
// (nhiều luật phong cách không giúp tìm bug, chỉ thêm tiếng ồn). Mỗi luật kèm lý do bằng bài học của dự án.
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/', 'qa-runs/', 'blob-report/'] },
  {
    files: ['tests/**/*.ts', 'playwright*.config.ts'],
    languageOptions: {
      parser: tseslint.parser,
      // Luật có kiểu (no-floating-promises) cần đọc tsconfig
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { '@typescript-eslint': tseslint.plugin, playwright },
    settings: { playwright: { globalAliases: { test: ['test'] } } },
    rules: {
      // Thiếu await: action / expect chạy "trôi", test xanh giả hoặc lỗi nhảy sang test khác
      'playwright/missing-playwright-await': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      // Chờ cứng làm test chậm và vẫn chập chờn: chờ theo điều kiện (lời dặn 5, bài 4)
      'playwright/no-wait-for-timeout': 'error',
      // networkidle không đáng tin với trang có polling / analytics (Playwright khuyên bỏ)
      'playwright/no-networkidle': 'error',
      // force: true bỏ qua kiểm tra "người dùng có bấm được không": che bug thật
      'playwright/no-force-option': 'error',
      // nth() / first() bám thứ tự DOM, gãy khi giao diện đổi: dùng locator theo vai trò / tên (PW-01).
      // Ngoại lệ có lý do thật: eslint-disable-next-line playwright/no-nth-methods -- <lý do> (PW-04)
      'playwright/no-nth-methods': 'error',
      // test.skip / .fixme / .only bị bỏ quên: số test giảm mà CI vẫn xanh (PW-07). disallowFixme: chặn cả test.fixme()
      // không điều kiện (đã thử với eslint-plugin-playwright 2.12.2: thiếu tùy chọn này thì test.fixme() lọt)
      'playwright/no-skipped-test': ['error', { allowConditional: true, disallowFixme: true }],
      'playwright/no-focused-test': 'error',
      // expect(await locator.isVisible()).toBe(true) không tự chờ: dùng await expect(locator).toBeVisible()
      'playwright/prefer-web-first-assertions': 'error',
      // page.$ / page.$$ là API cũ, không tự chờ
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'error',
      // waitForSelector: dùng locator + expect
      'playwright/no-wait-for-selector': 'error',
      'playwright/valid-expect': 'error',
      // C-47: a context made with browser.newContext() has no target guard; use the newContext fixture (tests/fixtures)
      'no-restricted-properties': ['error', { object: 'browser', property: 'newContext', message: 'Dùng fixture newContext (đã gắn chặn đích C-47).' }],
    },
  },
);
