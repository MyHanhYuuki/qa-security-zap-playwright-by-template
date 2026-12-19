# TC-010 a customer cannot change the delivery status of an order (API5:2023, WSTG-ATHZ-02)

- **Kết quả**: ✅ Passed
- **Nhóm**: juice-shop-basket-authz-api @security
- **Tags**: @security
- **Thời điểm**: 2026-12-19T16:25:03.855Z
- **Video**: (chỉ quay video cho test có bug hoặc kết quả bất thường)

| Bước | Thao tác | Cần xem | Ảnh |
|---|---|---|---|

## Ghi nhận (annotation)

| Loại | Nội dung |
|---|---|
| observed | B đổi trạng thái giao hàng đơn của A: HTTP 403 |
| observed | A đổi trạng thái giao hàng đơn của A: HTTP 403 |
