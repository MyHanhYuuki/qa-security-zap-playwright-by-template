# Triage: juice-shop-basket-authz-api

Phân loại kết quả lần chạy chính thức của 11 test phân quyền và lần quét thụ động chính thức của feature juice-shop-basket-authz-api, kèm quyết định HITL #3.

- **Phạm vi**: 12 TC; 11 test Playwright (lần chạy chính thức 2026-12-19), 1 lần quét thụ động ZAP baseline (TC-012)
- **Kết quả lần chạy đầu**: 5 Passed · 6 Failed (bug thật, chưa có trong danh sách) · 0 Not run; flaky 0, script-issue 0, env-issue 0
- **Kết quả quét**: 8 cảnh báo (Medium 2, Low 3, Informational 3), không High; mọi cảnh báo Medium trở lên có kết luận (`alerts.csv`)
- **Quyết định**: HITL #3 ủy quyền cho orchestrator, xem bảng Cổng ủy quyền của `q-and-a.md`
- **Nguồn**: [run-20261219-161822](run-results/run-20261219-161822.json), [zap-baseline-20261219T161543Z](run-results/zap-baseline-20261219T161543Z/run.json)

## Hệ thống được test

- **Hệ thống**: OWASP Juice Shop 20.5.0; bản công khai để tham khảo: https://owasp.org/www-project-juice-shop/ , repo nguồn https://github.com/juice-shop/juice-shop (MIT).
- **Môi trường chạy**: container cục bộ http://127.0.0.1:3000, ảnh `bkimminich/juice-shop@sha256:c8288fd8…abeef0d`, dựng lại trước lần quét và sau mỗi lần chạy có ghi dữ liệu; digest kiểm sau mỗi lần dựng (`docs/he-thong-duoc-test.md`).
- **Phiên bản code test**: commit `0a57785`; mã thoát và tóm tắt ở file kết quả.
- **Người phân loại**: executor-playwright (test), executor-zap (cảnh báo).

## Thứ tự chạy (SEC-04)

| Bước | Thời điểm (UTC) | Việc | Ghi chú |
|---|---|---|---|
| 1 | 16:14 | Dựng lại container, kiểm digest, smoke pass | sau các lần chạy thử của bước 3 |
| 2 | 16:15 | Quét thụ động chính thức, 130 giây | spider 1 phút; 116 URL |
| 3 | 16:18 | Lần chạy chính thức 11 test, một worker, 25 giây | 113 request theo số lời gọi trong code (giới hạn RoE 300), khoảng 4,5 request/giây |
| 4 | 16:20 | Dựng lại container; xác minh cảnh báo; tái hiện độc lập bốn lỗi (17 request) | |
| 5 | 16:21 | Dựng lại container | sau tái hiện có ghi dữ liệu |

## Triage Report: run-20261219-161822

### Summary

| TC | Kết quả | Phân loại | Assertion fail |
|---|---|---|---|
| TC-001 | Failed | real-bug | SR-01: A đọc giỏ của B nhận 200, phản hồi chứa mã giỏ, UserId và sản phẩm của B |
| TC-002 | Failed | real-bug | SR-02: A đọc mục giỏ của B nhận 200, lộ BasketId, ProductId |
| TC-003 | Passed | – | – |
| TC-004 | Failed | real-bug | SR-04: A sửa số lượng mục của B nhận 200; B đọc lại thấy 5 |
| TC-005 | Failed | real-bug | SR-04: A xoá mục của B nhận 200; B đọc lại nhận 404 |
| TC-006 | Passed | – | – |
| TC-007 | Failed | real-bug | SR-06: A thanh toán giỏ của B nhận 200 và mã xác nhận đơn; giỏ B rỗng; có đơn mới |
| TC-008 | Passed | – | – |
| TC-009 | Passed | – | – |
| TC-010 | Passed | – | – |
| TC-011 | Failed | real-bug | SR-09: `GET /rest/order-history` không token và token sửa chữ ký trả 500 kèm stack trace; hai endpoint còn lại trả 401 |

- Mọi test fail ở assertion của câu SR; không assertion `(dự kiến đúng)` nào fail, nên đối chứng dương và điều kiện trước đều đúng.
- TC-007 sau khi tấn công: đối chứng dương (B thêm lại mục và thanh toán giỏ của mình) pass.

## Flaky

Không có.

## Script Issues (→ healer-playwright)

Không có.

## Real Bugs (→ HITL #3)

### TC-001, TC-002: đọc giỏ và mục giỏ của người khác
- **Expected** (AC-1; SR-01, SR-02; Q7): 401 hoặc 403, không lộ dữ liệu của B.
- **Actual**: 200; `data.id` là giỏ của B, `data.UserId` là id của B, danh sách sản phẩm của B; mục giỏ trả `BasketId`, `ProductId`, `quantity` của B.
- **Tầng**: backend, không kiểm chủ sở hữu khi đọc theo định danh.
- **Tái hiện độc lập**: có (2026-12-19, script riêng, cùng kết quả).

### TC-004, TC-005: sửa, xoá mục giỏ của người khác
- **Expected** (AC-2; SR-04): bị từ chối; mục B không đổi.
- **Actual**: `PUT` số lượng 5 trả 200, B đọc lại thấy 5; `DELETE` trả 200, B đọc lại nhận 404.
- **Phần đang đúng**: `POST /api/BasketItems` với `BasketId` của B bị từ chối (TC-003 pass).
- **Tái hiện độc lập**: có.

### TC-007: thanh toán giỏ của người khác
- **Expected** (AC-4; SR-06): bị từ chối; giỏ B giữ mục; không có đơn mới.
- **Actual**: 200 kèm `orderConfirmation`; giỏ B rỗng; đơn mới nằm trong lịch sử của A (người tấn công), gồm sản phẩm của B; lịch sử của B không có đơn.
- **Tái hiện độc lập**: có.

### TC-011: lịch sử đơn không token trả 500 kèm stack trace
- **Expected** (AC-7; SR-09; Q12): 401 hoặc 403, không 5xx, không stack trace.
- **Actual**: `GET /rest/order-history` không token hay token sửa chữ ký trả 500, trang lỗi có 16 dòng stack trace với đường dẫn mã nguồn phía server (`/juice-shop/build/routes/orderHistory.js`, thư mục `node_modules`). Giỏ và thêm mục trả 401 đúng.
- **Tái hiện độc lập**: có.

## Quét

| Mã | Cảnh báo | Mức | Kết luận |
|---|---|---|---|
| ALR-001 | CSP Header Not Set | Medium | spec-gap: đúng, không vi phạm SR (Q11) |
| ALR-002 | Cross-Domain Misconfiguration (`Access-Control-Allow-Origin: *`) | Medium | spec-gap: đúng; API dùng tiêu đề `Authorization` nên trang khác không đọc được dữ liệu cần đăng nhập |
| ALR-003, ALR-004 | COEP, COOP thiếu | Low | spec-gap |
| ALR-005 | Dangerous JS Functions | Low | needs-manual-verify (cần đọc luồng dữ liệu, ngoài kỹ thuật hộp đen) |
| ALR-006 → ALR-008 | Thông tin | Informational | info |

- **Nhãn của `alerts.csv`**: `spec-gap` là cảnh báo đã xác minh đúng nhưng không vi phạm câu SR nào của feature (Q11); `info` là cảnh báo mức thông tin, không phải phát hiện. Hai nhãn này ngoài bốn giá trị `status` của khuôn (`tooling-security-web-api.md` mục 5).
- **Âm tính giả của máy quét**: quy tắc 90022 "Application Error Disclosure" báo PASS, trong khi spider đã đi qua trang lỗi có stack trace (danh sách URL của báo cáo chứa đường dẫn `/juice-shop/node_modules/express/lib/router/index.js:328:13`). TC-011 bắt được lỗi lộ stack trace mà quét thụ động bỏ sót.
- **Phạm vi spider**: spider theo `robots.txt` vào thư mục `/ftp` và mở vài file ở đó; chỉ là request GET của quét thụ động, đồ án không đọc nội dung các file đó (SEC-15).

Bảng dưới là đề xuất của QA trước cổng duyệt; quyết định ở mục "Quyết định HITL #3".

| # | Việc | Đề xuất của QA | Lý do |
|---|---|---|---|
| 1 | BUG-01 (TC-001, TC-002): đọc giỏ, mục giỏ của người khác | Duyệt, severity High, priority P1 | Lộ dữ liệu mua sắm của mọi khách hàng; định danh là số tăng dần |
| 2 | BUG-02 (TC-004, TC-005): sửa, xoá mục giỏ của người khác | Duyệt, severity Critical, priority P1 | Khách hàng bất kỳ sửa, xoá giỏ của mọi người chỉ bằng cách đổi số (ví dụ Critical ở kế hoạch test mục 5.1) |
| 3 | BUG-03 (TC-007): thanh toán giỏ của người khác | Duyệt, severity Critical, priority P1 | Tạo đơn từ giỏ của người khác, làm mất giỏ của họ; công sức gần như bằng 0 |
| 4 | BUG-04 (TC-011): lịch sử đơn không token trả 500 kèm stack trace | Duyệt, severity Medium, priority P2 | Lộ thông tin kỹ thuật, không lộ dữ liệu người dùng; vẫn từ chối truy cập |
| 5 | ALR-001 → ALR-004 | Không thành bug; ghi `improvements.md` | Q11 |
| 6 | Trạng thái bug | `Deferred` | Ứng dụng huấn luyện không có đội sửa (`pipeline-security-web-api.md` mục 9) |

## Quyết định HITL #3

- **Mốc**: ủy quyền cho orchestrator, xem bảng Cổng ủy quyền của `q-and-a.md`.
- Duyệt bốn bug BUG-01 → BUG-04 với severity, priority như đề xuất 1 → 4; trạng thái `Deferred`.
- ALR-001 → ALR-004 không thành bug, ghi `improvements.md`; không thêm dòng IGNORE vào `security/zap/rules.tsv` (cảnh báo giữ mức WARN cho lần quét sau).
- Chấp nhận rủi ro: không có (không có bản phát hành).
- Sau quyết định: bốn bug vào `tests/security/known-vulns.ts` (loại `bug`), `tests/data/bugs.ts`, tag `@BUG-xx` trong spec và câu đầu cột `notes`; chạy chính thức lại toàn bộ 11 test.

## Lần chạy chính thức sau HITL #3

| Lần chạy | Code | Phạm vi | Kết quả |
|---|---|---|---|
| run-20261219-161822 | `0a57785` | 11 test | 5 Passed, 6 Failed (bug mới, nhãn `real-bug` ở `run-results/labels.json`) |
| run-20261219-162445 | `52ca13e` | 11 test, không cờ `--include-full` | 5 Passed, 6 Failed (bug đã biết); không làm gốc RTM được vì phạm vi ghi "không @full" |
| run-20261219-162657 | `52ca13e` | 11 test, `--include-full` | 5 Passed, 6 Failed (bug đã biết BUG-01 → BUG-04); lần chạy gốc của RTM |

- Hai lần chạy sau cùng một code cho cùng kết quả từng TC; mọi test của bug fail đúng assertion của câu SR, không assertion `(dự kiến đúng)` nào fail.
- Container được dựng lại trước mỗi lần chạy và sau lần chạy cuối; digest khớp RoE ở mọi lần.
- TC-012 (`semi-auto`): kết quả ghi ở `run-results/manual-20261219-161543.json`, Passed theo expected (không High, mọi cảnh báo Medium trở lên có kết luận).

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo triage của lần chạy chính thức và lần quét thụ động; quyết định HITL #3 | Bước 4, 4z |
| 2026-12-19 | Thêm hai lần chạy chính thức sau khi đánh dấu bug, nhãn và kết quả làm tay của TC-012 | Bước 6, 7 |
