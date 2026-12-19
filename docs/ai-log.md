# Nhật ký dùng AI (AI usage log)

Nhật ký dùng AI của đồ án: AI đã làm gì, sai ở đâu, người kiểm soát thế nào.

- **Công cụ**: Claude Code (orchestrator và mọi agent của pipeline chạy trong cùng một phiên); script Playwright, ZAP trong Docker; không dùng MCP
- **Số mục**: 3 (#1 → #3)
- **Cách ghi**: mỗi mục một dòng ở "Tổng hợp"; mục quan trọng có thêm phần "Chi tiết"

## Tổng hợp
| # | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người |
|---|---|---|---|---|---|
| 1 | 2026-12-19 | Mở đồ án từ qa-agent-kit `v0.2.0-dev+494ad2f`, topic security-web-api | Tiếp nhận, RoE, copy kit bằng `kickoff-copy.mjs`, dựng bước 0 (typecheck, lint, 23 test đơn vị, smoke, máy kiểm đích, quét thụ động thử) | Không có | Chủ đồ án ủy quyền HITL #0 → #3 cho orchestrator; xác nhận sau đợt (bảng Cổng ủy quyền) |
| 2 | 2026-12-19 | Kiểm môi trường trước tiếp nhận | Đọc danh sách container, digest ảnh và gọi một request `GET /rest/admin/application-version` để xác nhận phiên bản | Một request tới đích trước khi có `Chốt HITL #0` (lệch C-47 về thứ tự); request chỉ đọc, đích cục bộ đã nêu trong lời yêu cầu | Ghi ở mục này; chủ đồ án xác nhận cùng HITL #0 |
| 3 | 2026-12-19 | Phân tích, mô hình đe doạ | Khám phá E-01, E-02 (23 request trên ngân sách 150); viết 9 câu SR, 8 AC | Rủi ro: AI biết sẵn lời giải thử thách của Juice Shop, có thể làm expected không độc lập | Expected lấy từ SR đã duyệt; endpoint chỉ từ mã phía trình duyệt và thao tác hợp lệ; review CK-SEC-08 |

## Chi tiết

### #3 Kiến thức có sẵn của AI về ứng dụng huấn luyện

- Juice Shop là dự án công khai lâu năm; mô hình AI có thể đã thấy lời giải các thử thách. Đồ án không ngăn được kiến thức đó, nên kiểm soát ở đầu ra: mỗi TC trỏ một câu SR, mỗi endpoint có nguồn quan sát (`spec-review.md` O-01, O-02).
- Bản mẫu của kit (`tests/security/authz-sample-api.spec.ts`) có sẵn ba ca hiệu chuẩn cho Juice Shop; đồ án xoá spec mẫu để không dùng kết luận có sẵn làm oracle (`docs/ke-hoach-kiem-thu.md` mục 11).

## Ghi chú
- AI được dùng có kiểm soát: mọi kết quả AI tạo ra đều được kiểm chứng trước khi chấp nhận.

## Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 2026-12-19 | Tạo nhật ký với mục #1 → #3 |
