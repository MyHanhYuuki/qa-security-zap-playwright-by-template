# Topic security-web-api

Tài liệu và code mẫu của topic kiểm thử bảo mật động web và REST API chạy cục bộ, bằng Playwright và ZAP trong Docker.

- **Pipeline**: bước `[0a]`, `[0]` → `[9]`, bước phụ `[4z]`; HITL #0 (gồm RoE) → #3 và cổng commit / push
- **Mã**: `SEC-01` → `SEC-15`, `LSEC-nn` (chưa có), `CK-SEC`
- **Topic nền**: `web-api-playwright`
- **Đã kiểm chứng**: lần chạy thử trên OWASP Juice Shop 20.5.0 cục bộ; chưa có đồ án thật

## Mục tiêu

- Nói đủ cho một AI mới mở đồ án kiểm thử bảo mật: được phép trước khi tác động, chỉ tác động đích cục bộ đã duyệt, phân biệt cảnh báo máy quét với bug, oracle có ca hiệu chuẩn.
- Đích khi copy: file md vào `docs/qa-kit/` giữ tên; README này thành `readme-security-web-api.md`; `starter/` vào gốc repo sau code mẫu của topic nền.
- Quy ước link: README này và file md của topic, của topic nền cùng nằm ở `docs/qa-kit/` sau khi copy, nên link bằng tên trần; file core, agent, code mẫu ghi tên trong dấu `…`.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `pipeline-security-web-api.md` | Bước, bảng vai (agent phải copy), 3 sơ đồ (luồng chính, vòng đời cảnh báo, kiểm đích), bảng cổng, nhãn phân loại, bảng chạy tiếp, định nghĩa xong | Mở đồ án; mỗi feature | Orchestrator, mọi agent, người duyệt | Người giữ kit |
| `rules-security-web-api.md` | Quy tắc `SEC-01` → `SEC-15` | Mọi bước | Mọi agent, qa-reviewer | Người giữ kit |
| `lessons-learned-security-web-api.md` | Khung bài học `LSEC-nn` (chưa có mục) và bài học đã có mã áp cho topic | Trước mỗi lượt soát, trước khi thiết kế | qa-reviewer, test-design, executor-zap | Người giữ kit, sau mỗi đồ án |
| `checklist-security-web-api.md` | Họ checklist `CK-SEC-01` → `CK-SEC-13` của qa-reviewer | Mỗi lượt soát | qa-reviewer | Người giữ kit |
| `setup-env-security-web-api.md` | Phiếu môi trường: hệ thống được test (bản công khai, môi trường chạy test), đích, RoE, tài khoản theo vai, ảnh và digest | Trước bước 0 | AI mở đồ án | Chủ đồ án điền ở bản copy |
| `tooling-security-web-api.md` | Công nghệ, cây thư mục thêm, lệnh, hợp đồng `check-target.mjs`, `run-zap.mjs`, khuôn `authz-matrix.csv`, `alerts.csv`, việc cần chỉnh | Bước 0; khi chạy quét | Mọi agent, người dựng dự án | Người giữ kit |
| `template-rules-of-engagement-security-web-api.md` | Khung RoE `security/rules-of-engagement.md` | `[0a]`, HITL #0 | intake, orchestrator, người duyệt | Đồ án điền; kit giữ khung |
| `glossary-security-web-api.md` | Thuật ngữ bảo mật của topic | Gặp thuật ngữ lạ | Mọi người | Người giữ kit |
| `starter/` | Máy kiểm đích cho công cụ ngoài Playwright, script chạy ZAP trong Docker, cấu hình ZAP, spec mẫu phân quyền cho Juice Shop, test đơn vị | Bước 0 | Người dựng dự án | Người giữ kit; đồ án chỉnh bản copy |

## Thứ tự đọc và file nào dẫn tới file nào

Sơ đồ cho thấy file của topic đọc sau file core và file của topic nền. Hình khối: hình bình hành = file; chữ nhật = agent, lệnh.

```mermaid
flowchart TD
    subgraph CORE["core"]
        RC[/"rules-core.md"/]
        PP[/"pipeline-principles-core.md"/]
        LC[/"lessons-learned-core.md"/]
    end
    subgraph BASE["topic nền web-api-playwright"]
        RB[/"rules, lessons-learned,<br/>tooling, guide, mcp"/]
    end
    subgraph TOP["topic security-web-api"]
        SE[/"setup-env, template RoE"/]
        PL[/"pipeline"/]
        RU[/"rules"/]
        LL[/"lessons-learned"/]
        TO[/"tooling, starter/"/]
        CK[/"checklist"/]
    end
    OR["/qa-orchestrator và agent"]
    RC --> RB --> RU
    LC --> RB
    RB --> LL
    PP --> PL
    SE --> TO
    PL -- "bảng vai" --> OR
    RU --> OR
    LL --> OR
    CK --> OR

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR agent
    class RC,PP,LC,RB,SE,PL,RU,LL,TO,CK file
```

Đọc sơ đồ:

- Quy tắc và bài học đọc theo thứ tự core → topic nền → topic này; quy tắc của topic này thắng khi trái.
- Mở đồ án: phiếu setup-env và khung RoE trước, rồi tooling và code mẫu.

Thứ tự đọc dạng danh sách:

1. Mở đồ án: `kickoff-checklist-core.md` → [setup-env-security-web-api.md](setup-env-security-web-api.md) → [template-rules-of-engagement-security-web-api.md](template-rules-of-engagement-security-web-api.md) → [tooling-security-web-api.md](tooling-security-web-api.md) → `readme-starter-security-web-api.md`.
2. Mỗi feature: `rules-core.md` → [rules-web-api-playwright.md](rules-web-api-playwright.md) → [rules-security-web-api.md](rules-security-web-api.md); `pipeline-principles-core.md` → [pipeline-security-web-api.md](pipeline-security-web-api.md); bài học theo cùng thứ tự.
3. Khi cần: [glossary-security-web-api.md](glossary-security-web-api.md), [checklist-security-web-api.md](checklist-security-web-api.md), file của topic nền.

## Liên hệ với thư mục khác

- `agents/`: `intake`, 7 agent của bảng vai (gồm `executor-zap`, agent mới của topic) và `qa-reviewer`; agent chung ghép công cụ Playwright theo bảng của topic nền.
- `commands/`: `qa-orchestrator-security-web-api.md` (copy thành `/qa-orchestrator`).
- `topics/web-api-playwright/`: topic nền; tài liệu trừ README, pipeline, setup-env, example copy vào `docs/qa-kit/`, code mẫu copy trước code mẫu của topic này.

## Nguồn

- Khuôn file: `topics/README.md` của kit (chỉ ở kit) mục "Khuôn file của một topic"; dàn ý theo hướng dẫn PM v0.2 mục 2.1 và hướng dẫn QA v0.2 mục 3 (bản lưu ở `reviews/`, chỉ ở kit); quyết định chủ kit 24 → 30.
