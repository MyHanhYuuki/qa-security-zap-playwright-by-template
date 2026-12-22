# CLAUDE.md: qa-security-zap-playwright-by-template

Đồ án kiểm thử bảo mật phân quyền API giỏ hàng và đơn hàng của OWASP Juice Shop bằng Playwright và ZAP, với pipeline AI agent.

- **Phiên bản kit**: v0.2.0-dev+494ad2f
- **Topic**: security-web-api (topic nền: web-api-playwright)
- **Bản công khai để tham khảo**: OWASP Juice Shop, trang dự án https://owasp.org/www-project-juice-shop/ ; repo nguồn https://github.com/juice-shop/juice-shop (MIT)
- **Môi trường chạy test**: http://127.0.0.1:3000, container Docker `juice-shop` riêng trên máy chạy test; lý do và digest: `docs/he-thong-duoc-test.md`
- **Người duyệt**: chủ đồ án ở mọi cổng HITL và quyết priority; đợt 2026-12-19 ủy quyền cổng cho orchestrator (bảng "Cổng ủy quyền" của `q-and-a.md`)

## Đọc trước
1. `CLAUDE.md` này.
2. `docs/qa-kit/rules-core.md`, rồi `docs/qa-kit/rules-web-api-playwright.md`, rồi `docs/qa-kit/rules-security-web-api.md`.
3. `docs/qa-kit/pipeline-principles-core.md`, rồi `docs/qa-kit/pipeline-security-web-api.md`.
4. `docs/qa-kit/lessons-learned-core.md`, rồi `docs/qa-kit/lessons-learned-web-api-playwright.md`, rồi `docs/qa-kit/lessons-learned-security-web-api.md`.
5. `docs/qa-kit/doc-standard-core.md`.
6. Khi cần: `tooling-*`, `guide-*`, `mcp-web-api-playwright.md`, `glossary-*`, `template-*`, `sources-core.md` trong `docs/qa-kit/`; bản đồ `docs/qa-kit/README.md`, rồi `readme-*.md`.

Hai file nói khác nhau: theo thứ tự hiệu lực ở `docs/qa-kit/rules-core.md` mục 1 (rules, rồi pipeline, rồi orchestrator, rồi agent).

## Cấu trúc
- Tài liệu kit: `docs/qa-kit/` (bản đồ: `docs/qa-kit/README.md`)
- Agent: `.claude/agents/`; lệnh: `.claude/commands/qa-orchestrator.md`
- Quy tắc tham gia (RoE) và cấu hình ZAP: `security/`
- Kết quả feature: `qa-runs/<feature>/`; code test: `tests/` (spec của feature ở `tests/specs/`, lỗ hổng đã biết ở `tests/security/known-vulns.ts`); script: `scripts/`
- Hệ thống được test: `docs/he-thong-duoc-test.md`; kế hoạch test: `docs/ke-hoach-kiem-thu.md`; nhật ký AI: `docs/ai-log.md`

## Lệnh
- Đích được phép: `qa-targets.json` (commit cùng repo); RoE: `security/rules-of-engagement.md` (hạn 2027-01-02, không quét chủ động).
- `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:smoke`, `npm run check:docs -- <feature>`
- Kiểm đích cho công cụ ngoài Playwright: `node scripts/check-target.mjs <url>`
- Quét thụ động: `node scripts/run-zap.mjs --mode=baseline --feature=<feature>` (thêm `--draft` khi chạy thử); trên máy có nhiều Docker context đặt `DOCKER_CONTEXT=default`.
- Lần chạy chính thức: `npm run test:run -- <feature> --official --include-full` (project `api` chạy một worker; thiếu `--include-full` thì RTM không nhận làm lần chạy gốc); RTM: `npm run rtm -- <feature>`
- Dựng lại hệ thống được test sau test ghi dữ liệu: lệnh ở `docs/he-thong-duoc-test.md` mục "Dựng lại".

## Bắt đầu chức năng mới
- Yêu cầu test mới: chạy tiếp nhận `[0a]` trước; không gửi request tới hệ thống khi `intake.md` chưa có `Chốt HITL #0` hoặc RoE hết hạn (`docs/qa-kit/pipeline-principles-core.md` mục 3.2, SEC-01).
- Đặt tên `<feature>` theo `pipeline-security-web-api.md` mục 7.
- Số `BUG-xx` trống tiếp theo: BUG-05.
- Tài khoản test tự đăng ký qua API mỗi lần chạy; không dùng tài khoản có sẵn của Juice Shop; không đọc mã nguồn hay lời giải (SEC-15).

## Xử lý phát hiện review, báo tiến độ, tài liệu
Theo `docs/qa-kit/rules-core.md` C-24 đến C-34 (ngôn ngữ tài liệu: tiếng Việt).

## Git
- Hỏi chủ đồ án trước mỗi push (C-35); commit cục bộ ở các mốc.
- Tác giả commit: `MyHanhYuuki <87911349+MyHanhYuuki@users.noreply.github.com>` (git config của repo); không thêm dòng `Co-Authored-By` (C-37).
- Nhánh chính: main; CI `.github/workflows/checks.yml` chạy kiểm tra không cần hệ thống được test (typecheck, lint, test đơn vị, `check:docs`, RTM khớp bản đã commit).
