# Công cụ, cấu trúc và script của topic web-api-playwright (tooling-web-api-playwright)

Công nghệ, cấu trúc thư mục, lệnh, hợp đồng script, khuôn CSV và việc cần chỉnh ở code mẫu mà pipeline Playwright dựa vào.

- **Code mẫu**: `starter/` của topic, copy vào gốc repo đồ án rồi chỉnh theo mục 6
- **Khuôn CSV**: một khuôn duy nhất cho agent, script và máy kiểm (mục 5)
- **Lệnh chính thức**: cần cờ `--official` (PW-20)
- **Hướng dẫn chi tiết**: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md), [mcp-web-api-playwright.md](mcp-web-api-playwright.md)

## Quy ước

- Lệnh, tên thư mục, tag, biến môi trường là của code mẫu (đồ án mẫu); phần chỉ đúng với hệ thống của đồ án mẫu ghi "Ví dụ (đồ án mẫu)".
- Đổi hợp đồng ở mục 4, 5 (tên file đầu ra, cột CSV mà script đọc) là đổi số phụ của kit: sửa script, agent và máy kiểm cùng lúc.

## 1. Công nghệ

- **Playwright Test** (bản ổn định mới nhất) + TypeScript, Node LTS. Chỉ cài trình duyệt cần dùng (`npx playwright install chromium`). Cài gì thêm phải hỏi người trước (C-44).
- Playwright MCP cho agent cần điều khiển trình duyệt (`.mcp.json`).
- CI: GitHub Actions (hoặc CI của công ty), chạy mọi push, chỉ cài trình duyệt cần dùng, có cache.
- Bảng công cụ cần cài (Node, Git, VS Code, Docker, GitHub CLI) và thiết lập lần đầu: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md) mục 1.

## 2. Cấu trúc thư mục

- `.claude/agents/`: `intake` (tiếp nhận `[0a]`), 6 agent (test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter) + `qa-reviewer` (soát sau mỗi bước). `.claude/commands/qa-orchestrator.md`: điều phối.
- `qa-runs/<feature>/`: tài liệu QA từng chức năng (requirement → spec-review → viewpoint → test case → triage → defects → RTM). Mọi file review của qa-reviewer nằm chung trong `qa-runs/<feature>/reviews/`; review cấp repo (README, báo cáo tổng kết, không thuộc feature nào) nằm ở `reviews/` (gốc repo).
- `tests/`: `pages/` (Page Object), `specs/`, `data/`, `fixtures/` (`index.ts` web, `api.ts` API: không mở trình duyệt), `api/` (client API: đếm request, che token / mật khẩu, sổ lần chạy, kiểm đặt lại dữ liệu 3 dấu hiệu, dọn dẹp, evidence API, teardown), `seed.spec.ts` (seed cho Playwright MCP + smoke check).
- `docs/qa-kit/`: tài liệu kit đã copy. `docs/ai-log.md`: nhật ký dùng AI. Đồ án có ghi chú học thì thêm `docs/learning/NN-*.md` (C-34).
- **Thư mục bỏ qua**: `qa-runs`, `test-results`, `playwright-report`, `blob-report` (kết quả chạy; máy kiểm bản copy của kit bỏ qua khi so file với bảng copy)

```
.claude/agents/        test-design, test-impl, script-gen-playwright, executor-playwright,
                       healer-playwright, bug-reporter, qa-reviewer, intake
.claude/commands/      qa-orchestrator.md (điều phối)
qa-runs/<feature>/     tài liệu QA của từng chức năng (pipeline mục 4)
tests/
  pages/               1 Page Object / màn hình
  specs/<feature>.spec.ts   tên file = tên thư mục qa-runs/<feature>/
  data/                users.ts, messages.ts (thông báo nguyên văn), bugs.ts (BUG-xx → ticket)
  fixtures/index.ts    test/expect + fixture evidence (tự bật) + fixture điều kiện trước (vd đã đăng nhập)
  fixtures/api.ts      fixture API (khi có feature -api)
  api/                 client API, sổ lần chạy, teardown (khi có feature -api)
  utils/evidence.ts    ảnh khoanh đỏ + ghi chú + video
  utils/known-bug.ts   CORRECT, gateThenFail() (PW-18)
  utils/target-guard.ts  chặn đích ngoài qa-targets.json (C-47)
  unit/                test đơn vị không mở trình duyệt (npm run test:unit)
  repro/               repro-kit.ts + <feature>.repro.ts (tái hiện độc lập)
  seed.spec.ts         smoke check (mở web, kiểm tra tiêu đề) + seed cho MCP
scripts/               run-tests.mjs, run-evidence.mjs, run-stability.mjs, build-rtm.mjs,
                       check-docs.mjs, lib/csv.mjs, lib/run-summary.mjs
qa-targets.json        danh sách đích được phép (có commit), ngân sách khám phá, email được phép
knowledge-base/        quy tắc rút ra từ Q&A, dùng lại cho chức năng sau
docs/qa-kit/           tài liệu kit (core + topic)
docs/ai-log.md         nhật ký: AI sai ở đâu, người kiểm soát thế nào
CLAUDE.md              quy ước của đồ án để mọi phiên AI sau đọc lại
```

Đặt tên thư mục như vậy có đúng chuẩn không:

| Thư mục | Có chuẩn không | Ghi chú |
|---|---|---|
| `tests/` | Có: **mặc định của Playwright**, lệnh `npm init playwright` tự tạo đúng tên này | Một số nơi đặt `e2e/` hoặc `tests/e2e/`, khi repo chứa cả code sản phẩm và unit test, để tách test giao diện ra riêng |
| `tests/pages/` | Có: tên phổ biến cho Page Object | Có nơi đặt `page-objects/` hoặc `pom/`. Cùng một ý |
| `tests/specs/` + đuôi `*.spec.ts` | Có: Playwright tự nhận file `.spec.ts` / `.test.ts` | |
| `tests/fixtures/`, `tests/data/`, `tests/utils/` | Có: hay gặp | Có nơi đặt `test-data/`, `helpers/`, `support/` (kiểu Cypress) |
| `scripts/` | Có: quy ước chung của dự án Node, chứa script phụ trợ, chạy qua `npm run …` | Trong repo sản phẩm, `scripts/` hay dùng cho build hoặc deploy. Khi đó nên đặt tên rõ hơn, vd `scripts/qa/` hoặc `tools/` |

**Ngoài thực tế:** không có chuẩn bắt buộc, quan trọng là **cả team thống nhất** và ghi vào README hoặc `CLAUDE.md`. Vào công ty mới, nếu repo đã có quy ước riêng thì theo quy ước của họ, đừng áp cấu trúc của mình vào. Repo riêng cho test thì giữ tên `tests/`, `scripts/` là hợp lý.

Ba cách tổ chức repo automation hay gặp (theo lớp, theo tính năng, theo loại test) và lý do topic chọn theo lớp: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md) mục 2.

## 3. Lệnh

```bash
npm test               # chạy toàn bộ test WEB (project chromium; không chạy API)
npm run test:smoke     # chỉ test @smoke của web
npm run test:api       # chạy test API (project api; máy chủ dùng chung: chỉ chạy khi cần, BỎ nhóm @full)
npm run test:api:smoke # chỉ test @smoke của API
npm run test:ui        # UI mode, chỉ project chromium (web). Lệnh trần `npx playwright test` chạy CẢ 2 project (chromium + api): luôn thêm `--project=`
npm run test:run -- <feature> --official  # lần chạy CHÍNH THỨC 1 feature (thiếu --official thì script từ chối; chạy thử: npx playwright test <spec> -g …), lưu kết quả vào qa-runs/<feature>/run-results/ (tên file theo giờ UTC)
                                    # Feature -api: tự ghi luôn evidence API (EVIDENCE=1) và dựng lại mục lục evidence
                                    # --serial=<tag> (web): nhóm có tag chạy sau, 1 worker, cùng một file kết quả (PW-20)
npm run test:evidence -- <feature> --official  # chạy kèm evidence: ảnh khoanh đỏ + ghi chú + video → qa-runs/<feature>/evidence/
                                    # EVIDENCE_KEEP_VIDEOS=1: chỉ làm mới ảnh + README, giữ video cũ (tránh thêm video trùng vào git).
                                    # CHỈ dùng khi code của test không đổi; test đã sửa thì quay lại video của test đó
npm run test:stability -- <feature> --official [N] [--cpu 4]  # chạy lặp N lần; --cpu 4: giả lập máy chậm 4 lần để tìm lỗi chờ thiếu
npm run rtm -- <feature>            # tạo RTM (rtm.md + rtm-report.html) của feature; exit 1 khi chưa có lần chạy full hoặc code test đã đổi
npm run report         # mở báo cáo HTML
npm run typecheck      # kiểm tra kiểu TypeScript (Playwright không tự kiểm)
npm run test:unit      # test đơn vị của code dùng chung (chặn đích C-47): không mở trình duyệt, không cần danh sách đích
npm run lint           # ESLint (eslint.config.mjs): thiếu await, chờ cứng, force, networkidle, test bị skip / only
npm run check:docs -- <feature>     # máy kiểm tài liệu: 12 kiểm tra (mục 4), chạy trước mỗi lượt review; suy bước từ file đang có (--step=<n> để ép); đồ án chưa có qa-runs/ thì chỉ kiểm tài liệu cấp repo
npm run repro -- <feature>          # tái hiện độc lập các bug (tests/repro/<feature>.repro.ts) → evidence/bugs/*/manual/
```

Thêm `-g "TC-001|TC-004"` để chạy một nhóm test. Mọi lệnh có `<feature>` chỉ đụng tới feature đó.

**Web và API tách theo tên file**:

- `*-api.spec.ts` chạy ở project `api` (không mở trình duyệt, `retries: 0`, 1 worker, sau đó project `api-teardown` quét sổ lần chạy), mọi spec khác ở project `chromium`.
- Các lệnh `<feature>` tự chọn project theo tên feature.
- **Mọi lệnh mặc định bỏ nhóm `@full`** (TC tốn nhiều request): `test:evidence` / `test:stability` gộp các nhóm bỏ thành **một** `--grep-invert` (Playwright chỉ nhận một biểu thức); thêm `--include-full` để chạy cả `@full`.
- Khi chỉ định TC bằng `-g` thì không tự bỏ `@full`.
- `test:api` bỏ `@full`; job CI chạy API đầy đủ vẫn chạy đủ (`npx playwright test --project=api`).
- Ví dụ (đồ án mẫu): nhóm đăng nhập sai `@bad-login` (TD-27) chỉ chạy 1 lần mỗi buổi bằng `test:run` (lần đó cũng làm mới evidence BUG-37 → BUG-40); `test:evidence` / `test:stability` mặc định bỏ, thêm `--include-bad-login` nếu thật sự cần.
- Ví dụ (đồ án mẫu): ngân sách 30 lần đăng nhập sai đếm theo **ngày UTC** trong file tạm của hệ điều hành (`rb-bad-login-<yyyymmdd>.json`, ngoài `test-results/`); chỉ khi người dùng đồng ý mở lại thì đặt `RB_BAD_LOGIN_RESET=1` (PW-24).
- Ví dụ (đồ án mẫu): biến môi trường API `RB_BASE_URL`, `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` (để trống = giá trị công khai của tài liệu). Đồ án mới đặt tên biến ở phiếu setup-env.
- CI: job web chỉ chạy `chromium` (PR: lint + `@smoke`; push vào nhánh chính / chạy tay: toàn bộ); job API đầy đủ chạy tay + theo lịch; PR chạy API `@smoke` trên bản **cục bộ** (Docker trong runner, ảnh ghim theo digest), là **check bắt buộc** (PW-27). Gộp PR: C-38.

Trên Windows, script gọi Playwright không qua shell nên `-g "A|B"` đi nguyên vẹn (PW-10); gõ tay `npx playwright test -g "A|B"` trong cmd thì vẫn bị cắt, đối chiếu số test đã chạy (C-04).

## 4. Hợp đồng script

Script bắt buộc có, chạy được trên Windows / macOS / Linux. Mọi lệnh có `<feature>` truyền **đường dẫn spec + `-g`** cho Playwright (2 bộ lọc áp cùng lúc), nên chỉ đụng tới feature đó.

**`scripts/run-tests.mjs`** (`npm run test:run -- <feature> --official [-g "TC-001|TC-004"] [--serial=<tag>] [--triggered-by healer-round-1]`):

- từ chối khi thiếu `--official` (hoặc `QA_OFFICIAL_RUN=1`); chọn project theo đuôi `-api`;
- `--serial=<tag>` (chỉ feature web; hàm `runPlaywright` của `scripts/lib/run-summary.mjs`, dùng chung với `run-evidence.mjs`; Khuyến nghị, W bài học 12):
  - không có `-g`: nhóm không có tag chạy trước (`--grep-invert <tag>`, số worker theo cấu hình), nhóm có tag chạy sau (`--grep <tag> --workers=1`, thư mục `test-results/serial`, báo cáo HTML `playwright-report/serial`);
  - hai báo cáo JSON gộp thành một file kết quả; trường `groups` ghi lệnh, số test, mã thoát của từng nhóm;
  - nhóm không có test nào (tag khớp mọi test hay không khớp test nào): cảnh báo (C-04), bỏ qua nhóm; mã thoát "No tests found" của nhóm ghi ở `groups` kèm `"exit_counted": false`, không tính vào mã thoát của lần chạy; hai nhóm đều không có test thì lần chạy thoát mã 1;
  - có `-g`: tập con chạy một lần với một worker; không dùng cùng `--grep-invert` do người gọi truyền.
- `scope` (hàm `scopeOf` của `run-summary.mjs`, chung cho `run-tests.mjs` và `run-evidence.mjs`): `full` chỉ khi không lọc bớt test; có `-g` là `subset:<biểu thức>`, có `--grep-invert` do người gọi truyền là `subset:không <biểu thức>` (lần chạy đó không làm lần chạy gốc của RTM), lần chạy API mặc định bỏ `@full` là `default:không @full`;
- chạy spec của feature với reporter `line,json,html` và `--trace=retain-on-failure` (JSON thô vào `run-results/raw-*.json`, xóa sau khi tóm tắt);
- ghi `qa-runs/<feature>/run-results/run-YYYYMMDD-HHMMSS.json` (giờ UTC; phần tóm tắt dùng chung ở `scripts/lib/run-summary.mjs`):

```json
{ "run_id": "...", "triggered_by": "orchestrator", "scope": "full | subset:TC-001|TC-004 | default:không @full", "browser": "chromium",
  "commit": "<sha7 hoặc null>", "code_hash": "<12 ký tự>", "spec_hashes": { "tests/specs/<feature>.spec.ts": "<12 ký tự>" },
  "summary": { "total": 0, "passed": 0, "failed": 0, "flaky": 0, "skipped": 0, "expected_fail": 0, "env_error": 0 },
  "total_duration_ms": 0,
  "groups": [ { "group": "không @tag", "args": "...", "total": 0, "exit_code": 1, "exit_counted": false } ],
  "tests": [ { "tc_id": "TC-001", "title": "...", "spec": "tests/specs/<feature>.spec.ts", "status": "passed|failed|timedOut|skipped",
               "expected_status": "passed|failed", "outcome": "expected|unexpected|flaky|skipped",
               "duration_ms": 0, "retry_count": 0, "error": "lỗi đầu tiên", "errors": ["mọi lỗi, kể cả expect.soft"],
               "env_error": false, "trace": "test-results/…/trace.zip hoặc null" } ] }
```

- Code test chia hai phần (C-05; soát QA v0.1 R2-01), xuống dòng chuẩn LF trước khi băm:
  - `spec_hashes`: băm **từng file spec** (`*.spec.ts`, `*.test.ts`) có test trong lần chạy; `tests[].spec` ghi file spec của từng test;
  - `code_hash`: băm **code dùng chung**, tức mọi file còn lại của `tests/` (`pages/`, `fixtures/`, `utils/`, `api/`, `data/`) cùng `playwright.config.ts`, `package.json`, `package-lock.json`;
  - `tests/data/bugs.ts` không vào phần nào: file chỉ nối `BUG-xx` với mã ticket để đặt tên thư mục evidence, không đổi kết quả nào, và bước 6 thêm dòng vào đó mỗi lần đánh dấu bug;
  - `tests/repro/` (file tái hiện bug của bug-reporter ở bước 6) cũng không vào phần nào: cấu hình chính không nạp chúng, chỉ `playwright.repro.config.ts` nạp (danh sách `NOT_RESULT_CODE` của `run-summary.mjs`; soát QA v0.1 R3-01);
  - test có `test.fail()` fail đúng như mong đợi là bug đã biết: RTM ghi "Failed (bug đã biết)", mẫu lỗi môi trường không đổi nó thành Blocked (R3-02);
  - `commit` chỉ để tra cứu (bug API, ADD-35);
  - băm gồm mọi byte, kể cả chú thích: sửa chú thích sau lần chạy chính thức cũng làm kết quả hết hiệu lực; sửa nào được làm sau lần chạy chính thức: PW-20 (thông báo của RTM nói rõ điều này).
- `groups`: chỉ có khi chạy với `--serial`; `exit_counted: false` chỉ có ở nhóm không có test nào.
- `env_error`: lỗi của test giống lỗi môi trường (mạng, `503`, máy chủ ngủ, hết ngân sách request); RTM ghi Blocked, không ghi Failed (C-08).
- `trace`: đường dẫn tương đối của trace khi test fail; trace có thể chứa cookie, token: không commit, che trước khi đưa ra ngoài (C-42).

- `summary.passed` theo Playwright (gồm bug đã biết fail đúng dự kiến). Theo test case: Passed = `passed − expected_fail`, Failed = `failed + expected_fail`. In dòng này ra cuối log (C-13).
- Cảnh báo khi lỗi của test bug đã biết giống lỗi code test (`Test timeout`, `ReferenceError`, `TypeError`, `strict mode violation`, lỗi môi trường) và khi phần `CORRECT` bị lỗi (PW-18, PW-19).
- Exit code khác 0 hoặc không có test nào chạy thì in cảnh báo (C-04).
- Chỉ giữ trường cần của annotation, thay đường dẫn repo bằng `<repo>` (LPW-07).
- Kết quả làm tay của executor-playwright ghi `run-results/manual-YYYYMMDD-HHMMSS.json`, cùng schema `tests[]` (thêm `reason`, `steps[]`, `screenshots[]`; `status` là `passed` / `failed` / `blocked`). (Khuyến nghị; R2-11)
  - Tên theo giờ UTC, có giây, cùng đồng hồ với `run-*.json`; trường `run_id` bằng tên file.
  - Lấy mã: `node -e "import('./scripts/lib/run-summary.mjs').then((m) => console.log(m.runIdOf('manual')))"`.
  - Kết quả M2, M7 (agent nhìn thay người) ghi thêm `"needs_human_confirm": true`; chỉ người duyệt xác nhận, rồi orchestrator ghi `"confirmed_by": { "role": "<vai>", "date": "YYYY-MM-DD", "at": "HITL #3" }` theo câu trả lời của người duyệt (pipeline mục 5.1). Chưa có `confirmed_by` thì RTM ghi "Chờ xác nhận (đề xuất: …)", không tính Passed, AC không đạt. (Khuyến nghị; R2-04)

**`scripts/run-evidence.mjs`** (`npm run test:evidence -- <feature> --official [-g "..."] [--serial=<tag>] [--index-only]`): bắt buộc có `<feature>`, đặt `EVIDENCE=1`, chạy spec của feature (`--serial` như `run-tests.mjs`), rồi tạo `evidence/README.md` (bảng bug theo ticket, gồm dòng "Tái hiện bằng tay"; bảng mọi TC + kết quả).

- Giữ trace của test fail (`--trace=retain-on-failure`) như `run-tests.mjs` (R2-10).
- Ghi kết quả lần chạy evidence vào `run-results/evidence-YYYYMMDD-HHMMSS.json` (cùng schema với `run-*.json`).

- `--index-only` chỉ dựng lại mục lục, không chạy test, không cần `--official`.
- Exit code khác 0 thì in cảnh báo "có test Failed hoặc không có test nào chạy".

**`scripts/run-stability.mjs`** (`npm run test:stability -- <feature> --official [N] [--cpu 4]`): chạy lặp N lần không retry, giữ trace của lần fail (`--trace=retain-on-failure`), ghi `run-results/stability-YYYYMMDD-HHMMSS.json` (giờ UTC, chỉ số đếm); `--cpu` đặt `CPU_THROTTLE` để fixture `page` làm chậm CPU (chỉ web).

**`run-results/labels.json`** (không phải script ghi): nhãn của từng lần chạy để RTM đọc (PW-21, ADD-27):

```json
{ "run-20261212-101500": { "run": null, "tcs": { "TC-003": "flaky", "TC-010": "env-issue", "TC-011": "needs-manual-fix" } },
  "flaky_closed": { "TC-003": { "at": "20261213-120000", "by": "executor-playwright, Chốt flaky", "ref": "stability-20261213-120000.json; triage.md mục Flaky" } } }
```

- **Ai ghi** (Khuyến nghị; R2-03, R2-09):
  - executor-playwright: khóa của từng lần chạy sau mỗi lần phân loại, và khóa `flaky_closed` ở thẻ "Chốt flaky" của pipeline;
  - orchestrator: chỉ nhãn `needs-manual-fix` (vào khóa của lần chạy tập con mới nhất có TC đó, ngoại lệ duy nhất của "không sửa khóa của lần chạy cũ"), và chép quyết định đóng flaky của người duyệt vào `flaky_closed` (`by` là vai người duyệt);
  - không agent nào khác ghi file này.

- `run`: `"env-issue"` khi cả lần chạy bị lỗi môi trường (Phase 0 không đạt, máy chủ chết giữa chừng), ngược lại `null`.
- `tcs`: nhãn của test Failed trong lần chạy đó: `flaky`, `script-issue`, `real-bug`, `env-issue`, `spec-gap`, `needs-manual-fix` (pipeline mục 6.1). Nhãn chỉ áp cho đúng lần chạy ghi ở khóa ngoài, trừ `flaky` (ý dưới).
- `flaky_closed`: đóng nhãn `flaky` của một TC. `at` là thời điểm UTC `YYYYMMDD-HHMMSS` của kết luận, `by` là người chốt (bước "Chốt flaky" hay vai người duyệt), `ref` trỏ bằng chứng. Nhãn `flaky` gắn ở lần chạy mới hơn `at` mở lại TC đó.

**`tests/utils/evidence.ts` + fixture `evidence` (auto)**: chỉ hoạt động khi `EVIDENCE=1`.

- `shot()` chèn lớp phủ (nhãn `TC-xxx · Bước n: tên`, khung đỏ quanh `highlight`, dòng ghi chú "Cần xem: note"), chụp JPEG chất lượng 70, gắn vào report.
- Lưu `evidence/all-cases/TC-xxx/` (ảnh, `video.webm`, README: kết quả Passed/Failed theo C-13, tags, thời điểm, bảng các bước).
- Test có tag `@BUG-xx` copy thêm vào `evidence/bugs/<ticket>_BUG-xx/TC-xxx/` (ticket lấy từ `tests/data/bugs.ts`, chưa có thì `[id_bug_n]`). Thư mục feature = tên file spec.
- Video chỉ quay cho TC có bug hoặc kết quả bất thường (`EVIDENCE_ALL_VIDEOS=1` để quay hết).

**`scripts/build-rtm.mjs`** (`npm run rtm -- <feature>`): đọc `requirement.md` (AC), `viewpoint.csv`, `test-cases.csv`, các lần chạy chính thức trong `run-results/`, `labels.json`, `defects.md` (tiêu đề + trạng thái bug). Chọn kết quả của từng TC:

- **Lần chạy gốc**: `run-*.json` mới nhất có `scope: full` (không bao giờ là tập con `-g`, lần chạy có `--grep-invert` hay lần chạy API bỏ `@full`). Chưa có lần chạy full thì không sinh RTM, exit 1, thông báo nhắc `--serial=<tag>` khi có nhóm cần một worker.
- **Gộp tập con**: các `run-*.json` mới hơn lần gốc (vòng healer, test lại, bước 6) chỉ thay kết quả của **chính các TC đã chạy**, lần mới nhất thắng cho từng TC; TC khác giữ kết quả lần gốc, không thành "Not run". Cột "Lần chạy" ghi lần chạy cho ra kết quả của từng TC.
- **Kết quả còn hiệu lực (C-05)**: kết quả của một TC từ lần chạy trước còn dùng được khi **file spec của chính TC đó** (`spec_hashes`) và **code dùng chung** (`code_hash`) đều chưa đổi. (Khuyến nghị cho cách chia; R2-01)
  - Code dùng chung đổi: mọi kết quả cũ hết hiệu lực; mục "Lỗi (RTM chưa dùng được)", exit 1, cần lần chạy full mới.
  - File spec đổi (healer sửa test, thêm hay gỡ `test.fail()`): chỉ kết quả của các TC trong spec đó hết hiệu lực; mục "Lỗi" liệt kê TC và in lệnh `-g` để chạy lại riêng chúng; lần chạy tập con đó gộp theo từng TC như trên, TC của spec khác giữ kết quả.
  - Một feature có một file spec, nên đổi spec của feature thì mọi TC của nó cần kết quả trên spec mới (một lần `-g` đủ các TC còn thiếu, hoặc chạy full); spec của feature khác không ảnh hưởng.
  - Lần chạy của script cũ không có `code_hash` / `spec_hashes`: cảnh báo, không kiểm được.
- **Lần chạy gốc gắn `env-issue`**: mục "Lỗi", exit 1 (mọi kết quả của nó là Blocked, không làm gốc được; pipeline mục 6.1: `env-issue` chặn lần chạy). (R2-15)
- **Nhãn thắng dấu hiệu tự nhận** (Khuyến nghị; R2-02): nhãn của TC trong `labels.json` của cùng lần chạy luôn thắng: `real-bug`, `spec-gap` → Failed; `env-issue` → "Blocked (môi trường)"; `flaky` → Flaky; `script-issue` → "Lỗi code test"; `needs-manual-fix` → "Cần sửa tay".
  - TC không có nhãn: cả lần chạy gắn `env-issue` → "Blocked (môi trường)"; test có `env_error` (lỗi khớp mẫu lỗi môi trường) → "Blocked (môi trường, tự nhận)", chữ "tự nhận" cho thấy đây là máy đoán.
  - TC có nhãn khác `env-issue` mà lỗi khớp mẫu: cảnh báo để người phân loại xem lại.
  - Flaky, Blocked, "Lỗi code test", "Cần sửa tay" không tính đạt, không tính Failed.
- **Flaky giữ tới khi chốt** (Khuyến nghị; R2-03): TC từng có nhãn `flaky` ở bất kỳ lần chạy nào mà chưa có `flaky_closed` mới hơn: RTM ghi "Flaky (chưa chốt; lần chạy cuối: …)" kể cả khi lần chạy mới nhất pass, kèm cảnh báo; lần pass sau không xoá nhãn.
- **Làm tay**: `manual-*.json`, lần mới nhất thắng cho từng TC; TC có cả kết quả tự động và làm tay: lấy kết quả **xấu hơn**; `needs_human_confirm` chưa có `confirmed_by` → "Chờ xác nhận".

Xuất:

- Tóm tắt: % AC có TC, % AC đạt (**mọi** TC liên quan Passed; Skipped / Blocked / Flaky / Chờ xác nhận / Not run / "bug có vẻ đã sửa" → "Cần xem lại"), số Passed / Failed / Skipped, Blocked / Flaky / Not run, số TC cần làm tay, viewpoint trong / ngoài phạm vi (viewpoint `in` chưa có TC → cảnh báo), bug đang mở (link anchor tới `defects.md`).
- **Trạng thái bug** (Khuyến nghị; R2-12): ô trạng thái của `defects.md` là đúng một giá trị của vòng đời ở agent bug-reporter mục 4: `New`, `Open`, `Assigned`, `Fixed`, `Retest`, `Reopened`, `Closed`, `Rejected`, `Duplicate`, `Deferred`.
  - So cả ô, không phân biệt hoa thường, được thêm ghi chú trong ngoặc: "Reopened (not fixed)" là `Reopened`.
  - Giá trị khác (gõ sai như "Clsoed") tính là đang mở, kèm cảnh báo; `check-docs` kiểm 7 báo lỗi.
- **Bug đang mở**: mọi trạng thái trừ `Closed`, `Rejected`, `Duplicate`; bug `Fixed` / `Retest` ghi thêm dòng "chờ test xác nhận", bug `Deferred` ghi dòng riêng.
- Bảng theo AC, bảng theo màn hình (khi có cột `screen`), bảng chi tiết (AC, viewpoint, TC + link evidence, kỹ thuật, tự động, kết quả, lần chạy, bug), bảng viewpoint ngoài phạm vi.
- Ghi chú: test `test.fail()` Playwright ghi passed, RTM ghi Failed.
- **Cảnh báo** khi nhãn khác dấu hiệu lỗi môi trường, TC flaky chưa chốt, kết quả làm tay chờ xác nhận, trạng thái bug ngoài vòng đời;
  - và khi lần chạy gốc thiếu TC `automatable` mà lần chạy sau có (so theo TC id: TC `semi-auto` được phép có test);
  - TC có trong run mà không có trong CSV, TC automatable chưa có kết quả, TC làm tay chưa có kết quả trong `manual-*.json`, bug trong notes chưa có trong `defects.md` (kể cả khi chưa có file này), kết quả của lần chạy evidence mới nhất khác kết quả RTM hoặc evidence chụp trên code cũ (`code_hash` hay `spec_hashes` khác).
- Escape `|` trong ô bảng, slug anchor theo quy tắc GitHub (giữ chữ có dấu, `_`, `-`).
- Đọc BUG id ở **câu đầu** cột `notes`; dòng tổng hợp của `defects.md` dạng `| [BUG-xx](...) | … | <trạng thái> |`.

**`scripts/check-docs.mjs`** (`npm run check:docs -- <feature>` hoặc `--repo`): máy kiểm chạy **trước** mỗi lượt review (một lượt review tốn khoảng 150–350 nghìn token); in ✅ / ❌ / ⚠️ kèm `file:dòng`, exit 1 khi có lỗi. 12 kiểm tra:

1. Xuống dòng CRLF.
2. Link Markdown tương đối: file đích có, và không ra ngoài gốc đồ án (link `../` về kit nằm cạnh đồ án là lỗi; SP-21).
3. Số cột CSV khớp dòng tiêu đề; dòng tiêu đề trùng khuôn ở mục 5 (RTM đọc theo tên cột).
4. TC id giữa `test-cases.csv` và spec; TC `automatable` còn `draft` chưa có test chỉ là cảnh báo (test chỉ viết cho TC đã duyệt ở HITL #2).
5. Truy vết AC.
6. BUG id đồng bộ giữa `known-issues.md`, `bugs.ts`, tag, câu đầu `notes`, `defects.md`.
7. Trạng thái bug đọc được từ `defects.md` và thuộc vòng đời (cùng danh sách `BUG_STATUSES` với `build-rtm.mjs`).
8. Riêng tư (đường dẫn máy, email, token).
9. Dòng bảng bị cắt.
10. Từ cấm (tên mục hỏi đáp phải là "Câu hỏi liên quan", C-32).
11. Trình bày thân bài (chỉ cảnh báo, [doc-standard-core.md](doc-standard-core.md) mục 7); chữ hẹn theo số bước ("chờ bước n", "quan sát ở bước n") ngoài mục "Lịch sử thay đổi" (chỉ cảnh báo, mục 15).
12. `intake.md` của bước `[0a]`: có file, mốc `Chốt HITL #0` điền khi đã có bước sau, mục "Đích được phép" có đích, ô `<…>` còn sót (cảnh báo); bảng của `q-and-a.md` cùng một dòng tiêu đề.

**`tests/repro/repro-kit.ts`** + `playwright.repro.config.ts` (`npm run repro -- <feature> [-g "BUG-07"]`): khung tái hiện độc lập, không dùng client / spec của bộ test; ghi ảnh + README vào `qa-runs/<feature>/evidence/bugs/<ticket>_<BUG>/manual/`.

## 5. Khuôn CSV

Một khuôn duy nhất. test-design, test-impl, script-gen-playwright, `build-rtm.mjs`, `check-docs.mjs` dùng đúng các dòng tiêu đề dưới; khung trong agent phải trùng từng chữ.

**`viewpoint.csv`** (8 cột; RTM đọc `scope` để báo viewpoint trong phạm vi mà chưa có TC):

```
viewpoint_id,axis,description,priority,linked_ac,scope,source,screen
TVP-001,functional,"Happy path: user [action] thành công",high,AC-1,in,O-01,Danh sách
TVP-002,data,"Invalid: [field] để trống",high,AC-3,in,O-03;Q2,Chi tiết
TVP-003,non-functional,"[ngoài phạm vi lần này]",low,-,out,Q9,Cả 3
```

- `axis`: `functional` | `data` | `flow` | `non-functional`.
- `scope`: `in` | `out` (ngoài phạm vi thì `source` ghi câu hỏi / quyết định). `source`: quan sát O-xx, câu hỏi Qn, review. Viewpoint ngoài phạm vi không gắn AC thì `linked_ac` là `-`.
- `screen`: màn hình (feature nhiều màn hình ghi `Danh sách + Giỏ`, `Danh sách → Chi tiết`, hoặc `Cả 3`); feature một màn hình hay API để trống.

**`test-cases.csv`** (16 cột; RTM đọc `tc_id`, `viewpoint_id`, `title`, `technique`, `automation_feasibility`, `linked_ac`, `notes`, `screen`):

```
tc_id,viewpoint_id,title,preconditions,steps,expected_result,test_data_ref,priority,type,technique,automation_feasibility,linked_ac,tags,status,notes,screen
TC-001,TVP-001,"Happy path: ...","Phiên trình duyệt mới, giỏ trống; đã đăng nhập (TD-01)","1. ...; 2. ...; 3. ...","[kết quả cụ thể, đo được]",TD-01;MSG-01,high,functional,EP,automatable,AC-1,regression;smoke,draft,"",Danh sách
TC-002,TVP-005,"...","...","...","...",TD-02,high,negative,EP,automatable,AC-3,regression;security,draft,"Bug đã biết BUG-22 (O-05): dự kiến FAIL. …",Chi tiết + Giỏ
```

- Nhiều giá trị trong một ô ngăn bằng `;` (`TVP-011;TVP-036`, `AC-1;AC-5`, `regression;smoke`).
- `status`: `draft` khi viết, đổi thành `approved` sau HITL #2.
- `type`: `functional` | `negative` | `data` | `flow` | `non-functional`.
- `technique`: EP, BVA, Decision Table, State Transition, Error Guessing.
- `automation_feasibility`: `automatable` | `semi-auto` | `manual-only`; không phải `automatable` thì ghi lý do vào `notes` theo mã M1–M7 của executor-playwright.
- `notes`: bug đã biết ghi BUG id ở **câu đầu** (PW-17); bug của trang feature khác ghi ở câu sau để tham khảo (PW-15).
- `screen`: như `viewpoint.csv`.
- Cột `linked_req` (bản của nguồn L) không dùng: RTM không đọc; đồ án có nhiều requirement cho một feature thì ghi trong kế hoạch test.

## 6. Code mẫu: việc cần chỉnh

Code mẫu ở `starter/` đã chạy thật ở đồ án mẫu (5 feature web và API) và trung tính: bản copy mới chạy được `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:unit` ngay, không cần viết thêm file giữ chỗ (máy kiểm của kit K25). Copy nguyên những gì dùng chung, điền ô giữ chỗ, tự viết phần riêng của hệ thống mới.

- **Tên hệ thống cũ**: `saucedemo`, `sauce demo`, `restful-booker`, `restful booker`, `herokuapp`, `heroku`, `standard_user`, `RB_`, `RB-10`, `SD-10` (không còn trong code mẫu, trừ README; K25 kiểm)

| File | Chỉnh gì | Vì sao |
|---|---|---|
| `package.json`, `package-lock.json` | `name`: `tools/kickoff-copy.mjs` thay ô giữ chỗ `<ten-do-an>` ở cả hai file bằng `--name=<tên-gói>`, mặc định tên thư mục đồ án đã chuẩn hoá; `check-kit --project` báo Lỗi khi còn ô giữ chỗ. Tên tag nhóm tốn request trong `test:api` nếu khác `@full` | Phiên bản gói giữ theo lockfile đã kiểm, `npm ci` cài đúng bản; đổi theo C-43; tên gói giữ chỗ lọt vào đồ án thật khi copy không thay (W bài học 3) |
| `qa-targets.json` | Điền từ phiếu setup-env sau HITL #0: `targets` (mỗi đích `{ "origin": "scheme://host:cổng", "role": "…" }`, mẫu ở khoá `_example_targets`, điền xong thì xoá khoá này), `loopbackAliases`, `explorationBudget`, `allowedEmails`; có commit, soát như file test | Danh sách đích không phải bí mật, phải soát được (C-47); `QA_ALLOWED_TARGETS` chỉ ghi đè ở CI; phần tử sai dạng (chuỗi URL, thiếu `origin`) làm `loadTargets` dừng với chỉ số phần tử và dạng đúng (W bài học 1) |
| `playwright.config.ts` | `testIdAttribute` theo ô "Thuộc tính test id" của phiếu setup-env (mặc định `data-testid`; đồ án mẫu: `data-test`); base URL lấy từ `BASE_URL` / `API_BASE_URL`, không có thì lấy đích thứ nhất / thứ hai của `qa-targets.json` | `testIdAttribute` đặt trong `use` (PW-12); smoke của seed kiểm giá trị này |
| `playwright.repro.config.ts` | `baseURL` (đang là `<BASE_URL>`) | Ô giữ chỗ |
| `tests/fixtures/index.ts` | Thêm Page Object, tài khoản, fixture điều kiện trước (đã đăng nhập) của hệ thống mới; giữ fixture `context`, `request`, `newContext` (chặn đích), `evidence`, làm chậm CPU | Phần dùng chung đã chạy thật; phần đăng nhập riêng từng hệ thống |
| `tests/seed.spec.ts` | Thêm kiểm một phần tử riêng của trang chủ hệ thống mới; smoke thứ hai kiểm trang chủ có phần tử mang thuộc tính test id đã cấu hình (có thể đổi sang test id của một phần tử đã biết; hệ thống không có test id thì xoá test này và ghi "không có" ở phiếu) | Seed đầu chỉ kiểm trang trả mã 2xx, C-02 cần đổi `BASE_URL` sai thì fail; thuộc tính test id sai chỉ lộ khi khám phá chờ hết giờ (LPW-16) |
| `tests/data/bugs.ts` | Thêm dòng `BUG-xx` → mã ticket sau HITL #3 | Bản rỗng cho `evidence.ts`, `known-bug.ts`, `repro-kit.ts` biên dịch được |
| `tests/utils/target-guard.ts`, `tests/unit/target-guard.unit.ts` | Không chỉnh | Chặn đích C-47 và test đơn vị của nó |
| `tests/utils/evidence.ts`, `tests/utils/known-bug.ts`, `tests/repro/repro-kit.ts` | Không chỉnh | Dùng chung |
| `scripts/run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs` | Tên nhóm tag `@bad-login`, `@full` và thông báo nhắc RB-101 TD-27, HITL #2 mục 11 của đồ án mẫu; giữ cờ `--official`, chọn project theo `-api`; tag của nhóm một worker truyền bằng `--serial=<tag>` lúc chạy, không sửa script | Nhóm tag và ngân sách là của hệ thống dùng chung cũ (PW-24) |
| `scripts/build-rtm.mjs`, `check-docs.mjs`, `lib/csv.mjs`, `lib/run-summary.mjs` | Không chỉnh; đổi khuôn CSV ở mục 5 thì sửa cùng lúc; thư mục test khác `tests/` thì sửa danh sách `TEST_CODE` của `run-summary.mjs` | Hợp đồng đọc file của pipeline |
| `eslint.config.mjs`, `tsconfig.json` | Không chỉnh; thêm luật lint chỉ khi gặp lỗi thật | Chỉ bật luật gắn với lỗi đã gặp |

Phải tự tạo (không có trong `starter/`; `.gitignore` có sẵn):

- `tests/pages/`, `tests/specs/`, `tests/data/users.ts`, `tests/data/messages.ts`.
- `tests/fixtures/api.ts`, `tests/api/` khi có feature API (ý tưởng của client: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md) mục 4).
- `.env.example` (chỉ tên biến, không giá trị; tên theo phiếu setup-env; ví dụ đồ án mẫu: `BASE_URL`, `RB_BASE_URL`, `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD`). `.env` không bắt buộc: chưa có thì test cần mật khẩu gọi `test.skip(!process.env.<BIẾN>, '<lý do>')`, smoke vẫn chạy.
- Chặn đích (`tests/utils/target-guard.ts`, C-47): đơn vị đích `scheme://host:cổng`, cổng mặc định 80 / 443; `localhost`, `127.0.0.1`, `::1` cùng cổng là một đích khi `loopbackAliases` bật; `ws://` theo `http://`, `wss://` theo `https://`. Dùng ở:
  - `playwright.config.ts`: dừng trước mọi lần chạy khi base URL ngoài danh sách hay danh sách trống;
  - fixture `context`: chặn mọi request (mọi phương thức, gồm tài nguyên trang của bên thứ ba) và WebSocket tới đích khác, áp cho mọi trang của context; fixture `newContext` cho phiên thứ hai (ESLint chặn `browser.newContext()` trực tiếp);
  - fixture `request` và client API tự viết (`tests/api/`): `guardRequest()` / `assertAllowedUrl()` từ chối URL tuyệt đối ngoài danh sách trước khi gửi;
  - script khám phá: `guardContext()`, in `requestCounter` (request đã gửi / bị chặn) để so với ngân sách khám phá.
- Chưa kiểm chứng: trang mở bằng `browser_navigate` của MCP ngoài `planner_setup_page` có đi qua chặn đích của fixture không (BACKLOG của kit, chỉ ở kit); khám phá qua MCP chỉ dùng trang của seed.
- `.gitignore` đã có trong `starter/` (`node_modules/`, `/test-results/`, `/playwright-report/`, `/blob-report/`, `/playwright/.cache/`, `/playwright/.auth/`, `.env`, `.env.*` trừ `.env.example`, `.claude/settings.local.json`, `CLAUDE.local.md`, `qa-runs/**/.qa-state.json`, `qa-runs/**/run-results/raw-*.json`): copy cùng code mẫu, thêm dòng khi đồ án có thư mục riêng cần bỏ. (ST-24)
- `.gitattributes` (`* text=auto eol=lf`, file nhị phân `binary`).
- `.mcp.json` (server `playwright-test`; Windows `cmd /c npx playwright run-test-mcp-server`, macOS / Linux `npx`; [mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 2).
- `.github/workflows/playwright.yml` (PW-27, PW-36).
- `CLAUDE.md` của đồ án ([kickoff-checklist-core.md](kickoff-checklist-core.md) mục 4), README.

Không copy từ đồ án mẫu: `qa-runs/` của hệ thống cũ, `docs/learning/`, spec và Page Object của hệ thống cũ.

## 7. Agent và orchestrator

- Vai, đầu vào, đầu ra và việc cấm của từng agent: `pipeline-web-api-playwright.md` mục 3; nội dung đầy đủ trong file agent; phần riêng của topic cho agent chung ở thẻ bước (mục 4 của pipeline).
- Lớp công cụ ghép vào `tools:` của agent chung lúc copy: [mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 3; checklist riêng của qa-reviewer: [checklist-web-api-playwright.md](checklist-web-api-playwright.md).
- `/qa-orchestrator <feature>`: gọi agent theo thứ tự các bước, gọi `qa-reviewer` sau mỗi bước, dừng ở 4 HITL, #0 → #3 (lưu trạng thái vào `qa-runs/<feature>/.qa-state.json`, không commit), đếm vòng healer, cuối cùng in tóm tắt (số TC, Passed/Failed, số bug, % AC đạt) và đề xuất commit.
- Mẫu báo cáo review của qa-reviewer theo mục (A Phát hiện mới · B Thiếu sót · C Không nhất quán · D Sai kỹ thuật · E Quy trình), mỗi mục là bảng `# · Vấn đề · Bằng chứng · Mức · Đề xuất`; mức viết bằng chữ ([doc-standard-core.md](doc-standard-core.md) mục 13).

## 8. Khi nâng phiên bản Playwright

- Playwright khuyên tạo lại định nghĩa agent mỗi khi nâng cấp; topic dùng agent tự viết nên không tạo lại được.
- Mỗi lần nâng `@playwright/test`: đối chiếu bảng công cụ của 6 agent có công cụ trình duyệt (dòng `tools:` của agent `-playwright`, lớp công cụ của agent chung) với danh sách công cụ của server MCP mới (gõ `/mcp`), sửa tên công cụ đã đổi, cập nhật bảng ở [mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 3 trong cùng commit (C-31).
- Chạy lại `npm run typecheck`, `npm run lint`, `npm run test:smoke` và một lần chạy chính thức của một feature trước khi gộp; gói mới theo C-43.
- (Khuyến nghị; K soát QA v0.1, F-42; O https://playwright.dev/docs/test-agents)

## Nguồn

- Mục 1: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 4 (commit `bfdb6e8`), nguyên văn.
- Mục 2: P `CLAUDE.md` mục "Cấu trúc" (commit `867d71c`), nguyên văn trừ tên agent mới và client API viết dạng chung; cây thư mục của L mục 4 cập nhật theo P (thêm `repro/`, `known-bug.ts`, `run-stability.mjs`, `check-docs.mjs`, `docs/qa-kit/`); bảng "Đặt tên thư mục" và "Ngoài thực tế" từ L `MyHanhThem/cau-truc-code-playwright.md`, bỏ biểu tượng.
- Mục 3: P `CLAUDE.md` mục "Lệnh", nguyên văn trừ: phần riêng của Restful Booker gắn "Ví dụ (đồ án mẫu)"; thêm dòng `check:docs`; dòng gộp PR chuyển sang C-38.
- Mục 4: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 6, nguyên văn trừ ký hiệu trang trí; bổ sung theo code mẫu (`--official`, `run-stability.mjs`, `check-docs.mjs` 11 kiểm tra, `manual-*.json` của nguồn P: `.claude/agents/executor.md`).
- Mục 5: nguồn P: `.claude/agents/test-design.md` mục "Format viewpoint.csv" và `.claude/agents/test-impl.md` mục "Format test-cases.csv", nguyên văn; chọn khuôn 16 cột của P thay cho 15 cột của L (sổ xung đột ở [sources-core.md](sources-core.md) mục 3, dòng 30; soát QA F-02).
- Mục 6: `starter/` của kit (đọc từng file); danh sách "Copy nguyên / Chỉnh lại / Không copy" của L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 2; `.gitignore`, `.gitattributes`, `.mcp.json` của P (sửa PM-13).
- Mục 7: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 7, chỉ giữ ý chưa có ở pipeline; bảng agent chuyển sang pipeline mục 3.
- Mục 8: nguồn P: `docs/ai-agent-workflow.md` mục 8 câu cuối; nguồn P: `docs/mcp.md` mục 5; soát QA F-42.
- Sửa sau soát v0.1 lượt 2 (Khuyến nghị; mã ở [sources-core.md](sources-core.md) mục 7.4):
  - `spec_hashes` và kết quả còn hiệu lực theo từng file spec (R2-01); lần chạy gốc `env-issue` là Lỗi (R2-15);
  - nhãn thắng dấu hiệu lỗi môi trường tự nhận (R2-02); `flaky_closed`, ai ghi `labels.json` (R2-03, R2-09); `needs_human_confirm`, `confirmed_by` (R2-04);
  - `run-evidence.mjs` giữ trace (R2-10); tên file làm tay theo giờ UTC có giây (R2-11); danh sách trạng thái bug (R2-12);
  - link ra ngoài đồ án (SP-21); `.gitignore` trong `starter/` (ST-24).
- Sửa theo bài học của đồ án đầu tiên dựng từ kit (Khuyến nghị; nguồn W, [sources-core.md](sources-core.md) mục 2.8): `--serial`, `groups`, `scope` của lần chạy có `--grep-invert`, cảnh báo RTM so theo TC id (bài học 12); băm gồm chú thích (bài học 17); TC `draft` ở kiểm 4 (bài học 11); tên gói, `qa-targets.json`, smoke test id ở mục 6 (bài học 1, 3, 4).
