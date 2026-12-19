# Checklist riêng của qa-reviewer cho kiểm thử bảo mật (checklist-security-web-api)

Họ checklist `CK-SEC` mà qa-reviewer đọc sau họ chung và họ của topic nền khi soát một feature bảo mật; mỗi mục trỏ quy tắc `SEC-nn`.

- **Họ**: `CK-SEC-01` → `CK-SEC-13`
- **Đọc sau**: họ chung ở agent qa-reviewer; họ `CK-SG`, `CK-EXEC`, `CK-API` của [checklist-web-api-playwright.md](checklist-web-api-playwright.md)
- **Dùng ở bước**: `[0a]` (RoE), `[1]`, `[2]`, `[3]`, `[4]`, `[4z]`, `[6]`, `[8]`
- **Quy tắc**: [rules-security-web-api.md](rules-security-web-api.md)

## Quy ước

- Mỗi mục một dòng `- [ ] **CK-SEC-nn** …`, mã theo luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9; mục bỏ giữ mã, thêm "(đã bỏ ở vX.Y, lý do)".
- Mức phát hiện theo [pipeline-principles-core.md](pipeline-principles-core.md) mục 4.2; mục gắn với quy tắc Bắt buộc mà không đạt là ít nhất Lớn.

## 1. Lệnh của reviewer ở topic này

| Việc | Lệnh | Ghi chú |
|---|---|---|
| Kiểm một URL có trong danh sách đích | `node scripts/check-target.mjs <url>` | Trước mọi request kiểm chứng (SEC-02) |
| Kiểm chứng một cảnh báo | Request tái hiện bằng script ra thư mục nháp, qua chặn đích | Không ghi vào `qa-runs/` (PW-39) |
| Chạy lại một TC bảo mật | `npx playwright test --project=api -g "<TC>" --reporter=json` ra thư mục nháp | Như topic nền |

## 2. Cho phép và phạm vi

- [ ] **CK-SEC-01** RoE đủ mục, có dòng `Duyệt RoE` và `Hạn RoE` còn hạn trước request bảo mật đầu tiên; mọi lần chạy (sổ `run.json`, `run-results/`) nằm trong đích, kỹ thuật và khung giờ của RoE (SEC-01)
- [ ] **CK-SEC-02** Mọi công cụ ngoài Playwright gọi `check-target` trước khi gửi; test đơn vị của máy kiểm đích có ca host lạ bị chặn; đích SSRF, webhook chỉ nội bộ; tên host đổi cho container chỉ là bí danh của đích đã kiểm (SEC-02)
- [ ] **CK-SEC-13** Mối đe doạ và mục WSTG ngoài phạm vi ghi `scope=out` kèm lý do (từ chối dịch vụ, mã hoá khi đích chỉ có `http`); mối đe doạ rủi ro cao có nhiều TC hơn (CK-PLAN-02 áp cho bảo mật)

## 3. Thiết kế và oracle (bước `[1]`, `[2]`, `[3]`)

- [ ] **CK-SEC-03** Ma trận phân quyền đủ trục, mọi ô có mong đợi từ `security-requirements.md` hoặc câu hỏi; số ô đã chạy trên tổng do script đếm; API1 / API3 / API5 gắn đúng loại (SEC-07)
- [ ] **CK-SEC-04** Mỗi TC bảo mật có lớp mã trả về và rò rỉ, lớp trạng thái đọc lại, đối chứng dương và ca hiệu chuẩn; lỗ hổng đã biết ở `known-vulns.ts` có loại và tham chiếu; phép dò rò rỉ dò cả biến dạng (SEC-06)
- [ ] **CK-SEC-05** Mỗi payload ở `payloads.md` có nguồn chính thức (mã WSTG hay trang, URL, ngày đọc), lành tính, không lệnh ghi / xoá hay lệnh hệ điều hành (SEC-03)
- [ ] **CK-SEC-08** Mỗi điều kiện test và bug có mã chuẩn kèm phiên bản (`WSTG-…` v4.2, `APIn:2023`), khớp định nghĩa chứ không chỉ đúng hình thức; với ứng dụng huấn luyện, bằng chứng là thao tác hộp đen, không đọc mã nguồn hay lời giải (SEC-10, SEC-15)

## 4. Quét và chạy (bước `[4]`, `[4z]`)

- [ ] **CK-SEC-06** Thứ tự thụ động → có chủ đích → chủ động; quét chủ động có RoE cho phép và giới hạn thời gian; thử giới hạn, vét cạn có bộ đếm và số lần nhỏ (SEC-04, SEC-13)
- [ ] **CK-SEC-07** Mỗi cảnh báo `ALR-nnn` có kết luận và bằng chứng tái hiện trước HITL #3; mỗi dòng IGNORE / INFO của `rules.tsv` có lý do và người duyệt; không IGNORE cả nhóm (SEC-05)
- [ ] **CK-SEC-11** Công cụ quét không gửi dữ liệu ra ngoài; dịch vụ ngoài chỉ khi RoE cho phép (SEC-11)
- [ ] **CK-SEC-12** Ảnh của hệ thống được test và của ZAP ghim digest; `run.json` có digest thật; container dựng lại sau quét chủ động hay test ghi dữ liệu (SEC-12)

## 5. Bằng chứng và bug (bước `[6]`, `[8]`)

- [ ] **CK-SEC-09** Bằng chứng, log, báo cáo máy quét che token, cookie, mật khẩu và giá trị suy ra; không tải dữ liệu hàng loạt; phát hiện của sản phẩm thật chưa lên repo công khai (SEC-08)
- [ ] **CK-SEC-10** Severity theo C-16, không hạ vì là ứng dụng huấn luyện; vector CVSS v4.0 (nếu có) ghi rõ nhóm chỉ số, không dùng để suy severity (SEC-09)

## Nguồn

- Họ `CK-SEC` theo hướng dẫn QA v0.2 mục 3.5 (13 mục, giữ số tạm làm số chính thức; quy tắc trỏ theo mã chính thức của [rules-security-web-api.md](rules-security-web-api.md)); tên họ theo G-13 ([doc-standard-core.md](doc-standard-core.md) mục 9).
- Hướng dẫn PM v0.2 mục 2.1 đề xuất ba họ `CK-SCOPE`, `CK-SECTC`, `CK-ZAP`; kit dùng một họ `CK-SEC` chia theo mục để không tạo ba họ cho 13 mục.
