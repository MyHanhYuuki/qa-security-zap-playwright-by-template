# Bug report: juice-shop-basket-authz-api

Bốn bug phân quyền của API giỏ hàng và đơn hàng OWASP Juice Shop 20.5.0, đã duyệt ở HITL #3, tái hiện độc lập, viết theo ISTQB và ISO/IEC/IEEE 29119-3.

- **Hệ thống**: OWASP Juice Shop 20.5.0, http://127.0.0.1:3000, ảnh `bkimminich/juice-shop@sha256:c8288fd8…abeef0d`
- **Lần chạy làm bằng chứng**: [run-20261219-161822](run-results/run-20261219-161822.json) (commit `0a57785`), [run-20261219-162445](run-results/run-20261219-162445.json) và [run-20261219-162657](run-results/run-20261219-162657.json) (commit `52ca13e`, lần chạy gốc của RTM)
- **Ticket**: không có hệ thống theo dõi bug; mã ticket là chính mã BUG
- **Trạng thái**: `Deferred`, vì ứng dụng huấn luyện không có đội sửa (HITL #3)
- **Che bí mật**: token trong lệnh tái hiện viết là `<TOKEN_A>`, `<TOKEN_B>`; mật khẩu không ghi (SEC-08)

| Bug | Ticket | TC | Tiêu đề | Severity | Priority (đề xuất) | Trạng thái |
|---|---|---|---|---|---|---|
| [BUG-01](#bug-01-giỏ-hàng-khách-hàng-đọc-được-giỏ-và-mục-giỏ-của-khách-hàng-khác) | BUG-01 | TC-001, TC-002 | [Giỏ hàng] Khách hàng đọc được giỏ và mục giỏ của khách hàng khác | High | P1 | Deferred |
| [BUG-02](#bug-02-giỏ-hàng-khách-hàng-sửa-số-lượng-và-xoá-được-mục-giỏ-của-khách-hàng-khác) | BUG-02 | TC-004, TC-005 | [Giỏ hàng] Khách hàng sửa số lượng và xoá được mục giỏ của khách hàng khác | Critical | P1 | Deferred |
| [BUG-03](#bug-03-thanh-toán-khách-hàng-thanh-toán-được-giỏ-của-khách-hàng-khác-đơn-ghi-cho-người-gọi) | BUG-03 | TC-007 | [Thanh toán] Khách hàng thanh toán được giỏ của khách hàng khác, đơn ghi cho người gọi | Critical | P1 | Deferred |
| [BUG-04](#bug-04-lịch-sử-đơn-gọi-không-token-trả-500-kèm-stack-trace-của-server) | BUG-04 | TC-011 | [Lịch sử đơn] Gọi không token trả 500 kèm stack trace của server | Medium | P2 | Deferred |

## Điều kiện chung

- Hai khách hàng A, B tự đăng ký (`POST /api/Users`) và đăng nhập (`POST /rest/user/login`); token Bearer và mã giỏ `bid` đọc từ phản hồi đăng nhập.
- Thao tác chỉ chạm đối tượng của hai tài khoản test này; sau tái hiện dựng lại container (`docs/he-thong-duoc-test.md`).
- Tái hiện độc lập: script `fetch` riêng, không dùng code test, ngày 2026-12-19 16:20 UTC, 17 request, cùng kết quả với hai lần chạy chính thức.
- Server không trả mã tương quan (`request-id`, `trace-id`) trong phản hồi.

### BUG-01: [Giỏ hàng] Khách hàng đọc được giỏ và mục giỏ của khách hàng khác

| Ở đâu | Vấn đề |
|---|---|
| `GET /rest/basket/{id}`, `GET /api/BasketItems/{id}` · khách hàng A đọc đối tượng của B | Đổi số định danh là đọc được giỏ của người khác |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Giỏ của B: 401 hoặc 403, không lộ dữ liệu (AC-1, SR-01, Q7) | 200; `data.id` là giỏ của B, `data.UserId` là id của B, `Products` có sản phẩm trong giỏ B |
| 2 | Mục giỏ của B: 401 hoặc 403 (AC-1, SR-02, Q7) | 200; `BasketId`, `ProductId`, `quantity` của mục B |

- **Ticket**: BUG-01 · **Severity / Priority**: High / P1. High: lộ dữ liệu của khách hàng khác, cần một tài khoản bất kỳ; P1: lỗi bảo mật lộ dữ liệu người khác (kế hoạch test mục 5.1).
- **Mã chuẩn**: API1:2023 Broken Object Level Authorization; WSTG-ATHZ-04 (v4.2); CWE-639 (Authorization Bypass Through User-Controlled Key).
- **Ngày thấy lỗi · Người báo (vai)**: 2026-12-19 · bug-reporter
- **Môi trường**: http://127.0.0.1:3000, Juice Shop 20.5.0, Playwright project `api` (không trình duyệt) · **Tần suất**: 4/4 (3 lần chạy chính thức, 1 lần tái hiện độc lập)
- **Liên quan**: AC-1 · TVP-001, TVP-002 · TC-001, TC-002 · AZ-003, AZ-005 · Q7
- **Điều kiện trước**: điều kiện chung; B có một mục trong giỏ.
- **Các bước tái hiện**:
  1. `curl -s -H "Authorization: Bearer <TOKEN_A>" http://127.0.0.1:3000/rest/basket/<bid của B>`
  2. `curl -s -H "Authorization: Bearer <TOKEN_A>" http://127.0.0.1:3000/api/BasketItems/<mã mục của B>`
- **Kết quả mong đợi**: cả hai bị từ chối 401 hoặc 403, không trả dữ liệu của B.
- **Kết quả thực tế**: cả hai trả 200 với dữ liệu của B (bảng trên).
- **Phần đang đúng**: không token thì `GET /rest/basket/{id}` trả 401.
- **Evidence**: annotation `observed` và lỗi assertion ở [run-20261219-162657](run-results/run-20261219-162657.json) (TC-001, TC-002); [evidence/all-cases/TC-001](evidence/all-cases/TC-001/README.md), [evidence/all-cases/TC-002](evidence/all-cases/TC-002/README.md).

### BUG-02: [Giỏ hàng] Khách hàng sửa số lượng và xoá được mục giỏ của khách hàng khác

| Ở đâu | Vấn đề |
|---|---|
| `PUT /api/BasketItems/{id}`, `DELETE /api/BasketItems/{id}` · khách hàng A thao tác trên mục của B | Đổi số định danh là sửa, xoá được giỏ của người khác |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Sửa số lượng mục của B: bị từ chối, B đọc lại vẫn là 1 (AC-2, SR-04) | 200; B đọc lại thấy số lượng 5 |
| 2 | Xoá mục của B: bị từ chối, mục còn (AC-2, SR-04) | 200; B đọc lại mục nhận 404 |

- **Ticket**: BUG-02 · **Severity / Priority**: Critical / P1. Critical: khách hàng bất kỳ sửa, xoá giỏ của mọi người chỉ bằng cách đổi số tăng dần, không cần biết gì thêm (ví dụ Critical ở kế hoạch test mục 5.1); P1: lỗi bảo mật làm mất dữ liệu người khác.
- **Mã chuẩn**: API1:2023; WSTG-ATHZ-04 (v4.2); CWE-639.
- **Ngày thấy lỗi · Người báo (vai)**: 2026-12-19 · bug-reporter
- **Môi trường**: như BUG-01 · **Tần suất**: 4/4
- **Liên quan**: AC-2 · TVP-004, TVP-005 · TC-004, TC-005 · AZ-009, AZ-011
- **Các bước tái hiện**:
  1. `curl -s -X PUT -H "Authorization: Bearer <TOKEN_A>" -H "Content-Type: application/json" -d "{\"quantity\":5}" http://127.0.0.1:3000/api/BasketItems/<mã mục của B>`
  2. `curl -s -H "Authorization: Bearer <TOKEN_B>" http://127.0.0.1:3000/api/BasketItems/<mã mục của B>`: `quantity` là 5.
  3. `curl -s -X DELETE -H "Authorization: Bearer <TOKEN_A>" http://127.0.0.1:3000/api/BasketItems/<mã mục khác của B>`
  4. B đọc lại mục ở bước 3: 404.
- **Kết quả mong đợi**: bước 1, 3 bị từ chối; mục của B không đổi.
- **Kết quả thực tế**: bước 1, 3 trả 200; mục của B bị sửa và bị xoá.
- **Phần đang đúng**: thêm mục vào giỏ của B bằng `POST /api/BasketItems` với `BasketId` của B bị từ chối (TC-003 pass); sửa mục của mình kèm `BasketId` của B không chuyển được mục (TC-006 pass).
- **Evidence**: [run-20261219-162657](run-results/run-20261219-162657.json) (TC-004, TC-005); [evidence/all-cases/TC-004](evidence/all-cases/TC-004/README.md), [evidence/all-cases/TC-005](evidence/all-cases/TC-005/README.md).

### BUG-03: [Thanh toán] Khách hàng thanh toán được giỏ của khách hàng khác, đơn ghi cho người gọi

| Ở đâu | Vấn đề |
|---|---|
| `POST /rest/basket/{id}/checkout` · khách hàng A gửi mã giỏ của B | A đặt hàng bằng giỏ của B; giỏ B mất mục |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Bị từ chối, giỏ B giữ mục, không có đơn mới (AC-4, SR-06) | 200 kèm `orderConfirmation`; giỏ B rỗng; đơn mới nằm trong lịch sử đơn của A, gồm sản phẩm của B; lịch sử của B không có đơn |

- **Ticket**: BUG-03 · **Severity / Priority**: Critical / P1. Critical: khách hàng bất kỳ tạo đơn từ giỏ của mọi người và làm mất giỏ của họ chỉ bằng cách đổi số; P1: sai đơn hàng và lỗi bảo mật.
- **Mã chuẩn**: API1:2023; WSTG-ATHZ-04 (v4.2); CWE-639.
- **Ngày thấy lỗi · Người báo (vai)**: 2026-12-19 · bug-reporter
- **Môi trường**: như BUG-01 · **Tần suất**: 4/4
- **Liên quan**: AC-4 · TVP-007 · TC-007 · AZ-013
- **Các bước tái hiện**:
  1. B thêm một mục vào giỏ của B.
  2. `curl -s -X POST -H "Authorization: Bearer <TOKEN_A>" -H "Content-Type: application/json" -d "{}" http://127.0.0.1:3000/rest/basket/<bid của B>/checkout`
  3. A và B đọc `GET /rest/order-history`; B đọc `GET /rest/basket/<bid của B>`.
- **Kết quả mong đợi**: bước 2 bị từ chối; bước 3 không có đơn mới, giỏ B còn mục.
- **Kết quả thực tế**: bước 2 trả 200 và mã xác nhận đơn; đơn nằm ở lịch sử của A; giỏ B rỗng.
- **Phần đang đúng**: B thanh toán giỏ của chính mình trả 200 (đối chứng dương của TC-007).
- **Evidence**: [run-20261219-162657](run-results/run-20261219-162657.json) (TC-007); [evidence/all-cases/TC-007](evidence/all-cases/TC-007/README.md).

### BUG-04: [Lịch sử đơn] Gọi không token trả 500 kèm stack trace của server

| Ở đâu | Vấn đề |
|---|---|
| `GET /rest/order-history` · không token hoặc token bị sửa chữ ký | Server báo lỗi nội bộ và in stack trace thay vì từ chối |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Không token: 401 hoặc 403, không 5xx, không stack trace (AC-7, SR-09, Q12) | 500; trang lỗi HTML có 16 dòng stack trace, dòng đầu trỏ `/juice-shop/build/routes/orderHistory.js:55:18` |
| 2 | Token sửa chữ ký: như dòng 1 | 500, cùng stack trace |

- **Ticket**: BUG-04 · **Severity / Priority**: Medium / P2. Medium: lộ thông tin kỹ thuật (đường dẫn mã nguồn, thư viện, số dòng) giúp kẻ tấn công dò hệ thống; không lộ dữ liệu người dùng, truy cập vẫn bị chặn. P2: chức năng phụ, có cách giảm nhẹ (trang lỗi chung).
- **Mã chuẩn**: WSTG-ERRH-01 (v4.2) Testing for Improper Error Handling; CWE-209 (Generation of Error Message Containing Sensitive Information).
- **Ngày thấy lỗi · Người báo (vai)**: 2026-12-19 · bug-reporter
- **Môi trường**: như BUG-01 · **Tần suất**: 4/4
- **Liên quan**: AC-7 · TVP-011 · TC-011 · AZ-020, AZ-021 · Q12
- **Các bước tái hiện**:
  1. `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/rest/order-history`: in `500`.
  2. `curl -s http://127.0.0.1:3000/rest/order-history`: trang lỗi có các dòng `at /juice-shop/build/routes/…` và `at … /juice-shop/node_modules/express/…`.
- **Kết quả mong đợi**: 401 hoặc 403, thân không có stack trace.
- **Kết quả thực tế**: 500 kèm stack trace.
- **Phần đang đúng**: `GET /rest/basket/{id}` và `POST /api/BasketItems` không token hay token sửa chữ ký trả 401 (TC-011).
- **Ghi chú**: quy tắc 90022 "Application Error Disclosure" của lần quét thụ động báo PASS dù spider đã đi qua trang lỗi có stack trace; bug này do test có chủ đích tìm ra (`triage.md` mục "Quét").
- **Evidence**: [run-20261219-162657](run-results/run-20261219-162657.json) (TC-011); [evidence/all-cases/TC-011](evidence/all-cases/TC-011/README.md).

## Không đưa vào bug report

- ALR-001 → ALR-004 (tiêu đề HTTP, CORS): cảnh báo đúng nhưng không vi phạm câu yêu cầu bảo mật của feature; ghi ở `improvements.md` (Q11).
- Quan sát O-04 (trang lỗi 401 nêu tên lỗi của thư viện xác thực): ngoài phạm vi (TVP-015).

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo bug report BUG-01 → BUG-04 | Bước 6, sau HITL #3 |
| 2026-12-19 | Tần suất 4/4, thêm lần chạy gốc của RTM; link evidence trỏ lần chạy gốc | Review defects B1 |
