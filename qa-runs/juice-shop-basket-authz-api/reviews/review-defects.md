# Review: defects, juice-shop-basket-authz-api

Biên bản review bước 6 (bug report) và bước 7 (RTM) của feature juice-shop-basket-authz-api.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: 52ca13e + thay đổi chưa commit của bước 6, 7
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 2, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `defects.md`, `rtm.md`; `triage.md` (quyết định HITL #3), `run-results/`, `test-cases.csv`, kế hoạch test mục 5.1

Bốn report tái hiện được, severity và priority khớp quyết định HITL #3; hai phát hiện Nhỏ đã sửa.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- `npm run check:docs -- juice-shop-basket-authz-api`: 0 ERROR; 4/4 bug đọc được trạng thái; BUG-01 → BUG-04 có ở `defects.md`, `bugs.ts`, tag `@BUG-xx` của spec, câu đầu `notes`.
- `npm run rtm -- juice-shop-basket-authz-api`: lần chạy gốc `run-20261219-162657`; tự đếm lại từ `test-cases.csv` và file kết quả: AC có TC 8/8; AC đạt 4/8 (AC-3, AC-5, AC-6, AC-8); TC 6 Passed (5 tự động + TC-012 làm tay), 6 Failed (bug đã biết); khớp RTM.
- Đối chiếu từng dòng "Đọc nhanh" với lỗi assertion và annotation `observed` của lần chạy gốc: khớp.
- Đọc lại lệnh tái hiện: token thay bằng `<TOKEN_A>`, `<TOKEN_B>`; không mật khẩu.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-DEF-01 | Đạt | điều kiện chung + lệnh `curl` từng bước |
| CK-DEF-02 | Đạt | mong đợi trích AC, SR, Q7, Q12 |
| CK-DEF-03 | Đạt | severity, priority tách nhau, có lý do theo kế hoạch test mục 5.1 |
| CK-DEF-04 | Đạt | tiêu đề `[Chức năng] hành vi sai` |
| CK-DEF-05 | Đạt sau sửa | môi trường, TC, AC có; tần suất sửa ở B1 |
| CK-DEF-06 | Đạt | tái hiện độc lập bằng script riêng; "Phần đang đúng" ghi biến thể không lỗi (TC-003, TC-006, endpoint 401) |
| CK-DEF-07 | Đạt | RTM từ lần chạy full mới nhất; bug `Deferred` ở dòng riêng |
| CK-DEF-08 | Đạt | `known-vulns.ts` loại `bug`, cổng PW-18; kiểm hiệu chuẩn: bỏ dòng TC-004 ở bản nháp thì test đỏ đúng assertion SR-04 |
| CK-SEC-08 | Đạt | mã chuẩn kèm phiên bản, CWE; bằng chứng là thao tác hộp đen |
| CK-SEC-09 | Đạt | token che; bằng chứng tối thiểu (một giỏ, một mục của tài khoản test) |
| CK-SEC-10 | Đạt | severity theo C-16, không hạ vì ứng dụng huấn luyện; không ghi CVSS (trường tùy chọn) |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

Không có.

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Tần suất ghi 3/3 (2 lần chạy chính thức), trong khi có 3 lần chạy chính thức cùng kết quả và 1 lần tái hiện; link evidence trỏ lần chạy thứ hai thay vì lần chạy gốc của RTM | `defects.md` các bug | Nhỏ | Ghi 4/4; trỏ `run-20261219-162657` |
| B2 | RTM không có bảng phủ chuẩn (mã WSTG, `APIn:2023` × TC × kết quả) mà pipeline bước 7 yêu cầu; script RTM của kit không sinh bảng này | `rtm.md`; `pipeline-security-web-api.md` mục 4 bước 7 | Nhỏ | Viết bảng phủ chuẩn ở báo cáo hoàn tất từ cột `tags` |

## C. Không nhất quán giữa các file

Không có.

## D. Sai kỹ thuật / sai chuẩn

Không có.

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. B1, B2 (Nhỏ).

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| B1 | Đã sửa | `defects.md` |
| B2 | Bảng phủ chuẩn ở báo cáo hoàn tất mục 5 | `docs/test-completion-report-20261219.md` |
