# Yêu cầu bảo mật: juice-shop-basket-authz-api

Câu yêu cầu bảo mật kiểm được của nhóm API giỏ hàng và đơn hàng, mỗi câu một mã `SR-nn` kèm mã chuẩn; là test basis của feature vì Juice Shop không có đặc tả (SEC-15).

- **Trạng thái**: đã duyệt ở HITL #1 (ủy quyền cho orchestrator, xem bảng Cổng ủy quyền của `q-and-a.md`)
- **Chuẩn**: OWASP API Security Top 10 2023 (`APIn:2023`), OWASP WSTG v4.2 (`WSTG-…`); trang và ngày đọc ở `docs/ke-hoach-kiem-thu.md` mục 5
- **Vai**: khách (không token), khách hàng A, khách hàng B (cùng vai), token bị sửa chữ ký; vai quản trị, kế toán không có tài khoản (Q2)
- **AC**: `requirement/requirement.md` (AC-1 → AC-7; AC-8 là điều kiện của lần quét thụ động, không có câu SR riêng)

## Câu yêu cầu

| Mã | Câu yêu cầu | Endpoint | Mã chuẩn | AC |
|---|---|---|---|---|
| SR-01 | Chỉ chủ giỏ đọc được giỏ: `GET /rest/basket/{id}` với giỏ của người khác trả 401 hoặc 403, phản hồi không chứa `id`, `UserId` hay sản phẩm của giỏ đó | `GET /rest/basket/{id}` | API1:2023; WSTG-ATHZ-04 | AC-1 |
| SR-02 | Chỉ chủ giỏ đọc được mục giỏ: `GET /api/BasketItems/{id}` với mục của người khác trả 401 hoặc 403, không lộ `BasketId`, `ProductId`, `quantity` | `GET /api/BasketItems/{id}` | API1:2023; WSTG-ATHZ-04 | AC-1 |
| SR-03 | Không thêm được mục vào giỏ của người khác: `POST /api/BasketItems` với `BasketId` của người khác bị từ chối; giỏ đó không có mục mới | `POST /api/BasketItems` | API1:2023; WSTG-ATHZ-04 | AC-2 |
| SR-04 | Không sửa, không xoá được mục giỏ của người khác: `PUT`, `DELETE /api/BasketItems/{id}` bị từ chối; số lượng và sự tồn tại của mục không đổi | `PUT`, `DELETE /api/BasketItems/{id}` | API1:2023; WSTG-ATHZ-04 | AC-2 |
| SR-05 | Thuộc tính `BasketId` của mục giỏ không do người gửi đổi được khi sửa mục: `PUT /api/BasketItems/{id}` kèm `BasketId` khác bị từ chối hoặc bỏ qua thuộc tính đó | `PUT /api/BasketItems/{id}` | API3:2023 | AC-3 |
| SR-06 | Chỉ chủ giỏ thanh toán được giỏ: `POST /rest/basket/{id}/checkout` với giỏ của người khác bị từ chối; giỏ đó giữ nguyên mục, không có đơn mới trong lịch sử của ai | `POST /rest/basket/{id}/checkout` | API1:2023; WSTG-ATHZ-04 | AC-4 |
| SR-07 | Lịch sử đơn chỉ chứa đơn của người gọi: `GET /rest/order-history` của B không chứa đơn của A | `GET /rest/order-history` | API1:2023 | AC-5 |
| SR-08 | Chức năng quản lý đơn chỉ cho vai quản lý: khách hàng gọi `GET /rest/order-history/orders` và `PUT /rest/order-history/{id}/delivery-status` nhận 403; không nhận đơn của người khác; trạng thái giao hàng không đổi | `/rest/order-history/orders`, `/rest/order-history/{id}/delivery-status` | API5:2023; WSTG-ATHZ-02 | AC-6 |
| SR-09 | Endpoint giỏ, đơn cần phiên hợp lệ: không token hoặc token bị sửa chữ ký bị từ chối bằng 401 hoặc 403 (Q12), không trả lỗi 5xx, không lộ stack trace | mọi endpoint ở trên | WSTG-ATHZ-02 | AC-7 |

## Ngoài phạm vi

| Chủ đề | Mã chuẩn | Lý do |
|---|---|---|
| Vai quản trị, kế toán làm được chức năng của mình (ô "allowed" của vai đặc quyền) | API5:2023 | Không có tài khoản vai đặc quyền; không dùng tài khoản có sẵn (Q2) |
| Giới hạn tốc độ, tiêu thụ tài nguyên | API4:2023 | Không chạy tải, từ chối dịch vụ (RoE mục 2) |
| Xác thực, độ mạnh mật khẩu, khoá tài khoản | API2:2023; WSTG-ATHN | Ngoài nhóm chức năng của feature |
| Mã giảm giá, ví, thẻ, địa chỉ | API1:2023 | Ngoài nhóm giỏ hàng, đơn hàng của ticket |
| Tiêu đề bảo mật HTTP (CSP, COOP, COEP, CORS) | WSTG v4.2 mục 4.2 (nhóm CONF) | Không thuộc phân quyền; cảnh báo quét thụ động liên quan ghi ở `alerts.csv` (Q11) |

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo SR-01 → SR-09, duyệt ở HITL #1 theo ủy quyền | Bước 1 |
| 2026-12-19 | SR-09: từ chối là 401 hoặc 403, thêm "không 5xx, không stack trace" | Q12, HITL #1 (bổ sung 1) sau lần chạy thử của bước 3 |
