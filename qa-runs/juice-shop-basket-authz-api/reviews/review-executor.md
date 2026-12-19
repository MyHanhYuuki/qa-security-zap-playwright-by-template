# Review: executor, juice-shop-basket-authz-api

Biên bản review bước 4 (lần chạy chính thức của test có chủ đích và phân loại kết quả) của feature juice-shop-basket-authz-api.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: 52ca13e + thay đổi chưa commit của bước 6, 7
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 2, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `run-results/run-20261219-161822.json`, `run-20261219-162445.json`, `run-20261219-162657.json`, `labels.json`, `triage.md`; RoE, `test-cases.csv`

Số test đã chạy bằng số dự kiến ở cả ba lần chạy, phân loại khớp lỗi assertion; hai phát hiện Nhỏ về bằng chứng và một lần chạy thừa.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- Tự đếm từ file kết quả: 11 test mỗi lần chạy, bằng 11 TC `automatable` của `test-cases.csv` (C-04); lần 1: 6 fail `unexpected`; lần 2, 3: 6 fail `expected` (bug đã biết), 5 pass.
- Đối chiếu lỗi assertion của 6 test fail với cột "Assertion fail" của `triage.md`: khớp; không lỗi nào chứa `(dự kiến đúng)`.
- Đối chiếu commit, `code_hash` của lần 2 và 3: cùng `52ca13e`, cùng `code_hash`.
- Đối chiếu thời điểm và digest với RoE: trong khung giờ; digest `c8288fd8…` ở mọi lần dựng lại.
- Đếm request theo số lời gọi trong code: 113 mỗi lần chạy, dưới giới hạn 300; 25 giây, khoảng 4,5 request/giây, dưới 10.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-EXEC (họ của topic nền) | Đạt | số test, phân loại, nhãn `labels.json` cho lần chạy có bug mới |
| CK-SEC-01 | Đạt | RoE còn hạn (2027-01-02); đích trong `qa-targets.json` |
| CK-SEC-06 | Đạt | thứ tự: quét thụ động 16:15 → test 16:18; không quét chủ động; không có test vét cạn |
| CK-SEC-12 | Đạt | container dựng lại trước lần quét, sau mỗi lần chạy ghi dữ liệu và sau tái hiện |
| CK-SEC-09 | Đạt | file kết quả và evidence không có token (quét chuỗi `eyJ`, `Bearer`); email chỉ miền `example.test` |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có ngoài 4 bug của `triage.md`.

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Thư mục evidence của test API chỉ có tên test, kết quả và annotation; bảng bước trống. README sinh tự động ghi "request / response từng bước", không đúng với nội dung | `evidence/README.md`, `evidence/all-cases/TC-007/README.md` | Nhỏ | Bằng chứng của bug lấy từ lỗi assertion trong file kết quả và lệnh tái hiện ở `defects.md`; ghi giới hạn này ở báo cáo hoàn tất |

## C. Không nhất quán giữa các file

Không có.

## D. Sai kỹ thuật / sai chuẩn

Không có.

## E. Đề xuất quy trình

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | Lần chạy `run-20261219-162445` không làm gốc RTM được vì feature API cần cờ `--include-full` dù không có test `@full`; phải chạy thêm một lần | `build-rtm.mjs` báo "chưa có lần chạy chính thức scope full" | Nhỏ | Ghi lệnh có `--include-full` ở `CLAUDE.md`, `README.md` |

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1, E1 (Nhỏ): cập nhật tài liệu.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Ghi giới hạn bằng chứng ở báo cáo hoàn tất mục 6 | `docs/test-completion-report-20261219.md` |
| E1 | Lệnh chạy chính thức có `--include-full` | `CLAUDE.md`, `README.md` |
