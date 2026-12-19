# Code mẫu của topic security-web-api

Code mẫu thêm vào gốc repo đồ án sau code mẫu của topic nền `web-api-playwright`: máy kiểm đích, script chạy ZAP, cấu hình quét, spec mẫu phân quyền.

- **Copy vào**: gốc repo đồ án, sau `starter/` của topic nền; không chép đè file nào
- **Chạy được ngay**: `npm run typecheck`, `npm run lint`, `npm run test:unit` (gồm máy kiểm đích)
- **Cần trước khi quét**: Docker, ảnh ZAP, RoE đã duyệt, `qa-targets.json` đã điền
- **Việc cần chỉnh**: `tooling-security-web-api.md` mục 6

## File

| File | Là gì |
|---|---|
| `scripts/check-target.mjs` | Máy kiểm đích cho công cụ ngoài Playwright (SEC-02); mã thoát 0 / 1 / 2 |
| `scripts/run-zap.mjs` | Chạy ZAP baseline hay API scan trong Docker sau khi kiểm đích, RoE, file luật, digest; ghi `run.json` |
| `security/zap/settings.json` | Ảnh ZAP (ghim digest), cách container tới đích, giới hạn thời gian, đường dẫn RoE và file luật |
| `security/zap/rules.tsv` | Luật cảnh báo ZAP; dòng IGNORE / INFO có lý do và người duyệt |
| `tests/security/authz-sample-api.spec.ts` | Ba test mẫu `API1:2023`, `API3:2023`, `API5:2023` cho OWASP Juice Shop, oracle ba lớp |
| `tests/security/known-vulns.ts` | Lỗ hổng đã biết: bug đã duyệt hay ca hiệu chuẩn |
| `tests/unit/check-target.unit.ts` | Test đơn vị của máy kiểm đích (host lạ, cổng khác, danh sách trống bị chặn) |

## Chạy

```bash
node scripts/check-target.mjs http://127.0.0.1:3000/        # được phép khi có trong qa-targets.json
node scripts/run-zap.mjs --mode=baseline --feature=<feature> --draft
npx playwright test --project=api tests/security
```

- Spec mẫu ghi dữ liệu lên đích (tài khoản mới, một tài khoản gửi kèm vai `admin`): dựng lại container của hệ thống được test sau lần chạy (SEC-12).
- Spec của feature đặt ở `tests/specs/<feature>.spec.ts` theo quy ước của topic nền; `tests/security/` giữ `known-vulns.ts` và spec mẫu.
- Hệ thống được test và ZAP không đi kèm code mẫu: ảnh Docker `bkimminich/juice-shop` (MIT, https://github.com/juice-shop/juice-shop) và `ghcr.io/zaproxy/zaproxy:stable` (Apache-2.0, https://www.zaproxy.org/docs/docker/about/), ghim digest.
