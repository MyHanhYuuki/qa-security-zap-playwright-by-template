# Review: final, juice-shop-basket-authz-api

Biên bản review cuối (bước 8) của feature juice-shop-basket-authz-api theo họ CK-FINAL và CK-SEC, trước cổng commit.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: 165d5fe
- **Kết luận**: Cần sửa
- **Số phát hiện**: Nghiêm trọng 0, Lớn 1, Nhỏ 1, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: toàn bộ `qa-runs/juice-shop-basket-authz-api/`, `README.md`, `CLAUDE.md`, `docs/`, `security/`, `tests/`; `pipeline-security-web-api.md` mục 11

Phát hiện Lớn duy nhất (CK-FINAL-06) chỉ đóng được bằng xác nhận của chủ đồ án; mọi điều kiện xong khác đạt, phát hiện Nhỏ đã sửa.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- `npm run check:docs`: 0 ERROR, 0 WARN (feature và cấp repo); `npm run typecheck`, `npm run lint`: 0 error; `npm run rtm`: sinh lại, không có mục "Lỗi".
- Tự đếm: 12 TC (`test-cases.csv`), 4 bug (`defects.md`), 4 bug trong RTM, 8 cảnh báo (`alerts.csv`, `report.json`); số trong `README.md`, `triage.md`, báo cáo hoàn tất khớp.
- Quét chuỗi cá nhân, email ngoài miền được phép, chuỗi giống token trên mọi file có commit và mọi commit: sạch.
- Đọc giọng văn của `README.md`, `docs/`, file của feature: không câu hẹn theo bước, lịch sử ở mục "Lịch sử thay đổi".

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-FINAL-01 | Đạt trừ dòng "Cổng ủy quyền" | điều kiện xong nhóm 1 (`pipeline-security-web-api.md` mục 11): tài liệu đủ, review mọi bước, RTM từ lần chạy chính thức khớp code (`52ca13e`), mọi TC có kết quả, RoE còn hạn, 21/21 ô ma trận, cảnh báo Medium có kết luận, container dựng lại; nhóm 2 thay bằng báo cáo đánh giá |
| CK-FINAL-02 | Đạt | số liệu khớp giữa `test-cases.csv`, `triage.md`, `defects.md`, `rtm.md` |
| CK-FINAL-03 | Đạt | link tương đối mở được (máy kiểm 2); quét riêng tư sạch |
| CK-FINAL-04 | Đạt | feature dùng được làm mẫu: SR, ma trận, payload, spec ba lớp |
| CK-FINAL-05 | Đạt sau sửa | hai dòng bản công khai và môi trường chạy test ở README, kế hoạch, báo cáo; C1 đã sửa |
| CK-FINAL-06 | Không đạt | 5 dòng của bảng "Cổng ủy quyền" chưa có ngày xác nhận của chủ đồ án |
| CK-SEC-01 → CK-SEC-13 | Đạt, trừ CK-SEC-11 Nghi ngờ | theo các review bước; CK-SEC-11 ở `review-executor-zap.md` D2, ghi ở rủi ro còn lại |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có.

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Bảng "Cổng ủy quyền" chưa có ngày xác nhận của chủ đồ án cho HITL #0, #1, #1 (bổ sung 1), #2, #3; feature chưa tính là đóng | `q-and-a.md` mục "Cổng ủy quyền" | Lớn | Chủ đồ án xem lại các quyết định và điền ngày trước hạn 2026-12-26 |

## C. Không nhất quán giữa các file

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | Kế hoạch test ghi tái hiện độc lập "chạy tay bằng `curl`", thực tế dùng script riêng và `defects.md` ghi lệnh `curl` tương đương | `docs/ke-hoach-kiem-thu.md` mục 5; `defects.md` "Điều kiện chung" | Nhỏ | Sửa kế hoạch, ghi lịch sử |

## D. Sai kỹ thuật / sai chuẩn

Không có.

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1 (Lớn): việc của chủ đồ án.
2. C1 (Nhỏ): đã sửa.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Nêu ở báo cáo hoàn tất và README; ngày 2026-12-22 chủ đồ án giao project-manager, qa-reviewer xác nhận năm dòng, không đổi quyết định | `q-and-a.md` mục "Căn cứ xác nhận" |
| C1 | Đã sửa | `docs/ke-hoach-kiem-thu.md` mục 5 |
