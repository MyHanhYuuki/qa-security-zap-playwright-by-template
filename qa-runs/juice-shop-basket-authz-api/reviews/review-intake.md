# Review: intake, juice-shop-basket-authz-api

Biên bản review bước `[0a]` (tiếp nhận) của feature juice-shop-basket-authz-api, gồm nháp RoE.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: trước commit đầu tiên của repo (bản làm việc 2026-12-19)
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 2, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `intake.md`, `q-and-a.md` mục "Tiếp nhận", `security/rules-of-engagement.md`; đối chiếu lời yêu cầu, `template-intake-core.md`, `template-rules-of-engagement-security-web-api.md`, SEC-01

Không có phát hiện Lớn: mọi ô có nguồn, đích chỉ cục bộ, RoE đủ mục và ba dòng máy đọc đúng dạng.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- Đọc hết ba file; đối chiếu từng câu trích ở mục 1 với lời yêu cầu.
- Kiểm ba dòng `Duyệt RoE`, `Hạn RoE`, `Quét chủ động` theo biểu thức của `scripts/run-zap.mjs` (ngày `YYYY-MM-DD` đầu dòng).
- Đối chiếu tên mã chuẩn ở mục 2 với trang chính thức OWASP API Security Top 10 2023 và WSTG v4.2 (đọc 2026-12-19).
- Không gửi request tới hệ thống được test; hai digest đọc từ ảnh cục bộ bằng `docker image inspect`.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-INT-01 | Đạt | `intake.md` mục 3, 11: mỗi ô có nguồn |
| CK-INT-02 | Đạt | `intake.md` mục 2 có mức đọc và lý do; repo nguồn ghi "bỏ phần mã nguồn" theo SEC-15 |
| CK-INT-03 | Đạt | mục 6: một đích cục bộ; trang tham khảo ghi "không" tác động |
| CK-INT-04 | Đạt | mục 8: tag `latest` so với SEC-12, câu Q3 |
| CK-INT-05 | Đạt | RN-01 → RN-05 nguyên văn, có chỗ kiểm |
| CK-INT-06 | Đạt | không có bí mật; expected không suy từ code |
| CK-INT-07 | Đạt | Q1 → Q6 có đề xuất, gom một lần |
| CK-SEC-01 | Đạt | RoE đủ mục 1 → 6, có `Duyệt RoE`, `Hạn RoE` 2027-01-02, `Quét chủ động: không` |
| CK-SEC-13 | Đạt | `intake.md` mục 5: từ chối dịch vụ, mã hoá đường truyền ngoài phạm vi có lý do |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có (bước không gửi request).

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Ô "Ngày sửa" của trang dự án Juice Shop ghi "không ghi"; trang hiện nêu bản mới nhất v20.2.0, khác bản 20.5.0 đang chạy | trang dự án đọc 2026-12-19 | Nhỏ | Ghi ở `docs/he-thong-duoc-test.md` rằng trang dự án có thể chậm hơn bản phát hành; phiên bản đang chạy đọc từ chính ứng dụng ở bước 0 |

## C. Không nhất quán giữa các file

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | Bảng câu hỏi blocking đánh số Q1, Q2, Q4, Q5, Q6, câu non-blocking Q3 ở bảng sau; đọc lệch thứ tự | `q-and-a.md` mục "Tiếp nhận" | Nhỏ | Giữ số (đã trỏ từ `intake.md`), ghi rõ ở dòng "Tổng hợp" danh sách câu blocking (đã có) |

## D. Sai kỹ thuật / sai chuẩn

Không có.

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1 (Nhỏ): xử lý khi viết `docs/he-thong-duoc-test.md`.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Đã ghi phiên bản đọc từ ứng dụng và độ chậm của trang dự án | `docs/he-thong-duoc-test.md` |
| C1 | Giữ nguyên số; dòng "Tổng hợp" liệt kê câu blocking | `q-and-a.md` |
