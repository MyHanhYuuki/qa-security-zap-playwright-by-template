# qa-orchestrator

Lệnh điều phối pipeline kiểm thử bảo mật của một feature web / API: gọi agent theo thẻ bước và qa-reviewer, dừng ở cổng của người.

- **Dùng khi**: `/qa-orchestrator <feature>`, feature của topic security-web-api
- **Pipeline**: `docs/qa-kit/pipeline-security-web-api.md`, `[0a]` → `[9]`, bước phụ `[4z]`; giao thức: `pipeline-principles-core.md` mục 12
- **Khi lệch**: `rules-*` → `pipeline-*` → file này → agent; file thua: `rules-core.md` mục 1
- **Nguồn**: K (viết ở v0.2, khung theo lệnh của topic nền)

## Tóm tắt

Chạy pipeline kiểm thử bảo mật cho một nhóm chức năng: `intake` ở `[0a]`, 7 agent theo bước (test-design, test-impl, script-gen-playwright, executor-playwright, executor-zap, healer-playwright, bug-reporter), **qa-reviewer soát sau mỗi bước**, dừng ở HITL #0 (gồm RoE) → #3 và cổng commit / push.

Lệnh này chỉ giữ phần riêng của topic (`pipeline-principles-core.md` mục 12.7). Luật chung đọc ở core:

| Việc | Ở đâu |
|---|---|
| Gọi lệnh, tiếp nhận trước mọi request | `pipeline-principles-core.md` mục 12.1, 3.2 |
| Một bước: gọi agent, kiểm đầu ra, máy kiểm, qa-reviewer, cổng | mục 12.2; vòng soát, làm lại, lượt 2: mục 4, 4.1, 4.2 |
| Luật trước lần chạy chính thức | mục 4.3; topic: `pipeline-security-web-api.md` mục 5.2 |
| Phiếu HITL, ghi quyết định | mục 12.3; phần thêm của phiếu HITL #0: `pipeline-security-web-api.md` mục 5.1 |
| Vòng sửa testware | mục 12.4 |
| Trạng thái, mốc cổng, ghi chú phiên | mục 7 |
| Báo tiến độ, dừng ngoài cổng | mục 12.6 |

## Cách dùng

```
/qa-orchestrator <feature>                # vd: /qa-orchestrator juice-shop-basket-authz-api
/qa-orchestrator <feature> --from=<bước>  # intake|design|impl|script|execute|scan|report
```

- Chưa có `qa-runs/<feature>/intake.md` mang mốc `Chốt HITL #0`, hoặc RoE chưa duyệt hay hết hạn: chạy `[0a]` / HITL #0 trước, không gửi request (C-47, SEC-01).
- Không có `--from`: suy việc tiếp theo từ bảng chạy tiếp ở `pipeline-security-web-api.md` mục 8.2 (bảng duy nhất; lệnh này không chép).

## State: `qa-runs/<feature>/.qa-state.json`

Chỉ lưu những thứ **không suy ra được từ file kết quả** (file này không commit):

```json
{ "feature": "<feature>", "kit_version": "v0.2.0-dev+494ad2f", "hitl_pending": null, "heal_counters": {}, "last_run_id": null, "last_error": null }
```

- `hitl_pending`: `"HITL #0"` | `"HITL #1"` | `"HITL #2"` | `"HITL #3"` | `"Test lại"` | `null`.
- Khuôn này trùng từng chữ với khuôn ở `docs/qa-kit/pipeline-principles-core.md` mục 7; nghĩa từng trường ở đó.
- Mốc cổng có commit: `Chốt HITL #0` ở `intake.md`, `Duyệt RoE` và `Hạn RoE` ở `security/rules-of-engagement.md`, `Chốt HITL #1` ở `q-and-a.md`, `status = approved` ở `test-cases.csv`, mục "Quyết định HITL #3" ở `triage.md`.

## Bước

Mỗi bước: đọc thẻ bước ở `pipeline-security-web-api.md` mục 4, làm theo mục 12.2 của core.

| Bước | Agent / người làm | Tên bước review | Sau bước |
|---|---|---|---|
| `[0a]` tiếp nhận | intake (nháp RoE) | `intake` | HITL #0 gồm RoE |
| `[0]` dựng dự án | orchestrator (một lần cho repo) | không | smoke fail được (C-02); URL lạ bị máy kiểm đích chặn |
| `[1]` phân tích, mô hình đe doạ | test-design | `test-design` | HITL #1 (gồm `security-requirements.md`) |
| `[2]` test case, ma trận, payload | test-impl | `test-impl` | HITL #2 (gồm kế hoạch quét chủ động) |
| `[3]` code test | script-gen-playwright | `script-gen` | luật trước lần chạy chính thức |
| `[4z]` quét thụ động | executor-zap | `executor-zap` (cùng phần sau `[4]`) | `[4]` |
| `[4]` test có chủ đích | executor-playwright | `executor` | phần sau `[4]` của `[4z]` |
| `[4z]` quét chủ động khi RoE cho, xác minh cảnh báo | executor-zap | `executor-zap` | HITL #3 khi có bug hay dương tính giả cần duyệt |
| `[5]` sửa code test | healer-playwright | `healer` | executor-playwright chạy lại tập con |
| `[6]` bug report | bug-reporter | `defects` (cùng `[7]`) | soát cùng `[7]` |
| `[7]` RTM, bảng phủ chuẩn | orchestrator (`npm run rtm -- <feature>`) | `defects` | `[8]` |
| `[8]` review cuối | qa-reviewer | `final` | cổng commit / push (C-35) |
| `[9]` hoàn tất đợt | orchestrator, qa-reviewer | `completion` | người duyệt duyệt báo cáo |

- **Nguyên tắc**: chỉ orchestrator gọi agent. Agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
- **Đổi file này hoặc `.claude/agents/*.md`**: cập nhật `docs/qa-kit/pipeline-security-web-api.md` trong cùng commit (C-31).

## Luật riêng của topic khi điều phối

1. Trước mỗi bước gửi request (`[1]` khám phá, `[3]` chạy thử, `[4]`, `[4z]`): RoE còn hạn và đích qua `node scripts/check-target.mjs`; không đạt thì dừng, đặt `hitl_pending = "HITL #0"` (SEC-01, SEC-02).
2. Thứ tự SEC-04: quét thụ động của `[4z]` trước `[4]`, quét chủ động sau `[4]`; quét chủ động chỉ khi RoE cho và HITL #2 đã duyệt kế hoạch quét; sau quét chủ động hay test ghi dữ liệu, dựng lại hệ thống được test từ digest trước lần chạy chính thức kế tiếp (SEC-04, SEC-12).
3. Phiếu HITL #3 gồm: bug thật (TC và `ALR-nnn` đã xác minh), dương tính giả đề xuất IGNORE, lựa chọn chấp nhận rủi ro (người, lý do, hạn); cảnh báo chưa xác minh không đưa vào (SEC-05).
4. Hệ thống được test chậm bất thường hay 5xx liên tiếp: dừng mọi lần chạy, `env-issue`, báo người dùng (SEC-13).

## Lệnh của topic

| Việc | Lệnh | Ai chạy |
|---|---|---|
| Máy kiểm tài liệu, trước mỗi lượt qa-reviewer | `npm run check:docs -- <feature>` | orchestrator |
| Máy kiểm code | `npm run typecheck`, `npm run lint` (0 error) | agent của bước |
| Kiểm đích | `node scripts/check-target.mjs <url>` | mọi agent trước request |
| Lần chạy chính thức của test | `npm run test:run -- <feature> --official` | chỉ executor-playwright |
| Lần quét chính thức | `node scripts/run-zap.mjs --mode=baseline --feature=<feature>` (API: `--mode=api --api-def=<URL>`) | chỉ executor-zap |
| Chạy thử, quét thử | `npx playwright test tests/specs/<feature>.spec.ts -g "<TC>"`; `run-zap.mjs … --draft`; kết quả ra thư mục nháp | mọi agent khác |
| RTM | `npm run rtm -- <feature>` | orchestrator |

- Trước khi nén ngữ cảnh hay chuyển phiên: ghi `qa-runs/<feature>/session-notes.md` theo core mục 7.

## Nguồn

- Khung: `commands/qa-orchestrator-web-api-playwright.md` của kit (khuôn trạng thái, bảng việc trỏ core, bảng bước), hướng dẫn PM v0.2 mục 3.2 (lệnh mỏng theo topic); quyết định chủ kit 24, 30.
- Luật riêng của topic: `pipeline-security-web-api.md` mục 4, 5; quy tắc SEC-01, SEC-02, SEC-04, SEC-05, SEC-12, SEC-13.
