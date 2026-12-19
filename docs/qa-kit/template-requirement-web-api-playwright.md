# Mẫu requirement của một feature web hoặc API (template-requirement-web-api-playwright)

Khung trống cho `qa-runs/<feature>/requirement/requirement.md`: ticket của một màn hình hay một nhóm endpoint, có user story, AC đúng dạng máy đọc được và các điểm chưa rõ.

- **Dùng ở**: đầu vào của bước 1 (`pipeline-web-api-playwright.md` mục 4); CK-KICKOFF-16
- **Dạng AC bắt buộc**: `- **AC-n**: …`, mỗi AC một dòng (RTM đọc theo dạng này); mở đầu file theo [doc-standard-core.md](doc-standard-core.md) mục 4
- **Ví dụ đã điền**: mục "Ví dụ (đồ án mẫu)" ở cuối file

## Cách dùng

1. Copy phần trong khối "Khung" vào `qa-runs/<feature>/requirement/requirement.md`; chọn bản web (có mục "Màn hình") hoặc bản API (có mục "Endpoint").
2. Thay mọi `<…>`; mục không áp dụng thì ghi "không áp dụng" kèm lý do, không xóa tiêu đề.
3. Ticket thật có sẵn thì chép nguyên văn AC của ticket, chỉ đổi về dạng `- **AC-n**:`; không có tài liệu thì AI khám phá rồi viết bản nháp, đánh dấu "Ticket mô phỏng" ở mục "Ghi chú" và hỏi lại người duyệt.
4. Không viết expected cho AC còn mơ hồ: đưa chỗ mơ hồ vào mục "Chưa rõ"; test-design biến chúng thành câu hỏi ở `q-and-a.md`.
5. Chạy `npm run check:docs -- <feature>`: mọi AC phải được đọc.
6. Viết theo giọng văn ở [doc-standard-core.md](doc-standard-core.md) mục 15: ticket nêu hành vi mong đợi và căn cứ; điểm chưa biết nằm ở mục "Chưa rõ", không ghi bước sẽ bổ sung; sửa sau khi duyệt ghi ở mục "Lịch sử thay đổi". (Khuyến nghị; W bài học 15, 16)

Quy tắc cho dòng AC:

- Bắt đầu đúng `- **AC-` + số + `**: `; số liên tục từ 1, không dùng lại số đã xóa.
- Một AC một hành vi kiểm được: điều kiện, thao tác, kết quả đo được (chữ nguyên văn, URL, mã HTTP, trạng thái lưu).
- Không thêm dòng bắt đầu bằng `- **AC-n**:` ở chỗ khác trong file (máy đọc nhầm, [doc-standard-core.md](doc-standard-core.md) mục 1 quy tắc 7).
- Không ghi mật khẩu hay token; tài khoản ghi tên, mật khẩu ghi tên biến môi trường.

## Khung

````markdown
# <MÃ-TICKET>: <Tên chức năng, ngắn gọn>

<Một câu: ticket (thật / mô phỏng) cho màn hình hoặc nhóm endpoint nào, gồm user story, n AC và các điểm chưa rõ.>

- **Loại**: Feature <(API, không có màn hình)> · **Sprint**: <n> · **Priority**: <High / Medium / Low>
- **Môi trường chạy test** (Target URL <hoặc Base URL>): <URL; lý do khi khác bản công khai>
- **Bản công khai để tham khảo**: <link công khai của cùng phiên bản; không có thì repo nguồn; không có cả hai: "Không có">
- **Màn hình** <hoặc **Endpoint**>: <đường dẫn màn hình / n endpoint (mục "Endpoint")>
- **Phụ thuộc**: <ticket khác, dữ liệu, token; "không">
- **Nguồn đặc tả**: <link tài liệu, ngày lấy; "không có tài liệu chính thức (mục Ghi chú)">

## Màn hình
<Bản web: liệt kê màn hình và đường dẫn; feature nhiều màn hình đặt tên ngắn cho từng màn hình (dùng ở cột `screen`).>
- <Tên màn hình 1>: `<đường dẫn>`

## Endpoint
<Bản API: mỗi endpoint một dòng, method + đường dẫn + tên trong tài liệu.>
- `<METHOD> <đường dẫn>` (<tên>)

## User story
**Là** <vai người dùng / hệ thống gọi API>,

**tôi muốn** <làm gì>,

**để** <được lợi ích gì>.

## Acceptance Criteria
- **AC-1**: <điều kiện + thao tác + kết quả đo được>
- **AC-2**: <…>

## Tài khoản test
<Tên tài khoản và vai trò; mật khẩu đọc từ biến môi trường `<TEN_BIEN>`, không ghi trong file này.>

## Chưa rõ (ticket chưa nói)
- <Điểm mơ hồ 1: AC nào, vì sao chưa đo được>

## Ngoài phạm vi
- <Chức năng / loại test không làm trong ticket này, kèm lý do>

## Ghi chú
- <Ticket thật / ticket mô phỏng; nguồn đặc tả lưu ở đâu; lưu ý bảo mật (tài liệu có tài khoản demo thì code vẫn đọc từ biến môi trường)>

## Lịch sử thay đổi
| Ngày | Thay đổi | Lý do |
|---|---|---|
| <yyyy-mm-dd> | <…> | <…> |
````

## Ví dụ (đồ án mẫu)

Bản web, rút gọn từ ticket SD-101 của đồ án mẫu (màn hình đăng nhập SauceDemo, web demo công khai):

```markdown
# SD-101: Đăng nhập vào Swag Labs (SauceDemo)

Ticket mô phỏng cho màn hình đăng nhập Swag Labs (SauceDemo): user story, 7 AC và các điểm ticket chưa nói rõ.

- **Loại**: Feature · **Sprint**: 1 · **Priority**: High
- **Target URL**: https://www.saucedemo.com
- **Màn hình**: trang đăng nhập `/`
- **Nguồn đặc tả**: không có tài liệu chính thức (mục "Ghi chú")

## Acceptance Criteria
- **AC-1**: Trang đăng nhập hiển thị ô Username, ô Password (nhập ẩn ký tự) và nút Login.
- **AC-2**: Nhập đúng username và password hợp lệ, bấm Login thì chuyển tới trang danh sách sản phẩm.
- **AC-3**: Bỏ trống Username hoặc Password thì hiển thị thông báo lỗi tương ứng và không đăng nhập.
- **AC-6**: Người dùng chưa đăng nhập không truy cập được các trang bên trong (vd: trang sản phẩm).

## Ngoài phạm vi
- Đăng ký tài khoản, quên mật khẩu (web không có chức năng này)
- Kiểm thử hiệu năng, bảo mật chuyên sâu (SQL injection, brute force)
```

Bản API (RB-101, Restful Booker) có thêm mục "Endpoint" và "Chưa rõ", ví dụ AC:

```markdown
- **AC-1**: `POST /auth` với body JSON `{"username": "...", "password": "..."}` đúng tài khoản quản trị (`Content-Type: application/json`) trả **HTTP 200** và body `{"token": "<chuỗi>"}`; token là chuỗi không rỗng.
- **AC-2**: Sai `username` hoặc `password`, hoặc thiếu trường bắt buộc, thì **không** cấp token (body không có trường `token` hợp lệ).
```

Ví dụ mục "Chưa rõ" của RB-101: "Sai tài khoản thì trả mã lỗi nào (401? 200 kèm thông báo?), nội dung thông báo ra sao."; "Có giới hạn số lần thử sai không (chống dò mật khẩu)."

## Nguồn

- Khung: cấu trúc của P `qa-runs/saucedemo-login-screen/requirement/requirement.md` (SD-101) và `qa-runs/restful-booker-auth-api/requirement/requirement.md` (RB-101) (commit `867d71c`); dạng AC theo P `CLAUDE.md` mục "Bắt đầu chức năng mới" ý 2; nhãn mở đầu theo [doc-standard-core.md](doc-standard-core.md) mục 4.
- Ví dụ: trích nguyên văn hai file requirement trên (bỏ bớt AC và mục, không đổi chữ).
- File mới của kit v0.1 theo hướng dẫn hợp nhất PM mục 1.2 và quyết định chủ kit 15.
- Bài học đồ án W (`sources-core.md` mục 2.8): hai dòng môi trường chạy test và bản công khai ở mở đầu khung (bài học 16), mục "Lịch sử thay đổi" và cách dùng ý 6 (bài học 15); ví dụ của đồ án mẫu giữ nguyên văn.
