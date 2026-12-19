# Review: test-impl, juice-shop-basket-authz-api

Biên bản review bước 2 (test case, ma trận phân quyền, payload, dữ liệu test) của feature juice-shop-basket-authz-api.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: 0d01c35 + thay đổi chưa commit của bước 2
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 2, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `test-cases.csv`, `authz-matrix.csv`, `payloads.md`, `test-data.md`; `viewpoint.csv`, `security-requirements.md`, `q-and-a.md` (Q7 → Q11)

Mọi viewpoint trong phạm vi có TC, mọi ô của ma trận trong phạm vi có TC, mọi payload có nguồn; hai phát hiện Nhỏ chuyển sang bước 3.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- `npm run check:docs -- juice-shop-basket-authz-api`: 0 ERROR, 0 WARN.
- Đếm bằng script: 22 ô ma trận, 21 ô có TC, 1 ô `?` (AZ-022, vai quản trị) trỏ Q2 ngoài phạm vi.
- Đối chiếu expected của TC-001 → TC-007 với câu trả lời nguyên văn Q7 ("401 hoặc 403"), TC-006 với Q8 ("từ chối hoặc bỏ qua"): không hẹp hơn.
- Đối chiếu PL-01 → PL-05 với trang chính thức API1, API3, API5 2023, WSTG-ATHZ-02 v4.2, ZAP Baseline Scan; dạng thân PL-03 khớp hàm của `main.js` (O-01).
- Ước lượng request: mỗi TC tạo hai tài khoản mới, khoảng 8 → 16 request; 11 TC dưới 200 request, trong giới hạn 300 của RoE.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-TI-01 | Đạt | TVP-001 → TVP-012 mỗi viewpoint một TC; chưa có bug đã biết |
| CK-TI-02 | Đạt | kỹ thuật Error Guessing theo danh mục OWASP và ma trận phân quyền; độ phủ ma trận 21/21 ô trong phạm vi |
| CK-TI-03 | Đạt | expected có mã trả về, trường dữ liệu, trạng thái đọc lại |
| CK-TI-04 | Đạt | mỗi TC tự tạo tài khoản, chạy độc lập |
| CK-TI-05 | Đạt | `test-data.md` không có mật khẩu, token |
| CK-TI-06 | Đạt | mỗi TC một ô ma trận hay một chức năng khác nhau |
| CK-SEC-03 | Đạt | ma trận đủ trục vai × tài nguyên × thao tác × sở hữu; API1 cho đổi định danh, API3 cho thuộc tính `BasketId`, API5 cho chức năng quản lý đơn |
| CK-SEC-04 | Đạt một phần | đối chứng dương và lớp trạng thái có ở mọi TC; dò rò rỉ chưa nêu biến dạng (B1) |
| CK-SEC-05 | Đạt | PL-01 → PL-05 có nguồn, lành tính, chỉ chạm đối tượng của tài khoản test |
| CK-SEC-08 | Đạt | cột `tags` có mã chuẩn kèm năm; TC-012 ghi nhóm WSTG v4.2 mục 4.2 |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có (bước không gửi request).

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Lớp rò rỉ của TC-001, TC-002, TC-009 chỉ nêu "thân không chứa …", chưa nêu dò cả biến dạng (hoa thường, mã hoá URL, base64) theo SEC-06 | `test-cases.csv` TC-001, TC-002, TC-009 cột expected | Nhỏ | Code test dò giá trị của người khác ở mọi biến dạng bằng một hàm chung; ghi ở review script-gen |

## C. Không nhất quán giữa các file

Không có.

## D. Sai kỹ thuật / sai chuẩn

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | Tag `WSTG-v4.2-4.2` của TC-012 không phải mã kiểm WSTG; đọc như mã thật | `test-cases.csv` TC-012 | Nhỏ | Giữ, vì cột `tags` không chứa dấu cách; nghĩa đã ghi ở viewpoint TVP-012 |

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1 (Nhỏ): xử lý ở bước 3.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Hàm `leakVariants` dò giá trị ở dạng gốc, chữ thường, mã hoá URL, base64 | `tests/specs/juice-shop-basket-authz-api.spec.ts` |
| D1 | Giữ nguyên, có giải thích ở TVP-012 | – |
