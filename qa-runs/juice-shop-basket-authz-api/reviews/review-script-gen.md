# Review: script-gen, juice-shop-basket-authz-api

Biên bản review bước 3 (code test Playwright) của feature juice-shop-basket-authz-api, trước lần chạy chính thức.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: bbe9747 + thay đổi chưa commit của bước 3
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 1, Nhỏ 1, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `tests/specs/juice-shop-basket-authz-api.spec.ts`, `tests/security/known-vulns.ts`; `test-cases.csv`, `q-and-a.md` (Q7, Q8, Q12), họ CK-SG, CK-API, CK-SEC

Phát hiện Lớn (oracle của TC-009 hẹp hơn Q7) đã xử lý qua Q12 trước lần chạy chính thức; không còn Nghiêm trọng, Lớn: luật trước lần chạy chính thức đạt.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- `npm run typecheck`, `npm run lint`: 0 error; `npm run check:docs -- juice-shop-basket-authz-api`: 0 ERROR, 0 WARN.
- Lần chạy thử (ra thư mục nháp, không ghi `qa-runs/`): (1) cả 11 test, reporter list: 4 pass, 7 fail; (2) `-g "TC-007|TC-009|TC-011"` reporter JSON: đọc lỗi đầy đủ; (3) `-g "TC-009|TC-011"` sau khi sửa theo Q12; (4) kiểm đột biến TC-003. Tổng khoảng 230 request, mỗi lần dưới giới hạn 300 của RoE.
- Kiểm đột biến TC-003: đổi `BasketId` của request chéo sang giỏ của chính A (mô phỏng server không kiểm chủ giỏ): test đỏ đúng assertion "SR-03: A thêm mục vào giỏ của B phải bị từ chối"; khôi phục file và so khớp từng byte với bản lưu.
- Ca hiệu chuẩn chiều đỏ: 6 test (TC-001, 002, 004, 005, 007, 011) đỏ ở assertion của lỗ hổng, không ở assertion `(dự kiến đúng)`; nghĩa là test đỏ khi lỗ hổng có mặt.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-SG-01 | Đạt | 11 test, tên bắt đầu bằng TC-001 → TC-011; TC-012 `semi-auto` không có test |
| CK-SG-02 | Đạt sau xử lý | assertion theo expected của TC; TC-009 bước 1 hẹp hơn Q7 (B1) đã sửa theo Q12 |
| CK-SG-05 | Đạt | chờ 120 ms trước mỗi request là bộ giới nhịp của RoE (10 request/giây), không phải chờ trạng thái giao diện |
| CK-SG-06 | Chưa áp dụng | chưa có bug đã duyệt; `KNOWN_VULNS` rỗng |
| CK-SG-08 | Đạt | typecheck, lint 0 error; không có `eslint-disable` |
| CK-SG-09 | Đạt | mỗi test tự tạo hai tài khoản, không phụ thuộc thứ tự |
| CK-SG-11 | Đạt | kiểm đột biến TC-003; 6 test đỏ ở assertion lỗ hổng |
| CK-SG-17 | Đạt | 4 lần chạy thử liệt kê ở trên, không lần nào ghi `qa-runs/` |
| CK-API-01 | Đạt | TC-011 bắt phản hồi 500 cho lỗi của người gọi |
| CK-API-02 | Đạt | mọi request chéo bị từ chối hay không đều đọc lại bằng chủ sở hữu |
| CK-API-05 | Đạt | TC-011: không token, token sửa chữ ký trên endpoint đọc và ghi |
| CK-API-07 | Đạt | `DENIED = [401, 403]` theo Q7; TC-006 nhận cả từ chối lẫn bỏ qua thuộc tính (Q8) |
| CK-SEC-02 | Đạt | mọi request qua fixture `request` có chặn đích |
| CK-SEC-04 | Đạt | ba lớp ở mọi test; `leaksIn` dò dạng gốc, chữ thường, mã hoá URL, base64; `stackTraceIn` dò stack trace |
| CK-SEC-09 | Đạt | token, mật khẩu không in ra, không đính kèm; annotation chỉ có mã HTTP |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | `GET /rest/order-history` không token hay token sửa chữ ký trả 500 kèm stack trace có đường dẫn mã nguồn phía server | lần chạy thử (3), TC-011; một request `curl` tái hiện | – (phát hiện sản phẩm, phân loại ở `triage.md`) | Giữ assertion; phân loại sau lần chạy chính thức |

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | TC-009 bước 1 ghi đối chứng "không token: 401" và đặt nhãn `(dự kiến đúng)`; hệ thống trả 403, làm test đỏ thật dù chức năng vẫn bị từ chối. Mong đợi hẹp hơn nguyên tắc của Q7 | lần chạy thử (2) | Lớn | Hỏi người duyệt (Q12); sửa SR-09, AC-7, expected TC-009, TC-011 và code cùng lúc |
| B2 | Token sửa ký tự cuối của chữ ký có thể không đổi chữ ký sau khi giải mã (ký tự cuối base64url chỉ mang bit đệm) | đọc code TC-011 | Nhỏ | Đổi ký tự ở giữa chữ ký; có chú thích trong code |

## C. Không nhất quán giữa các file

Không có.

## D. Sai kỹ thuật / sai chuẩn

Không có.

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1 (Lớn): đã xử lý qua Q12.
2. Dựng lại container trước lần quét và lần chạy chính thức (dữ liệu của các lần chạy thử).

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Q12 trả lời theo ủy quyền; SR-09, AC-7, TC-009, TC-011 và code sửa cùng lúc; chạy thử lại riêng TC-009, TC-011: TC-009 pass, TC-011 đỏ chỉ ở endpoint lịch sử đơn | `q-and-a.md`, `security-requirements.md`, `test-cases.csv`, spec |
| B2 | Đổi ký tự ở giữa chữ ký, chú thích lý do | spec, TC-011 |
