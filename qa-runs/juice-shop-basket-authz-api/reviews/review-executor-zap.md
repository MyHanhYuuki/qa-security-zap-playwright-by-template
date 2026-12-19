# Review: executor-zap, juice-shop-basket-authz-api

Biên bản review bước phụ `[4z]` (lần quét thụ động ZAP chính thức và xác minh cảnh báo) của feature juice-shop-basket-authz-api.

- **Ngày · Reviewer**: 2026-12-19 · qa-reviewer
- **Phiên bản soát**: 52ca13e + thay đổi chưa commit của bước 6, 7
- **Kết luận**: Đạt
- **Số phát hiện**: Nghiêm trọng 0, Lớn 0, Nhỏ 2, Nghi ngờ 1
- **Phạm vi · Nguồn đối chiếu**: `run-results/zap-baseline-20261219T161543Z/` (`run.json`, `report.json`, `zap-output.txt`, `zap.yaml`), `alerts.csv`, `triage.md` mục "Quét"; RoE, `security/zap/settings.json`, `security/zap/rules.tsv`

Lần quét đúng chế độ, đúng đích, ảnh đúng digest; mọi cảnh báo có dòng ở `alerts.csv`, hai cảnh báo Medium đã xác minh bằng request tái hiện.

## Phạm vi và cách kiểm (đã chạy / mở / đo những gì)

- `run.json`: `mode` baseline, `active` false, `draft` false, đích `http://127.0.0.1:3000`, quét qua `host.docker.internal:3000`, `imageDigest` khớp `settings.json` và RoE, 130 giây (dưới 5 phút), `exitCode` 0, `targetsFrom` `qa-targets.json`.
- Tự đếm cảnh báo trong `report.json`: 8 (Medium 2, Low 3, Informational 3), bằng số dòng của `alerts.csv`; mã luật, tên, số URL khớp.
- Kiểm lại ALR-001, ALR-002 bằng ba request qua `check-target.mjs`: `GET /` không có `Content-Security-Policy`; `/`, `/robots.txt`, `/rest/products/search?q=` trả `Access-Control-Allow-Origin: *` với `Origin` lạ.
- `rules.tsv`: không có dòng IGNORE, INFO, OUTOFSCOPE; mọi luật ở mức WARN mặc định.
- Quét chuỗi token (`eyJ`, `Bearer`) và đường dẫn máy trong thư mục kết quả: không có.

## Checklist (mục 5: mã CK, Đạt / Không đạt + bằng chứng)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| CK-SEC-01 | Đạt | `run.json` `roeApproved` 2026-12-19, `roeUntil` 2027-01-02 |
| CK-SEC-02 | Đạt | đích qua máy kiểm; tên host đổi chỉ sang bí danh của đích đã kiểm, giữ cổng |
| CK-SEC-06 | Đạt | quét thụ động trước test có chủ đích; không quét chủ động (RoE) |
| CK-SEC-07 | Đạt | 8/8 cảnh báo có kết luận; Medium 2/2 có bằng chứng tái hiện; không IGNORE |
| CK-SEC-11 | Nghi ngờ | xem D2 |
| CK-SEC-12 | Đạt | ảnh ZAP ghim digest; `run.json` có digest thật |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | Quy tắc 90022 "Application Error Disclosure" báo PASS dù danh sách URL của báo cáo chứa đường dẫn lấy từ stack trace; lỗi lộ stack trace do TC-011 tìm ra (BUG-04) | `zap-output.txt`, `report.json` | Nhỏ | Ghi âm tính giả ở `triage.md` và báo cáo hoàn tất (đã ghi) |

## B. Thiếu sót

Không có.

## C. Không nhất quán giữa các file

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | `alerts.csv` dùng hai giá trị `status` ngoài khuôn của kit: `spec-gap` (đúng nhưng không vi phạm SR) và `info` (mức thông tin) | `alerts.csv` ALR-001 → ALR-004, ALR-006 → ALR-008; khuôn `tooling-security-web-api.md` mục 5 | Nhỏ | Giữ, vì bốn giá trị của khuôn không có chỗ cho hai trường hợp này; nghĩa đã ghi ở `triage.md` mục "Quét" |

## D. Sai kỹ thuật / sai chuẩn

| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | Spider theo `robots.txt` mở vài file trong thư mục `/ftp` của ứng dụng, nơi có nội dung liên quan tới thử thách; đồ án không đọc nội dung đó nhưng máy quét có gửi request | danh sách URL trong `report.json` | Nhỏ | Lần quét sau thêm dòng OUTOFSCOPE cho `/ftp` (kèm lý do, người duyệt) nếu muốn tách hẳn khỏi khu vực đáp án (SEC-15) |
| D2 | Container ZAP chạy với mạng mặc định của Docker, `run-zap.mjs` không truyền cấu hình tắt kiểm tra cập nhật; chưa có bằng chứng ZAP không gọi ra ngoài trong lần quét | `run.json` `command`; `zap-output.txt` không ghi gì về cập nhật | Nghi ngờ | Kiểm bằng cách chạy lần quét thử với mạng chỉ tới đích, hoặc thêm cấu hình tắt kiểm tra cập nhật; ghi ở rủi ro còn lại |

## E. Đề xuất quy trình

Không có.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)

1. D2 (Nghi ngờ): ghi vào rủi ro còn lại của báo cáo hoàn tất.
2. A1, C1, D1 (Nhỏ): đã ghi ở `triage.md`.

## Xử lý sau review

| # | Xử lý | Ở đâu |
|---|---|---|
| A1 | Đã ghi | `triage.md` mục "Quét", `defects.md` BUG-04 |
| C1 | Giữ, giải thích nhãn | `triage.md` mục "Quét" |
| D1 | Ghi ở rủi ro còn lại; không đổi `rules.tsv` trong đợt này | `docs/test-completion-report-20261219.md` mục 6 |
| D2 | Ghi ở rủi ro còn lại | `docs/test-completion-report-20261219.md` mục 6 |
