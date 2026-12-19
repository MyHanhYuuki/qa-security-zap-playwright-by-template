# Pipeline kiểm thử bảo mật web và API (pipeline-security-web-api)

Các bước, agent, cổng duyệt và điều kiện xong của pipeline kiểm thử bảo mật động web và REST API chạy cục bộ.

- **Agent tham gia**: test-design, test-impl, script-gen-playwright, executor-playwright, executor-zap, healer-playwright, bug-reporter, qa-reviewer + lệnh `/qa-orchestrator`
- **Bước**: `[0a]`, `[0]` → `[9]`, `[4z]`; HITL #0 → #3, commit / push
- **Mã topic**: `SEC-nn` (quy tắc), `LSEC-nn` (bài học)
- **Topic nền**: `web-api-playwright`
- **Tác động lên đích**: có; đích mặc định chỉ cục bộ
- **Nguyên tắc chung**: [pipeline-principles-core.md](pipeline-principles-core.md)

## Quy ước

- Câu không gắn nhãn là quy tắc của kit đã chốt (quyết định chủ kit 24 → 30) hoặc nguyên văn topic nền; câu từ nguồn O hay ý của kit chưa chạy ở đồ án thật gắn nhãn cuối câu `(Khuyến nghị; <nguồn>)`.
- **Số bước** theo khung chung ([pipeline-principles-core.md](pipeline-principles-core.md) mục 10); bước phụ `[4z]` là các lần quét ZAP của executor-zap trong cùng vòng chạy với `[4]`: quét thụ động trước `[4]`, quét chủ động (khi RoE cho) và xác minh cảnh báo sau `[4]`, theo thứ tự của SEC-04.
- Lệnh, thư mục là của code mẫu ([tooling-security-web-api.md](tooling-security-web-api.md) mục 3); hệ thống mẫu là OWASP Juice Shop chạy cục bộ.
- Mức phát hiện của review viết bằng chữ (Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ); severity của bug (Critical / High / Medium / Low) là thang khác.
- File của topic nền nhắc `pipeline-web-api-playwright.md`, `setup-env-web-api-playwright.md` (không copy sang đồ án bảo mật): ở đồ án này đọc file này và [setup-env-security-web-api.md](setup-env-security-web-api.md).
- **Hình khối trong sơ đồ**: chữ nhật = agent hoặc orchestrator; bo tròn = máy kiểm và qa-reviewer; hình thoi = cổng của người; lục giác = rẽ nhánh do orchestrator, agent hay script quyết; hình bình hành = file.

## 1. Tóm tắt; vai trò và mục tiêu của AI

Pipeline gồm agent `intake` ở `[0a]`, 7 agent theo bước (test-design, test-impl, script-gen-playwright, executor-playwright, executor-zap, healer-playwright, bug-reporter), qa-reviewer soát sau mỗi bước và lệnh `/qa-orchestrator`; agent chỉ trao đổi qua file trong `qa-runs/<feature>/`.

Khác topic nền ở bốn chỗ: RoE duyệt cùng HITL #0 trước mọi request bảo mật (SEC-01); mọi công cụ qua máy kiểm đích (SEC-02); máy quét ZAP chạy ở bước phụ `[4z]`, cảnh báo phải xác minh trước HITL #3 (SEC-05); oracle ba lớp có ca hiệu chuẩn (SEC-06).

### Vai trò và mục tiêu

Vai của AI: **QA bảo mật kiêm Automation Engineer** (nắm OWASP WSTG v4.2, OWASP API Security Top 10 2023, ISTQB). Mục tiêu của một feature:

1. Bộ tài liệu trong `qa-runs/<feature>/` truy vết được từ câu yêu cầu bảo mật tới phát hiện.
2. Test Playwright cho phân quyền, đầu vào, phiên, có ba lớp oracle; lần quét ZAP có sổ (`run.json`).
3. Phát hiện tái hiện được, mã chuẩn kèm phiên bản, bằng chứng đã che bí mật; báo cáo có rủi ro còn lại.

Phạm vi: DAST trên web và API chạy cục bộ. Ngoài phạm vi: từ chối dịch vụ, hạ tầng, mạng, kỹ thuật xã hội, hệ thống bên thứ ba, SAST.

## 2. Sơ đồ luồng

### 2.1 Luồng chính

Sơ đồ cho thấy thứ tự bước, cổng của người và luật đích áp ở mọi lần chạy.

```mermaid
flowchart TD
    IN["[0a] intake"]
    H0{"HITL #0<br/>đích, phạm vi, RoE<br/>chủ đồ án"}
    S0["[0] dựng dự án<br/>hệ thống được test ghim digest"]
    TD["[1] test-design<br/>mô hình đe doạ, viewpoint WSTG / API"]
    H1{"HITL #1<br/>câu hỏi, security-requirements"}
    TI["[2] test-impl<br/>TC ba lớp, ma trận phân quyền, payload"]
    H2{"HITL #2<br/>TC, kế hoạch quét"}
    SG["[3] script-gen-playwright"]
    LR{{"Luật trước lần chạy<br/>chính thức"}}
    GD{{"Đích trong danh sách<br/>và RoE còn hạn?"}}
    ZT["[4z] executor-zap<br/>quét thụ động"]
    EX["[4] executor-playwright<br/>test có chủ đích"]
    ZP["[4z] executor-zap<br/>quét chủ động khi RoE cho,<br/>xác minh cảnh báo"]
    H3{"HITL #3<br/>bug, dương tính giả"}
    BR["[6] bug-reporter"]
    RT["[7] RTM"]
    RV(["[8] review cuối"])
    CM{"Commit / push"}
    IN --> H0
    H0 -- "duyệt" --> S0
    S0 --> TD --> H1 --> TI --> H2 --> SG --> LR
    LR -- "không còn Nghiêm trọng / Lớn" --> GD
    GD -- "có" --> ZT --> EX --> ZP --> H3
    GD -- "không" --> H0
    H3 --> BR --> RT --> RV --> CM

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class IN,S0,TD,TI,SG,ZT,EX,ZP,BR,RT,LR,GD agent
    class RV review
    class H0,H1,H2,H3,CM human
```

Đọc sơ đồ:

- HITL #0 duyệt cả RoE; không request bảo mật nào trước dòng `Duyệt RoE` (SEC-01).
- Lục giác "Đích trong danh sách" là luật do máy áp trước mỗi lần chạy, không phải cổng của người; không đạt thì về HITL #0 bổ sung.
- Thứ tự quét theo SEC-04: quét thụ động trước test có chủ đích, quét chủ động sau cùng.
- Bước `[5]` healer-playwright chỉ chạy khi có `script-issue`, như topic nền; sơ đồ không vẽ để gọn.

### 2.2 Vòng đời một cảnh báo máy quét

Sơ đồ cho thấy một cảnh báo ZAP đi tới kết luận nào; chỉ `real-bug` thành bug report.

```mermaid
stateDiagram-v2
    [*] --> unverified: ZAP báo, đánh mã ALR-nnn
    unverified --> real_bug: tái hiện được, vi phạm security-requirements
    unverified --> false_positive: không tái hiện, ghi lý do
    unverified --> needs_manual_verify: công cụ không kết luận được
    needs_manual_verify --> real_bug: test tay xác nhận
    needs_manual_verify --> false_positive: test tay bác
    false_positive --> ignored: dòng IGNORE có lý do, người duyệt
    real_bug --> [*]: HITL #3 rồi bug-reporter
    ignored --> [*]
```

Đọc sơ đồ:

- Cảnh báo `unverified` và `needs_manual_verify` không vào HITL #3, không đếm là bug (SEC-05).
- Dòng IGNORE của `rules.tsv` chỉ sau khi đã kết luận dương tính giả, có lý do và người duyệt.

### 2.3 Kiểm đích trước mỗi lần chạy

Sơ đồ cho thấy thứ tự kiểm trước khi một request bảo mật rời máy.

```mermaid
sequenceDiagram
    participant OR as Orchestrator
    participant EZ as executor-zap
    participant CT as check-target, RoE, rules
    participant DK as Docker (ZAP)
    participant SUT as Hệ thống được test (cục bộ)
    OR->>EZ: giao lần quét (feature, chế độ)
    EZ->>CT: run-zap.mjs kiểm đích, RoE, rules.tsv, digest
    alt không đạt
        CT-->>EZ: dừng, nêu lý do
        EZ-->>OR: báo, không quét
    else đạt
        CT->>DK: docker run, đích đổi tên host sang bí danh của Docker
        DK->>SUT: spider, quét thụ động (chủ động khi RoE cho phép)
        DK-->>EZ: report.json, run.json
        EZ-->>OR: tóm tắt, alerts.csv
    end
```

Đọc sơ đồ:

- Máy kiểm chạy trước Docker; lần quét không đạt điều kiện thì không có request nào tới hệ thống.
- Tên host đổi chỉ cho container tới được cùng đích đã kiểm, giữ cổng (SEC-02).

## 3. Agent tham gia và bảng vai

Bảng này là danh sách agent phải copy sang đồ án, cùng agent `intake` luôn copy. Việc chi tiết của từng agent ở file agent (`.claude/agents/<tên>.md`); thẻ bước ở mục 4 nêu phần riêng của topic.

| Bước | Agent | Vào | Ra | Kiểm trước khi giao | Không được |
|---|---|---|---|---|---|
| 0a | intake | lời yêu cầu, tài liệu | `intake.md`, `q-and-a.md` mục "Tiếp nhận"; nháp RoE | Mọi ô có nguồn hay `Giả định` / `Thiếu`; đích cục bộ dạng `scheme://host:cổng` | Gửi request, chép bí mật |
| 1 | test-design | requirement, `security-requirements.md` nháp | spec-review (mô hình đe doạ), viewpoint.csv (mã chuẩn), q-and-a | Mỗi mục WSTG trong phạm vi có viewpoint hay `scope=out` có lý do | Đọc mã nguồn, lời giải của ứng dụng huấn luyện (SEC-15); gửi payload |
| 2 | test-impl | viewpoint, Q&A | test-cases.csv, test-data.md, `authz-matrix.csv`, `payloads.md` | Mọi TC có ba lớp oracle; mọi payload có nguồn (SEC-03, SEC-06) | Payload tự chế, payload ghi / xoá |
| 3 | script-gen-playwright | TC đã duyệt | `tests/specs/<feature>.spec.ts`, `tests/security/known-vulns.ts` | typecheck, lint 0 error; chạy thử ra thư mục nháp; đổi một dòng `known-vulns.ts` thì test đỏ | Chạy chính thức |
| 4 | executor-playwright | spec | `run-results/run-*.json`, `labels.json`, `triage.md` | Số test đã chạy bằng số dự kiến (C-04); `check:docs` | Sửa code, viết bug report |
| 4z | executor-zap | RoE, `security/zap/`, phạm vi quét; quét thụ động trước `[4]`, quét chủ động sau `[4]` | `run-results/zap-*/`, `alerts.csv`, mục "Quét" của `triage.md` | Mọi cảnh báo Medium trở lên có kết luận hay `needs-manual-verify` | Quét đích ngoài danh sách; quét chủ động khi RoE không cho; IGNORE không lý do; viết bug report |
| 5 | healer-playwright | TC `script-issue` | code đã sửa, `healing-log.md` | Chạy lại riêng TC vừa sửa; typecheck, lint 0 error | Sửa expected, gỡ ca hiệu chuẩn |
| 6 | bug-reporter | bug đã duyệt ở HITL #3 | `defects.md` (mã chuẩn, CWE, CVSS tùy chọn), tái hiện | Bằng chứng đã che (SEC-08) | Đổi severity đã duyệt |
| sau mỗi bước, 8, 9 | qa-reviewer | đầu ra của bước | `reviews/review-<bước>.md` | Họ chung, họ của topic nền, họ `CK-SEC` | Sửa file của bước khác |

- Kế hoạch tấn công nhiều bước do test-design (mô hình đe doạ), test-impl (TC, payload) và executor-zap (kế hoạch quét) lập, duyệt ở HITL #2; topic không có agent red team riêng (quyết định chủ kit 26).

## 4. Các bước

Mỗi bước gọi qa-reviewer sau khi xong, như [pipeline-principles-core.md](pipeline-principles-core.md) mục 4. Thẻ dưới chỉ ghi phần khác topic nền.

### Bước 0a: intake → HITL #0

| Trường | Nội dung |
|---|---|
| Agent | intake |
| Đầu ra | `intake.md`, `q-and-a.md` mục "Tiếp nhận"; nháp `security/rules-of-engagement.md` theo [template-rules-of-engagement-security-web-api.md](template-rules-of-engagement-security-web-api.md) |
| Orchestrator kiểm | Đích chỉ cục bộ (đích khác cần văn bản cho phép của chủ hệ thống); hai dòng hệ thống được test: bản công khai để tham khảo, môi trường chạy test kèm lý do |
| Cổng | HITL #0, phiếu gồm RoE; mọi feature mới kiểm RoE còn hạn, đổi phạm vi thì HITL #0 bổ sung |
| Xong khi | `intake.md` có `Chốt HITL #0`; RoE có `Duyệt RoE`, `Hạn RoE`; đích vào `qa-targets.json` |

### Bước 0: Dựng dự án

| Trường | Nội dung |
|---|---|
| Việc | Copy kit; chạy hệ thống được test bằng ảnh ghim digest, cổng chỉ trên `127.0.0.1`; điền `security/zap/settings.json` (digest ZAP, cách tới đích); chỉnh theo [tooling-security-web-api.md](tooling-security-web-api.md) mục 6 |
| Lệnh | `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:unit` (gồm máy kiểm đích), `npm run test:smoke`; `node scripts/check-target.mjs <đích>` và một URL lạ (phải bị chặn); quét thụ động thử `node scripts/run-zap.mjs --mode=baseline --feature=<feature> --draft` |
| Xong khi | Seed pass, đổi `BASE_URL` sai thì seed fail (C-02); URL lạ bị chặn; quét thử ra `run.json` có digest |

### Bước 1: test-design → HITL #1

- Mô hình đe doạ ngắn ở `spec-review.md`: tài sản, vai, điểm vào, ranh giới tin cậy; mỗi mối đe doạ thành viewpoint có mã WSTG v4.2 hay `APIn:2023` ở đầu `description` (SEC-10). (Khuyến nghị; hướng dẫn QA v0.2 mục 3.2.2)
- Ứng dụng không có đặc tả: test-design viết nháp `security-requirements.md`, mỗi câu `SR-nn` kiểm được; người duyệt duyệt ở HITL #1 (SEC-15).
- Khám phá chỉ thao tác hợp lệ (không payload), trong ngân sách khám phá; không đọc mã nguồn hay lời giải.

### Bước 2: test-impl → HITL #2

- Mỗi TC âm có đối chứng dương; ba lớp oracle (SEC-06); mã chuẩn ở cột `tags`.
- `authz-matrix.csv` đủ trục (SEC-07); `payloads.md` mỗi payload một nguồn (SEC-03).
- TC loại quét (ZAP) ghi `automation_feasibility = semi-auto`, `notes` nêu chế độ quét; kế hoạch quét chủ động (khi RoE cho) duyệt cùng HITL #2.

### Bước 3: script-gen-playwright → luật trước lần chạy chính thức

- Spec ở `tests/specs/<feature>.spec.ts` (đường dẫn mà `run-tests.mjs`, `check-docs.mjs`, `build-rtm.mjs` của topic nền đọc), qua fixture có chặn đích của topic nền; lỗ hổng đã biết ở `known-vulns.ts`, đóng bằng `gateThenFail` (SEC-06, PW-18).
- Chạy thử ra thư mục nháp; chứng minh ca hiệu chuẩn: bỏ một dòng `known-vulns.ts` ở bản nháp thì test đỏ đúng assertion của lỗ hổng.

### Bước 4: executor-playwright (test có chủ đích)

- Chạy sau lần quét thụ động chính thức của `[4z]` (SEC-04). Lần chạy chính thức theo agent executor-playwright và lệnh `test:run` ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 3); trước khi chạy kiểm RoE còn hạn và đích qua máy kiểm (lục giác ở mục 2.1).
- Hệ thống chậm bất thường, 5xx liên tiếp: dừng, `env-issue` (SEC-13).

### Bước 4z: executor-zap (quét, xác minh cảnh báo)

| Trường | Nội dung |
|---|---|
| Agent | executor-zap |
| Điều kiện vào | RoE còn hạn; ảnh ZAP ghim digest. Quét thụ động: sau luật trước lần chạy chính thức, trước bước 4. Quét chủ động: sau bước 4 |
| Việc | Trước bước 4: quét thụ động chính thức, quét API chế độ an toàn khi có OpenAPI. Sau bước 4: quét chủ động chỉ khi RoE cho và HITL #2 đã duyệt kế hoạch quét (SEC-04); đánh mã `ALR-nnn`, xác minh bằng request tái hiện qua máy kiểm đích, ghi `alerts.csv` |
| Đầu ra | `run-results/zap-<mode>-<UTC>/`, `alerts.csv`, mục "Quét" của `triage.md` |
| Xong khi | Mọi cảnh báo Medium trở lên có kết luận hay `needs-manual-verify`; sau quét chủ động: báo orchestrator để dựng lại container (SEC-12) |
| Review | `reviews/review-executor-zap.md` (CK-SEC-06, 07, 11, 12) |

### Bước 5: healer-playwright

- Theo agent healer-playwright, tối đa 2 vòng mỗi TC rồi `needs-manual-fix`; không gỡ ca hiệu chuẩn, không sửa `known-vulns.ts` để test xanh.

### Bước 6: bug-reporter

- Bug report thêm: mã chuẩn kèm phiên bản, CWE khi xác định được, vector CVSS v4.0 tùy chọn (SEC-09), điều kiện khai thác; bằng chứng tối thiểu, đã che (SEC-08).
- Bug của ứng dụng huấn luyện: thêm vào `known-vulns.ts` loại `bug` trỏ `BUG-xx` thay cho loại `calibration` khi trùng.

### Bước 7, 8, 9

- RTM bằng `npm run rtm -- <feature>` ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 4); báo cáo thêm bảng phủ chuẩn (mục WSTG, mã `APIn:2023` × TC × kết quả).
- Review cuối thêm họ `CK-SEC`; cổng commit: không push bằng chứng chưa che, payload ngoài `payloads.md`.
- Hoàn tất: báo cáo có mục "Rủi ro còn lại"; huỷ, dựng lại container; xoay vòng bí mật đã dùng.

## 5. Điểm duyệt của người (HITL)

### 5.1 Bảng cổng

| Điểm | Vị trí | Người quyết | Loại | Người quyết gì | Kết quả ghi vào |
|---|---|---|---|---|---|
| HITL #0 | Sau `[0a]` + review; trước mọi request | Chủ đồ án (chủ hệ thống) | Cổng của người | Đích, phạm vi, quyền test, RoE (kỹ thuật, quét chủ động, khung giờ, giới hạn, hạn) | `Chốt HITL #0` ở `intake.md`; `Duyệt RoE`, `Hạn RoE` ở `security/rules-of-engagement.md`; `qa-targets.json` |
| Luật đích và RoE | Mọi lần khám phá, chạy, quét | orchestrator, máy kiểm | Luật | Đích trong danh sách, RoE còn hạn, quét chủ động được phép | Dừng; HITL #0 bổ sung |
| HITL #1 | Sau `[1]` + review | Người duyệt requirement | Cổng của người | Câu hỏi; `security-requirements.md`; mục WSTG trong / ngoài phạm vi | `q-and-a.md` (`Chốt HITL #1`) |
| HITL #2 | Sau `[2]` + review | QA lead | Cổng của người | TC, ma trận phân quyền, payload, kế hoạch quét chủ động | `status` của `test-cases.csv` |
| Luật trước lần chạy chính thức | Sau `[3]` + review | orchestrator | Luật | Còn Nghiêm trọng / Lớn thì chưa chạy | `reviews/review-script-gen.md` |
| HITL #3 | Sau `[4]`, `[4z]` + review | QA lead (severity); chủ hệ thống (chấp nhận rủi ro) | Cổng của người | Bug thật, severity, dương tính giả, chấp nhận rủi ro (người, lý do, hạn) | mục "Quyết định HITL #3" của `triage.md`; `alerts.csv` |
| Commit / push | Sau `[8]` | Chủ repo | Cổng của người | Danh sách commit; không bằng chứng chưa che | lịch sử git |

Phiếu HITL #0 của topic thêm vào mẫu của topic nền:

```
RoE: [đích | ảnh@digest | kỹ thuật được phép | quét chủ động: được phép / không | khung giờ | giới hạn số lần thử | hạn]
Bản công khai để tham khảo: [trang dự án, repo nguồn]; môi trường chạy test: [đích cục bộ, lý do]
Cách công cụ trong container tới đích: [bí danh host của Docker | mạng container]
```

### 5.2 Luật trước lần chạy chính thức

- Như [pipeline-principles-core.md](pipeline-principles-core.md) mục 4.3; thêm: lần quét chính thức cần ảnh ZAP ghim digest và RoE còn hạn (máy kiểm của `run-zap.mjs`).

## 6. Phân loại kết quả

### 6.1 Nhãn phân loại

| Nhãn | Nhóm chung ([pipeline-principles-core.md](pipeline-principles-core.md) mục 11) | Nghĩa | Đi tiếp |
|---|---|---|---|
| `real-bug` | Lỗi sản phẩm | Vi phạm câu của `security-requirements.md`, có bằng chứng tái hiện | HITL #3 |
| `script-issue` | Lỗi testware | Lỗi code test, cấu hình quét | Bước 5 |
| `env-issue` | Môi trường | Container không sống, cổng sai, ảnh khác digest, giới hạn tốc độ của chính hệ thống chặn vì test quá nhanh (đúng hành vi phòng thủ: giảm tốc độ, không gỡ giới hạn) | Tạm dừng |
| `spec-gap` | Thiếu đặc tả | Hành vi yêu cầu bảo mật không nói (vd chính sách độ mạnh mật khẩu) | Câu hỏi mới, HITL #3 |
| `flaky` | Chập chờn | Fail rồi pass khi chạy lại riêng, nguyên nhân ở phía test (PW-21) | Chạy lặp N ≥ 10 để chốt trước bước 8 |
| `false-positive` | Lỗi bộ đo (của máy quét) | Cảnh báo không tái hiện được | Ghi lý do ở `alerts.csv`; IGNORE khi người duyệt đồng ý |
| `needs-manual-verify` | Lỗi bộ đo (chưa kết luận) | Công cụ không đủ để kết luận | Test tay; không vào HITL #3 |
| `out-of-scope` | Thiếu đặc tả | Cảnh báo ở URL hay kỹ thuật ngoài RoE | Ghi, không xác minh thêm; RoE đổi thì HITL #0 bổ sung |

## 7. Bắt đầu feature mới, đặt tên, đánh số

- Tên feature `<hệ thống>-<nhóm chức năng>`, thêm hậu tố `-api` khi test chỉ qua API (vd `juice-shop-basket-authz-api`), như topic nền: `run-tests.mjs` chọn project `api` theo hậu tố này. Spec ở `tests/specs/<feature>.spec.ts`; `tests/security/` giữ `known-vulns.ts` và spec mẫu.
- Mã của feature: như topic nền (`AC-n`, `TVP-xxx`, `TC-xxx`, `Qn`, `BUG-xx`), thêm `SR-nn` (câu yêu cầu bảo mật), `AZ-nnn` (ô ma trận phân quyền), `ALR-nnn` (cảnh báo máy quét), `PL-nn` (payload).

## 8. Nơi lưu kết quả, trạng thái, chạy tiếp

### 8.1 Nơi lưu

- Tài liệu của feature ở `qa-runs/<feature>/`, review ở `qa-runs/<feature>/reviews/`, kết quả chạy ở `run-results/`; thêm `security/` ở gốc repo và các file ở [tooling-security-web-api.md](tooling-security-web-api.md) mục 2.

### 8.2 Chạy tiếp

Đọc từ trên xuống, dòng đầu tiên khớp quyết định việc tiếp theo; không dòng nào bỏ qua review hay cổng.

| Có gì trong `qa-runs/<feature>/` | Nghĩa | Việc tiếp theo |
|---|---|---|
| `.qa-state.json` có `hitl_pending != null` | Chờ người duyệt | Nhắc người duyệt |
| Chưa có `intake.md` mang `Chốt HITL #0` | Chưa tiếp nhận hay chờ HITL #0 | `[0a]` |
| `security/rules-of-engagement.md` thiếu `Duyệt RoE` hay quá `Hạn RoE` | RoE chưa duyệt hay hết hạn | HITL #0 (bổ sung), không request bảo mật |
| Có `Chốt HITL #0`, chưa có `requirement/requirement.md` | HITL #0 xong | Requirement; lần đầu: copy kit, bước 0 |
| Chỉ có requirement | Chưa bắt đầu | Bước 1 |
| `viewpoint.csv`, chưa có `reviews/review-test-design.md` | Bước 1 xong | Soát bước 1 |
| Chưa có `Chốt HITL #1` | Chờ HITL #1 | HITL #1 |
| Có `Chốt HITL #1`, chưa có `test-cases.csv` | HITL #1 xong | Bước 2 |
| `test-cases.csv` có TC chưa `approved` | Bước 2 xong hay đang góp ý | Soát bước 2, HITL #2 |
| Mọi TC `approved`, chưa có spec | HITL #2 xong | Bước 3 |
| Có spec, chưa có `reviews/review-script-gen.md` | Bước 3 xong | Soát bước 3 |
| Chưa có `run-results/zap-baseline-*/run.json` chính thức | Chờ luật trước lần chạy | Mục 5.2, rồi quét thụ động của bước 4z |
| Chưa có `run-results/run-*.json` | Quét thụ động xong | Bước 4 |
| `labels.json` gắn `env-issue` cho lần chạy mới nhất | Tạm dừng | Kiểm môi trường, chạy lại |
| Có `triage.md`; quét chủ động đã duyệt ở HITL #2 chưa chạy, hoặc cảnh báo chưa có dòng ở `alerts.csv` | Bước 4 xong | Soát bước 4, rồi phần sau bước 4 của bước 4z |
| `alerts.csv` còn dòng `unverified` Medium trở lên | Đang xác minh | executor-zap xác minh |
| Có lần quét, chưa có `reviews/review-executor-zap.md` | Bước 4z xong | Soát bước 4z |
| `triage.md` còn `script-issue` | Vòng healer | Bước 5 |
| Bug thật, dương tính giả chưa có quyết định HITL #3 | Chờ HITL #3 | HITL #3 |
| Bug đã duyệt chưa có trong `defects.md` | HITL #3 xong | Bước 6 |
| Chưa có `rtm.md` | Bước 6 xong | Bước 7 |
| Chưa có `reviews/review-defects.md` | Bước 7 xong | Soát bước 6 + 7 |
| Chưa có `reviews/review-final.md` | Chờ review cuối | Bước 8 |
| Review cuối đã xử lý, commit chưa duyệt | Chờ cổng commit | Trình danh sách commit |
| Commit đã duyệt | Feature hoàn tất | Feature sau hay bước 9 |

- Mốc cổng nằm trong file có commit (`intake.md`, RoE, `q-and-a.md`, `test-cases.csv`, `triage.md`), nên mất `.qa-state.json` thì bảng vẫn không nhảy qua cổng.
- Bảng này là bảng chạy tiếp duy nhất của topic; lệnh điều phối trỏ tới đây.

## 9. Test lại

- Sản phẩm thật: bug `Fixed` / `Retest` đi luồng test lại có cổng `"Test lại"` (khuôn trạng thái ở [pipeline-principles-core.md](pipeline-principles-core.md) mục 7): kiểm thử xác nhận mọi TC và biến thể từng bắt bug, kiểm thử hồi quy chọn theo phân tích ảnh hưởng của bản sửa, người duyệt chốt `Closed` / `Reopened`; lần quét lại dùng cùng `rules.tsv`, cùng chế độ, ghi digest mới của hệ thống đã sửa.
- Ứng dụng huấn luyện không có đội sửa: luồng test lại không chạy; bug giữ `Deferred` có quyết định của người duyệt ở HITL #3. (Khuyến nghị; hướng dẫn QA v0.2 mục 3.6)

## 10. Hoàn tất đợt test

- Như [pipeline-principles-core.md](pipeline-principles-core.md) mục 9; báo cáo hoàn tất thêm: bảng phủ chuẩn, danh sách phát hiện theo mã chuẩn, mục "Rủi ro còn lại" và giới hạn của đợt (kỹ thuật không chạy, mục ngoài phạm vi).
- Huỷ container của hệ thống được test, xoá dữ liệu thử; xoay vòng bí mật đã dùng; quét bí mật repo (SEC-14).

## 11. Định nghĩa xong cho một feature

**Nhóm 1 (quy trình)**:

- [ ] `qa-runs/<feature>/` đủ tài liệu của mục 4; review của mọi bước đã chạy; máy kiểm tài liệu 0 lỗi; số liệu giữa các file khớp (C-14).
- [ ] Mọi TC `automatable` có code và Passed hoặc Failed kèm bug đã duyệt hay ca hiệu chuẩn có trong `known-vulns.ts` (C-13); TC `manual-only`, `semi-auto` có kết quả; không còn `flaky` chưa chốt.
- [ ] RTM tạo từ lần chạy chính thức khớp code hiện tại (C-05); phát hiện của review cuối đã xử lý (C-24); bảng "Cổng ủy quyền" đã có ngày xác nhận.

- [ ] RoE đã duyệt, còn hạn suốt đợt; mọi `run.json` có đích trong danh sách và kỹ thuật trong RoE.
- [ ] Mọi mục WSTG, mã `APIn:2023` trong phạm vi có ít nhất một TC hay lý do ngoài phạm vi; ma trận phân quyền chạy đủ ô trong phạm vi.
- [ ] Mọi TC có lớp trạng thái và đã qua ca hiệu chuẩn; mọi dòng `known-vulns.ts` có loại và tham chiếu.
- [ ] Mọi cảnh báo Medium trở lên có kết luận; mọi dòng IGNORE có lý do và người duyệt.
- [ ] Bằng chứng đã che bí mật; quét bí mật repo sạch; container đã dựng lại sau quét chủ động.

**Nhóm 2 (sẵn sàng phát hành, chỉ với sản phẩm thật)**: không còn Critical / High đang mở trừ quyết định chấp nhận rủi ro ghi rõ; báo cáo có "Rủi ro còn lại" và khuyến nghị phát hành. Ứng dụng huấn luyện: thay bằng báo cáo đánh giá có danh sách phát hiện theo mã chuẩn và giới hạn của đợt.

## 12. CI

- Chỉ quét thụ động và test có chủ đích trên CI, với hệ thống được test chạy trong runner (ảnh ghim digest); không quét chủ động trên CI. (Khuyến nghị; hướng dẫn PM v0.2 mục 2.1 (e))
- Quét bí mật chạy trên mọi push (SEC-14).

## Nguồn

- Khung pipeline: `pipeline-web-api-playwright.md` (topic nền) và [pipeline-principles-core.md](pipeline-principles-core.md) mục 3, 10, 11, 12.
- Bước, cổng, sơ đồ bắt buộc: hướng dẫn PM v0.2 mục 2.1 (f), (g), (i); bảng cổng theo topic G-05; nhãn phân loại, định nghĩa xong: hướng dẫn QA v0.2 mục 3.6, 3.7 (bản lưu ở `reviews/`, chỉ ở kit).
- Quyết định chủ kit 25 (luật an toàn Bắt buộc), 26 (không có agent red team cho web), 27 (Juice Shop + Playwright + ZAP), 30 (RoE là mục của HITL #0).
- ZAP: O Baseline Scan, API Scan, Full Scan, Docker, Automation Framework (đọc 2026-12-19, [sources-core.md](sources-core.md) mục 2.9).
