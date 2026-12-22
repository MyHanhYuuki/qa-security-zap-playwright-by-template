# Test Completion Report (Báo cáo hoàn tất kiểm thử)

Báo cáo đánh giá bảo mật một feature, phân quyền API giỏ hàng và đơn hàng của OWASP Juice Shop 20.5.0 chạy cục bộ, đợt 2026-12-19.

- **Prepared by (Người lập)**: orchestrator (AI) · 2026-12-19 · **Reviewed by (Người soát)**: qa-reviewer (AI), `reviews/review-completion-20261219.md`
- **Scope (Phạm vi)**: OWASP Juice Shop 20.5.0, 1 feature (`juice-shop-basket-authz-api`), 9 endpoint, 1 lần quét thụ động toàn ứng dụng
- **Results (Kết quả)**: 12 TC · Passed 6 · known-bug fail 6 · 0 unexpected / 0 flaky
- **Defects (Bug)**: 4 report, `Deferred` (Critical 2 · High 1 · Medium 1; P1 3 · P2 1); 8 cảnh báo máy quét, không High
- **Source (Nguồn số liệu)**: `qa-runs/juice-shop-basket-authz-api/rtm.md` (lần chạy gốc `run-20261219-162657`, commit `52ca13e`), `defects.md`, `alerts.csv`, `test-cases.csv`

## Tóm tắt và khuyến nghị (Summary and recommendation)

- **Kết luận**: API giỏ hàng không kiểm chủ sở hữu ở thao tác đọc, sửa, xoá mục và thanh toán: một khách hàng bất kỳ đọc, sửa, xoá giỏ của người khác và đặt hàng bằng giỏ của họ chỉ bằng cách đổi số định danh (BUG-01 → BUG-03). Ứng dụng huấn luyện không phát hành; nếu là sản phẩm thật, kết luận là **không phát hành** khi còn BUG-02, BUG-03 (Critical).
- **Phần đúng**: thêm mục vào giỏ người khác, chuyển mục bằng thuộc tính `BasketId` (`API3:2023`), lịch sử đơn và hai chức năng quản lý đơn (`API5:2023`) đều từ chối đúng.
- **Phát hiện ngoài dự kiến**: `GET /rest/order-history` không token trả 500 kèm stack trace (BUG-04); quét thụ động không bắt được lỗi này.
- **Rủi ro còn lại, phần chưa kiểm**: vai quản trị, kế toán không có tài khoản nên chỉ kiểm chiều "khách hàng bị từ chối"; không quét chủ động; mục 6.
- **Tiêu chí kết thúc nhóm 1**: đạt. Dòng cuối cùng, bảng "Cổng ủy quyền", được xác nhận ngày 2026-12-22 (mục 6).

## 1. Phạm vi (Scope)

| Feature (id) | System | In scope | Official run |
|---|---|---|---|
| `juice-shop-basket-authz-api` | OWASP Juice Shop 20.5.0 | 9 endpoint giỏ, mục giỏ, thanh toán, lịch sử và quản lý đơn; quét thụ động toàn ứng dụng | `run-20261219-162657` (gốc RTM); `zap-baseline-20261219T161543Z` |

**Out of scope (Ngoài phạm vi)**: quét chủ động; vai quản trị, kế toán dùng chức năng của mình; giới hạn tốc độ (`API4:2023`); xác thực, tài khoản; mã giảm giá, ví, thẻ, địa chỉ; mã hoá đường truyền.

**Planned, not done (Dự kiến, chưa làm)**: không có.

## 2. Môi trường (Environment)

- **Public reference build (Bản công khai để tham khảo)**: trang dự án https://owasp.org/www-project-juice-shop/ ; repo nguồn https://github.com/juice-shop/juice-shop (MIT)
- **Test environment (Môi trường chạy test)**: container Docker cục bộ http://127.0.0.1:3000, ảnh `bkimminich/juice-shop@sha256:c8288fd8…abeef0d`; chạy cục bộ vì ứng dụng cố ý không an toàn và test có ghi dữ liệu (`docs/he-thong-duoc-test.md`)
- Playwright Test 1.65, project `api` (không trình duyệt), một worker, không retry; ZAP `stable` ghim digest `d0fa70b1…c9437c`, Docker Desktop trên Windows
- CI: chưa có lúc chạy; từ 2026-12-22 có CI chỉ chạy kiểm tra không cần hệ thống được test (`.github/workflows/checks.yml`)

## 3. Kết quả (Results)

| Feature | TC | Passed | Known bug (expected fail) | Failed (unexpected) | Flaky | Blocked / Not run | AC covered | AC met | Test conditions in scope | Run time |
|---|---|---|---|---|---|---|---|---|---|---|
| `juice-shop-basket-authz-api` | 12 | 6 | 6 | 0 | 0 | 0 | 8/8 | 4/8 | 12 viewpoint, 21 ô ma trận phân quyền | 25 s test, 130 s quét |
| **Total** | 12 | 6 | 6 | 0 | 0 | 0 | 8/8 | 4/8 | 12 / 21 | |

- "Known bug" là test của BUG-01 → BUG-04 fail đúng assertion của câu yêu cầu bảo mật; đã đọc từng lỗi ở ba lần chạy chính thức.
- Passed gồm 5 test tự động và TC-012 (quét thụ động, kết quả làm tay ở `manual-20261219-161543.json`).
- Ma trận phân quyền: 21/21 ô trong phạm vi đã chạy; 1 ô (vai quản trị) ngoài phạm vi theo Q2.

## 4. Bug theo severity và priority (Defects by severity and priority)

| Feature | Critical | High | Medium | Low | P1 | P2 | P3 | Reports |
|---|---|---|---|---|---|---|---|---|
| `juice-shop-basket-authz-api` | 2 | 1 | 1 | 0 | 3 | 1 | 0 | 4 |

| Bug | Mã chuẩn | Severity / Priority | Trạng thái |
|---|---|---|---|
| BUG-01 đọc giỏ, mục giỏ của người khác | API1:2023; WSTG-ATHZ-04; CWE-639 | High / P1 | Deferred |
| BUG-02 sửa, xoá mục giỏ của người khác | API1:2023; WSTG-ATHZ-04; CWE-639 | Critical / P1 | Deferred |
| BUG-03 thanh toán giỏ của người khác | API1:2023; WSTG-ATHZ-04; CWE-639 | Critical / P1 | Deferred |
| BUG-04 lịch sử đơn không token trả 500 kèm stack trace | WSTG-ERRH-01; CWE-209 | Medium / P2 | Deferred |

- Cảnh báo máy quét (không phải bug): ALR-001 CSP, ALR-002 CORS `*` (Medium, đã xác minh, `spec-gap`); ALR-003, ALR-004 COEP, COOP (Low); ALR-005 (Low, cần xác minh tay); ALR-006 → ALR-008 (thông tin). Đề xuất cải thiện: `improvements.md` IMP-01 → IMP-03.

## 5. Độ phủ (Coverage)

Bảng phủ chuẩn (mã chuẩn × TC × kết quả), lấy từ cột `tags` của `test-cases.csv` và RTM:

| Mã chuẩn | TC | Kết quả |
|---|---|---|
| API1:2023 Broken Object Level Authorization | TC-001 → TC-005, TC-007, TC-008 | 2 Passed (TC-003, TC-008), 5 Failed (BUG-01 → BUG-03) |
| API3:2023 Broken Object Property Level Authorization | TC-006 | Passed |
| API5:2023 Broken Function Level Authorization | TC-009, TC-010 | 2 Passed |
| WSTG-ATHZ-04 (v4.2) Insecure Direct Object References | TC-001 → TC-005, TC-007 | 1 Passed, 5 Failed |
| WSTG-ATHZ-02 (v4.2) Bypassing Authorization Schema | TC-009 → TC-011 | 2 Passed, 1 Failed (BUG-04) |
| WSTG v4.2 mục 4.2 (cấu hình, quét thụ động) | TC-012 | Passed (8 cảnh báo, không High) |

- AC: 8/8 có TC (100 %); 4/8 đạt (50 %).
- Viewpoint: 12/12 trong phạm vi có TC; 4 ngoài phạm vi có lý do.

## 6. Sai lệch và rủi ro (Deviations and risks)

**Sai lệch so với kế hoạch**

- Một request đọc phiên bản tới đích trước `Chốt HITL #0` (`docs/ai-log.md` #2).
- SR-09, AC-7 và expected của TC-009, TC-011 đổi sau lần chạy thử của bước 3 (Q12): mong đợi ban đầu "401" hẹp hơn nguyên tắc đã duyệt ở Q7.
- Ba lần chạy chính thức thay vì hai: lần thứ hai thiếu cờ `--include-full` nên không làm gốc RTM được.

**Rủi ro còn lại**

- Vai quản trị, kế toán: chưa kiểm vai đặc quyền dùng được chức năng của mình, và chưa kiểm vai đặc quyền có vượt quyền theo đối tượng hay không.
- Không quét chủ động: lỗi chèn dữ liệu và các lỗi cần tấn công chưa được quét tự động.
- Lần quét thụ động không có bằng chứng ZAP không gọi ra ngoài (kiểm tra cập nhật); container chạy với mạng mặc định (review executor-zap D2).
- Spider mở vài file trong `/ftp` của ứng dụng (khu vực liên quan tới thử thách); đồ án không đọc nội dung (SEC-15).
- Bằng chứng của test API là lỗi assertion và annotation trong file kết quả; thư mục evidence không có request, response từng bước. Lệnh tái hiện ở `defects.md` bù cho phần này.
- Quét bí mật (SEC-14): trong đợt chạy chỉ quét chuỗi theo mẫu trước mỗi commit; ngày 2026-12-22 quét thêm bằng Gitleaks 8.30.1 (ảnh Docker ghim digest) trên toàn bộ lịch sử git và cây thư mục, không phát hiện bí mật (`docs/ai-log.md` #7).
- Các quyết định HITL #0 → #3 do orchestrator đưa ra theo ủy quyền; ngày 2026-12-22 chủ đồ án giao project-manager và qa-reviewer xem lại, cả năm dòng được xác nhận, không đổi quyết định (`q-and-a.md` mục "Căn cứ xác nhận").

## 7. Bài học (Lessons learned)

- Đối chứng dương làm nhiệm vụ hiệu chuẩn: nó bắt được mong đợi viết hẹp hơn câu trả lời đã duyệt (TC-009) ngay ở lần chạy thử.
- Test có chủ đích bắt được lỗi lộ stack trace (BUG-04) mà quy tắc "Application Error Disclosure" của quét thụ động bỏ sót; hai kỹ thuật bổ sung cho nhau.
- Token sửa ký tự cuối của chữ ký có thể vẫn là token hợp lệ; ca token giả phải đổi ký tự ở giữa.
- Vấn đề của mẫu kit gặp trong đợt được ghi riêng cho người giữ kit, không thuộc báo cáo này.

## 8. Khuyến nghị (Recommendation)

- Sản phẩm thật: chặn phát hành tới khi sửa BUG-02, BUG-03; kiểm chủ sở hữu ở mọi endpoint nhận định danh giỏ, mục giỏ (từ phiên, không từ tham số); trả 401 cho request thiếu token ở mọi endpoint và dùng trang lỗi chung.
- Đợt sau: các hạng mục ở mục 9.

## 9. Cải tiến trong tương lai (Future improvements)

Các hạng mục dưới đây nằm ngoài phạm vi đợt này (mục 1) và chưa có lịch thực hiện. Mỗi hạng mục khi bắt đầu sẽ đi lại từ bước tiếp nhận `[0a]`, có phiếu HITL #0 riêng.

| Hạng mục | Mục đích | Điều kiện trước khi làm | Ước lượng |
|---|---|---|---|
| Kiểm vai quản trị và kế toán | Phủ các ô `allowed` của vai đặc quyền trong `authz-matrix.csv`: vai đặc quyền dùng được chức năng của mình và không vượt quyền theo đối tượng (`API1:2023`, `API5:2023`) | Tài khoản vai đặc quyền do chủ hệ thống cấp; đồ án không dùng tài khoản có sẵn hay lời giải của Juice Shop (SEC-15) | Khoảng 1 giờ: thêm dòng ma trận, test case và test, một lần chạy chính thức |
| Quét chủ động ngắn | Tìm lỗi chèn dữ liệu và các lỗi cần tấn công mà quét thụ động không thấy | RoE riêng cho phép quét chủ động, giới hạn thời gian và đích `127.0.0.1:3000`; dựng lại hệ thống được test sau khi quét | Khoảng 1 giờ: RoE, một lần quét, phân loại cảnh báo vào `alerts.csv` |

## Phụ lục cho đội AI agent

- Bảng chạy tiếp: `docs/qa-kit/pipeline-security-web-api.md` mục 8.2; feature đã đóng; bảng "Cổng ủy quyền" đã xác nhận ngày 2026-12-22.
- Số `BUG-xx` trống tiếp theo: BUG-05.

## Notes (Ghi chú)

- Mọi số liệu lấy từ RTM, file kết quả và `defects.md`; không đếm tay.

## Change history (Lịch sử thay đổi)

| Ngày | Thay đổi |
|---|---|
| 2026-12-19 | Tạo báo cáo |
| 2026-12-20 | Thêm mục 9 "Cải tiến trong tương lai": kiểm vai quản trị, kế toán và quét chủ động ngắn; mục 8 trỏ tới mục 9 |
| 2026-12-22 | Mục 6: ghi kết quả quét Gitleaks trên lịch sử git; các cổng HITL đã được xác nhận |
| 2026-12-22 | Mục 2: ghi CI thêm sau đợt chạy |
