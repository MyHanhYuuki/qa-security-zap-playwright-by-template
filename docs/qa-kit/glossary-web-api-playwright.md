# Thuật ngữ web và API bằng Playwright (glossary-web-api-playwright)

Bảng tra nhanh thuật ngữ riêng của topic `web-api-playwright`: automation web bằng Playwright và API trên máy chủ dùng chung.

- **Số nhóm**: 2 (Automation và Playwright, API và máy chủ dùng chung)
- **Cách đọc**: nghĩa ngắn + ví dụ ở đồ án mẫu; nguồn ngoài chưa chạy thật ghi "(Khuyến nghị)"
- **Thuật ngữ chung**: [glossary-core.md](glossary-core.md)
- **Nguồn**: nguồn P: `docs/thuat-ngu.md`; Playwright, OWASP (O)

## Automation và Playwright
| Thuật ngữ | Nghĩa | Ví dụ (đồ án mẫu) |
|---|---|---|
| **Playwright** | Framework test tự động web của Microsoft | |
| **Locator** | Cách tìm một phần tử trên trang | `page.getByRole('button', { name: 'Login' })` |
| **Assertion** | Câu kiểm tra kết quả, sai thì test fail | `await expect(page).toHaveTitle('Swag Labs')` |
| **Web-first assertion** | Assertion tự chờ và thử lại tới khi đúng hoặc hết thời gian | `toBeVisible()`, `toHaveText()` |
| **Hard wait** (chờ cứng) | Chờ một khoảng cố định. **Không nên dùng** | `waitForTimeout(3000)` |
| **POM** (Page Object Model) | Mỗi trang web là một class chứa locator và thao tác. UI đổi thì sửa một chỗ | `tests/pages/LoginPage.ts` |
| **Fixture** | Phần chuẩn bị dùng chung cho nhiều test | Trang đã đăng nhập sẵn |
| **Headless / Headed** | Chạy trình duyệt ẩn / hiện trên màn hình | `npm run test:headed` |
| **Trace** | "Hộp đen" ghi lại từng bước, ảnh chụp, network khi test chạy. Chứa request / response, DOM và ảnh nên coi là dữ liệu nhạy cảm trước khi gửi đi (C-42) | Mở bằng `npx playwright show-trace` |
| **Flaky test** | Test lúc pass lúc fail dù code không đổi. Playwright gọi "flaky" là test fail lần đầu nhưng pass khi retry | Do chờ chưa đủ, phụ thuộc thứ tự test |
| **Seed test** | Test khởi đầu để AI agent mở trình duyệt ở đúng trang | `tests/seed.spec.ts` |
| **Tag** | Nhãn để lọc test | `@smoke`, `@AC-1` |
| **Codegen** | Thao tác tay trên web, Playwright tự ghi thành code | `npx playwright codegen` |
| **`expect.soft`** | Kiểm tra "mềm": sai thì ghi lỗi nhưng test **chạy tiếp**, để một biến thể sai không che các biến thể sau | TC-040 kiểm 4 biến thể của BUG-07 trong một test |
| **`test.fail()`** | Đánh dấu test của **bug đã biết**: test fail thì CI vẫn xanh, bug được sửa thì test báo để bỏ đánh dấu. Cẩn thận: mọi lỗi (kể cả lỗi code test) đều bị coi là "fail như dự kiến" | 17 test bug của SD-102 |
| **Cổng cứng, `gateThenFail()`, `CORRECT`** | Test bug đã biết có phần đang đúng: assertion phần đúng mang nhãn `CORRECT` "(dự kiến đúng)", cổng ở cuối test chỉ cho đi tiếp khi phần đúng không lỗi rồi mới đánh dấu fail, để lỗi của phần đúng không bị che (LPW-13) | `tests/utils/known-bug.ts`; mẫu 5 bước của spec API |
| **`pageerror`** | Lỗi JavaScript **không được bắt** trên trang. Playwright nghe bằng `page.on('pageerror')`, khác với thông báo console (`page.on('console')`). DevTools hiện cả hai ở tab Console | BUG-13: `Failed to add item to the cart.` |
| **`timezoneId`** (múi giờ giả lập) | Cho trình duyệt của test chạy ở một múi giờ chọn trước, bất kể máy đang ở đâu. Cần khi test ngày giờ: CI chạy UTC nên giờ địa phương và UTC trùng nhau, không phân biệt được | `test.use({ timezoneId: 'Asia/Ho_Chi_Minh' })` (SD-103 TC-034) |
| **`locale`** | Ngôn ngữ và định dạng vùng của trình duyệt khi test; đặt cùng `timezoneId` trong `use` của config để máy local và CI cho cùng kết quả. Hai tùy chọn này chỉ đổi trình duyệt; code chạy trong test runner cần biến `TZ` (Khuyến nghị) | Chưa đặt ở config của đồ án mẫu |
| **`page.clock`** (đồng hồ giả) | Cố định hoặc tua giờ của trang (`setFixedTime`, `install` + `fastForward` / `runFor`) để test hết phiên, ngày hết hạn mà không chờ thật (Khuyến nghị) | Chưa dùng ở đồ án mẫu |
| **CPU throttling** (giả lập máy chậm) | Làm trình duyệt chạy chậm đi n lần để tái hiện lỗi chỉ lộ trên máy CI yếu (chờ thiếu, đọc trang cũ) | `npm run test:stability -- <feature> --official 10 --cpu 4` |
| **Lần chạy chính thức (`--official`)** | Lệnh chạy ghi kết quả vào `qa-runs/<feature>/` chỉ chạy khi có cờ `--official`, và chỉ agent chạy test được dùng; chạy thử dùng `npx playwright test -g` | `npm run test:run -- <feature> --official` |
| **Setup project, `storageState`** | Một project `setup` đăng nhập một lần rồi lưu trạng thái (cookie, storage) vào file; project khác nạp file đó để khỏi đăng nhập lại. File trạng thái đủ để giả danh tài khoản test nên không vào git (Khuyến nghị) | Chưa dùng ở đồ án mẫu |
| **Mock** (`page.route`) | Chặn request và trả kết quả giả. Chỉ dùng cho dịch vụ bên thứ ba hoặc để tạo lỗi có chủ đích; không mock API của chính sản phẩm trong test chức năng (Khuyến nghị) | Reviewer dùng `page.route` trả 500 để chứng minh test fail được |
| **Quarantine** (cách ly test) | Tạm tách một test chập chờn khỏi bộ chặn gộp PR khi người duyệt quyết, có mục theo dõi, người chịu trách nhiệm và hạn sửa; không thay cho tìm nguyên nhân gốc, không dùng cho bug đã biết (Khuyến nghị) | Chưa dùng ở đồ án mẫu |
| **Accessibility scan** (`@axe-core/playwright`) | Quét lỗi tiếp cận tự động theo nhóm luật WCAG; chỉ bắt được một phần lỗi, phần còn lại kiểm tay; chỉ dùng khi có AC về tiếp cận (Khuyến nghị) | Chưa dùng ở đồ án mẫu |
| **Static analysis** (kiểm tra tĩnh) | Kiểm code bằng cách **đọc**, không chạy. Nhanh (vài giây) nhưng chỉ thấy được mẫu code, không thấy hành vi | `npm run typecheck`, `npm run lint` |
| **Lint / ESLint** | Lint: kiểm tra tĩnh theo một bộ **luật**, mỗi luật mô tả một mẫu code nguy hiểm. ESLint là công cụ lint thông dụng cho JavaScript / TypeScript | `eslint.config.mjs`: 13 luật, vd thiếu `await`, `waitForTimeout`, `test.only` (Bài 11 của đồ án mẫu) |
| **Typecheck** (kiểm kiểu) | Kiểm tra tĩnh về **kiểu dữ liệu**: biến có tồn tại, hàm gọi đúng tham số. Playwright chạy TypeScript mà không kiểm kiểu | `npm run typecheck` (= `tsc --noEmit`) |
| **False positive của công cụ** | Công cụ (lint, script kiểm) báo vi phạm nhưng code thật ra đúng. Tắt đúng chỗ đó, kèm lý do | `eslint-disable-next-line playwright/valid-expect -- wrapper Proxy …` |

## API và máy chủ dùng chung
| Thuật ngữ | Nghĩa | Ví dụ (đồ án mẫu) |
|---|---|---|
| **REST API** | Cách hai phần mềm nói chuyện qua HTTP: gửi request (method + đường dẫn + header + body), nhận response (mã + header + body) | Restful Booker: `POST /booking`, `GET /booking/:id` |
| **Mã trạng thái HTTP** (status code) | Con số server trả về cho biết kết quả: 2xx thành công, 4xx client gửi sai, 5xx server hỏng | Thiếu trường phải 400, thực tế 500 (BUG-41) |
| **Header `Content-Type` / `Accept`** | `Content-Type`: định dạng body mình gửi lên; `Accept`: định dạng mình muốn nhận về | `Accept: application/json`; không gửi `Accept` thì trả 418 (BUG-60) |
| **Content negotiation** (thương lượng định dạng) | Client và server thỏa thuận định dạng dữ liệu qua header `Accept` / `Content-Type`; định dạng không hỗ trợ thì phải từ chối rõ ràng (406 / 415) | AC-8 của RB-102: JSON hoặc XML |
| **Token** | Chuỗi server cấp sau khi đăng nhập, gửi kèm các request sau để chứng minh quyền | `Cookie: token=<token>` cho `PUT` / `PATCH` / `DELETE` |
| **Idempotent** | Gọi một thao tác nhiều lần để lại **cùng trạng thái ở server** như gọi một lần (mã trả về lần sau có thể khác: `DELETE` lần 2 → 404). `GET`, `PUT`, `DELETE` nên idempotent, `POST` thường không | `POST /booking` 2 lần tạo 2 booking; `DELETE` lần 2 vào booking đã xóa phải 404 (hiện 405, BUG-52) |
| **Idempotency key** (khóa idempotency) | Khóa client gửi kèm request ghi: cùng khóa + cùng body trả lại kết quả cũ, không tạo mới; cùng khóa + body khác bị từ chối. Kiểm gửi đồng thời chỉ ở môi trường riêng hoặc trong ngân sách đã duyệt (Khuyến nghị) | Restful Booker không có |
| **Rate limit / ngân sách request** | Giới hạn số request trong một khoảng thời gian: server áp lên client, hoặc **mình tự đặt** để không làm phiền máy chủ dùng chung | Tối đa 30 lần đăng nhập sai mỗi ngày UTC (TD-27); RB-102 khoảng 889 request mỗi lần chạy mặc định |
| **Máy chủ dùng chung** (shared environment) | Môi trường mà người khác cũng ghi dữ liệu và có thể bị đặt lại bất kỳ lúc nào: chỉ đụng dữ liệu mình tạo | Restful Booker đặt lại dữ liệu khoảng 10 phút một lần |
| **Kiểm chủ sở hữu** (owner check) | `GET` đối tượng rồi so tên / mã riêng của lần chạy **ngay trước** khi sửa hoặc xóa, để chắc đó là dữ liệu của mình | `firstname = QA-RB102-<RUN>` (bài học L17, LPW-11) |
| **Sổ lần chạy** (ledger) | Danh sách mọi dữ liệu test đã tạo trên server, để teardown dọn hết sau khi chạy | 159 booking trong sổ của lần chạy chính thức RB-102 |
| **Teardown** | Bước dọn dẹp chạy sau cùng, dù test đỏ hay xanh | Project `api-teardown` quét sổ lần chạy |
| **Stub** (server giả) | Chương trình nhỏ giả làm server thật để thử test mà không gửi gì lên server công khai | Reviewer kiểm đột biến cổng cứng bằng stub: 0 request ra ngoài |
| **Body rỗng thật** | Body dài 0 byte, khác chuỗi `""` (2 byte) hay JSON rỗng `{}`: server có thể xử lý khác nhau | `Buffer.alloc(0)` ở TC-023 RB-102 (LPW-12) |
| **OWASP API Security Top 10** (2023) | Danh sách 10 nhóm rủi ro bảo mật API của OWASP, vd API1 quyền theo đối tượng, API3 quyền theo thuộc tính, API5 quyền theo chức năng; dùng làm checklist khi phạm vi và ngân sách request cho phép (Khuyến nghị) | Đổi id sang tài nguyên của người khác (API1) đã có trong checklist API của qa-reviewer |

## Nguồn

- Nhóm Automation và Playwright, API và máy chủ dùng chung: nguồn P: `docs/thuat-ngu.md` (commit `867d71c`), nguyên văn trừ: cột ví dụ đổi tên "Ví dụ (đồ án mẫu)"; link tới bài học của đồ án mẫu đổi thành chữ; mã ai-log đổi sang `LPW-`.
- Câu thêm vào ô có sẵn: **Trace** (ý che dữ liệu, C-42), **Flaky test** (định nghĩa flaky của Playwright, O https://playwright.dev/docs/test-retries).
- Thuật ngữ thêm mới:
  - Cổng cứng, `gateThenFail()`, `CORRECT`; Lần chạy chính thức: P `CLAUDE.md` mục "Lệnh", "Bắt đầu chức năng mới"; P qa-reviewer L18.
  - `locale`, `page.clock`: O https://playwright.dev/docs/emulation, https://playwright.dev/docs/clock (ADD-16).
  - Setup project, `storageState`: O https://playwright.dev/docs/auth (ADD-15).
  - Mock: O https://playwright.dev/docs/best-practices (ADD-17).
  - Quarantine: ý của kit (K; ADD-18 bản QA sửa).
  - Accessibility scan: O https://playwright.dev/docs/accessibility-testing (ADD-19).
  - Idempotency key: ý của kit (K; ADD-32).
  - OWASP API Security Top 10: O https://api-security.owasp.org/editions/2023/en/0x11-t10 (ADD-31).
