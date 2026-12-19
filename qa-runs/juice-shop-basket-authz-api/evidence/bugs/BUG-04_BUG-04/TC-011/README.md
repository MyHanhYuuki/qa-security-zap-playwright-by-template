# TC-011 basket and order endpoints refuse a missing or forged token (WSTG-ATHZ-02)

- **Kết quả**: ❌ Failed · Bug: BUG-04
- **Nhóm**: juice-shop-basket-authz-api @security
- **Tags**: @security @BUG-04
- **Thời điểm**: 2026-12-19T16:27:17.156Z
- **Video**: (chỉ quay video cho test có bug hoặc kết quả bất thường)

| Bước | Thao tác | Cần xem | Ảnh |
|---|---|---|---|

## Ghi nhận (annotation)

| Loại | Nội dung |
|---|---|
| observed | không token: giỏ / thêm mục / lịch sử đơn: HTTP 401 / 401 / 500 |
| observed | token sửa chữ ký: giỏ / thêm mục / lịch sử đơn: HTTP 401 / 401 / 500 |
