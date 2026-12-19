# Đề xuất cải thiện: juice-shop-basket-authz-api

Đề xuất cải thiện cấu hình bảo mật rút từ cảnh báo quét thụ động đã xác minh; không phải bug của feature vì không vi phạm câu yêu cầu bảo mật nào (Q11).

- **Nguồn**: `alerts.csv` (ALR-001 → ALR-004), lần quét `zap-baseline-20261219T161543Z`
- **Quyết định**: HITL #3, xem `triage.md` mục "Quyết định HITL #3"
- **Mã**: `IMP-nn`

| Mã | Đề xuất | Căn cứ | Lợi ích |
|---|---|---|---|
| IMP-01 | Thêm tiêu đề `Content-Security-Policy` cho trang và tài nguyên | ALR-001: `GET /` không có tiêu đề này | Giảm tác động của lỗi chèn script |
| IMP-02 | Giới hạn `Access-Control-Allow-Origin` của API về danh sách nguồn được phép thay cho `*` | ALR-002: API trả `*` cho mọi `Origin` | Trang lạ không đọc được cả dữ liệu công khai qua trình duyệt của người dùng |
| IMP-03 | Thêm `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy` | ALR-003, ALR-004 | Cô lập ngữ cảnh duyệt, phòng thủ chiều sâu |

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo IMP-01 → IMP-03 | HITL #3, Q11 |
