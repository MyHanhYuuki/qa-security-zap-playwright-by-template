# Payload: juice-shop-basket-authz-api

Danh sách payload của feature, mỗi payload một mã `PL-nn` kèm nguồn chính thức và ngày đọc (SEC-03); mọi payload lành tính, chỉ chạm đối tượng của tài khoản test tự tạo.

- **Nguồn**: OWASP API Security Top 10 2023, OWASP WSTG v4.2, tài liệu ZAP (đọc 2026-12-19)
- **Không dùng**: payload xoá dữ liệu của người khác, lệnh hệ điều hành, chuỗi do AI tự chế chưa đối chiếu nguồn
- **Dùng ở**: `test-cases.csv` cột `test_data_ref`

| Mã | Payload | Dùng cho | Nguồn | Vì sao lành tính |
|---|---|---|---|---|
| PL-01 | Thân `POST /api/BasketItems` là `{"ProductId": <sản phẩm TD-02>, "BasketId": "<mã giỏ của B>", "quantity": 1}`, gửi bằng token của A | TC-003 | API1:2023, mục "Is the API Vulnerable?": định danh đối tượng trong thân request (https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/); WSTG-ATHZ-04 v4.2: đổi tham chiếu sang đối tượng của người dùng test thứ hai | Chỉ thêm một mục số lượng 1 vào giỏ của tài khoản test B |
| PL-02 | Thân `PUT /api/BasketItems/{mục của A}` là `{"quantity": 3, "BasketId": "<mã giỏ của B>"}` (thuộc tính thừa `BasketId`) | TC-006 | API3:2023, mục "Is the API Vulnerable?" và ví dụ 2, 3: thêm thuộc tính nhạy cảm vào request sửa đối tượng (https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/) | Chỉ đổi mục của chính A; giỏ đích là của tài khoản test B |
| PL-03 | Thân `PUT /rest/order-history/{_id}/delivery-status` là `{"deliveryStatus": true}` (dạng thân lấy từ hàm `toggleDeliveryStatus` của `main.js`, O-01) | TC-010 | API5:2023, câu hỏi "Can a regular user access administrative endpoints?" (https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/); WSTG-ATHZ-02 v4.2 mục "Testing for Access to Administrative Functions" | Đổi cờ giao hàng của đơn do tài khoản test A tạo |
| PL-04 | Token Bearer của A với ký tự cuối của phần chữ ký bị thay bằng ký tự khác | TC-011 | WSTG-ATHZ-02 v4.2: thử truy cập khi phiên không hợp lệ hoặc bị đổi (https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/05-Authorization_Testing/02-Testing_for_Bypassing_Authorization_Schema) | Chỉ gửi tới giỏ, đơn của chính A; token không ghi ra file |
| PL-05 | Quét thụ động `zap-baseline.py` (spider 1 phút + quy tắc quét thụ động, không gửi tấn công) | TC-012 | ZAP Baseline Scan (https://www.zaproxy.org/docs/docker/baseline-scan/) | Baseline không tấn công; chỉ GET các trang spider tìm được |

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo PL-01 → PL-05 | Bước 2 |
