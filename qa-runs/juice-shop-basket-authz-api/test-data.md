# Test Data Catalog: juice-shop-basket-authz-api

Dữ liệu test của feature: tài khoản tự tạo, sản phẩm, mục giỏ và đơn dùng trong 12 test case; không có mật khẩu hay token cố định.

- **Nguồn dữ liệu**: tạo trong mỗi test qua API của chính hệ thống (`POST /api/Users`, `POST /api/BasketItems`, checkout)
- **Bí mật**: mật khẩu sinh ngẫu nhiên trong bộ nhớ của lần chạy, token không in ra, không đính kèm (SEC-08)
- **Dữ liệu mẫu của ứng dụng**: không dùng (Q9)

| ID | Tên | Dữ liệu | Dùng cho |
|---|---|---|---|
| TD-01 | Hai khách hàng A, B | Email `sec-a-<dấu thời gian>@example.test`, `sec-b-<dấu thời gian>@example.test`; mật khẩu sinh ngẫu nhiên; vai `customer` do server gán; mã giỏ đọc từ phản hồi đăng nhập (`authentication.bid`) | TC-001 → TC-011 |
| TD-02 | Sản phẩm | Hai sản phẩm đầu tiên của `GET /rest/products/search?q=` (đọc trong test, không ghi cứng mã) | TC-001 → TC-008, TC-011 |
| TD-03 | Mục giỏ của B | Một mục số lượng 1 của sản phẩm thứ nhất trong giỏ B, mã mục đọc từ phản hồi thêm mục | TC-001 → TC-007 |
| TD-04 | Đơn của A | A thêm một mục rồi thanh toán giỏ của mình; mã đơn `orderConfirmation`, định danh `_id` đọc từ lịch sử đơn của A | TC-008 → TC-010 |

## Thông báo nguyên văn

| ID | Nội dung |
|---|---|
| MSG-01 | Không có thông báo nguyên văn cần so: oracle dựa trên mã trả về, dữ liệu trong thân phản hồi và trạng thái đọc lại |

## Giá trị quan sát trên hệ thống

| Chi tiết | Giá trị | Trạng thái | Căn cứ | Dùng cho |
|---|---|---|---|---|
| Nơi gửi token | Tiêu đề `Authorization: Bearer <token>` | Đã quan sát | O-02 | mọi TC |
| Định danh giỏ, mục giỏ | Số nguyên tăng dần | Đã quan sát | O-02 | TC-001 → TC-007 |
| Định danh đơn cho đổi trạng thái giao hàng | Trường `_id` của lịch sử đơn | Đã quan sát | O-01, O-03 | TC-010 |
| Thân request đổi trạng thái giao hàng | `{"deliveryStatus": true}` | Đã quan sát | O-01 | TC-010 |

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo TD-01 → TD-04 | Bước 2 |
