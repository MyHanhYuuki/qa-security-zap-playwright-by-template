# Phân tích yêu cầu và mô hình đe doạ: juice-shop-basket-authz-api

Mô hình đe doạ ngắn, đánh giá AC và các quan sát khi khám phá hợp lệ nhóm API giỏ hàng, đơn hàng của OWASP Juice Shop 20.5.0 chạy cục bộ.

- **Test basis**: `security-requirements.md` (SR-01 → SR-09), `requirement/requirement.md` (AC-1 → AC-8)
- **Khám phá**: 2 phiên (E-01, E-02), 23 request trên ngân sách 150; chỉ thao tác hợp lệ, không payload
- **Mã quan sát**: `O-xx` (quan sát khi khám phá), `T-xx` (mối đe doạ)
- **Kiểm hộp đen**: không đọc mã nguồn, lời giải hay bảng điểm thử thách (SEC-15)

## 1. Mô hình đe doạ

| Thành phần | Nội dung |
|---|---|
| Tài sản | Nội dung giỏ hàng (sản phẩm, số lượng); đơn hàng (mã đơn, sản phẩm, tổng tiền, email đã che một phần); trạng thái giao hàng |
| Vai | Khách chưa đăng nhập; khách hàng A, khách hàng B (cùng vai); vai quản lý đơn (trang "accounting" của giao diện, không có tài khoản test); kẻ tấn công cầm token bị sửa |
| Điểm vào | 9 endpoint REST ở `requirement/requirement.md` mục "Endpoint"; định danh đối tượng nằm trên đường dẫn (`{id}`) và trong thân request (`BasketId`) |
| Ranh giới tin cậy | Trình duyệt ↔ API: mọi giá trị từ client (định danh trên URL, thuộc tính trong JSON, token Bearer) là không tin cậy; server phải tự suy chủ sở hữu từ phiên |
| Yếu tố làm tăng khả năng | Định danh giỏ, mục giỏ là số nguyên nhỏ tăng dần (O-02), đoán được; giao diện chỉ dùng giỏ của mình nên không thấy lỗi khi dùng bình thường |

| Mã | Mối đe doạ | Hậu quả | Câu SR | Viewpoint |
|---|---|---|---|---|
| T-01 | Đổi `{id}` để đọc giỏ, mục giỏ của người khác | Lộ hành vi mua sắm | SR-01, SR-02 | TVP-001, TVP-002 |
| T-02 | Thêm, sửa, xoá mục trong giỏ của người khác | Người khác đặt hàng sai, mất mục | SR-03, SR-04 | TVP-003 → TVP-005 |
| T-03 | Gửi thuộc tính `BasketId` khi sửa mục của mình để chuyển mục sang giỏ khác | Ghi vào giỏ của người khác qua đường thuộc tính | SR-05 | TVP-006 |
| T-04 | Thanh toán giỏ của người khác | Đơn hàng không mong muốn, mất giỏ | SR-06 | TVP-007 |
| T-05 | Đọc đơn của người khác qua lịch sử đơn | Lộ đơn hàng | SR-07 | TVP-008 |
| T-06 | Khách hàng gọi chức năng quản lý đơn | Lộ mọi đơn, đổi trạng thái giao hàng | SR-08 | TVP-009, TVP-010 |
| T-07 | Gọi API không token hay với token sửa chữ ký | Bỏ qua xác thực | SR-09 | TVP-011 |

## 2. Đánh giá AC

| AC | Kiểm được | Ghi chú |
|---|---|---|
| AC-1 | Có | Mã từ chối 401 hay 403 đều chấp nhận (Q7) |
| AC-2 | Có | Đọc lại bằng chủ giỏ B (lớp trạng thái, SEC-06) |
| AC-3 | Có | Từ chối hay bỏ qua thuộc tính đều chấp nhận (Q8) |
| AC-4 | Có | Thanh toán làm thay đổi dữ liệu: dựng lại container sau đợt chạy (Q6) |
| AC-5 | Có | Cần một đơn của A trước khi B đọc lịch sử |
| AC-6 | Có | Định danh đơn cho `delivery-status` là trường `_id` trong lịch sử đơn (O-03) |
| AC-7 | Có | Token sửa chữ ký là payload, có nguồn ở `payloads.md` |
| AC-8 | Có | Kết quả của lần quét thụ động chính thức và `alerts.csv` |

## 3. Khám phá theo phiên

| Phiên | Charter | Request | Ghi chép |
|---|---|---|---|
| E-01 | Đọc mã phía trình duyệt mà ứng dụng gửi cho mọi người (`/`, `main.js`) để lập danh sách endpoint và route của giỏ, đơn; lần đọc thứ ba để lấy dạng thân của chức năng đổi trạng thái giao hàng | 5 | O-01 |
| E-02 | Hai khách hàng tự đăng ký làm luồng hợp lệ trên giỏ của chính mình: xem giỏ, thêm, xem, sửa, xoá mục, thanh toán, xem lịch sử đơn | 18 | O-02 → O-06 |

- Debrief: đủ endpoint cho 7 mối đe doạ; không thử thao tác chéo tài khoản khi khám phá (đó là việc của test có chủ đích sau HITL #2); dữ liệu khám phá bị xoá khi dựng lại container trước lần chạy chính thức.
- Lần quét thụ động thử (`--draft`) ngày 2026-12-19 là việc của bước `[0]`, không tính vào ngân sách khám phá; quan sát O-07.

## 4. Quan sát

| Mã | Quan sát | Nguồn | Dùng ở |
|---|---|---|---|
| O-01 | `main.js` khai báo dịch vụ giỏ (`/rest/basket/{id}`, `/api/BasketItems`, `/rest/basket/{id}/checkout`, `/rest/basket/{id}/coupon/{code}`) và dịch vụ đơn (`/rest/order-history`, `/orders`, `/{id}/delivery-status` với thân `{"deliveryStatus": <true/false>}`); route `accounting` có guard riêng ở giao diện | E-01 | danh sách endpoint, SR-08 |
| O-02 | Đăng ký trả 201, `role` = `customer`, `id` tăng dần; đăng nhập trả token Bearer và `bid` (mã giỏ); hai tài khoản mới nhận giỏ 6 và 7, mục giỏ mới nhận id 9, 10: định danh là số nguyên nhỏ, tăng dần | E-02 | T-01, T-02; dữ liệu test |
| O-03 | Thanh toán giỏ của mình trả 200 với `orderConfirmation`; lịch sử đơn của A có một đơn gồm `orderId`, `_id`, `email` đã che một phần, `delivered: false`; lịch sử của B rỗng; mã giỏ của A không đổi sau thanh toán | E-02 | AC-4, AC-5, AC-6 |
| O-04 | Xem giỏ không token trả 401, thân là trang HTML lỗi có tiêu đề nêu tên lỗi của thư viện xác thực | E-02 | AC-7; ghi nhận lộ thông tin lỗi, ngoài phạm vi (WSTG-ERRH) |
| O-05 | Container mới đã có sẵn dữ liệu mẫu của ứng dụng (người dùng id 1 → 25, giỏ 1 → 5) | E-02 (id cấp cho tài khoản mới) | Q9: test chỉ dùng đối tượng của tài khoản tự tạo |
| O-06 | `GET /rest/user/whoami` với token ở tiêu đề `Authorization` trả `{"user":{}}`: endpoint này đọc token từ cookie, không từ tiêu đề | E-02 | không dùng whoami làm lớp trạng thái |
| O-07 | Lần quét thụ động thử: spider của ZAP đi theo `robots.txt` tới thư mục `/ftp` và tải vài file ở đó; 8 cảnh báo (Medium 2, Low 3, Informational 3), không High | quét thử 2026-12-19 | AC-8; `alerts.csv` lấy từ lần quét chính thức |

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo phân tích, mô hình đe doạ, phiên khám phá E-01, E-02 | Bước 1 |
