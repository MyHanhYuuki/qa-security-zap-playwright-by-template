# Nhật ký dùng AI (AI usage log)

Nhật ký dùng AI của đồ án: AI đã làm gì, sai ở đâu, người kiểm soát thế nào.

- **Công cụ**: Claude Code (orchestrator và mọi agent của pipeline chạy trong cùng một phiên); script Playwright, ZAP trong Docker; không dùng MCP
- **Số mục**: 6 (#1 → #6)
- **Cách ghi**: mỗi mục một dòng ở "Tổng hợp"; mục quan trọng có thêm phần "Chi tiết"

## Tổng hợp
| # | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người |
|---|---|---|---|---|---|
| 1 | 2026-12-19 | Mở đồ án từ qa-agent-kit `v0.2.0-dev+494ad2f`, topic security-web-api | Tiếp nhận, RoE, copy kit bằng `kickoff-copy.mjs`, dựng bước 0 (typecheck, lint, 23 test đơn vị, smoke, máy kiểm đích, quét thụ động thử) | Không có | Chủ đồ án ủy quyền HITL #0 → #3 cho orchestrator; xác nhận sau đợt (bảng Cổng ủy quyền) |
| 2 | 2026-12-19 | Kiểm môi trường trước tiếp nhận | Đọc danh sách container, digest ảnh và gọi một request `GET /rest/admin/application-version` để xác nhận phiên bản | Một request tới đích trước khi có `Chốt HITL #0` (lệch C-47 về thứ tự); request chỉ đọc, đích cục bộ đã nêu trong lời yêu cầu | Ghi ở mục này; chủ đồ án xác nhận cùng HITL #0 |
| 3 | 2026-12-19 | Phân tích, mô hình đe doạ | Khám phá E-01, E-02 (23 request trên ngân sách 150); viết 9 câu SR, 8 AC | Rủi ro: AI biết sẵn lời giải thử thách của Juice Shop, có thể làm expected không độc lập | Expected lấy từ SR đã duyệt; endpoint chỉ từ mã phía trình duyệt và thao tác hợp lệ; review CK-SEC-08 |
| 4 | 2026-12-19 | Viết code test (bước 3) | Viết 11 test Playwright ba lớp | Mong đợi "không token: 401" của TC-009 hẹp hơn nguyên tắc đã duyệt ở Q7 (từ chối là 401 hoặc 403); ca token giả bản đầu đổi ký tự cuối của chữ ký, có thể vẫn là token hợp lệ | Lần chạy thử và review script-gen phát hiện; sửa SR-09, AC-7, TC-009, TC-011 qua Q12 trước lần chạy chính thức; token giả đổi ký tự ở giữa |
| 5 | 2026-12-19 | Lần chạy chính thức | Chạy test, quét, phân loại, tái hiện độc lập | Lần chạy thứ hai thiếu cờ `--include-full` nên không làm gốc RTM được, phải chạy lần thứ ba | Ghi ở `triage.md`; lệnh trong `CLAUDE.md`, `README.md` có cờ |
| 6 | 2026-12-19 | Bug report | Viết BUG-01 → BUG-04 | Tần suất ghi 3/3 trong khi có 4 lần thấy lỗi | Review defects phát hiện, đã sửa |
| 7 | 2026-12-22 | Quét bí mật trước khi đóng đồ án (SEC-14) | Chạy Gitleaks 8.30.1 bằng ảnh Docker ghim digest, chế độ che giá trị (`--redact`), trên lịch sử git (8 commit) và cây thư mục | Không phát hiện bí mật | Kết quả ghi ở báo cáo hoàn tất mục 6 và kế hoạch mục 11 |
| 8 | 2026-12-22 | Xác nhận các cổng HITL #0 → #3 | project-manager và qa-reviewer xem lại năm quyết định theo ủy quyền, đối chiếu kế hoạch test, review và bug report | Request trước mốc HITL #0 (#2) được chấp nhận, không đổi quyết định nào | Chủ đồ án giao hai vai xác nhận; căn cứ ở `q-and-a.md` |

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
| 2026-12-19 | Thêm mục #4 → #6 từ các review bước 3, 4, 6 |
| 2026-12-22 | Thêm mục #7 (quét Gitleaks), #8 (xác nhận các cổng HITL) |
