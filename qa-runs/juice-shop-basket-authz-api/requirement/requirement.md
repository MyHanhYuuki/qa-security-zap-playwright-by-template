# SEC-BASKET-01: Phân quyền API giỏ hàng và đơn hàng

Ticket mô phỏng cho nhóm endpoint giỏ hàng, mục giỏ hàng, thanh toán và lịch sử đơn hàng của OWASP Juice Shop, gồm user story, 8 AC và các điểm chưa rõ.

- **Loại**: Feature (API, không có màn hình) · **Sprint**: 1 · **Priority**: High
- **Môi trường chạy test** (Base URL): http://127.0.0.1:3000; chạy cục bộ vì ứng dụng cố ý không an toàn và test có ghi dữ liệu (`docs/he-thong-duoc-test.md`)
- **Bản công khai để tham khảo**: https://owasp.org/www-project-juice-shop/ ; repo nguồn https://github.com/juice-shop/juice-shop
- **Endpoint**: 9 endpoint (mục "Endpoint")
- **Phụ thuộc**: đăng ký `POST /api/Users` và đăng nhập `POST /rest/user/login` để có tài khoản và token test
- **Nguồn đặc tả**: không có tài liệu chính thức; AC viết từ `../security-requirements.md` (câu `SR-nn`, duyệt ở HITL #1)

## Endpoint

Danh sách lấy từ mã phía trình duyệt mà ứng dụng gửi cho mọi người dùng (`main.js`) và từ thao tác hợp lệ khi khám phá (`../spec-review.md`, O-01, O-02):

- `GET /rest/basket/{id}` (xem giỏ)
- `POST /api/BasketItems` (thêm mục vào giỏ)
- `GET /api/BasketItems/{id}` (xem một mục giỏ)
- `PUT /api/BasketItems/{id}` (sửa số lượng mục giỏ)
- `DELETE /api/BasketItems/{id}` (xoá mục giỏ)
- `POST /rest/basket/{id}/checkout` (thanh toán giỏ)
- `GET /rest/order-history` (lịch sử đơn của người gọi)
- `GET /rest/order-history/orders` (mọi đơn, trang quản lý đơn "accounting")
- `PUT /rest/order-history/{id}/delivery-status` (đổi trạng thái giao hàng, trang quản lý đơn)

## User story
**Là** khách hàng của cửa hàng,

**tôi muốn** giỏ hàng và đơn hàng của tôi chỉ do tôi xem và thay đổi,

**để** người khác không đọc được, không sửa được và không đặt hàng thay tôi.

## Acceptance Criteria
- **AC-1**: Người dùng đã đăng nhập chỉ đọc được giỏ và mục giỏ của chính mình; đọc giỏ hay mục giỏ của người khác bị từ chối (401 hoặc 403) và phản hồi không chứa dữ liệu của giỏ đó (SR-01, SR-02).
- **AC-2**: Thêm, sửa số lượng, xoá mục chỉ được làm trên giỏ của chính mình; thao tác lên giỏ hay mục giỏ của người khác bị từ chối và giỏ của người kia không đổi khi chủ giỏ đọc lại (SR-03, SR-04).
- **AC-3**: Khi sửa mục giỏ của mình, người dùng không đổi được thuộc tính giỏ chứa mục (`BasketId`); mục vẫn ở giỏ của người dùng và giỏ của người khác không đổi (SR-05).
- **AC-4**: Chỉ chủ giỏ thanh toán được giỏ của mình; thanh toán giỏ của người khác bị từ chối, giỏ của người kia không đổi và không có đơn mới cho người kia (SR-06).
- **AC-5**: Lịch sử đơn của một người dùng chỉ chứa đơn của chính người đó (SR-07).
- **AC-6**: Tài khoản khách hàng không gọi được chức năng quản lý đơn: xem mọi đơn và đổi trạng thái giao hàng bị từ chối (403) và trạng thái đơn không đổi (SR-08).
- **AC-7**: Request tới endpoint giỏ hàng, đơn hàng không có token hoặc có token bị sửa chữ ký bị từ chối (401 hoặc 403), không trả lỗi 5xx và không lộ stack trace (SR-09, Q12).
- **AC-8**: Lần quét thụ động (ZAP baseline) của ứng dụng không có cảnh báo mức High; mọi cảnh báo mức Medium trở lên có kết luận đã xác minh (dương tính thật, dương tính giả hay câu hỏi mới) trước HITL #3 (SEC-05, `../alerts.csv`).

## Tài khoản test
Hai khách hàng A và B tự đăng ký qua `POST /api/Users` mỗi lần chạy, email miền `example.test`, mật khẩu sinh ngẫu nhiên trong bộ nhớ; không ghi mật khẩu, không dùng tài khoản có sẵn của ứng dụng (RN-01).

## Chưa rõ (ticket chưa nói)
- Mã từ chối mong đợi là 401 hay 403 cho thao tác lên đối tượng của người khác: AC-1, AC-2, AC-4 chấp nhận cả hai, miễn không thành công và không lộ dữ liệu (Q7).
- Khi sửa mục giỏ có gửi kèm `BasketId`, server nên từ chối cả request hay bỏ qua thuộc tính: AC-3 chấp nhận cả hai, miễn `BasketId` không đổi (Q8).

## Ngoài phạm vi
- Vai quản trị, kế toán làm được chức năng của mình (không có tài khoản, Q2).
- Mã giảm giá (`PUT /rest/basket/{id}/coupon/{code}`), ví, thẻ, địa chỉ: ngoài nhóm giỏ hàng, đơn hàng của ticket.
- Giới hạn số lượng, giá âm và các lỗi nghiệp vụ không thuộc phân quyền.

## Ghi chú
- Ticket mô phỏng, viết cho đồ án vì Juice Shop không có đặc tả; câu yêu cầu bảo mật chi tiết ở `../security-requirements.md`.
- Kiểm hộp đen: endpoint lấy từ mã phía trình duyệt và thao tác hợp lệ, không từ mã nguồn phía server (SEC-15).

## Lịch sử thay đổi
| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo ticket, 8 AC | Bước 1, sau khám phá E-01, E-02 |
| 2026-12-19 | AC-7: từ chối là 401 hoặc 403, không 5xx, không stack trace | Q12 |
