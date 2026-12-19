# Review: test-plan, qa-security-zap-playwright-by-template

Biên bản review kế hoạch kiểm thử `docs/ke-hoach-kiem-thu.md` bản 1.0 theo họ CK-PLAN, trước HITL #1 của feature đầu tiên.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: trước commit đầu tiên của repo (bản làm việc 2026-12-19)
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 1, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `docs/ke-hoach-kiem-thu.md`; `template-test-plan-core.md`, RoE, `intake.md`, `security-requirements.md`

Mục 1 → 12 có nội dung; rủi ro có mức và độ sâu; tiêu chí có số; phát hiện duy nhất là Nhỏ.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- Đọc hết kế hoạch; đối chiếu số liệu giới hạn (150, 300, 10 request/giây, 5 phút, 5 lần) với RoE mục 4 và `intake.md` mục 6: khớp.
- Đối chiếu tên WSTG-ATHZ-02, WSTG-ATHZ-04 và API1, API3, API5 với trang chính thức (đọc 2026-12-19).

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-PLAN-01 | Đạt | mục 1, 2, 4: mục tiêu, phạm vi có lý do, feature có mã và người duyệt |
| CK-PLAN-02 | Đạt | mục 3: K × A cho 6 nhóm đe doạ, độ sâu theo mức |
| CK-PLAN-03 | Đạt | mục 7: tiêu chí bắt đầu, kết thúc 2 nhóm, tạm dừng, chạy lại; ngân sách có số |
| CK-PLAN-04 | Đạt | mục 5.1 bảng severity có ví dụ của đồ án; mục 9, 10 RACI và HITL |
| CK-SEC-13 | Đạt | mục 4: ngoài phạm vi có lý do |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có.

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Chưa có công cụ quét bí mật (SEC-14); kế hoạch chỉ ghi ở rủi ro | mục 11 | Nhỏ | Giữ quét chuỗi bằng `git grep` trước mỗi commit; ghi giới hạn ở báo cáo hoàn tất |

## C. Không nhất quán giữa các file

Không có.

## D. Sai kỹ thuật / sai chuẩn

Không có.

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1 (Nhỏ): ghi ở báo cáo hoàn tất.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Chấp nhận; quét chuỗi trước commit, giới hạn ghi ở báo cáo hoàn tất | `docs/ke-hoach-kiem-thu.md` mục 11 |
