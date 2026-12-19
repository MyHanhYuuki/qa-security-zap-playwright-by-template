# Tiếp nhận yêu cầu test: juice-shop-basket-authz-api

Biên bản tiếp nhận yêu cầu kiểm thử bảo mật phân quyền API giỏ hàng và đơn hàng của OWASP Juice Shop chạy cục bộ: nguồn, phạm vi, đích được phép, quy tắc tham gia (RoE) và quyết định ở HITL #0.

- **Người yêu cầu**: chủ đồ án, 2026-12-19
- **Topic**: security-web-api (lý do ở mục 3)
- **Trạng thái**: đã chốt
- **Chốt HITL #0**: ủy quyền cho orchestrator, xem bảng Cổng ủy quyền của q-and-a.md

## 1. Yêu cầu nguyên văn

Yêu cầu gốc viết bằng tiếng Anh; trích các câu xác định phạm vi:

> System under test: OWASP Juice Shop v20.5.0, running locally at http://127.0.0.1:3000 (Docker container `juice-shop`, image bkimminich/juice-shop:latest).
> One feature: authorization of the basket/order API (OWASP API1 BOLA, API3, API5 function-level). Add a passive ZAP baseline scan of the app. Allow a short active scan only if the RoE allows it and it targets local only.
> Accounts: register your own test users through the app's API at test time. Do not depend on known default passwords in files.
> Request budget: keep exploration small. Run any limit or brute-force test with a few attempts only; no DoS.
> Keep the RoE tight: target 127.0.0.1:3000 only, passive scan by default, a time box, and request limits.

## 2. Nguồn đã kiểm kê

| File / link | Loại | Ngày sửa | Liên quan | Mức đọc | Lý do |
|---|---|---|---|---|---|
| Lời yêu cầu (mục 1) | yêu cầu | 2026-12-19 | đích, phạm vi, tài khoản, giới hạn | đọc | nguồn chính, ưu tiên cao nhất |
| https://owasp.org/www-project-juice-shop/ | trang dự án (README) | không ghi | mô tả hệ thống, giấy phép | lướt | chỉ để ghi bản công khai cho người đọc; không gửi request kiểm thử |
| https://github.com/juice-shop/juice-shop | repo nguồn (MIT) | không ghi | phiên bản, cách chạy Docker | bỏ phần mã nguồn | kiểm hộp đen: không đọc mã nguồn, lời giải (SEC-15) |
| OWASP API Security Top 10 2023 (https://owasp.org/API-Security/editions/2023/en/0x11-t10/) | chuẩn | 2023 | API1, API3, API5 | đọc mục liên quan | mã chuẩn trong phạm vi (SEC-10) |
| OWASP WSTG v4.2 (https://owasp.org/www-project-web-security-testing-guide/v42/) | chuẩn | 2020 | WSTG-ATHZ-02, WSTG-ATHZ-04 | đọc mục liên quan | phương pháp thử phân quyền |
| `docs/qa-kit/setup-env-security-web-api.md` (kit) | phiếu môi trường | kit v0.2.0-dev | ví dụ Juice Shop | đọc | giá trị mặc định đề xuất cho các ô setup-env |

Không có đặc tả, ticket hay tài liệu API của sản phẩm: Juice Shop là ứng dụng huấn luyện cố ý có lỗ hổng, test basis là `security-requirements.md` do đồ án viết và duyệt ở HITL #1 (SEC-15).

## 3. Tóm tắt

| Ô | Giá trị | Nguồn | Trạng thái |
|---|---|---|---|
| Feature | juice-shop-basket-authz-api | lời yêu cầu (tên ví dụ); `pipeline-security-web-api.md` mục 7 | Xác nhận |
| Topic | security-web-api; lý do: kiểm thử bảo mật động (DAST) của web và REST API cục bộ, công cụ Playwright và ZAP | lời yêu cầu | Xác nhận |
| Công cụ | Playwright Test (TypeScript) cho test phân quyền qua API; ZAP trong Docker cho quét thụ động | lời yêu cầu; `tooling-security-web-api.md` mục 1 | Xác nhận |
| Bản công khai để tham khảo | Trang dự án https://owasp.org/www-project-juice-shop/ ; repo nguồn https://github.com/juice-shop/juice-shop (giấy phép MIT) | lời yêu cầu | Xác nhận |
| Môi trường chạy test | http://127.0.0.1:3000; loại test; riêng, một người dùng; lý do khác bản công khai: ứng dụng tự mô tả là không an toàn, test có ghi dữ liệu và quét, dữ liệu đặt lại khi dựng lại container | lời yêu cầu; Q4 | Xác nhận |
| Tài khoản | tự đăng ký qua API mỗi lần chạy: khách hàng A, khách hàng B; không dùng tài khoản có sẵn của ứng dụng; không có biến bí mật | lời yêu cầu; Q2 | Xác nhận |

## 4. Nguồn spec

| Spec | Ở đâu | Định dạng, hệ thống | Cách đọc đề xuất | Người dùng đồng ý |
|---|---|---|---|---|
| Không có đặc tả sản phẩm | – | – | Đồ án viết `security-requirements.md`, duyệt ở HITL #1 (SEC-15) | có, 2026-12-19 (ủy quyền) |
| Endpoint của giỏ hàng, đơn hàng | Quan sát lưu lượng của giao diện khi khám phá hợp lệ (bước 1) | HTTP | Khám phá trong ngân sách, không payload | có, 2026-12-19 (ủy quyền) |

## 5. Phạm vi

| Trong / ngoài | Mục | Nguồn |
|---|---|---|
| Trong | Phân quyền theo đối tượng của giỏ hàng, mục giỏ hàng, thanh toán và lịch sử đơn hàng (`API1:2023`) | lời yêu cầu |
| Trong | Phân quyền theo thuộc tính khi tạo, sửa mục giỏ hàng (`API3:2023`) | lời yêu cầu |
| Trong | Phân quyền theo chức năng: khách hàng gọi chức năng đơn hàng của vai khác (`API5:2023`) | lời yêu cầu |
| Trong | Quét thụ động ZAP baseline của ứng dụng | lời yêu cầu |
| Ngoài | Quét chủ động (RoE không cho ở đợt này; Q1) | lời yêu cầu ("only if the RoE allows it"); Q1 |
| Ngoài | Đăng nhập, đăng ký, quản lý người dùng ngoài phần tạo tài khoản test; các thử thách khác của ứng dụng | lời yêu cầu ("one feature") |
| Ngoài | Từ chối dịch vụ, tải lớn, vét cạn, hạ tầng, mạng, mã hoá đường truyền (đích chỉ có `http`) | lời yêu cầu; RoE mục 2 |

## 6. Đích được phép

| Đích (scheme://host:cổng) | Vai trò | Được tác động | Bằng chứng cho phép |
|---|---|---|---|
| http://127.0.0.1:3000 | đích test (web và API) | có | lời yêu cầu; HITL #0 ủy quyền, 2026-12-19 |
| https://owasp.org, https://github.com | trang tham khảo (bên thứ ba) | không | chỉ để người đọc mở; không gửi request kiểm thử |

- Bí danh loopback: `localhost`, `127.0.0.1`, `::1` cùng cổng 3000 là một đích: có (Q4).
- Ngân sách request khám phá: 150 request cho cả bước 1 (Q5).
- Giới hạn request của lần chạy chính thức: tối đa 300 request mỗi lần chạy Playwright, tốc độ tối đa 10 request mỗi giây; thử giới hạn hay vét cạn tối đa 5 lần (Q5; RoE mục 4).

## 7. Ghi chú của người yêu cầu

| Mã | Nguyên văn | Loại | Kiểm ở đâu |
|---|---|---|---|
| RN-01 | "Register your own test users through the app's API at test time. Do not depend on known default passwords in files." | ràng buộc | fixture tạo tài khoản; review script-gen |
| RN-02 | "Keep exploration small. Run any limit or brute-force test with a few attempts only; no DoS." | ràng buộc | trước mỗi lần chạy; bộ đếm request |
| RN-03 | "Allow a short active scan only if the RoE allows it and it targets local only." | phạm vi | RoE dòng "Quét chủ động"; `run-zap.mjs` |
| RN-04 | "Restore a clean target after any write tests or active steps." | ràng buộc | sau bước 1, sau mỗi lần chạy ghi dữ liệu (SEC-12) |
| RN-05 | "Mask secrets and tokens in evidence." | ràng buộc | review bằng chứng (SEC-08) |

## 8. Xung đột

| Chủ đề | Nguồn 1 (file + mục, ngày) | Nguồn 2 (file + mục, ngày) | Giá trị tạm chọn | Câu hỏi | Blocking |
|---|---|---|---|---|---|
| Ảnh Docker của hệ thống | Lời yêu cầu: tag `latest` | SEC-12: ảnh ghim digest | Ghim digest của ảnh đang chạy, ghi ở RoE | Q3 | không |

## 9. Giả định, rủi ro sơ bộ

- **Giả định**: phiên bản đang chạy là 20.5.0 như lời yêu cầu; đã xác nhận ngày 2026-12-19 qua endpoint phiên bản công khai của ứng dụng (`/rest/admin/application-version` trả `20.5.0`, ghi ở `docs/he-thong-duoc-test.md`).
- **Rủi ro sản phẩm**: lộ, sửa giỏ hàng và đơn hàng của người khác; khách hàng gọi được chức năng của vai quản lý đơn.
- **Rủi ro dự án**: AI có kiến thức sẵn về lời giải thử thách của Juice Shop từ dữ liệu huấn luyện, làm oracle mất độc lập; giảm bằng cách lấy expected từ `security-requirements.md` và chỉ dùng endpoint thấy được khi khám phá hợp lệ (SEC-15). Test ghi dữ liệu làm bẩn đích; giảm bằng dựng lại container (RN-04).
- Không có câu ra lệnh lạ trong tài liệu nguồn.

## 10. Câu hỏi mở

- Q1 → Q5 ở `q-and-a.md` mục "Tiếp nhận"; đã trả lời ở HITL #0 (ủy quyền).

## 11. Nháp setup-env

| Ô của `setup-env-security-web-api.md` | Giá trị | Nguồn |
|---|---|---|
| Tên, phiên bản | OWASP Juice Shop 20.5.0 | lời yêu cầu |
| Bản công khai để tham khảo | https://owasp.org/www-project-juice-shop/ ; https://github.com/juice-shop/juice-shop (MIT) | lời yêu cầu |
| Môi trường chạy test | http://127.0.0.1:3000 | lời yêu cầu |
| Ảnh và digest | `bkimminich/juice-shop@sha256:c8288fd89be5f223479806211603c3de10c62fc650bba101772f2aef5abeef0d` | `docker image inspect`, 2026-12-19 |
| Lệnh chạy cục bộ | `docker --context default run -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop:latest` | lời yêu cầu |
| Cách công cụ trong container tới đích | bí danh `host.docker.internal` của Docker Desktop, giữ cổng | setup-env (ví dụ); Windows, Docker Desktop |
| Ảnh ZAP | `ghcr.io/zaproxy/zaproxy@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c` (tag `stable`) | `docker image inspect`, 2026-12-19 |
| Thuộc tính test id | không có (chỉ test qua API) | setup-env (ví dụ) |
| Ứng dụng huấn luyện hay sản phẩm thật | ứng dụng huấn luyện | lời yêu cầu |
| Công cụ quét bí mật | chưa cài; quét bằng `git grep` theo mẫu trước mỗi commit, ghi là rủi ro | Q5 không hỏi cài thêm (C-44) |

## 12. Mục thêm của topic

Phiếu HITL #0 (mục thêm của topic, `pipeline-security-web-api.md` mục 5.1):

```
RoE: [http://127.0.0.1:3000 | bkimminich/juice-shop@sha256:c8288fd8… | quét thụ động, test phân quyền có chủ đích | quét chủ động: không | 2026-12-19 → 2027-01-02, 08:00–23:00 | thử giới hạn tối đa 5 lần, 10 request/giây | hạn 2027-01-02]
Bản công khai để tham khảo: owasp.org/www-project-juice-shop, github.com/juice-shop/juice-shop; môi trường chạy test: http://127.0.0.1:3000, ứng dụng cố ý không an toàn, chạy riêng
Cách công cụ trong container tới đích: bí danh host.docker.internal của Docker Desktop
```

RoE đầy đủ: `security/rules-of-engagement.md`.

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo biên bản, chốt HITL #0 theo ủy quyền | Bước `[0a]` |
