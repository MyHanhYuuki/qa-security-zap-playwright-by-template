# Hướng dẫn automation web và API bằng Playwright (guide-automation-web-api-playwright)

Cách bộ test Playwright + TypeScript được dựng, chạy và mở rộng, lấy đồ án mẫu làm ví dụ: công cụ, cấu trúc, Page Object, fixture, luồng chạy, CI, cách viết test mới, lỗi hay gặp.

- **Phạm vi**: `tests/`, `scripts/`, `playwright.config.ts`, `.github/workflows/playwright.yml`
- **Ví dụ (đồ án mẫu)**: SauceDemo (web, project `chromium`) · Restful Booker (API, project `api`)
- **Quy tắc**: [rules-web-api-playwright.md](rules-web-api-playwright.md) (mã `PW-nn`); file này nói cách làm
- **Liên quan**: [tooling-web-api-playwright.md](tooling-web-api-playwright.md) · [mcp-web-api-playwright.md](mcp-web-api-playwright.md) · `pipeline-web-api-playwright.md`

## Quy ước

- "Dự án" trong file này là đồ án mẫu: tên class, file, tài khoản, bug, số liệu là của đồ án đó và là bằng chứng cách làm đã chạy thật. Đồ án mới giữ cách làm, đổi chi tiết theo mục 11.
- Câu từ nguồn O hay ý của kit chưa chạy ở đồ án thật gắn nhãn `(Khuyến nghị; <nguồn>)`; mục 13 toàn bộ là Khuyến nghị.
- Ý nào đã là quy tắc thì file này chỉ trỏ mã (`PW-nn`, `C-nn`), không chép lại câu quy tắc.
- Tên agent theo kho v0.1 của kit: script-gen-playwright, executor-playwright, healer-playwright.
- Tài liệu tra cứu, được dài; agent chỉ đọc mục cần.

## 1. Cần cài gì

| Công cụ | Dùng để làm gì | Lệnh cài / kiểm |
|---|---|---|
| Node.js 24 | Chạy Playwright, TypeScript, các script `scripts/*.mjs`. CI ghim major 24; tối thiểu 20.12 vì config gọi `process.loadEnvFile()` | `node -v` |
| Git | Lấy code, làm việc theo nhánh, mở PR | `git --version` |
| Thư viện của dự án | `@playwright/test` 1.65.1, `typescript`, `eslint` + `eslint-plugin-playwright`, `typescript-eslint` (ghim trong `package-lock.json`) | `npm ci` |
| Chromium của Playwright | Trình duyệt duy nhất dự án dùng (project `chromium`) | `npx playwright install chromium` (Linux: thêm `--with-deps`) |
| VS Code + extension "Playwright Test for VSCode" (tùy chọn) | Chạy / debug từng test, chọn locator trên trang, xem trace | Cài từ Marketplace, mở tab Testing |
| Docker (tùy chọn) | Chạy Restful Booker cục bộ, test API mà không gửi request lên máy chủ công khai | `docker --version` (lệnh chạy ở dưới) |
| Claude Code + MCP server `playwright-test` (tùy chọn) | AI agent mở trình duyệt thật để khám phá trang, kiểm locator, tái hiện bug | Khai báo sẵn trong `.mcp.json`; đồng ý bật khi được hỏi, gõ `/mcp` để kiểm |
| GitHub CLI (tùy chọn) | Xem kết quả CI, mở / gộp PR từ dòng lệnh | `gh --version`, `gh pr checks` |

MCP server `playwright-test` chạy bằng chính `@playwright/test` (`npx playwright run-test-mcp-server`), không cần cài thêm gói.

- Nó cung cấp công cụ `browser_*` (snapshot, click, nhập) và công cụ riêng cho test (`planner_setup_page`, `generator_setup_page`, `test_run`…).
- Mỗi agent chỉ được cấp công cụ đúng việc của mình (quyền tối thiểu).
- `.mcp.json` dùng `cmd /c`, chỉ chạy trên Windows; macOS / Linux đổi `command` thành `npx`. Chi tiết: [mcp-web-api-playwright.md](mcp-web-api-playwright.md).

### Thiết lập lần đầu

1. `git clone` repo, mở thư mục gốc.
2. `npm ci` (cài đúng phiên bản trong `package-lock.json`).
3. `npx playwright install chromium`.
4. (Tùy chọn) tạo `.env` từ `.env.example`; không có `.env` thì dùng giá trị công khai mặc định trong `tests/data/`.
5. Kiểm nhanh: `npm run typecheck`, `npm run lint`, rồi `npm run test:smoke` (web `@smoke`, có `tests/seed.spec.ts`).
6. (Tùy chọn) Restful Booker cục bộ, rồi chạy test API trỏ vào đó:

```bash
docker run -d --name restful-booker -e PORT=3001 -p 3001:3001 mwinteringham/restfulbooker
RB_BASE_URL=http://localhost:3001 npm run test:api:smoke
```

### Biến môi trường

| Biến | Tác dụng | Đọc ở đâu |
|---|---|---|
| `BASE_URL` | Đổi địa chỉ web (mặc định `https://www.saucedemo.com`) | `playwright.config.ts`, `playwright.repro.config.ts` |
| `SAUCE_PASSWORD` | Mật khẩu tài khoản SauceDemo (mặc định là mật khẩu demo công khai) | `tests/data/users.ts` |
| `RB_BASE_URL`, `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` | Địa chỉ và tài khoản admin Restful Booker; để trống = giá trị công khai của tài liệu API | `tests/data/restful-booker.ts`, `tests/data/users.ts` |
| `EVIDENCE`, `EVIDENCE_KEEP_VIDEOS`, `EVIDENCE_ALL_VIDEOS` | Bật chụp evidence; giữ video cũ; quay video cả test pass | `tests/utils/evidence.ts`, `playwright.config.ts` |
| `CPU_THROTTLE` | Làm chậm CPU của trang n lần (do `--cpu` của `test:stability` đặt) | fixture `page` trong `tests/fixtures/index.ts` |
| `RB_BAD_LOGIN_RESET` | `1` = người dùng đồng ý vượt ngân sách 30 lần đăng nhập sai / ngày | `tests/api/rb-run.ts` |
| `QA_OFFICIAL_RUN` | `1` = tương đương cờ `--official` | `scripts/run-*.mjs` |
| `CI` | Do GitHub Actions đặt: `retries: 2`, 1 worker, cấm `test.only`, reporter `github` | `playwright.config.ts` |

## 2. Cấu trúc thư mục

### Ba cách tổ chức repo automation hay gặp

| Cách | Hình dạng | Hợp khi | Điểm yếu |
|---|---|---|---|
| Theo lớp (layer) | `pages/`, `specs/`, `data/`, `fixtures/`, `utils/` | Nhiều tính năng dùng chung page object và dữ liệu | Thư mục `specs/` lớn dần, phải đặt tên file tốt |
| Theo tính năng (feature) | `login/{page,spec,data}`, `checkout/{…}` | Nhóm lớn, mỗi đội giữ một tính năng | Header, menu, tài khoản bị lặp hoặc phải tách module chung |
| Theo loại test | `e2e/`, `api/`, `visual/`, `perf/` | Mỗi loại có cấu hình, lịch chạy riêng | Cùng một tính năng nằm rải ở nhiều nơi |

Dự án chọn **theo lớp**, rồi tách loại test bằng **tên file**:

- Các màn hình SauceDemo dùng chung header, menu, giỏ hàng (`AppPage`), tài khoản (`users.ts`), thông báo (`messages.ts`): chia theo lớp tránh lặp.
- Web và API khác nhau ở cấu hình chạy (trình duyệt, retries, worker), nên tách bằng project trong một `playwright.config.ts`: `*-api.spec.ts` vào project `api`, còn lại vào `chromium`.
- **Tên feature dùng chung** cho `tests/specs/<feature>.spec.ts` và `qa-runs/<feature>/`: script, evidence, RTM tự tìm đúng thư mục theo tên spec.

### Cây `tests/` và `scripts/`

```
tests/
├── pages/                     Page Object, mỗi màn hình SauceDemo một class (mục 3)
├── fixtures/
│   ├── index.ts               fixture web: page, evidence, loginPage, loginAs, otherSession…
│   └── api.ts                 fixture API: api (RbApi), không mở trình duyệt
├── data/                      dữ liệu test: users, messages, products, checkout, restful-booker, bugs
├── utils/                     evidence, known-bug (gateThenFail), layout, pdf
├── api/                       lớp client Restful Booker: rb-client, rb-run, api-evidence, teardown
├── specs/                     1 file = 1 feature, 1 test = 1 TC
├── repro/                     tái hiện bug độc lập (repro-kit.ts + <feature>.repro.ts)
└── seed.spec.ts               seed cho MCP + smoke "web còn sống"
scripts/
├── run-tests.mjs              lần chạy chính thức 1 feature → qa-runs/<feature>/run-results/run-*.json
├── run-evidence.mjs           chạy với EVIDENCE=1, dựng evidence/README.md
├── run-stability.mjs          chạy lặp N lần (--repeat-each), tùy chọn --cpu
├── build-rtm.mjs              RTM: AC → viewpoint → TC → kết quả → bug
├── check-docs.mjs             12 kiểm tra máy cho tài liệu (link, CSV, TC / BUG id, riêng tư…)
└── lib/csv.mjs                đọc CSV dùng chung
```

Cấu hình ở gốc repo:

| File | Vai trò |
|---|---|
| `playwright.config.ts` | 3 project, retries, reporter, `baseURL`, `testIdAttribute: 'data-test'`, video khi `EVIDENCE` |
| `playwright.repro.config.ts` | Cấu hình riêng cho `npm run repro` (chỉ `tests/repro/*.repro.ts`) |
| `tsconfig.json` | `strict`, `noEmit`: chỉ dùng để `npm run typecheck` |
| `eslint.config.mjs` | Luật lint cho code test (mục 9) |
| `.github/workflows/playwright.yml` | CI (mục 7) |

Giải thích từng file cấu hình ở mức nhập môn: ghi chú học Bài 1 của đồ án mẫu.

## 3. Page Object Model trong dự án

Page Object là một class đại diện cho một màn hình: khai báo locator **một lần** và gói thao tác thành method (`login()`, `openCart()`).

- Spec chỉ gọi method và viết assertion; UI đổi thì sửa một chỗ.
- Page Object **không chứa `expect`** (không file nào trong `tests/pages/` import `expect`): kiểm tra là việc của spec.
- Ví dụ trước / sau khi dùng POM: ghi chú học Bài 4 mục 2 của đồ án mẫu.

### Các class

Sơ đồ lớp cho thấy mỗi Page Object giữ locator và thao tác của một màn hình, spec chỉ gọi method và tự kiểm.

```mermaid
classDiagram
    class LoginPage {
        +goto()
        +fill(username, password)
        +login(username, password)
        +loginWithEnter(username, password)
    }
    class AppPage {
        +title
        +cartLink
        +cartBadge
        +menuButton
        +openCart()
        +openMenuItem(item)
        +closeMenu()
        +logout()
        +resetAppState()
        +setCartStorage(raw)
        +transformOf(locator)
    }
    AppPage <|-- InventoryPage
    AppPage <|-- ProductDetailPage
    AppPage <|-- CartPage
    AppPage <|-- CheckoutInfoPage
    AppPage <|-- CheckoutOverviewPage
    AppPage <|-- CheckoutCompletePage
```

| Class | Màn hình | Method chính | Sau khi đổi trang thì chờ |
|---|---|---|---|
| `LoginPage` | `/` | `goto`, `fill`, `login`, `loginWithEnter` | (hàm `login()` của fixture chờ danh sách sản phẩm) |
| `AppPage` (lớp cha) | Header + menu của mọi trang sau đăng nhập | `openCart`, `openMenuItem`, `closeMenu`, `logout`, `resetAppState`, `setCartStorage`, `transformOf` | `openCart` → `cart-list`; `logout` → `login-button` |
| `InventoryPage` | `/inventory.html` | `goto`, `item(p)`, `cartButton`, `addButton`, `removeButton`, `nameLink`, `imageLink`, `image`, `sortBy` | (không đổi trang) |
| `ProductDetailPage` | `/inventory-item.html?id=` | `goto(id)`, `backToProducts` | `inventory-list` |
| `CartPage` | `/cart.html` | `goto`, `line(p)`, `removeButton`, `continueShopping`, `checkout` | `inventory-list`; `checkout` → ô `firstName` |
| `CheckoutInfoPage` | `/checkout-step-one.html` | `goto`, `fill`, `submit`, `continueToOverview`, `cancel`, `errorIconOf`, `openCart` (ghi đè) | `finish`; `cancel` / `openCart` → nút `checkout` |
| `CheckoutOverviewPage` | `/checkout-step-two.html` | `goto`, `line`, `nameLink`, `openProduct`, `finish`, `cancel(timeout)`, `openCart` (ghi đè) | `complete-header`; `inventory-list`; nút `checkout` |
| `CheckoutCompletePage` | `/checkout-complete.html` | `goto`, `backHome(timeout)`, `downloadPdf`, `imageWidth` | `inventory-list` |

Ghi chú:

- `AppPage` gom phần chung, 6 class con dùng lại bằng `extends`. `LoginPage` đứng riêng vì trang đăng nhập không có header.
- Method nhận `Product` (vd `item(p)`, `line(p)`) tìm dòng theo **tên hiển thị**, không theo vị trí.
- `timeout` tùy chọn ở `cancel` / `backHome`: `performance_glitch_user` cần khoảng 5 giây (biến thể BUG-03).

### Quy tắc "chờ phần tử chỉ trang đích mới có"

SauceDemo đổi trang phía client: URL đổi trước, trang cũ còn trên màn hình một lúc.

- Mỗi method đổi trang tự `waitFor()` một phần tử **chỉ trang đích có**, không chỉ chờ URL.
- Phần tử có ở nhiều trang thì không dùng làm dấu hiệu: `inventory-item` có ở danh sách, trang chi tiết và giỏ.
- Vì vậy `CheckoutOverviewPage` **ghi đè** `openCart()`: `cart-list` (dấu hiệu của lớp cha) đã có sẵn trên trang Tổng quan (LPW-05), nên phải chờ nút `checkout` của trang giỏ. `CheckoutInfoPage` ghi đè theo cùng cách.
- `logout()` chờ `login-button`: thiếu bước chờ này, test TC-043 fail 5/10 lần khi giả lập CPU chậm, có chờ thì 0/10 (ghi chú trong `AppPage.ts`).

### Thứ tự ưu tiên locator

**Locator** là cách code chỉ ra một phần tử trên trang (nút, ô nhập, dòng chữ) để thao tác hoặc kiểm tra. Playwright không tìm phần tử lúc khai báo mà lúc dùng (`click`, `expect`), và **tự chờ** tới khi phần tử xuất hiện, bấm được; locator khớp nhiều phần tử thì báo lỗi "strict mode violation" để không bấm nhầm.

| Ưu tiên | Locator | Ví dụ trong dự án |
|---|---|---|
| 1 | `getByRole` | `getByRole('button', { name: 'Login' })` |
| 2 | `getByLabel` / `getByPlaceholder` | `getByPlaceholder('Username')` (trang không có `<label>`) |
| 3 | `getByTestId` (thuộc tính `data-test`) | `getByTestId('shopping-cart-badge')` |
| 4 | CSS | `locator('.error_icon')` (icon trang trí, không có role / test id) |
| Cấm | XPath, `.nth()` cố định | Lint cảnh báo `playwright/no-nth-methods` |

## 4. Fixtures, dữ liệu, tiện ích, lớp API

Fixture là phần chuẩn bị (và dọn dẹp) mà Playwright tự tạo khi test **khai báo tên** trong tham số, vd `async ({ loginAs, cartPage }) => …`.

### Fixture web: `tests/fixtures/index.ts`

| Fixture | Cung cấp gì |
|---|---|
| `page` (ghi đè) | Trang của test; nếu `CPU_THROTTLE` > 1 thì làm chậm CPU qua CDP |
| `evidence` (auto) | Đối tượng `Evidence` của test; sau test gọi `finish()` lưu video + README (chỉ khi `EVIDENCE=1`) |
| `loginPage` | `LoginPage` đã mở |
| `loggedInPage` | `InventoryPage` đã đăng nhập bằng `standard_user` |
| `loginAs(user)` | Hàm: đăng nhập trên trang của test bằng tài khoản bất kỳ, trả `InventoryPage` |
| `otherSession(user)` | Hàm: mở một phiên trình duyệt **thứ hai** độc lập (vd làm mốc so bố cục), tự đóng sau test |
| `productDetailPage`, `cartPage`, `infoPage`, `overviewPage`, `completePage` | Page Object chưa mở trang (test tự điều hướng) |

File còn export hàm `login(page, user)`, kiểu `User` và `isLoginScreen` (so `pathname === '/'`).

### Fixture API: `tests/fixtures/api.ts`

| Fixture | Cung cấp gì |
|---|---|
| `api` (auto) | `RbApi` của test với `APIRequestContext` riêng. Sau test: dọn booking đã tạo, ghi annotation `requests` / `cleanup`, ghi evidence API, `dispose()` |
| `rbMaxDeletes` (option) | Số lần DELETE tối đa mỗi id khi dọn (mặc định 1; BUG-51 cần 5) |

Spec API import từ `../fixtures/api`, **không** từ `../fixtures`: fixture `evidence` của web là auto và dùng `page`, import nhầm sẽ mở trình duyệt.

### Dữ liệu: `tests/data/`

| File | Nội dung |
|---|---|
| `users.ts` | 6 tài khoản SauceDemo (`users.standard`, `users.problem`…) + `rbAdmin`; mật khẩu đọc từ biến môi trường |
| `messages.ts` | Thông báo nguyên văn theo nhóm: `MSG`, `MSG_SHOP`, `MSG_CHECKOUT`, `MSG_RB_AUTH`, `MSG_RB_BOOKING`, `protectedPages` |
| `products.ts` | 6 sản phẩm (`products.backpack`…), `priceText`, `sortOrders` |
| `checkout.ts` | Dữ liệu thanh toán: `info`, `missingCombos`, giỏ mẫu, `expectedTotals`, dữ liệu biên lai PDF |
| `restful-booker.ts` | `RB_BASE_URL`, `RB_RUN` (tên lần chạy), `RB_BAD_LOGIN_BUDGET`, dựng booking `rb101Booking` / `rb102Booking` |
| `bugs.ts` | `BUG_TICKETS`: `BUG-xx` → mã ticket, dùng để đặt tên thư mục evidence |

Danh mục dữ liệu theo TD-xx của từng feature nằm ở `qa-runs/<feature>/test-data.md`.

### Tiện ích: `tests/utils/`

| File | Export chính | Dùng để |
|---|---|---|
| `evidence.ts` | `Evidence` (`shot`, `finish`), `EVIDENCE_ENABLED` | Ảnh từng bước có khoanh đỏ + ghi chú, video cho test bug / test lệch kết quả, ghi vào `qa-runs/<feature>/evidence/` |
| `known-bug.ts` | `CORRECT`, `gateThenFail` | Mẫu bug đã biết cho web (mục 8, PW-18) |
| `layout.ts` | `ready`, `box`, `expectNear`, `expectSamePlace`, `expectHeaderLike`, `TOLERANCE_PX` | So vị trí phần tử với mốc `standard_user` đo cùng lần chạy, sai số 5 px; không so ảnh từng pixel |
| `pdf.ts` | `pdfTexts`, `inOrder`, `productLines`, `readReceipt` | Đọc chữ trong biên lai PDF mà không cần thư viện PDF |

### Lớp client API: `tests/api/`

| File | Thành phần | Vai trò |
|---|---|---|
| `rb-client.ts` | `RbApi`: `send`, `sendRaw`, `sendHidden`, `login`, `freshToken`, `createBooking`, `track`, `getBooking`, `step`, `mask`, `derived` | Gửi request, đếm request, ghi lại từng lần gọi, **che token / mật khẩu**, theo dõi booking do test tạo |
| `rb-run.ts` | `RunState`, `EnvError`, `ResetSuspect`, `withResetGuard`, `cleanupTracked`, `guardToken`, `guardOwnBooking` | Sổ lần chạy (ledger), ngân sách đăng nhập sai, nhận biết máy chủ reset, dọn dẹp có kiểm chủ sở hữu |
| `api-evidence.ts` | `writeApiEvidence` | README evidence mỗi TC: các bước + tóm tắt request / response đã che |
| `restful-booker.teardown.ts` | test của project `api-teardown` | Quét sổ lần chạy, xóa booking sót, fail nếu còn sót |

Cơ chế giữ an toàn trên máy chủ dùng chung (quy tắc: PW-23 → PW-26):

- **Dữ liệu riêng**: mọi booking mang tên lần chạy (`QA-RB101-<thời gian>`), ghi vào sổ **trước** khi gửi request.
- **Kiểm chủ trước khi xóa**: GET trước, chỉ DELETE khi tên khớp chính xác (sau reset, id có thể thuộc người khác).
- **Ngân sách**: tối đa 30 lần đăng nhập sai mỗi ngày UTC, đếm trong file tạm của hệ điều hành; lần thứ 31 bị từ chối.
- **Lỗi môi trường tách khỏi bug**: HTTP 503 hoặc lỗi mạng ném `EnvError`; máy chủ reset giữa chừng được `withResetGuard` kiểm 3 dấu hiệu rồi làm lại 1 lần.
- **Không retry**: project `api` đặt `retries: 0`, 1 worker, chạy tuần tự.

### Công cụ test API

Dự án **không dùng Postman hay REST Assured**: test API viết bằng **chính Playwright**, cùng bộ công cụ với test web.

| Công cụ | Dùng để làm gì | Ở đâu |
|---|---|---|
| Playwright `APIRequestContext` | Gửi request HTTP (GET, POST, PUT, PATCH, DELETE), đọc mã trả về, header, body; không mở trình duyệt | `playwright.request.newContext({ baseURL })` trong `tests/fixtures/api.ts` |
| Client tự viết `RbApi` | Bọc `APIRequestContext`: đếm request, che token / mật khẩu khi ghi evidence, hàm sẵn `createBooking`, `getBooking`, `freshToken`… | `tests/api/rb-client.ts` |
| Sổ lần chạy + teardown | Ghi mọi booking mình tạo; cuối lần chạy chỉ xóa đúng booking của mình (kiểm chủ trước khi xóa) | `tests/api/rb-run.ts`, `tests/api/restful-booker.teardown.ts` |
| Project `api` riêng | Tách khỏi web: không trình duyệt, 1 worker, `retries: 0` để không gửi lặp request lên máy chủ chung | `playwright.config.ts` |
| Socket TLS của Node | Gửi request **thô** khi cần thử "thiếu header": mọi thư viện HTTP tự thêm `Accept` / `Content-Type` (BUG-58, BUG-60) | `tests/repro/restful-booker-booking-api.repro.ts` |
| `curl` | Bước tái hiện **bằng tay** trong bug report, dev chạy lại được mà không cần dự án | `qa-runs/restful-booker-*-api/defects.md` |
| Docker | Restful Booker cục bộ cho smoke API trên CI, 0 request lên máy chủ công khai | `.github/workflows/playwright.yml` |

**Vì sao dùng Playwright mà không dùng Postman:**

- **Một bộ công cụ cho cả web và API**: cùng ngôn ngữ TypeScript, cùng cách viết `expect`, cùng báo cáo, cùng CI.
- **Code nằm trong repo**: review được, chạy tự động trên CI, gắn với test case và RTM như phần web.
- **Kiểm sâu hơn "trả đúng mã"**: sau mỗi lần ghi (POST / PUT…), test gọi GET **đọc lại** để chắc dữ liệu thật sự được lưu đúng. Kiểu kiểm "trả 200 mà lưu sai" này bắt được nhiều bug, vd BUG-42: `depositpaid = false` mà lưu thành `true`.

**Ngoài thực tế**: Postman thường dùng để **khám phá API bằng tay**; test tự động chạy trên CI hay viết bằng code (Playwright, REST Assured cho Java, pytest + requests cho Python). Dự án này đi theo hướng viết bằng code.

## 5. Các lớp gọi nhau thế nào

### Web

Sơ đồ tuần tự cho thấy một test web đi từ spec qua fixture, Page Object tới trình duyệt và lúc evidence được lưu.

```mermaid
sequenceDiagram
    participant S as Spec (tests/specs)
    participant F as Fixture (fixtures/index.ts)
    participant P as Page Object (tests/pages)
    participant PW as Playwright Page
    participant B as Chromium
    S->>F: khai báo loginAs, cartPage, evidence
    F->>P: new LoginPage(page), login()
    P->>PW: getByPlaceholder().fill(), getByRole().click()
    PW->>B: thao tác trên DOM
    F-->>S: InventoryPage (đã thấy danh sách)
    S->>P: inventory.openCart()
    P->>PW: click + waitFor(cart-list)
    S->>PW: await expect(locator).toBeVisible()
    S->>F: evidence.shot(tên, highlight, note)
    F->>F: sau test: evidence.finish() lưu video + README
```

### API

Sơ đồ tuần tự cho thấy một test API đi từ spec qua fixture và client API tới máy chủ, kèm chỗ đếm request và che token.

```mermaid
sequenceDiagram
    participant S as Spec (*-api.spec.ts)
    participant F as Fixture api (fixtures/api.ts)
    participant C as RbApi (api/rb-client.ts)
    participant R as RunState (api/rb-run.ts)
    participant X as APIRequestContext
    participant SV as Restful Booker
    F->>X: playwright.request.newContext(baseURL)
    F->>C: new RbApi(ctx, run, TC id)
    S->>C: api.createBooking(body)
    C->>R: ghi sổ lần chạy (trước request)
    C->>X: fetch(url, failOnStatusCode false)
    X->>SV: HTTP request
    SV-->>C: status, headers, body
    C->>C: che token, đếm request, ghi CallRecord
    S->>S: expect / expect.soft trên ApiResult
    F->>C: cleanupTracked (GET, kiểm chủ, DELETE)
    F->>F: writeApiEvidence, ctx.dispose()
    Note over R,SV: sau cả project: api-teardown quét sổ, xóa booking sót
```

## 6. Luồng chạy: từ lệnh tới kết quả

Sơ đồ cho thấy một lần chạy chính thức đi từ lệnh tới RTM. Chữ nhật = bước của script hay agent, lục giác = rẽ nhánh do script quyết, hình bình hành = file.

```mermaid
flowchart TD
    A["npm run test:run -- feature --official"] --> B["scripts/run-tests.mjs"]
    B --> C{{"có --official<br/>hoặc QA_OFFICIAL_RUN=1?"}}
    C -- không --> X["dừng, exit 2<br/>gợi ý lệnh chạy thử"]
    C -- có --> D["chọn project theo tên feature<br/>-api → api, còn lại → chromium<br/>API: thêm --grep-invert @full"]
    D --> E["Playwright CLI: test spec<br/>--reporter=line,json,html"]
    E --> F["playwright.config.ts<br/>đặt RB_RUN_AT, nạp .env, projects"]
    F --> G["workers chạy từng test<br/>fixture → page object → trình duyệt / API"]
    G --> H["api-teardown<br/>chỉ khi project api"]
    G --> I[/"raw JSON → tóm tắt<br/>qa-runs/feature/run-results/run-*.json"/]
    H --> I
    I --> J["cảnh báo: lỗi giống code test,<br/>phần CORRECT bị lỗi trong test bug"]
    J --> K["executor-playwright: triage.md → HITL #3 → defects.md"]
    K --> L["npm run rtm -- feature<br/>rtm.md + rtm-report.html"]

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class A,B,C,D,E,F,G,H,J,K,L,X agent
    class I file
```

### Spec, script và ai chạy test

| | File spec (`tests/specs/`) | Script (`scripts/*.mjs`) |
|---|---|---|
| Trả lời | **Kiểm cái gì**: web có đúng như test case không | **Chạy và tổng hợp thế nào**: chạy, lưu kết quả, dựng RTM, kiểm tài liệu |
| Nội dung | Mỗi dòng `test-cases.csv` thành một `test()`: bước → thao tác qua Page Object, kết quả mong đợi → `expect` | Gọi Playwright, đọc JSON kết quả, ghi `qa-runs/` |
| Ai viết | Agent **script-gen-playwright** (kèm Page Object); **healer-playwright** chỉ sửa khi code test sai | Dựng dần qua các bài (orchestrator), qa-reviewer soát; không phải việc của agent nào trong pipeline |
| Phạm vi | 1 file / feature | Dùng chung mọi feature |

Tên agent "script-gen-playwright" theo nghĩa "test script" = code test, tức là nó viết **file spec**, không viết thư mục `scripts/`. Script tái hiện bug `tests/repro/*.repro.ts` do agent **bug-reporter** viết.

Một test case thành một `test()` như thế nào (ví dụ SD-101 TC-003):

| Cột trong `test-cases.csv` | Trong spec |
|---|---|
| `tc_id` + `title` | Tên test, **bắt đầu bằng TC id** (`TC-003 standard_user đăng nhập thành công`) để RTM nối kết quả về đúng TC |
| `linked_ac`, `tags` | Tag `@AC-2`, `@smoke`: lọc test cần chạy, truy vết về AC |
| `preconditions` | Fixture: `loginPage` tự mở sẵn trang đăng nhập |
| `steps` | Thao tác qua Page Object: `loginPage.fill(...)`, `loginPage.loginButton.click()` |
| `expected_result` | `expect(page).toHaveURL(/inventory/)`, `expect(title).toHaveText('Products')` |
| `test_data_ref` | Dữ liệu từ `tests/data/` (`const { standard } = users`), không gõ cứng trong test |
| `notes` "Bug đã biết BUG-xx" | Tag `@BUG-xx` + mẫu bug đã biết (`gateThenFail`, mục 8) |

Phần code phải tự lo mà test case viết tay không cần:

- chờ đúng lúc (chờ phần tử của trang đích, không chờ cứng);
- locator nằm trong Page Object, không rải trong test;
- test độc lập, tự chuẩn bị dữ liệu;
- oracle phải fail được khi web sai;
- `evidence.shot()` ở bước quan trọng;
- gộp biến thể của một TC bằng `expect.soft`.

Test case `manual` / `semi-auto` (vd SD-103 TC-035 đọc PDF bằng mắt) chỉ tự động hóa phần làm được. Tóm lại: **test case là "cần kiểm cái gì", spec là "kiểm bằng máy như thế nào"**.

Ví von để nhớ vai trò:

| Vai | Trong dự án |
|---|---|
| Đề thi | File spec: các câu hỏi "web có làm đúng việc này không" |
| Thí sinh | Trang web (SauceDemo) hoặc API (Restful Booker): bên bị kiểm tra |
| Giám khảo hỏi và chấm từng câu | **Playwright Test Runner**: mở trình duyệt / gửi request, làm từng bước, so `expect` ra đạt / không đạt |
| Ban tổ chức | Script trong `scripts/`: xếp lịch, gọi giám khảo, thu kết quả, ghi sổ, lập RTM |

Người **trực tiếp chạy** test luôn là **Playwright Test Runner**. Nó đọc `playwright.config.ts` (project nào, chờ bao lâu, chạy lại mấy lần, bao nhiêu worker), chạy từng `test()` trong spec, gọi Page Object để thao tác, rồi trả kết quả. Script và executor-playwright chỉ **đứng ngoài**: chuẩn bị, ra lệnh, nhận kết quả, ghi sổ. Người **ra lệnh** chạy thì tùy lúc:

| Ra lệnh | Khi nào | Lệnh |
|---|---|---|
| Agent executor-playwright | Lần chạy chính thức một feature, rồi phân loại kết quả | `npm run test:run -- <feature> --official` |
| CI (GitHub Actions) | Mỗi PR (smoke), push vào `main` (đủ bộ web), hằng tuần (API) | `npx playwright test --project=…` |
| Người | Xem / gỡ lỗi trên máy | `npm test`, `npx playwright test -g "TC-003"`, `npm run test:ui` |
| Agent healer-playwright | Chạy lại đúng test vừa sửa | Công cụ MCP `test_run` |

**File seed** `tests/seed.spec.ts` có 2 vai: (1) điểm xuất phát cho agent dùng MCP (`planner_setup_page` / `generator_setup_page` mở trình duyệt đúng trang, đúng cấu hình); (2) smoke "web còn sống": mở trang, thấy form đăng nhập. Seed đỏ nghĩa là lỗi **môi trường**, không phải bug sản phẩm: xem test này đầu tiên khi cả loạt test đỏ.

### Các loại lần chạy

| Loại | Lệnh | Ghi vào đâu | Khi nào |
|---|---|---|---|
| Chạy thử | `npx playwright test tests/specs/<feature>.spec.ts -g "TC-001"` | `test-results/`, `playwright-report/` (không commit) | Đang viết / sửa test |
| Chính thức | `npm run test:run -- <feature> --official` | `qa-runs/<feature>/run-results/run-*.json` | Lần chạy để phân loại kết quả và làm RTM |
| Evidence | `npm run test:evidence -- <feature> --official` | `qa-runs/<feature>/evidence/` (ảnh, video, README) | Cần bằng chứng cho test case / bug |
| Ổn định | `npm run test:stability -- <feature> 5 --cpu 4 --official` | `run-results/stability-*.json` (chỉ số đếm) | Nghi test chập chờn, kiểm lỗi chờ thiếu trên máy chậm |
| Tái hiện | `npm run repro -- <feature> -g BUG-07` | `evidence/bugs/<ticket>_<BUG>/manual/` | Bug report cần tái hiện độc lập, không dùng code của bộ test |
| Nhanh hằng ngày | `npm test`, `npm run test:smoke`, `npm run test:api:smoke` | `playwright-report/` | Kiểm nhanh trước khi đẩy code |

Ghi chú:

- `test:run`, `test:evidence`, `test:stability` **bắt buộc `--official`** (hoặc `QA_OFFICIAL_RUN=1`); thiếu cờ thì script dừng. Lý do: một lần chạy thử từng ghi đè evidence thật chưa commit (LC-15).
- `test:evidence -- <feature> --index-only` chỉ dựng lại mục lục evidence, không chạy test, không cần `--official`.
- Lệnh trần `npx playwright test` chạy **cả** `chromium` lẫn `api`: luôn thêm `--project=`.
- Feature API: `test:run` là lần duy nhất chạy nhóm `@bad-login`; `test:evidence` / `test:stability` bỏ `@bad-login` và `@full` trừ khi thêm `--include-bad-login` / `--include-full`.

### Ba project trong `playwright.config.ts`

| Thiết lập | `chromium` | `api` | `api-teardown` |
|---|---|---|---|
| File | mọi spec trừ `*-api.spec.ts` và `tests/api/` | `**/*-api.spec.ts` | `tests/api/*.teardown.ts` |
| Trình duyệt | Desktop Chrome | không | không |
| Retries | 0 ở máy, 2 trên CI | 0 | 0 |
| Worker | song song (`fullyParallel`), 1 trên CI | 1, tuần tự | 1 |
| Timeout | mặc định | 60 giây | mặc định |
| Trace / video / ảnh | trace khi retry lần đầu, ảnh khi fail, video khi `EVIDENCE` | tắt | tắt |

Đọc kết quả `run-*.json`:

- `status`: điều thật sự xảy ra (`passed`, `failed`, `timedOut`).
- `expected_status: "failed"`: test bug đã biết (`test.fail()`).
- `outcome`: phán quyết của Playwright (`expected`, `unexpected`, `flaky`).
- Dòng tóm tắt in "Passed theo TC" và "Failed theo TC" đã tính bug đã biết là Failed. Cách phân loại: `pipeline-web-api-playwright.md` mục 6.

## 7. CI

Sơ đồ cho thấy sự kiện nào chạy job CI nào. Hình bình hành = sự kiện kích hoạt, bo tròn = job kiểm bằng máy.

```mermaid
flowchart LR
    PR[/"pull_request vào main"/] --> T1(["test: typecheck, lint, check:docs,<br/>web @smoke"])
    PR --> A1(["api-smoke: Restful Booker trong Docker,<br/>API @smoke"])
    PUSH[/"push vào main"/] --> T2(["test: typecheck, lint, check:docs,<br/>toàn bộ web"])
    MAN[/"chạy tay workflow_dispatch"/] --> T2
    MAN --> AF(["api-full: public hoặc local,<br/>toàn bộ API"])
    SCH[/"schedule: thứ Hai 03:20 UTC"/] --> AF

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class PR,PUSH,MAN,SCH file
    class T1,A1,T2,AF review
```

| Job | Khi nào | Làm gì | Bắt buộc để gộp PR |
|---|---|---|---|
| `test` | PR, push `main`, chạy tay (không chạy theo lịch) | `npm ci` → cache Chromium → typecheck → lint → check:docs → web `@smoke` (PR) hoặc toàn bộ web | Có |
| `api-smoke` | PR | Chạy Restful Booker cục bộ trong Docker (ảnh ghim theo digest, chờ `/ping`), rồi API `@smoke` | Có |
| `api-full` | Hằng tuần + chạy tay (chọn `rb_target` public / local) | Toàn bộ project `api`, gồm `@full` và `@bad-login` | Không |

Điểm giúp CI nhanh và an toàn:

- **Cache** npm và Chromium (khóa theo phiên bản Playwright); cache trúng thì chỉ cài thư viện hệ thống.
- PR chỉ chạy `@smoke`; job API trên PR gửi **0 request** lên máy chủ công khai.
- `concurrency` hủy lần chạy cũ của cùng nhánh khi có commit mới.
- `permissions: contents: read`; action ghim theo SHA; báo cáo HTML lưu thành artifact.
- Branch protection của `main`: `test` + `api-smoke` phải xanh. Số đo một lần chạy PR ở đồ án mẫu: README (Lesson 11, PR #4).
- Quy tắc CI: PW-27. An toàn workflow (giá trị người dùng trong `run:`, fork, `timeout-minutes`, `!cancelled()`, hạn lưu artifact) và checklist soát workflow: PW-36, mục 13.5. (Khuyến nghị; O GitHub Docs)

## 8. Viết một test mới từ đầu

Checklist theo thứ tự:

1. Có test case đã duyệt trong `qa-runs/<feature>/test-cases.csv` (TC id, AC, tags, cột `notes` có `BUG-xx` ở câu đầu nếu là bug đã biết).
2. Kiểm locator trên trang thật (VS Code "Pick locator", hoặc MCP `browser_snapshot`) theo thứ tự ưu tiên ở mục 3.
3. Màn hình mới thì thêm Page Object trong `tests/pages/`, kế thừa `AppPage` nếu trang có header; method đổi trang phải chờ phần tử chỉ trang đích có.
4. Thêm dữ liệu vào `tests/data/` có sẵn (`users.ts`, `messages.ts`…), không tạo file trùng; bug mới thêm vào `BUG_TICKETS` trong `bugs.ts`.
5. Viết spec `tests/specs/<feature>.spec.ts`:
   - tên test bắt đầu bằng TC id, tag `@AC-x` + tag màn hình (+ `@smoke`, `@BUG-xx`);
   - `test.describe('Màn hình n: …')` cho từng màn hình, `'Chung: …'` cho test qua nhiều màn hình;
   - mỗi test độc lập (tự đăng nhập, tự tạo dữ liệu).
6. Gọi `evidence.shot()` ở các bước cần bằng chứng.
7. Bug đã biết: dùng mẫu `gateThenFail` (web) hoặc mẫu 5 bước có `GATE` / `hardGate()` (API).
8. `npm run typecheck` và `npm run lint`.
9. Chạy thử: `npx playwright test tests/specs/<feature>.spec.ts -g "TC-0xx"`; với test web chập chờn thêm `--repeat-each=5`.
10. Lần chạy chính thức: `npm run test:run -- <feature> --official`, rồi `npm run rtm -- <feature>` và `npm run check:docs -- <feature>`.

Khung một test web thường:

```ts
import { test, expect } from '../fixtures';
import { users } from '../data/users';
import { products } from '../data/products';

test.describe('Màn hình 1: Danh sách sản phẩm', () => {
  test('TC-0xx thêm sản phẩm rồi mở giỏ', { tag: ['@AC-2', '@list'] }, async ({ loginAs, cartPage, evidence }) => {
    const inventory = await loginAs(users.standard);
    await inventory.addButton(products.backpack).click();
    await expect(inventory.cartBadge).toHaveText('1');
    await inventory.openCart(); // tự chờ cart-list
    await expect(cartPage.line(products.backpack)).toBeVisible();
    await evidence.shot('Giỏ có 1 sản phẩm', { highlight: cartPage.line(products.backpack), note: 'Có Sauce Labs Backpack' });
  });
});
```

Khung một test bug đã biết (web, LPW-13, PW-18):

```ts
import { test, expect } from '../fixtures';
import { users } from '../data/users';
import { products } from '../data/products';
import { CORRECT, gateThenFail } from '../utils/known-bug';

// BUG-61: số tiếp theo trong repo, ví dụ minh họa
test('TC-0yy …', { tag: ['@AC-3', '@BUG-61'] }, async ({ loginAs }) => {
  const inventory = await loginAs(users.problem);                     // điều kiện trước: expect cứng nếu cần
  await expect.soft(inventory.title, `Tiêu đề ${CORRECT}`).toHaveText('Products'); // phần đang đúng
  await inventory.addButton(products.backpack).click();
  await expect.soft(inventory.cartBadge, 'BUG-61: số trên giỏ').toHaveText('1');  // phần bug
  gateThenFail('BUG-61: …');                                          // cổng: phần CORRECT xanh rồi mới test.fail()
});
```

Vì sao phải có cổng:

- `test.fail()` biến **mọi** lỗi trong test thành "đúng như dự kiến", kể cả locator sai hay phần đang đúng bị hỏng.
- `gateThenFail()` kiểm "không assertion nào có `CORRECT` bị lỗi" bằng `expect` cứng, chỉ khi qua mới gọi `test.fail()`. Hỏng phần đúng thì test đỏ thật.
- `run-tests.mjs` còn cảnh báo khi lỗi của test bug giống lỗi code test (`TypeError`, timeout, `strict mode violation`…). Rà soát đầy đủ ở đồ án mẫu: LPW-13 ([lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md)); quy tắc PW-18.

## 9. Quy ước, lỗi hay gặp và checklist theo bước

Bảng gom lỗi đã gặp ở đồ án mẫu, xếp theo bước của pipeline. Cột "Cách tránh" có mã khi ý đó đã là quy tắc; đọc khối quy tắc để biết đủ điều kiện và cách kiểm.

### 9.1 Bước 1: phân tích yêu cầu, khám phá

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Coi hành vi hiện tại của web là "đúng" | Test xác nhận cả bug | Tách quan sát và yêu cầu, hỏi khi chưa rõ (C-09) |
| Expected kiểu "hiển thị lỗi phù hợp" | Test không bắt được lỗi sai chữ hoặc sai loại lỗi | Ghi **đúng câu chữ**, URL, trạng thái |
| Hỏi mà không đề xuất | PO trả lời chậm, dự án bị chặn | Luôn kèm đề xuất mặc định (C-19) |
| Vội báo bug khi script khám phá ra kết quả lạ | Báo nhầm, mất uy tín với dev | Chạy lại trong môi trường sạch, nghi script trước (PW-09) |
| Tự thêm test hiệu năng khi không có AC | Tranh cãi "pass hay fail theo tiêu chí nào?" | Đưa thành câu hỏi, đề xuất bổ sung AC |
| Kết luận "giao diện vẫn đúng" mà không so với tài khoản chuẩn | Chấm sai mức độ (BUG-21 bị chấm Low), test dương tính pass sai | So **từng trường** AC liệt kê với tài khoản chuẩn, ảnh đặt cạnh nhau (C-12) |
| Test thử trên server dùng chung mà không kiểm chủ sở hữu | Sửa / xóa dữ liệu của người khác (BUG-51) | PW-23 |

### 9.2 Bước 2: thiết kế test case

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Expected mơ hồ ("hiển thị đúng") | Test không đo được | Ghi nguyên văn text, URL, trạng thái |
| Một TC kiểm tra quá nhiều thứ | Fail mà không biết sai ở đâu | Mỗi TC một mục đích. Fail thì biết ngay sai ở đâu |
| Test mọi giá trị có thể | Nhiều TC trùng phân vùng | Dùng EP và BVA để chọn đại diện (C-46) |
| Ghi mật khẩu thật vào test case | Lộ mật khẩu | Tham chiếu test data, đọc từ biến môi trường (PW-06) |
| Bỏ test vì "biết chắc sẽ fail" | Bug đã biết không có test bắt | Vẫn viết. Test fail đúng chỗ là test có giá trị |
| Đọc số trên trang rồi so với chính trang | Bug tính tiền không bao giờ lộ | Tính mong đợi từ dữ liệu gốc theo cent nguyên |
| Chỉ thử vài giỏ "đẹp" | Bỏ sót lỗi chỉ xảy ra ở vài tổ hợp (26/120) | Tổ hợp nhỏ thì quét hết |
| Chỉ test luồng thẳng | Bỏ sót đi tắt, đi lùi, 2 tab, bấm lặp | PW-14 |
| Oracle "0 lỗi suốt test" khi test đi qua trang khác | Test đỏ vì bug của tính năng khác | PW-15 |
| Mong đợi của test hẹp hơn câu trả lời đã duyệt | Dev sửa đúng, test vẫn đỏ (ai-log #18) | C-10 |

### 9.3 Bước 3: viết code test

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Locator theo CSS dài, XPath, `.nth(2)` | Gãy khi giao diện đổi, bấm nhầm phần tử | `getByRole` → `getByPlaceholder` → `getByTestId` → CSS; lọc theo tên (`item(p)`) (PW-01) |
| Copy locator vào từng test | UI đổi một nút là phải sửa nhiều chỗ | Khai báo trong Page Object (PW-08) |
| Chỉ chờ URL sau khi đổi trang | Thao tác trên trang cũ, test chập chờn trên máy chậm | Page Object chờ phần tử chỉ trang đích có; thử lại bằng `--cpu 4` (PW-03) |
| `waitForTimeout`, `networkidle` | Chậm mà vẫn chập chờn | Web-first assertion `await expect(locator).toBeVisible()` (lint chặn, PW-02) |
| Thiếu `await` | Test xanh giả, lỗi nhảy sang test khác | Lint `missing-playwright-await`, `no-floating-promises` |
| `expect(await x.isVisible()).toBe(true)` | Không tự chờ | `await expect(x).toBeVisible()` (lint `prefer-web-first-assertions`) |
| `isEnabled()` không có giới hạn chờ | Nút biến mất là test treo tới hết giờ, `test.fail()` che mất các biến thể sau | Truyền `timeout`, bắt lỗi trả `false` (PW-02) |
| `check()` hết giờ dù locator đúng: tick xong thì ô biến mất (vd danh sách chỉ hiện việc chưa xong) | Chờ tới hết giờ, hoặc tick nhầm ô khác mà không báo lỗi | `check()` = click **rồi tự kiểm lại** ô đã tick. Dùng `click()`: trước đó `await expect(o).not.toBeChecked()`, sau đó kiểm kết quả mong đợi (ô biến mất, bộ đếm giảm). Debug theo thứ tự: locator → giao diện sau thao tác → hàm thao tác làm gì phía sau |
| Test AI viết **pass nhưng kiểm sai** (assertion drift), vd kiểm chữ "thành công" vốn nằm sẵn ở tiêu đề hoặc trong ô nhập | Test xanh mà không kiểm gì | Đối chứng **trước** thao tác (chữ đó chưa có), chỉ đọc phần **mới xuất hiện**; nghi ngờ thì cố tình làm hỏng tính năng một lần (`page.route` trả 500) xem test có đỏ không (C-02, C-11) |
| Assertion theo hành vi web đang làm | Test xác nhận cả bug | Assertion theo **expected trong test case** (C-09) |
| `test.fail()` đặt đầu test bọc cả phần đúng | Regression bị đếm là "bug đã biết" | PW-18 |
| `test.skip` / `fixme` / sửa expected để CI xanh | Che bug thật | PW-07; lint `no-skipped-test` |
| Test phụ thuộc thứ tự / dữ liệu của test khác | Fail khi chạy song song hoặc chạy lẻ | Mỗi test tự đăng nhập, tự tạo dữ liệu; phiên thứ hai qua `otherSession` (PW-05) |
| Gửi `data: ''` tưởng là body rỗng | Thành chuỗi `""` (2 byte); kết luận "bug đã hết" sai (ai-log #17) | PW-13 |
| Hardcode mật khẩu, in token ra log | Lộ thông tin | `tests/data/` + `process.env`; `RbApi.mask()`, `derived()` (PW-06, PW-26) |
| Tin Playwright chạy TypeScript là đã kiểm kiểu | Lỗi gõ nhầm chỉ lộ khi chạy, còn bị `test.fail()` che | `npm run typecheck` trước khi chạy (CI cũng chạy) (PW-04) |
| Tắt luật lint không ghi lý do, hoặc `/* eslint-disable */` đầu file | Che lỗi thật ở cả file; người sau không biết vì sao | PW-04; reviewer soát lý do |
| Bật bộ luật lint "recommended" rồi tắt hàng loạt vì ồn | Cảnh báo nhiều tới mức không ai đọc nữa | Chỉ bật luật gắn với lỗi thật; thêm luật khi có bài học mới |
| Nghĩ lint sạch là code đúng | Oracle sai, lỗi bị `test.fail()` che vẫn lọt | Lint là lớp đầu; vẫn review và đọc kết quả chạy |
| Dùng luật lint có kiểu mà quên cấu hình `tsconfig` | `no-floating-promises` không chạy hoặc báo lỗi cấu hình | `parserOptions.projectService: true` |
| Sửa file bằng script mà không đọc lại | Script in "ok" nhưng chèn sai chỗ (ai-log #15) | Đọc lại file ngay sau khi sửa ([doc-standard-core.md](doc-standard-core.md) mục 12) |

### 9.4 Bước 4–5: chạy, phân loại, sửa test

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Báo "100% pass" mà không nói tới expected fail | Người đọc tưởng không có bug | Báo cáo tách riêng: pass / bug đã biết / flaky (C-13) |
| Thấy fail là báo bug ngay | Báo nhầm bug, mất niềm tin của dev | Đọc lỗi: locator không tìm thấy thì thường là script-issue |
| Tin con số "fail như dự kiến" | Lỗi code test bị tính là bug, biến thể không bao giờ chạy | PW-19; `typecheck`, cảnh báo tự động |
| Test chập chờn thì tăng `retries` | Che lỗi thật | Tìm nguyên nhân gốc (PW-21, lời dặn 5) |
| Chỉ chạy 1 lần rồi kết luận | Kết luận ổn định sai | Chạy lặp trước khi kết luận ổn định (PW-21) |
| Báo bug theo **triệu chứng** ("giao diện thiếu tên") mà không biết hỏng ở đâu | Dev không biết sửa ở backend hay frontend | Tìm **nguyên nhân gốc**: response API đúng không (backend), đúng mà hiện sai (frontend), có lỗi JavaScript không. Test quan trọng nên kiểm response trang nhận được (`page.waitForResponse`, **đăng ký chờ trước** thao tác) **trước** khi kiểm giao diện, và so dữ liệu với **expected độc lập** |
| Không để ý **số test đã chạy** (vd: lọc `-g "A\|B"` bị shell cắt, 0 test chạy) | Kết luận trên 0 test | C-04; PW-10 |
| Chạy `test:run` hay lệnh có `EVIDENCE=1` để "thử" | Ghi đè kết quả và evidence chính thức chưa commit (ai-log #16) | PW-20 |
| Lệnh trần `npx playwright test` | Gửi cả nhóm API lên máy chủ công khai | Luôn thêm `--project=` hoặc dùng npm script (PW-20) |
| Cho agent chạy song song | Agent sau ghi đè script nháp của agent trước; chạm hạn mức giữa chừng (ai-log #21) | Chạy tuần tự mặc định; song song thì mỗi agent một thư mục nháp ([pipeline-principles-core.md](pipeline-principles-core.md) mục 6) |
| Lưu thêm dữ liệu từ công cụ mà không xem | Đường dẫn máy lọt vào file commit | Chỉ giữ trường cần, quét trước khi commit (C-39, LPW-07) |

### 9.5 Bước 6–7: bug report, RTM

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Tiêu đề chung chung: "Lỗi đăng nhập" | Dev không biết lỗi gì | `[Chức năng] hành vi sai cụ thể` |
| Bước mơ hồ: "nhập user bất kỳ" | Dev không tái hiện được trong 2 phút | Ghi dữ liệu cụ thể, kèm điều kiện trước (lời dặn 9) |
| Expected là ý kiến cá nhân | Bug bị trả về | Trích AC, câu trả lời Q&A, tài liệu thiết kế (C-09) |
| Gộp nhiều lỗi vào một bug | Không sửa và test lại riêng được | Mỗi bug một report |
| QC tự đặt Priority | Trùng vai PO | QC đề xuất, PO/PM chốt (C-16) |
| Báo bug một chiều, một trang (BUG-01 lần đầu chỉ ghi một chiều, ai-log #8) | Dev sửa thiếu, test vẫn pass dù bug còn | Thử trang khác, chiều ngược, đọc / ghi, dữ liệu khác (C-06) |
| "Không tái hiện được" rồi bỏ qua | Bỏ sót bug thật | Ghi rõ đã thử cách nào, trao đổi với người phát hiện (C-26) |
| RTM làm tay rồi quên cập nhật | Số liệu lệch | Tạo tự động từ file nguồn (C-14) |
| Tin báo cáo tổng hợp mà không kiểm tra nó | RTM tính TC bị skip là đạt | Cố tình làm sai đầu vào (skip 1 TC) xem RTM có báo không (C-03) |
| Lưu file CRLF | RTM đọc 0/4 trạng thái bug mà không báo lỗi (ai-log #19) | `npm run check:docs`; repo dùng LF (LPW-15) |

### 9.6 API trên hệ thống dùng chung

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Chỉ kiểm mã trả về 200 | Bỏ lọt "200 mà dữ liệu sai" (BUG-37, 43, 44) | PW-16 |
| Gửi test API lặp lại lên máy chủ dùng chung | Tốn tài nguyên người khác, có thể bị chặn | Dùng Docker cục bộ; ngân sách request; `@full` / `@bad-login` chỉ chạy khi cần (PW-24) |
| Xóa dữ liệu theo id mà không kiểm chủ | Xóa nhầm dữ liệu người khác sau khi máy chủ reset | `cleanupTracked`: GET + so tên chính xác rồi mới DELETE (PW-23) |
| Ước lượng request quá thấp | Ước ~864, thực tế 1015 (+17 %) vì dọn dẹp lấy token mới cho từng booking (ai-log #20) | Đo lại sau lần chạy đầu, dùng chung token cho một lượt dọn (PW-24) |
| Retry để "cho xanh" | Che lỗi thật, nhân đôi request lên server công khai | `retries: 0`; reset thì làm lại có kiểm 3 dấu hiệu (PW-25) |

### 9.7 CI và cấu hình

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| PR chỉ chạy smoke mà không có cổng tĩnh | Lỗi ở test ngoài smoke lộ sau khi gộp | Lint + typecheck trên mọi PR; bộ đủ trên nhánh chính (PW-27) |
| Dùng image `latest` trong CI | Lần chạy khác nhau mà không biết vì sao | Ghim theo digest; nâng bản có chủ đích (PW-27) |
| Kết luận bug từ bản cục bộ mà không đối chiếu bản thật | Báo bug không có trên hệ thống thật, hoặc bỏ sót bug | Ghi rõ môi trường; đối chiếu trước khi kết luận |
| Cài bản vừa ra hôm qua vì "mới nhất", hoặc giữ bản có lỗ hổng vì "quy tắc 2 tuần" | Cả hai đều tăng rủi ro chuỗi cung ứng | C-43 |
| README ghi số không có nguồn, hoặc ghi "đạt" khi chưa đo | Mất uy tín cả README | Mỗi số có link; chưa đo thì ghi "chưa đo" (C-15) |

### 9.8 Checklist theo bước

Dùng khi tự kiểm trước khi nộp review; checklist chính thức của người soát nằm trong agent qa-reviewer.

**Phân tích yêu cầu**

- [ ] Quan sát và yêu cầu tách riêng; mọi AC chưa đo được đã thành câu hỏi có đề xuất.
- [ ] Câu hỏi chia blocking / non-blocking; viewpoint đủ 4 trục.
- [ ] Feature nhiều màn hình: mọi tài liệu ghi rõ màn hình, có mục "Chung"; có ma trận tài khoản × trang × thao tác, mọi ô đã thử.

**Thiết kế test case**

- [ ] Mỗi TC có expected theo **câu trả lời đã duyệt**, không theo hiện trạng của hệ thống.
- [ ] Form: đủ tổ hợp ô thiếu, khoảng trắng, Enter, oracle có đối chứng trước / sau.
- [ ] Tiền: mong đợi tính từ dữ liệu gốc theo cent; tổ hợp nhỏ quét hết, cả thứ tự.
- [ ] Luồng: mở thẳng URL từng bước, Back sau khi xong, 2 tab, bấm đúp (PW-14).
- [ ] File xuất: tự động phần chữ (đúng danh sách), làm tay phần nhìn, có bằng chứng và người đánh giá.
- [ ] Thời gian / ngày: chạy với múi giờ khác UTC (PW-29).
- [ ] Test đi qua trang khác: đã đối chiếu bug đã biết của trang đó (PW-15).

**Viết code test**

- [ ] `npm run typecheck` và `npm run lint`: 0 error; mọi `eslint-disable` có `-- lý do` đứng vững.
- [ ] Warning mới trong `tests/specs/` đã được đổi locator hoặc giải thích.
- [ ] Page Object tự chờ trang đích sau mỗi lần chuyển trang.
- [ ] Bug đã biết theo PW-17, PW-18; có đối chứng để chứng minh oracle fail được; body rỗng thật = 0 byte.
- [ ] API: mã + header + body thô + trạng thái lưu (đọc lại bằng `GET`) đều được kiểm; kiểm chủ sở hữu ngay trước mọi `PUT` / `PATCH` / `DELETE`.

**Chạy và phân loại**

- [ ] Đã đọc `error_details` của mọi test bug đã biết.
- [ ] Chạy lặp ≥ 2 lần cả bộ, test có chuyển trang chạy lặp 10 lần (PW-21).
- [ ] Dữ liệu riêng của lần chạy, ghi vào sổ, teardown dọn, sót 0; reset kiểm 3 dấu hiệu; 503 / lỗi mạng là môi trường, không phải bug.
- [ ] Ngân sách thao tác nhạy cảm và số request đã tính trước, đã đo sau.

**Bug report, RTM**

- [ ] Mỗi bug: đã thử trang khác, chiều ngược, đọc / ghi, dữ liệu khác; tái hiện độc lập bằng script riêng, 2 lần (trừ request bị ngân sách chặn).
- [ ] Bug report đủ các phần, người khác tái hiện được trong 2 phút.
- [ ] `npm run check:docs` = 0 ERROR trước khi gửi review; không có token, mật khẩu, đường dẫn máy trong evidence.

**CI**

- [ ] CI của PR có Type check + Lint **trước** bước chạy test; image Docker ghim theo digest; chạy bản cục bộ thì không truyền secrets.
- [ ] Thời gian PR: đã đo (có link lần chạy) hoặc ghi rõ "chưa đo"; ước lượng thời gian CI trước khi gộp vào nhánh chính.
- [ ] CI xanh trước khi chốt; quyết định phiên bản gói (nhất là ngoại lệ) đã ghi lại.

## 10. Câu hỏi thường gặp

### Q1. Vì sao dùng Page Object Model?

Locator và thao tác của mỗi màn hình nằm ở một chỗ, spec chỉ còn bước nghiệp vụ và assertion.

- Giao diện đổi thì sửa một file, các test giữ nguyên.
- `AppPage` gom header và menu cho 6 màn hình, nên không lặp code.
- Quy tắc "chờ phần tử của trang đích" viết một lần trong page object, mọi test được hưởng.

### Q2. Fixture khác `beforeEach` thế nào, vì sao dùng?

Fixture chỉ chạy khi test **cần** nó, có phần dọn dẹp ngay sau `use()`, và ghép được với nhau.

- Test cần đăng nhập khai báo `loginAs`; test trang đăng nhập khai báo `loginPage`.
- Fixture `api` tự dọn booking và ghi evidence sau mỗi test, kể cả khi test fail.
- `evidence` là fixture auto: test web nào cũng có, chỉ hoạt động khi `EVIDENCE=1`.

### Q3. Dự án xử lý test chập chờn (flaky) ra sao?

Tìm nguyên nhân chứ không tăng retry hay thêm thời gian chờ.

- Chờ theo điều kiện: web-first assertion, page object chờ phần tử của trang đích; lint cấm chờ cứng.
- `test:stability` chạy lặp N lần không retry, `--cpu 4` giả lập máy CI chậm để lộ lỗi chờ thiếu.
- CI có `retries: 2` cho web, có trace ở lần retry đầu; test chỉ pass khi retry được báo `flaky` trong kết quả để xem lại. API không retry.
- Quy tắc: PW-21 (lọc nhanh, chốt bằng chạy lặp); cách ly test chập chờn chỉ khi người duyệt quyết: PW-31.

### Q4. Bug đã biết được theo dõi thế nào?

Mỗi bug có số `BUG-xx` chung cả repo và ít nhất một test bắt được nó.

- Test kiểm **hành vi đúng**, gắn tag `@BUG-xx`, đánh dấu dự kiến fail bằng `gateThenFail()` (web) hoặc mẫu 5 bước có cổng (API).
- Khi dev sửa bug, test báo "pass bất ngờ" để gỡ đánh dấu.
- RTM nối AC → test case → kết quả → bug; evidence của test bug được chép vào `evidence/bugs/<ticket>_<BUG>/`.

### Q5. Làm sao test API an toàn trên máy chủ công khai dùng chung?

Chỉ đụng dữ liệu của mình và giới hạn số request.

- Booking mang tên lần chạy, ghi sổ trước khi gửi; xóa chỉ khi GET thấy tên khớp chính xác.
- Project `api-teardown` quét sổ sau cả lần chạy và fail nếu còn sót.
- Ngân sách 30 lần đăng nhập sai mỗi ngày; nhóm `@full` và `@bad-login` không chạy mặc định.
- PR chạy API trên bản Docker cục bộ: 0 request lên máy chủ công khai.

### Q6. Làm sao CI nhanh mà vẫn đủ?

Chia theo sự kiện.

- PR: typecheck, lint, kiểm tài liệu, web `@smoke` và API `@smoke` (Docker), có cache Chromium.
- Push vào `main`: toàn bộ web.
- API đầy đủ: hằng tuần và chạy tay, không chặn PR.

### Q7. Phân biệt test fail do bug với test fail do code test thế nào?

Đọc lỗi thật, không chỉ nhìn màu đỏ / xanh.

- Kết quả JSON giữ nguyên `Expected` / `Received` của từng lỗi.
- Script cảnh báo khi test bug đã biết lại lỗi kiểu `TypeError`, timeout, `strict mode violation`, `EnvError`: xếp là script-issue hoặc lỗi môi trường, không tính là bug.
- Bug còn được tái hiện độc lập bằng `tests/repro/`, không dùng code của bộ test.

### Q8. AI agent được dùng thế nào và kiểm soát ra sao?

AI làm theo pipeline 6 agent + `qa-reviewer`, người quyết ở 3 điểm duyệt (HITL).

- Agent cần trình duyệt chỉ được cấp đúng công cụ MCP của việc mình ([mcp-web-api-playwright.md](mcp-web-api-playwright.md)).
- Mỗi bước có review; `check:docs`, typecheck, lint chạy trước để bắt lỗi máy bắt được.
- Cấm AI dùng `skip` / `fixme` hay sửa expected; commit / push cần người dùng đồng ý.
- Sai sót của AI và cách phát hiện được ghi ở `docs/ai-log.md`.

### Q9. Bằng chứng test (evidence) gồm gì?

- Web: ảnh từng bước có khoanh đỏ + ghi chú, video cho test bug hoặc test lệch kết quả, README mục lục.
- API: README mỗi TC với các bước và tóm tắt request / response đã che token, mật khẩu.
- Chỉ ghi khi chạy `test:evidence --official` (hoặc `test:run` của feature API), lần chạy thường không tốn thời gian chụp.

### Q10. Vì sao web và API cùng một repo, một config?

Dùng chung công cụ, dữ liệu, script và CI; khác nhau ở cách chạy thì tách bằng project.

- `chromium`: song song, có trình duyệt, retry trên CI.
- `api`: tuần tự, không trình duyệt, không retry, có teardown.
- Script `test:run` tự chọn project theo đuôi tên feature (`-screen` / `-api`).

## 11. Áp dụng cho dự án tương tự

| Thành phần | Giữ nguyên cách làm | Phải đổi |
|---|---|---|
| Cấu trúc `pages / fixtures / data / utils / specs` | Có | Tên class, tên màn hình |
| `AppPage` + class con | Có, nếu ứng dụng có phần khung chung | Locator của header / menu |
| Dấu hiệu trang đích trong method đổi trang | Có | Phần tử dấu hiệu của từng trang |
| `testIdAttribute: 'data-test'` | Tùy | Đổi theo thuộc tính test id của ứng dụng (`data-testid`…) |
| Fixture `loginAs`, `otherSession` | Có | Cách đăng nhập (form, API, `storageState`: PW-28, mục 13.1) |
| `gateThenFail` + tag `@BUG-xx` | Có | Mã bug, mã ticket trong `bugs.ts` |
| Project tách theo tên file (`*-api.spec.ts`) | Có | Tên project, `baseURL`, retries |
| Lớp client API (`RbApi`, sổ lần chạy, dọn dẹp) | Ý tưởng giữ nguyên | Endpoint, cách xác thực, quy tắc nhận biết dữ liệu của mình |
| `scripts/run-tests.mjs` + `--official` | Có | Thư mục kết quả, cấu trúc JSON nếu dùng công cụ quản lý test khác |
| CI 3 job (smoke PR, full main, API lịch tuần) | Có | Dịch vụ phụ thuộc (Docker), secrets, lịch chạy |
| `.mcp.json` | Có | `command` theo hệ điều hành; seed trỏ vào ứng dụng mới |

Thứ tự dựng cho một dự án mới:

1. `npm init playwright@latest -- --lang=ts --browser=chromium --gha` (đồ án mẫu: ghi chú học Bài 1).
2. Thêm `tsconfig.json`, `eslint.config.mjs`, script `typecheck` / `lint`.
3. Viết seed + smoke, rồi Page Object của màn hình đầu tiên và fixture đăng nhập.
4. Đặt quy ước tên test (TC id + tag AC), dữ liệu trong `tests/data/`, mẫu bug đã biết.
5. Thêm script chạy chính thức, evidence, RTM khi đã có test case và tài liệu QA.
6. Bật CI: PR chạy smoke + kiểm tĩnh, `main` chạy đủ, bật branch protection.

Việc cần chỉnh khi dùng code mẫu của topic: [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6.

## 12. Ngoài thực tế

Cách đội QA thật làm ở từng bước, gom từ ghi chú học của đồ án mẫu. Đây là bối cảnh để hiểu vì sao có quy tắc, không phải quy tắc.

### 12.1 Phân tích yêu cầu

- Ngày đầu nhận ticket, QC giỏi **chưa mở tool viết code**. Việc đầu tiên là đọc requirement, gạch chân chỗ mơ hồ và hỏi lại BA/PO.
- Ticket ngoài đời **hiếm khi hoàn hảo**. AC hay viết kiểu "hiển thị lỗi phù hợp", mà "phù hợp" là bao nhiêu thì không ai biết. QC phải biến nó thành thứ **đo được**.
- Câu hỏi gửi PO nên **kèm đề xuất mặc định**. PO bận, trả lời "OK theo đề xuất" nhanh hơn nhiều so với phải tự nghĩ câu trả lời.

### 12.2 Thiết kế test case

- Test case phải để **người khác chạy được mà không cần hỏi lại**: bước rõ ràng, expected cụ thể.
- Test case luôn được **review trước khi automation** (HITL #2), vì sửa test case thì rẻ, sửa code thì đắt.
- Không cần test **mọi** giá trị. Dùng kỹ thuật thiết kế để chọn **ít test nhất mà vẫn bắt được nhiều lỗi nhất**.

### 12.3 Viết code test

- Bộ test automation sống lâu hơn nhiều so với người viết ra nó. Người sau phải đọc hiểu và sửa được.
- Lỗi phổ biến nhất của người mới: copy-paste locator vào từng test. UI đổi một nút là phải sửa 30 chỗ.
- Web hiện đại (React, Vue…) đổi trang **ngay trong trình duyệt**: URL đổi trước, trang mới hiện sau một chút. Test chỉ chờ URL sẽ pass trên máy nhanh, **fail trên CI chậm**.

### 12.4 Chạy và phân loại

- Báo cáo "100% pass" chưa chắc là tin tốt. Phải hỏi: test có kiểm tra đúng không, bug đã biết có bị bắt không?
- Dev mất niềm tin vào QC nhanh nhất khi QC **báo nhầm bug** (thật ra là test sai).

### 12.5 Bug report và RTM

- Dev đọc bug report trong lúc đang bận việc khác. Nếu **2 phút** không tái hiện được, bug thường bị để đó.
- Bug hay bị trả về vì: thiếu bước, thiếu dữ liệu ("nhập user bất kỳ"), thiếu môi trường, expected là ý kiến riêng của QC chứ không có trong yêu cầu.
- **Severity ≠ Priority**: bug bảo mật nặng (severity cao) mà nằm ở tính năng chưa ra mắt thì có thể chưa cần sửa gấp (priority thấp). Ngược lại, lỗi chính tả trên logo trang chủ: severity thấp nhưng priority cao.

### 12.6 Tính năng nhiều màn hình, luồng tiền, file xuất

- Team thường chia tài liệu theo màn hình **bên trong** một ticket: một thư mục cho ticket, trong đó câu hỏi, bug, test case đều có cột / mục "Màn hình".
- Trên các dự án lớn, QC Lead review **theo vòng**: sau mỗi bước, và cả khi bên sửa nói "không tái hiện được".
- Team tính tiền luôn có **bảng số liệu mong đợi** do QC tự tính từ giá gốc (theo cent nguyên), không đọc số trên trang rồi so với chính trang.
- Bug thanh toán nặng nhất thường không nằm ở "nút có bấm được không" mà ở **trạng thái**: đơn tạo từ dữ liệu cũ, giỏ không được làm trống, bước kiểm tra bị bỏ qua.
- File xuất (PDF, CSV, email) hay bị test sơ sài vì "khó tự động". Thực tế: phần **nội dung** tự động được (đọc chữ trong file), phần **nhìn** (bố cục, chữ đọc được) làm tay có ghi lại bằng chứng.

### 12.7 API

- Team backend đưa QC **tài liệu API + môi trường test**; môi trường test thường là của riêng team. Đồ án mẫu không có: một server dùng chung cho cả thế giới. Tập kỹ năng "làm việc **an toàn** trên môi trường không phải của mình" rất đáng giá (staging dùng chung nhiều team cũng giống vậy).
- QC API thường bị hỏi 3 thứ: "mã trả về đúng chưa", "dữ liệu lưu đúng chưa" (gọi `GET` đọc lại, không tin body trả về), "sai thì báo lỗi gì" (400 hay 500 là khác biệt lớn: 500 = server hỏng, client không biết mình sai chỗ nào).
- Chỗ người ta hay dở: **test chỉ kiểm mã 200**. Bug nặng thường là "trả 200 mà làm sai": đăng nhập sai vẫn trả `200 OK` (BUG-37), ghi dữ liệu hỏng vẫn `200` (BUG-43, BUG-44).
- Bug đã biết thì phải **có test**, và test đó đỏ có chủ đích cho tới khi dev sửa. Không xóa test, không sửa expected (PW-07, PW-18).

### 12.8 Lint, CI, README

- Lint thường chạy ở **3 chỗ**: trong editor (gạch đỏ ngay khi gõ), trước commit (hook, vd husky + lint-staged), và trên CI (cổng chặn PR). Đồ án mẫu mới có **lệnh tay + CI**; hook trước commit **chưa làm**.
- Đội thật thường bật bộ luật "recommended" rồi tắt dần luật ồn. Đồ án mẫu đi ngược: **chỉ bật luật gắn với lỗi đã thật sự gặp**. Ưu điểm: luật nào cũng giải thích được, ít tiếng ồn, người đọc cảnh báo còn tin cảnh báo. Đánh đổi: có thể bỏ sót loại lỗi mình chưa gặp, nên phải xem lại bộ luật mỗi khi có bài học mới.
- Mô hình chạy test theo thời gian rất phổ biến: **PR chạy smoke** (nhanh, vài phút), **nhánh chính chạy đủ**, **lịch hằng tuần chạy phần nặng**. Đội lớn còn chia job song song (sharding); đồ án mẫu chưa cần.
- Môi trường test riêng (container dựng trong CI) là cách hay dùng để test API mà không phụ thuộc server dùng chung: lần chạy lặp lại được, không làm phiền ai.
- README là trang tổng kết của dự án: ghi rõ **người làm QA đã làm gì** (không phải AI làm gì), **cách nghĩ về rủi ro**, và **bằng chứng kiểm được**. Một con số nói quá làm mất tin cậy của cả README.

## 13. Cách làm cho các khuyến nghị

Toàn bộ mục này là Khuyến nghị: lấy từ tài liệu chính thức (O) hoặc ý của kit (K), chưa chạy ở đồ án thật. Quy tắc tương ứng ghi ở đầu mỗi mục; bỏ qua thì ghi lý do trong file đầu ra của bước.

### 13.1 Đăng nhập một lần bằng setup project (PW-28)

```ts
// playwright.config.ts (trích)
projects: [
  { name: 'setup', testMatch: /.*\.setup\.ts/ },
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
    dependencies: ['setup'],
  },
],
```

```ts
// tests/auth.setup.ts: file setup, không phải spec, được import thẳng từ @playwright/test
import { test as setup, expect } from '@playwright/test';

setup('đăng nhập tài khoản thường', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill(process.env.APP_USER ?? '');
  await page.getByLabel('Password').fill(process.env.APP_PASSWORD ?? '');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible(); // dấu hiệu trang đích (PW-03)
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

- `playwright/.auth/` nằm trong `.gitignore` ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6).
- Spec của chính màn hình đăng nhập khai báo `test.use({ storageState: { cookies: [], origins: [] } })` để bắt đầu chưa đăng nhập.
- Test ghi dữ liệu theo tài khoản: mỗi worker một tài khoản (`test.info().parallelIndex` chọn tài khoản trong danh sách), lưu file trạng thái riêng cho từng tài khoản.
- Nguồn: https://playwright.dev/docs/auth.

### 13.2 Múi giờ, ngôn ngữ, đồng hồ giả (PW-29)

```ts
// playwright.config.ts (trích): cùng kết quả ở máy và CI
use: { locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' },
```

```ts
// Test hết phiên sau 30 phút, không chờ thật
test('TC-0xx phiên hết hạn sau 30 phút', { tag: ['@AC-4'] }, async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-05T08:00:00') });
  await page.goto('/');
  // … đăng nhập …
  await page.clock.fastForward('30:01');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});
```

- Đổi múi giờ cho một nhóm test: `test.use({ timezoneId: 'America/New_York' })` trong `describe`.
- Code chạy ở test runner (tạo ngày cho dữ liệu) dùng biến môi trường `TZ`, vì `timezoneId` chỉ đổi múi giờ của trình duyệt.
- Nguồn: https://playwright.dev/docs/emulation, https://playwright.dev/docs/clock.

### 13.3 Quét tiếp cận khi có AC tiếp cận (PW-32)

```ts
import AxeBuilder from '@axe-core/playwright'; // gói thêm: hỏi người trước khi cài (C-44)

test('TC-0xx form đăng nhập không có lỗi tiếp cận mức A, AA', { tag: ['@AC-7'] }, async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page })
    .include('form')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
```

- Lỗi đã biết: so danh sách "mã luật + selector" với danh sách đã ghi, thay vì `exclude()` cả vùng.
- Quét tự động chỉ bắt một phần lỗi tiếp cận; kế hoạch test ghi rõ phần kiểm tay.
- Nguồn: https://playwright.dev/docs/accessibility-testing.

### 13.4 Chạy song song ở local (PW-35)

- Trước khi nộp test mới hay test vừa sửa: `npx playwright test tests/specs/<feature>.spec.ts --project=chromium --workers=4` (lần chạy thử, ra thư mục nháp).
- Chạy riêng thì xanh, chạy cùng bộ thì đỏ: tìm biến dùng chung ở cấp module, dữ liệu trùng tên, tài khoản dùng chung giữa các test ghi dữ liệu.
- Không áp cho project API trên hệ thống dùng chung (PW-25).
- Nguồn: https://playwright.dev/docs/ci.

### 13.5 An toàn CI và checklist soát workflow (PW-36)

```yaml
# .github/workflows/playwright.yml (trích)
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - name: Ghi tên nhánh vào log
        env:
          HEAD_REF: ${{ github.head_ref }}   # giá trị người dùng gửi lên: qua biến môi trường
        run: echo "Nhánh: $HEAD_REF"
      # … cài, typecheck, lint, chạy test …
      - name: Lưu báo cáo
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@<sha-đã-ghim>
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14   # số ngày do đồ án đặt
```

Checklist khi soát một PR có sửa `.github/workflows/` (mỗi câu trả lời có / không):

- **Kích hoạt và cổng chặn**: sự kiện PR / push / lịch / chạy tay đúng mục đích; bộ lọc đường dẫn không bỏ sót code dùng chung; job bắt buộc để gộp có tên ổn định; `needs`, `if`, `!cancelled()` đúng nghĩa.
- **Lặp lại được**: checkout đúng commit; ghim phiên bản runtime; `npm ci` theo lockfile; khóa cache gồm hệ điều hành, phiên bản, lockfile.
- **An toàn**: các ý của PW-36 (không chèn giá trị người dùng vào `run:`, `pull_request_target`, fork không có secret, mỗi bí mật một secret, `timeout-minutes`, quyền tối thiểu, action ghim SHA).
- **Bằng chứng**: báo cáo và trace tìm được, mở được, có hạn lưu; flaky và retry thể hiện riêng; job bị bỏ qua có lý do.
- **Vận hành**: `concurrency` không hủy lần chạy cần hoàn tất; chạy song song / chia máy có dữ liệu độc lập và gộp báo cáo; thời gian đo trước / sau khi tối ưu.

Nguồn: https://docs.github.com/en/actions/reference/security/secure-use, https://playwright.dev/docs/ci; ADD-23, TPL-03.

### 13.6 Điều tra một lần fail theo thứ tự

Thứ tự giúp không kết luận vội; mỗi bước để lại bằng chứng cho `triage.md` (bổ sung `pipeline-web-api-playwright.md` mục 6):

1. Xác định TC id và tầng (web hay API), mở test case gốc.
2. Xem lỗi xảy ra **trước hay sau** request đầu tiên tới sản phẩm: lỗi ở fixture trước khi gửi request (không mở được cổng, không có quyền) là môi trường, ghi Blocked (C-08).
3. Đọc Expected và Received của assertion, so với expected của test case; không sửa expected theo Received (PW-07).
4. Mở báo cáo và trace (`npx playwright show-report`, trace viewer): thao tác, DOM trước / sau, network, console.
5. Chạy riêng TC đó, rồi chạy lặp, rồi chạy cùng bộ song song (lần chạy thử, PW-20) để tách lỗi chờ, lỗi dữ liệu dùng chung, bug của sản phẩm.
6. Gán nhãn và ghi bằng chứng đã che token, dữ liệu cá nhân (C-42).
7. Sau khi sửa: chạy lại TC fail và các TC cùng Page Object / helper / endpoint (luồng test lại, `pipeline-web-api-playwright.md` mục 9).

Nguồn: https://playwright.dev/docs/trace-viewer; ý của kit (K).

### 13.7 Câu hỏi khi soát một PR automation

Người soát trả lời được các câu sau trong vài phút thì PR đủ rõ (bổ sung checklist code test của qa-reviewer):

- Test chặn rủi ro nào; có TC nào chỉ khác tên mà cùng phân vùng, cùng oracle (C-46)?
- Expected lấy từ nguồn độc lập (bảng giá, test case, câu trả lời Q&A) hay từ chính response đang kiểm (C-09)?
- Có nhánh âm và biên, hay chỉ đường thành công?
- Kiểm đủ tác dụng phụ (dữ liệu đã lưu, số lượng, trạng thái) hay chỉ mã HTTP (PW-16, PW-33)?
- Dữ liệu có độc lập khi chạy song song (PW-05, PW-35)?
- Có `catch` nuốt lỗi, `?? 0` che giá trị thiếu, `waitForTimeout`, `forEach(async …)`?
- Mock có ghi rõ phạm vi trong tên test và không bị tính là bằng chứng của backend (PW-30)?
- Kết quả trong mô tả PR là lần chạy thật, tách Passed / Failed / Blocked (C-08, C-13)?
- Không có token, email thật, URL nội bộ trong code, ảnh, báo cáo (C-39)?

Nguồn: ý của kit (K).

### 13.8 Nhóm tình huống khi thiết kế test API

Chọn theo hợp đồng, rủi ro và loại endpoint, không áp máy móc cho mọi endpoint; nhóm không áp dụng ghi lý do trong `spec-review.md`:

| Nhóm | Câu hỏi thiết kế | Bằng chứng để kết luận |
|---|---|---|
| Request hợp lệ | Method, đường dẫn, header, body đúng thì kết quả và dữ liệu đọc lại có khớp? | Response + `GET` đọc lại (PW-16) |
| Dữ liệu đầu vào | Thiếu trường, sai kiểu, `null`, trường lạ, JSON hỏng? | Mã lỗi và thông báo theo tài liệu; không có tác dụng phụ |
| Giá trị biên | Biên lấy từ quy tắc đã xác nhận, không số tùy ý? | BVA trên giá trị của tài liệu / Q&A |
| Tài nguyên không tồn tại | Id chưa có, đã xóa? | 404 hoặc mã đã thỏa thuận; không lộ dữ liệu khác |
| Xác thực | Không token, sai token, hết hạn, bị thu hồi? | 401 / luồng làm mới đúng hợp đồng; token không lộ trong log (PW-26) |
| Phân quyền | Theo đối tượng, theo thuộc tính, theo chức năng? | PW-37 |
| Hợp đồng response | Kiểu và giá trị nghiệp vụ, không chỉ status? | Schema + giá trị |
| Danh sách, phân trang | Trang rỗng, trang cuối, cỡ trang 0 / tối đa / vượt? | Không trùng, không thiếu phần tử giữa các trang |
| Gửi lại, đồng thời | Gửi 2 lần, gửi cùng lúc, khóa idempotency? | Đếm bản ghi thật (PW-33, PW-38) |
| Dọn dữ liệu | Dọn sau khi lưu evidence, đúng id đã tạo? | So trước / sau (PW-23, PW-34) |

Nguồn: ý của kit (K).

## Nguồn

- Mục 1–8, 10, 11: nguồn P: `docs/huong-dan-automation.md` (commit `867d71c`), nguyên văn trừ:
  - tiêu đề và phần mở đầu viết cho kit, thêm mục "Quy ước";
  - link tới `CLAUDE.md`, `docs/learning/`, `mcp.md`, `ai-agent-workflow.md`, `audit-test-fail-l18.md`, `ai-log.md` và file cấu hình của đồ án mẫu đổi thành chữ hoặc tên file của kit (hướng dẫn hợp nhất PM mục 2.6);
  - mã bài học L3, L18, L19 đổi thành LPW-05, LPW-13, LC-15; tên agent đổi theo quyết định chủ kit 7;
  - sơ đồ mục 6, 7 thêm câu chú giải, 4 dòng `classDef` và đổi hình khối theo [doc-standard-core.md](doc-standard-core.md) mục 11 (nội dung nút giữ nguyên); ba sơ đồ P ở mục 3, 5 (sơ đồ lớp, hai sơ đồ tuần tự) thêm câu dẫn, nội dung giữ nguyên (soát PM v0.1 SP-13);
  - mục 7 thêm dòng trỏ PW-36; mục 10 Q3 thêm dòng trỏ PW-21, PW-31; mục 11 thêm dòng trỏ tooling.
- Mục 9:
  - bảng "Quy ước và lỗi hay gặp" của nguồn P: `docs/huong-dan-automation.md` mục 9 gộp với mục "Lỗi hay gặp" và "Checklist" của các bài nguồn P: `docs/learning/`:
    `02-phan-tich-yeu-cau.md`, `03-thiet-ke-test-case.md`, `04-viet-code-test.md`, `05-chay-test-va-phan-loai.md`, `07-bug-report-va-rtm.md`, `08-tinh-nang-nhieu-man-hinh.md`, `09-luong-thanh-toan.md`, `10-test-api.md`, `11-eslint-ci-va-hoan-thien.md`, xếp theo bước;
  - câu chữ nguyên văn, thêm mã quy tắc; dòng trùng giữa các bài gộp một; cột "Hậu quả" của bảng không có cột này viết thêm ngắn;
  - mục checklist dạng tự học ("Giải thích được …", "Đã duyệt HITL #2 …") không đưa vào ([sources-core.md](sources-core.md) mục 4).
- Mục 12: mục "Ngoài thực tế" của nguồn P: `docs/learning/02` → `11`, nguyên văn trừ "dự án này" đổi thành "đồ án mẫu" và câu trỏ "mục 3" đổi thành mã quy tắc.
- Mục 13: O tài liệu Playwright, GitHub Docs (URL ở từng mục); ý của kit (K); ADD-15, ADD-16, ADD-19, ADD-22, ADD-23, TPL-03 theo kết luận soát QA. Code mẫu ở mục 13 viết mới, chưa chạy ở đồ án thật.
