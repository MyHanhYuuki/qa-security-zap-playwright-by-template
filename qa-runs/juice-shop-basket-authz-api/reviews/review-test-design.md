# Review: test-design, juice-shop-basket-authz-api

Biên bản review bước 1 (phân tích yêu cầu, mô hình đe doạ, viewpoint) của feature juice-shop-basket-authz-api.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: trước commit đầu tiên của repo (bản làm việc 2026-12-19)
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 2, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `requirement/requirement.md`, `security-requirements.md`, `spec-review.md`, `viewpoint.csv`, `q-and-a.md` mục "Bước 1"; `check:docs` 0 lỗi

Mọi AC có viewpoint, mọi mối đe doạ có câu SR và mã chuẩn; hai phát hiện Nhỏ đã sửa trong bước.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- `npm run check:docs -- juice-shop-basket-authz-api`: 0 ERROR, 0 WARN.
- Đối chiếu từng endpoint của requirement với quan sát O-01 (mã phía trình duyệt) và O-02, O-03 (thao tác hợp lệ): 9/9 có nguồn.
- Đối chiếu mã chuẩn với trang chính thức: API1:2023 BOLA, API3:2023 BOPLA (gộp Mass Assignment), API5:2023 BFLA; WSTG-ATHZ-02, WSTG-ATHZ-04 (v4.2).
- Đếm request khám phá từ hai script phiên E-01, E-02: 4 + 18 = 22 trên 150.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-REQ-01 | Đạt | 8 dòng `- **AC-n**:`, máy kiểm đọc được |
| CK-REQ-02 | Đạt | AC trỏ SR, SR có endpoint và mã trả về đo được |
| CK-REQ-03 | Đạt | 401 / 403 và từ chối / bỏ qua thuộc tính thành Q7, Q8 |
| CK-TD-01 | Đạt | `spec-review.md` mục 2 |
| CK-TD-02 | Đạt | quan sát O-xx tách khỏi SR; O-04 (trang lỗi) ghi ngoài phạm vi TVP-015 |
| CK-TD-03 | Đạt | TVP-001 → TVP-012 trong phạm vi, TVP-013 → TVP-016 ngoài phạm vi có lý do |
| CK-TD-05 | Đạt | TVP-011: không token, token sửa chữ ký |
| CK-TD-06 | Đạt một phần, đủ cho bước 1 | ma trận vai × thao tác ở `spec-review.md` mục 1; ma trận ô đầy đủ là đầu ra bước 2 (`authz-matrix.csv`) |
| CK-TD-07 | Đạt | Q7 → Q11 có bối cảnh, đề xuất, ảnh hưởng |
| CK-TD-10 | Đạt | phiên E-01, E-02 có charter, số request, debrief |
| CK-SEC-03 | Chưa áp dụng | ma trận ở bước 2 |
| CK-SEC-08 | Đạt | mỗi viewpoint mở đầu bằng mã chuẩn kèm phiên bản; endpoint từ thao tác hộp đen |
| CK-SEC-13 | Đạt | TVP-014 (`API4:2023`), TVP-016 (`http`) ngoài phạm vi có lý do; nhóm Cao có 7 viewpoint |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có.

## B. Thiếu sót

Không có.

## C. Không nhất quán giữa các file

Không có.

## D. Sai kỹ thuật / sai chuẩn

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | TVP-012 ghi "WSTG-CONF" như một mã kiểm, nhưng đó là tên nhóm, không phải mã test | `viewpoint.csv` TVP-012 | Nhỏ | Ghi "WSTG v4.2 mục 4.2" (nhóm Configuration and Deployment Management Testing) |
| D2 | TVP-016 ghi "WSTG-CRYP" là tên nhóm | `viewpoint.csv` TVP-016 | Nhỏ | Ghi mã kiểm WSTG-CRYP-03 (v4.2) |

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. D1, D2 (Nhỏ): sửa trước HITL #1.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| D1 | Đã sửa; cùng sửa dòng tương ứng ở `security-requirements.md` mục "Ngoài phạm vi" | `viewpoint.csv`, `security-requirements.md` |
| D2 | Đã sửa | `viewpoint.csv` |
