# Công cụ và cấu trúc của đồ án kiểm thử bảo mật web và API (tooling-security-web-api)

Công nghệ, cây thư mục, lệnh, hợp đồng script và khuôn file của topic `security-web-api`, phần thêm vào code mẫu của topic nền.

- **Topic nền**: `web-api-playwright` (`tooling-web-api-playwright.md` giữ nguyên hiệu lực cho phần Playwright)
- **Công cụ thêm**: ZAP trong Docker, máy kiểm đích cho công cụ ngoài Playwright
- **Hệ thống mẫu**: OWASP Juice Shop chạy cục bộ (phiếu [setup-env-security-web-api.md](setup-env-security-web-api.md))
- **Code mẫu**: `starter/` của topic nền, rồi `starter/` của topic này (không chép đè file nào)

## Quy ước

- Lệnh, đường dẫn là của code mẫu; giá trị chỉ đúng với Juice Shop ghi "Ví dụ (Juice Shop)".
- Đổi hợp đồng ở mục 4, 5 (tên file đầu ra, cột CSV) là đổi số phụ của kit: sửa script, agent và máy kiểm cùng lúc.

## 1. Công nghệ

- **Playwright Test** + TypeScript của topic nền cho test có chủ đích (phân quyền, đầu vào, phiên) qua API và giao diện.
- **ZAP** (giấy phép Apache-2.0) chạy bằng ảnh Docker `ghcr.io/zaproxy/zaproxy:stable` ghim digest (SEC-12): `zap-baseline.py` (spider + quét thụ động, không tấn công), `zap-api-scan.py` (nhập OpenAPI; quét chủ động, hoặc `-S` chế độ an toàn), Automation Framework (file YAML, `-autorun`) cho quét chủ động có giới hạn thời gian.
- **Docker** chạy hệ thống được test và ZAP; cổng của hệ thống được test chỉ mở trên `127.0.0.1`.
- Quét bí mật trước commit (Gitleaks hay công cụ tương đương; cài thêm phải hỏi, C-44) (SEC-14).
- Không bundle Juice Shop hay ZAP vào đồ án: chỉ ghi tên ảnh, digest và link.

## 2. Cấu trúc thư mục

- Cây của topic nền giữ nguyên ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 2); topic này thêm `security/`, `scripts/check-target.mjs`, `scripts/run-zap.mjs`, `tests/security/`, `tests/unit/check-target.unit.ts`.
- **Thư mục bỏ qua**: `qa-runs`, `test-results`, `playwright-report`, `blob-report` (kết quả chạy; lần quét thử ghi ở `test-results/zap-draft/`)

```
security/
  rules-of-engagement.md   RoE đã duyệt (khung: template-rules-of-engagement-security-web-api.md)
  zap/settings.json        ảnh ZAP ghim digest, cách tới đích từ container, giới hạn thời gian
  zap/rules.tsv            luật cảnh báo WARN / IGNORE / FAIL / INFO, dòng IGNORE có lý do và người duyệt
scripts/
  check-target.mjs         máy kiểm đích cho công cụ ngoài Playwright (SEC-02)
  run-zap.mjs              chạy ZAP trong Docker sau khi kiểm đích, RoE, file luật, digest
tests/specs/
  <feature>.spec.ts        spec của feature (đường dẫn của run-tests.mjs; hậu tố -api: project api của topic nền)
tests/security/
  known-vulns.ts           lỗ hổng đã biết: bug đã duyệt hay ca hiệu chuẩn (SEC-06)
  authz-sample-api.spec.ts spec mẫu cho Juice Shop (mục 6)
tests/unit/check-target.unit.ts   test đơn vị của máy kiểm đích
qa-runs/<feature>/
  security-requirements.md câu yêu cầu bảo mật kiểm được (SEC-15); repo một bản thì đặt ở gốc docs/
  authz-matrix.csv         ma trận phân quyền (mục 5)
  payloads.md              payload kèm nguồn (SEC-03)
  alerts.csv               cảnh báo máy quét và kết luận (mục 5)
  run-results/zap-<mode>-<UTC>/  report.html, report.json, rules.tsv, run.json, zap-output.txt
```

## 3. Lệnh

| Việc | Lệnh | Ai chạy |
|---|---|---|
| Lệnh của topic nền (typecheck, lint, test đơn vị, smoke, lần chạy chính thức, RTM, máy kiểm tài liệu) | như [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 3 | như topic nền |
| Kiểm đích trước công cụ ngoài Playwright | `node scripts/check-target.mjs <url> [...]` | mọi agent, trước request |
| Quét thụ động (thử) | `node scripts/run-zap.mjs --mode=baseline --feature=<feature> --draft` | executor-zap, qa-reviewer |
| Quét thụ động (chính thức) | `node scripts/run-zap.mjs --mode=baseline --feature=<feature>` | chỉ executor-zap |
| Quét API chế độ an toàn / chủ động | `node scripts/run-zap.mjs --mode=api --feature=<feature> --api-def=<URL OpenAPI> [--active]` | chỉ executor-zap; `--active` khi RoE cho phép |
| Test bảo mật qua API | `npx playwright test tests/specs/<feature>.spec.ts -g "<TC>"` (chạy thử); lần chính thức `npm run test:run -- <feature> --official` của topic nền | script-gen-playwright (thử), executor-playwright (chính thức) |
| Dựng lại hệ thống được test sau đợt tấn công | `docker rm -f <tên>` rồi lệnh chạy ở phiếu setup-env (ảnh ghim digest) | executor-zap, sau khi báo orchestrator |

- Docker có nhiều context: đặt biến `DOCKER_CONTEXT` của Docker CLI trước lệnh, không sửa script.

## 4. Hợp đồng script

**`scripts/check-target.mjs`**:

- Vào: một hay nhiều URL; đọc `targets`, `loopbackAliases` của `qa-targets.json` (`QA_ALLOWED_TARGETS` ghi đè), cùng luật với `tests/utils/target-guard.ts` của topic nền: đích là `scheme://host:cổng`, cổng mặc định điền sẵn, bí danh loopback chỉ khi được duyệt.
- Ra: mỗi URL một dòng `được phép` / `CHẶN`; mã thoát 0 khi mọi URL được phép, 1 khi có URL bị chặn hay danh sách trống, 2 khi đầu vào sai dạng (gồm đích trong danh sách không phải `scheme://host:cổng`).
- `run-zap.mjs` gọi cùng hàm `assertAllowed` trước khi khởi động Docker.

**`scripts/run-zap.mjs`**:

- Kiểm trước khi chạy, dừng khi không đạt:
  - đích và URL OpenAPI qua máy kiểm đích (SEC-02);
  - RoE có `Duyệt RoE`, `Hạn RoE` còn hạn; `--active` chỉ khi `Quét chủ động` ghi được phép (SEC-01, SEC-04);
  - mỗi dòng IGNORE / INFO của `rules.tsv` có "lý do:" và "duyệt:"; dòng OUTOFSCOPE có hai mục đó ở dòng chú thích ngay trên (SEC-05);
  - ảnh ZAP ghim digest, trừ lần thử `--draft` (SEC-12);
  - chế độ `api`, sau mọi kiểm tại máy: mọi địa chỉ server khai trong tài liệu OpenAPI (`servers[].url`, hay `host` của Swagger 2.0) qua máy kiểm đích, vì lần quét gửi request tới các địa chỉ đó (SEC-02).
- Container không tới được `127.0.0.1` của máy chủ (tài liệu Docker của ZAP); lựa chọn ghi ở RoE mục 1:
  - `network: "host-alias"` đổi tên host loopback của đích đã kiểm thành `hostAlias` (mặc định `host.docker.internal` của Docker Desktop; script thêm `--add-host <alias>:host-gateway`), giữ cổng;
  - `network: "container"` chạy ZAP trong mạng của container `targetContainer`, URL giữ nguyên; dùng cách này với Docker Engine trên Linux, nơi cổng chỉ mở trên `127.0.0.1` của máy chủ không tới được qua cầu mạng.
- Giới hạn thời gian: `-m` phút spider (`--minutes`, 1 → `maxMinutes`); `-T` chỉ giới hạn lúc ZAP khởi động và chờ quét thụ động (tài liệu ZAP), không giới hạn quét chủ động; vì vậy container mang tên riêng và script xoá nó (`docker rm -f`) khi lần chạy quá `maxMinutes + 5` phút.
- Ra: `qa-runs/<feature>/run-results/zap-<mode>-<UTC>/` (lần thử: `test-results/zap-draft/<feature>/…`) gồm `report.html`, `report.json`, bản `rules.tsv` đã dùng, `zap-output.txt` và `run.json`; một dòng tóm tắt.
  - `run.json`: chế độ, đích, URL đã quét, ảnh, digest thật, thời lượng, mã thoát, lệnh với thư mục kết quả thay bằng `<run folder>`, số cảnh báo theo mức, nguồn danh sách đích `targetsFrom` (`qa-targets.json` hay biến `QA_ALLOWED_TARGETS`).
- Mã thoát: 0 xong (có `-I`: cảnh báo WARN không làm lỗi), 1 có luật FAIL bị chạm, 2 đầu vào sai, 3 lỗi khác (ZAP, Docker, hết giờ).

## 5. Khuôn CSV

Khuôn của topic nền (`viewpoint.csv`, `test-cases.csv`) giữ nguyên: mã chuẩn ghi ở cột `tags` của `test-cases.csv` (`security;API1:2023;WSTG-ATHZ-04`) và đầu cột `description` của `viewpoint.csv`; TC dựng từ một ô của ma trận ghi ô đó ở `test_data_ref`.

**`authz-matrix.csv`** (SEC-07; mỗi dòng một ô của ma trận):

```
cell_id,role,resource,operation,ownership,channel,expected,source,standard,tc_id
AZ-001,customer-a,basket,read,other,api,denied,SR-03,API1:2023;WSTG-ATHZ-04,TC-004
AZ-002,customer-a,basket,read,own,api,allowed,SR-03,API1:2023,TC-004
```

- `role`: `guest` | `<vai>-a` | `<vai>-b` | `<vai khác>` | `admin` | `expired-token` | `forged-token`.
- `operation`: `read` | `create` | `update` | `delete` | `<hành động nghiệp vụ>`; `ownership`: `own` | `other` | `missing`; `channel`: `ui` | `api` | `api-old`.
- `expected`: `allowed` | `denied` | `?` (chưa có câu trả lời: kèm câu hỏi ở `q-and-a.md`, không đoán); `source`: câu của `security-requirements.md` (`SR-nn`) hay câu hỏi `Qn`.

**`alerts.csv`** (SEC-05; mỗi dòng một cảnh báo máy quét):

```
alr_id,run_folder,plugin_id,name,risk,urls,status,evidence,bug_id,notes
ALR-001,zap-baseline-20261219T141300Z,10021,"X-Content-Type-Options Header Missing",Low,3,false-positive,"…",-,"lý do: …"
```

- `status`: `unverified` | `real-bug` | `false-positive` | `needs-manual-verify`; chỉ `real-bug` có `bug_id` sau HITL #3.

## 6. Code mẫu: việc cần chỉnh

Code mẫu của topic này chỉ thêm file, không chép đè file nào của topic nền; việc chỉnh phần Playwright theo [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6.

- **Tên hệ thống cũ**: không có

| File | Chỉnh gì | Vì sao |
|---|---|---|
| `tests/seed.spec.ts` (topic nền) | Theo ô "Thuộc tính test id" của phiếu setup-env; ví dụ (Juice Shop): không có thuộc tính test id, xoá smoke thứ hai, giữ smoke trang chủ | Smoke thuộc tính test id fail trên hệ thống không dùng test id (lần chạy thử của topic) |
| `qa-targets.json` (topic nền) | Đích cục bộ đã duyệt ở HITL #0 (ví dụ (Juice Shop): `http://127.0.0.1:3000`, một đích cho cả web và API) | Mọi công cụ đọc cùng danh sách (C-47, SEC-02) |
| `security/rules-of-engagement.md` | Tạo từ khung RoE sau HITL #0 | `run-zap.mjs` đọc dòng duyệt, hạn, quét chủ động (SEC-01) |
| `security/zap/settings.json` | `image` thay `<digest>` bằng digest đã kiểm (`docker image inspect`); `network`, `hostAlias` hay `targetContainer` theo phiếu setup-env; `maxMinutes` theo RoE | Ảnh ghim digest (SEC-12); cách container tới đích |
| `security/zap/rules.tsv` | Thêm dòng sau khi xác minh cảnh báo, mỗi dòng IGNORE / INFO có lý do và người duyệt | SEC-05 |
| `tests/security/authz-sample-api.spec.ts`, `known-vulns.ts` | Mẫu cho Juice Shop: ba test API1, API3, API5 với ca hiệu chuẩn. Hệ thống khác: viết spec của feature theo cùng ba lớp, xoá mẫu, làm rỗng `KNOWN_VULNS` | Hình dạng oracle ba lớp (SEC-06) dùng lại được; endpoint là của Juice Shop |
| `scripts/check-target.mjs`, `scripts/run-zap.mjs`, `tests/unit/check-target.unit.ts` | Không chỉnh | Máy kiểm của quy tắc an toàn |
| `.gitignore` (topic nền) | Không chỉnh: lần quét thử ghi trong `test-results/` đã bỏ qua | Kết quả thử không vào `qa-runs/` (PW-39) |

Phải tự tạo: `security-requirements.md`, `payloads.md`, `authz-matrix.csv`, `alerts.csv` của feature; spec của feature ở `tests/specs/<feature>.spec.ts`; cấu hình quét chủ động bằng Automation Framework khi RoE cho phép (job `activeScan` có `maxScanDurationInMins`).

## 7. Agent và orchestrator

- Vai và việc cấm của từng agent: [pipeline-security-web-api.md](pipeline-security-web-api.md) mục 3; agent mới của topic: `executor-zap` (bước `[4z]`, không có công cụ MCP).
- Lớp công cụ ghép vào `tools:` của agent chung lúc copy: bảng của topic nền ([mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 3); topic này không thêm công cụ MCP.
- Checklist riêng của qa-reviewer: [checklist-security-web-api.md](checklist-security-web-api.md) (họ `CK-SEC`), đọc sau họ của topic nền.

## 8. Khi nâng ZAP hay hệ thống được test

- Đọc trang phát hành, kéo ảnh mới, ghi digest mới vào `settings.json` và RoE (HITL #0 bổ sung khi đổi hệ thống được test).
- Chạy lại quét thụ động thử (`--draft`) và test hiệu chuẩn; cảnh báo mới hay ca hiệu chuẩn đổi kết quả thì soát lại `rules.tsv`, `known-vulns.ts`.

## Nguồn

- Tùy chọn, định dạng file luật, mã thoát, ảnh Docker, giới hạn mạng của container: O ZAP Baseline Scan, API Scan, Full Scan, Docker, Automation Framework, job activeScan; bí danh `host.docker.internal`: O Docker Desktop networking (đọc 2026-12-19, [sources-core.md](sources-core.md) mục 2.9).
- Danh sách file và hợp đồng: hướng dẫn PM v0.2 mục 2.1 (b), (e), (h) (bản lưu ở `reviews/`, chỉ ở kit), rút gọn: không tách `zap-to-findings`, `race-once`, `redact.ts`, `docker-compose.yml` (lý do ở `CHANGELOG.md` mục của topic, chỉ ở kit).
- Lần chạy thử của topic (2026-12-19): quét thụ động tới đích cục bộ qua bí danh host của Docker Desktop.
