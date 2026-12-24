# Kiểm thử bảo mật phân quyền API giỏ hàng OWASP Juice Shop (Playwright, ZAP)

Đồ án kiểm thử bảo mật động một tính năng, phân quyền API giỏ hàng và đơn hàng của OWASP Juice Shop, bằng Playwright và ZAP, dựng từ mẫu qa-agent-kit topic `security-web-api`.

- **Hệ thống được test**: OWASP Juice Shop 20.5.0, chạy cục bộ bằng Docker
- **Phạm vi**: 9 endpoint giỏ hàng, mục giỏ, thanh toán và đơn hàng; 8 AC, 12 test case; một lần quét thụ động ZAP toàn ứng dụng
- **Kết quả**: 6 Passed, 6 Failed do 4 bug phân quyền (2 Critical, 1 High, 1 Medium); 8 cảnh báo máy quét, không High
- **Công cụ**: Playwright Test, TypeScript, Node.js, ZAP trong Docker
- **Phiên bản kit**: qa-agent-kit v0.2.0-dev+494ad2f (nhãn do `kickoff-copy.mjs` in khi dựng đồ án), bản trước khi đưa các bài học của đồ án này về kit
- **Cập nhật**: 2026-12-19

## Summary (English)

- **System under test**: OWASP Juice Shop 20.5.0, run locally with Docker, image pinned by digest
- **Scope**: authorization of the basket and order API: 9 endpoints for basket, basket items, checkout and orders; 8 AC, 12 test cases; one ZAP passive scan of the whole application
- **Outcome**: 6 Passed, 6 Failed due to 4 authorization bugs (2 Critical, 1 High, 1 Medium); 8 scanner alerts, none High
- **Approach**: black-box dynamic security testing with Playwright and ZAP; the test basis is nine security requirements (`SR-01` → `SR-09`) mapped to OWASP API Security Top 10 2023 and OWASP WSTG v4.2; each test checks the status code and leaked data, the state re-read by the owner, and a positive control
- **How to run**: section [Cách chạy](#cách-chạy) (in Vietnamese)
- **Documents**: [test completion report](docs/test-completion-report-20261219.md), [test plan](docs/ke-hoach-kiem-thu.md), [bug reports](qa-runs/juice-shop-basket-authz-api/defects.md), [traceability matrix](qa-runs/juice-shop-basket-authz-api/rtm.md)

## Tóm tắt

Đồ án chạy trọn quy trình kiểm thử bảo mật trên một tính năng: tiếp nhận và quy tắc tham gia (RoE, phạm vi được phép), mô hình đe doạ, câu yêu cầu bảo mật, ma trận phân quyền, test tự động, quét thụ động, phân loại kết quả, bug report, ma trận truy vết và báo cáo hoàn tất.

Juice Shop không có đặc tả, nên test basis là chín câu yêu cầu bảo mật (`SR-01` → `SR-09`) do đồ án viết và người duyệt chốt, mỗi câu gắn mã OWASP API Security Top 10 2023 (`API1:2023`, `API3:2023`, `API5:2023`) và OWASP WSTG v4.2. Test kiểm hộp đen: không đọc mã nguồn hay lời giải của ứng dụng.

Mỗi test có ba lớp kiểm: mã trả về và dữ liệu rò rỉ, trạng thái đọc lại bằng chủ sở hữu, và một đối chứng dương để chắc 401 / 403 không đến từ đường dẫn sai.

## Hệ thống được test

- **OWASP Juice Shop**: cửa hàng nước ép do OWASP phát triển, cố ý chứa lỗ hổng để luyện tập và thử công cụ bảo mật.
- **Bản công khai để tham khảo**: trang dự án https://owasp.org/www-project-juice-shop/ ; mã nguồn https://github.com/juice-shop/juice-shop (giấy phép MIT).
- **Nơi chạy test**: container Docker trên máy cục bộ, http://127.0.0.1:3000, ảnh ghim digest. Mọi công cụ chỉ gửi request tới đích trong `qa-targets.json`.

| | Bản công khai | Bản chạy test |
|---|---|---|
| Địa chỉ | Trang dự án và repo nguồn ở trên | http://127.0.0.1:3000 |
| Người dựng và vận hành | OWASP | Người chạy đồ án, từ ảnh Docker chính thức `bkimminich/juice-shop` |
| Phiên bản | Bản phát hành mới nhất | 20.5.0, digest `sha256:c8288fd8…abeef0d` |
| Vai trò trong đồ án | Để người đọc tìm hiểu và tự dựng | Nơi chạy toàn bộ test, quét và thu bằng chứng |

Lý do không chạy test trên một bản dựng công khai:

1. Ứng dụng cố ý không an toàn; test phân quyền và quét bảo mật chỉ được gửi tới hệ thống mà người chạy có quyền (RoE: `security/rules-of-engagement.md`).
2. Test có ghi dữ liệu (tạo tài khoản, sửa giỏ, thanh toán); một máy chủ Juice Shop phục vụ một người dùng, dữ liệu dùng chung làm kết quả không lặp lại được.
3. Dựng lại container đưa dữ liệu về trạng thái ban đầu trước mỗi lần chạy.

Chi tiết: `docs/he-thong-duoc-test.md`.

## Phạm vi

**Trong phạm vi**

- Phân quyền theo đối tượng (`API1:2023`): đọc, thêm, sửa, xoá mục giỏ; thanh toán giỏ; lịch sử đơn.
- Phân quyền theo thuộc tính (`API3:2023`): đổi `BasketId` khi sửa mục giỏ.
- Phân quyền theo chức năng (`API5:2023`): khách hàng gọi chức năng quản lý đơn.
- Request không token, token bị sửa chữ ký.
- Quét thụ động ZAP baseline toàn ứng dụng.

**Ngoài phạm vi**

- Quét chủ động, từ chối dịch vụ, giới hạn tốc độ.
- Vai quản trị, kế toán dùng chức năng của mình (không có tài khoản; không dùng tài khoản có sẵn của ứng dụng).
- Xác thực, mã giảm giá, ví, thẻ, địa chỉ, mã hoá đường truyền.

Kiểm vai quản trị, kế toán và quét chủ động ngắn là hai hạng mục dự kiến cho đợt sau, kèm điều kiện và ước lượng: báo cáo hoàn tất, mục 9 "Cải tiến trong tương lai".

## Kết quả

Lần chạy chính thức làm gốc ma trận truy vết: `run-20261219-162657` (2026-12-19), 11 test tự động; cộng một lần quét thụ động chính thức.

| Chỉ số | Giá trị |
|---|---|
| Test case | 12 (11 tự động, 1 quét) |
| Passed | 6 |
| Failed | 6, đều do bug đã duyệt |
| Bug mới ngoài danh sách | 0 |
| AC đạt | 4/8 |
| Ô ma trận phân quyền đã chạy | 21/21 trong phạm vi |

| Bug | Nội dung | Mã chuẩn | Severity |
|---|---|---|---|
| BUG-01 | Khách hàng đọc được giỏ và mục giỏ của khách hàng khác | API1:2023, WSTG-ATHZ-04 | High |
| BUG-02 | Khách hàng sửa số lượng và xoá được mục giỏ của khách hàng khác | API1:2023, WSTG-ATHZ-04 | Critical |
| BUG-03 | Khách hàng thanh toán được giỏ của khách hàng khác; đơn ghi cho người gọi | API1:2023, WSTG-ATHZ-04 | Critical |
| BUG-04 | `GET /rest/order-history` không token trả 500 kèm stack trace của server | WSTG-ERRH-01 | Medium |

- Phần đúng: thêm mục vào giỏ người khác, chuyển mục bằng thuộc tính `BasketId`, lịch sử đơn, hai chức năng quản lý đơn đều bị từ chối đúng.
- Quét thụ động: 8 cảnh báo (CSP thiếu, CORS `*`, COOP, COEP thiếu, và cảnh báo thông tin), đều đã xác minh và ghi kết luận ở `alerts.csv`; không cảnh báo nào thành bug vì không vi phạm câu yêu cầu bảo mật của tính năng; đề xuất cải thiện ở `improvements.md`.
- BUG-04 do test có chủ đích tìm ra; quy tắc "Application Error Disclosure" của quét thụ động báo đạt dù có trang lỗi lộ stack trace.
- Juice Shop không có đội sửa, nên bug giữ trạng thái `Deferred`.

**Tiêu chí kết thúc** (`docs/ke-hoach-kiem-thu.md` mục 7): nhóm quy trình đạt. Các quyết định ở cổng duyệt HITL #0 → #3 đưa ra theo ủy quyền đã được xác nhận ngày 2026-12-22 (`q-and-a.md`, mục "Căn cứ xác nhận").

Chi tiết: `docs/test-completion-report-20261219.md`; `qa-runs/juice-shop-basket-authz-api/triage.md`, `defects.md`, `rtm.md`.

## Cách chạy

**Yêu cầu**: Node.js, Docker, Git.

1. Chạy Juice Shop cục bộ, cổng chỉ mở trên 127.0.0.1:

   ```bash
   docker run -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop:latest
   docker image inspect bkimminich/juice-shop:latest --format "{{index .RepoDigests 0}}"
   ```

   Digest phải khớp `security/rules-of-engagement.md`; khác thì tag `latest` đã đổi.

2. Cài gói và kiểm môi trường:

   ```bash
   npm ci
   npx playwright install chromium
   npm run typecheck && npm run lint && npm run test:unit && npm run test:smoke
   ```

3. Quét thụ động (cần ảnh `ghcr.io/zaproxy/zaproxy:stable` đúng digest ở `security/zap/settings.json`; RoE phải còn hạn):

   ```bash
   node scripts/run-zap.mjs --mode=baseline --feature=juice-shop-basket-authz-api
   ```

4. Lần chạy chính thức của test, rồi dựng lại container vì test có ghi dữ liệu:

   ```bash
   npm run test:run -- juice-shop-basket-authz-api --official --include-full
   docker rm -f juice-shop
   ```

   - Không cần tài khoản hay mật khẩu: mỗi test tự đăng ký hai khách hàng với email miền `example.test`.
   - Test giới nhịp 10 request mỗi giây và dừng khi quá 300 request (RoE).
   - Cờ `--include-full` để lần chạy được tính là lần chạy đầy đủ cho ma trận truy vết.

5. Sinh lại ma trận truy vết và kiểm tài liệu:

   ```bash
   npm run rtm -- juice-shop-basket-authz-api
   npm run check:docs -- juice-shop-basket-authz-api
   ```

Kết quả chạy ghi vào `qa-runs/juice-shop-basket-authz-api/run-results/`.

### Kiểm tra tự động (CI)

Workflow `.github/workflows/checks.yml` chạy ở mỗi lần push lên `main` và mỗi pull request.

- **Kiểm**: `typecheck`, `lint`, `test:unit`, `check:docs`; `rtm` dựng lại từ kết quả lần chạy chính thức đã commit và phải khớp bản trong `qa-runs/`.
- **Không kiểm**: test tới Juice Shop; kết quả đó là của lần chạy chính thức cục bộ.
- **Bảng tóm tắt**: lấy từ kết quả thật của từng bước.

## Bản đồ repo

| Đường dẫn | Nội dung |
|---|---|
| `docs/he-thong-duoc-test.md` | Hệ thống được test, nguồn, lý do chạy cục bộ, cách dựng lại, giấy phép |
| `docs/ke-hoach-kiem-thu.md` | Kế hoạch kiểm thử: rủi ro, cách tiếp cận, tiêu chí, giới hạn tác động |
| `docs/test-completion-report-20261219.md` | Báo cáo hoàn tất: kết quả, bảng phủ chuẩn, rủi ro còn lại |
| `docs/ai-log.md` | Nhật ký dùng AI |
| `docs/qa-kit/` | Tài liệu của qa-agent-kit: luật, pipeline, mẫu, bài học |
| `security/rules-of-engagement.md` | Quy tắc tham gia: đích, kỹ thuật, khung giờ, giới hạn, hạn |
| `security/zap/` | Cấu hình ZAP (ảnh ghim digest) và luật cảnh báo |
| `qa-runs/juice-shop-basket-authz-api/intake.md` | Biên bản tiếp nhận, đích được phép |
| `qa-runs/juice-shop-basket-authz-api/security-requirements.md` | Câu yêu cầu bảo mật SR-01 → SR-09 |
| `qa-runs/juice-shop-basket-authz-api/requirement/requirement.md` | Ticket mô phỏng, 8 AC |
| `qa-runs/juice-shop-basket-authz-api/spec-review.md` | Mô hình đe doạ, khám phá, quan sát |
| `qa-runs/juice-shop-basket-authz-api/q-and-a.md` | Câu hỏi, quyết định, bảng "Cổng ủy quyền" |
| `qa-runs/juice-shop-basket-authz-api/viewpoint.csv`, `test-cases.csv` | Viewpoint và 12 test case |
| `qa-runs/juice-shop-basket-authz-api/authz-matrix.csv` | Ma trận phân quyền 22 ô |
| `qa-runs/juice-shop-basket-authz-api/payloads.md` | Payload kèm nguồn OWASP |
| `qa-runs/juice-shop-basket-authz-api/triage.md` | Phân loại kết quả, quyết định HITL #3 |
| `qa-runs/juice-shop-basket-authz-api/alerts.csv`, `improvements.md` | Cảnh báo máy quét và kết luận; đề xuất cải thiện |
| `qa-runs/juice-shop-basket-authz-api/defects.md` | Bug report BUG-01 → BUG-04 |
| `qa-runs/juice-shop-basket-authz-api/rtm.md` | Ma trận truy vết (sinh tự động) |
| `qa-runs/juice-shop-basket-authz-api/reviews/` | Biên bản review từng bước |
| `tests/specs/` | Test Playwright của tính năng |
| `tests/security/known-vulns.ts` | Lỗ hổng đã duyệt, đóng bằng cổng "fail như dự kiến" |
| `scripts/` | Máy kiểm đích, chạy ZAP, chạy chính thức, RTM, kiểm tài liệu |
| `qa-targets.json` | Danh sách đích được phép |

## Giấy phép

OWASP Juice Shop phát hành theo giấy phép MIT; ZAP theo giấy phép Apache-2.0. Repo này không chứa mã nguồn hay ảnh Docker của hai dự án đó; người chạy kéo ảnh chính thức theo lệnh ở trên.

## Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 2026-12-19 | Tạo README của đồ án |
| 2026-12-20 | Phạm vi: trỏ tới mục "Cải tiến trong tương lai" của báo cáo hoàn tất |
| 2026-12-22 | Tiêu chí kết thúc: các cổng HITL đã được xác nhận, nhóm quy trình đạt |
| 2026-12-22 | Thêm mục "Kiểm tra tự động (CI)" |
| 2026-12-24 | Thêm mục Summary (English) |
