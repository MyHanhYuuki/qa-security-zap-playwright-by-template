# Phiếu môi trường của đồ án kiểm thử bảo mật web và API (setup-env-security-web-api)

Phiếu người dùng điền trước khi mở đồ án kiểm thử bảo mật web / API, và việc AI làm sau đó.

- **Ai điền**: AI điền trước từ `intake.md`, chủ đồ án xác nhận trước bước 0
- **Ô bắt buộc**: cột "Bắt buộc" ghi Có; ô trống thì AI hỏi, gom một lần (C-19)
- **Bí mật**: chỉ ghi tên biến, giá trị ở `.env` (C-39), không bắt buộc
- **Danh sách kiểm**: CK-KICKOFF-01 → 06 ([kickoff-checklist-core.md](kickoff-checklist-core.md) mục 1); RoE theo SEC-01

## Cách điền

- Giá trị đọc được từ tài liệu đã có ở mục "Nháp setup-env" của `qa-runs/<feature>/intake.md`; chỉ hỏi ô còn `Thiếu`.
- Cột **Ví dụ (OWASP Juice Shop)** là giá trị của hệ thống được dùng khi viết topic: Juice Shop bản 20.5.0 chạy cục bộ bằng Docker; không chép sang đồ án mới nếu hệ thống khác.
- Topic có tác động lên đích: đích mặc định chỉ là địa chỉ cục bộ (`127.0.0.1`, `localhost`, tên dịch vụ Docker); đích khác cần văn bản cho phép của chủ hệ thống ở RoE (C-47, SEC-01).

## 1. Hệ thống được test

| Ô | Giá trị | Bắt buộc | Ví dụ (OWASP Juice Shop) | Dùng ở đâu |
|---|---|---|---|---|
| Tên, phiên bản của hệ thống được test | | Có | OWASP Juice Shop 20.5.0 | RoE, kế hoạch test, báo cáo |
| Bản công khai để tham khảo: trang dự án và repo nguồn, cho người đọc tài liệu | | Có | Trang dự án https://owasp.org/www-project-juice-shop/ ; repo nguồn https://github.com/juice-shop/juice-shop (giấy phép MIT) | README, kế hoạch test, báo cáo ([doc-standard-core.md](doc-standard-core.md) mục 15 quy tắc 6); chỉ để đọc, không gửi request kiểm thử |
| Môi trường chạy test: đích cục bộ `scheme://host:cổng` và lý do khác bản công khai | | Có | `http://127.0.0.1:3000`; lý do: ứng dụng tự mô tả là không an toàn, bản demo công khai không dành cho tấn công, một máy chủ chỉ cho một người dùng, dữ liệu đặt lại khi khởi động lại container | `qa-targets.json`, RoE mục 1 |
| Danh sách đích được phép: mỗi đích `scheme://host:cổng`, kèm vai trò; bên thứ ba, bản demo công khai ghi "không" | | Có | `http://127.0.0.1:3000` (web và API); bên thứ ba: không | `qa-targets.json` (có commit), RoE mục 1; máy kiểm đích ([tooling-security-web-api.md](tooling-security-web-api.md) mục 4) |
| Bí danh loopback: `localhost`, `127.0.0.1`, `::1` cùng cổng là một đích | | Có | Có | `loopbackAliases` của `qa-targets.json` |
| Ảnh Docker và digest của hệ thống được test | | Có | `bkimminich/juice-shop@sha256:<digest đọc bằng docker image inspect>` | RoE mục 1; lệnh dựng lại (SEC-12) |
| Lệnh chạy cục bộ, cổng chỉ mở trên `127.0.0.1` | | Có | `docker run -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop@sha256:<digest>` | bước 0; dựng lại sau đợt tấn công |
| Cách công cụ trong container tới đích cục bộ | | Có | Bí danh host của Docker `host.docker.internal`, giữ cổng; hoặc mạng container của hệ thống được test | `security/zap/settings.json` (`network`) |
| Tài liệu API máy đọc (OpenAPI) trên đích được phép | | Không | Juice Shop có trang Swagger UI `/api-docs` (lần chạy thử), không có URL tài liệu OpenAPI riêng để ZAP nhập: quét API ghi `scope=out`, test API viết tay | `run-zap.mjs --mode=api --api-def` |
| Endpoint sức khỏe / trang seed | | Có | Trang chủ `/` trả 200 | `tests/seed.spec.ts`; điều kiện vào bước 4 |
| Thuộc tính test id của web (`data-testid`, `data-test`…; "không có" khi hệ thống không dùng) | | Có (khi test qua giao diện) | Không có: trang chủ không có phần tử mang `data-testid` (smoke thứ hai của seed fail ở lần chạy thử của kit) | `testIdAttribute` của `playwright.config.ts`; smoke thứ hai của `tests/seed.spec.ts` (PW-12) |
| Ứng dụng huấn luyện (cố ý có lỗ hổng) hay sản phẩm thật | | Có | Ứng dụng huấn luyện | SEC-15; công bố phát hiện (SEC-08); repo (C-41) |

## 2. RoE và phạm vi

| Ô | Giá trị | Bắt buộc | Ví dụ (OWASP Juice Shop) | Dùng ở đâu |
|---|---|---|---|---|
| Người có quyền cho phép (chủ hệ thống) | | Có | Chủ đồ án (hệ thống chạy trên máy của chủ đồ án) | RoE dòng `Duyệt RoE` |
| Hạn RoE | | Có | Hết đợt test, tối đa 30 ngày | RoE dòng `Hạn RoE`; `run-zap.mjs` |
| Quét chủ động có được phép không, khung giờ | | Có | Được phép trên `127.0.0.1:3000`, giờ làm việc, tối đa 10 phút một lần | RoE mục 3, 4 (SEC-04) |
| Kỹ thuật cấm thêm ngoài danh sách mặc định của khung RoE | | Không | Không có | RoE mục 2 |
| Chuẩn và mục trong phạm vi: nhóm WSTG v4.2, mã `APIn:2023` | | Có | WSTG v4.2 mục 4.4 Authentication, 4.5 Authorization, 4.6 Session Management, 4.7 Input Validation, 4.8 Error Handling; `API1:2023` → `API5:2023`, `API8:2023` | kế hoạch test, `viewpoint.csv` (SEC-10) |
| Ngoài phạm vi và lý do | | Có | Từ chối dịch vụ; hạ tầng, mạng; mã hoá đường truyền (đích chỉ có `http`); thử thách cần đọc mã nguồn | `viewpoint.csv` dòng `scope=out` |
| Feature đầu tiên → tên feature `<hệ thống>-<nhóm chức năng>`, hậu tố `-api` khi chỉ qua API | | Có | `juice-shop-basket-authz-api` | `qa-runs/<feature>/`, tên spec ([pipeline-security-web-api.md](pipeline-security-web-api.md) mục 7) |

## 3. Tài khoản, bí mật, giới hạn

| Ô | Giá trị | Bắt buộc | Ví dụ (OWASP Juice Shop) | Dùng ở đâu |
|---|---|---|---|---|
| Tài khoản test theo vai: ít nhất 2 cùng vai, 1 vai khác, 1 quản trị nếu có | | Có | Tự tạo mỗi lần chạy qua đăng ký (2 khách hàng); quản trị: không dùng tài khoản có sẵn của ứng dụng | ma trận phân quyền (SEC-07); fixture |
| Tên biến môi trường chứa mật khẩu / token (khi có tài khoản cố định) | | Không | Không có (tài khoản tự tạo) | `.env.example`, `.env` |
| Ngưỡng số lần thử cho kiểm giới hạn, khoá tài khoản | | Có | Ngưỡng của yêu cầu + 2 | RoE mục 4 (SEC-13) |
| Ngân sách request của khám phá (bước 1) | | Có | 300 | `explorationBudget` của `qa-targets.json` |
| Giới hạn của lần chạy chính thức | | Có | Không giới hạn số request trên đích loopback, tốc độ theo RoE | phiếu HITL #0 |

## 4. Người, repo, công cụ

| Ô | Giá trị | Bắt buộc | Ví dụ (OWASP Juice Shop) | Dùng ở đâu |
|---|---|---|---|---|
| Chủ đồ án; người duyệt HITL #0 → #3 và commit / push | | Có | Chủ đồ án | [pipeline-security-web-api.md](pipeline-security-web-api.md) mục 5.1 |
| Repo đích; công khai hay riêng tư | | Có | Riêng tư khi hệ thống thật; ứng dụng huấn luyện được công khai | C-41, SEC-08 |
| Tác giả commit | | Có | Một tác giả cố định, email noreply của GitHub | `CLAUDE.md` của đồ án (C-37) |
| Ảnh và digest của ZAP | | Có | `ghcr.io/zaproxy/zaproxy:stable@sha256:<digest>` (ZAP, giấy phép Apache-2.0) | `security/zap/settings.json` (SEC-12) |
| Công cụ quét bí mật trước commit (cài thêm phải hỏi, C-44) | | Có | Gitleaks, hoặc chưa cài: ghi rủi ro | SEC-14 |
| Hệ điều hành, Docker (Docker Desktop hay Docker Engine) | | Có | Windows, Docker Desktop | bí danh host (`host.docker.internal`) |

## 5. Sau khi phiếu điền xong

AI làm theo thứ tự, báo tiến độ sau mỗi mốc (C-27). Trước mục này: tiếp nhận `[0a]` và HITL #0 (gồm RoE) đã chốt.

1. Kiểm phiếu: mọi ô Bắt buộc có giá trị, không chứa mật khẩu hay token (CK-KICKOFF-02, 03); RoE có dòng duyệt và hạn (SEC-01).
2. Copy kit (`kickoff-copy.mjs --topic=security-web-api`), kiểm bản copy (CK-KICKOFF-07 → 10).
3. Bước 0 theo [pipeline-security-web-api.md](pipeline-security-web-api.md) mục 4 (thẻ "Bước 0") và [tooling-security-web-api.md](tooling-security-web-api.md) mục 6.
4. `CLAUDE.md`, `docs/ai-log.md`, kế hoạch test (hai dòng hệ thống được test: bản công khai để tham khảo, môi trường chạy test), `security-requirements.md`, requirement của feature đầu (CK-KICKOFF-12 → 17).

## Nguồn

- Khung theo `setup-env-web-api-playwright.md` của topic nền; mục RoE, tài khoản theo vai, ảnh và digest theo hướng dẫn PM v0.2 mục 2.1 (e), hướng dẫn QA v0.2 mục 3.1 (bản lưu ở `reviews/`, chỉ ở kit).
- Hai dòng hệ thống được test: [doc-standard-core.md](doc-standard-core.md) mục 15 quy tắc 6 (W bài học 16).
- Ví dụ Juice Shop: trang dự án, repo nguồn (MIT), hướng dẫn chính thức "Running OWASP Juice Shop"; ZAP: tài liệu Docker, giấy phép Apache-2.0 (đọc 2026-12-19, [sources-core.md](sources-core.md) mục 2.9); bản 20.5.0 đọc ở lần chạy thử của topic.
