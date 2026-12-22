# Kế hoạch kiểm thử và họp khởi động (Test kickoff)

Kế hoạch kiểm thử bảo mật phân quyền API giỏ hàng và đơn hàng của OWASP Juice Shop chạy cục bộ, bằng Playwright và ZAP, theo qa-agent-kit topic `security-web-api`.

- **Phiên bản**: 1.0 · 2026-12-19
- **Người duyệt**: chủ đồ án · **Trạng thái**: đã duyệt ngày 2026-12-19 ở HITL #1 (ủy quyền cho orchestrator, Q10 và bảng Cổng ủy quyền của `qa-runs/juice-shop-basket-authz-api/q-and-a.md`)
- **Phạm vi**: OWASP Juice Shop 20.5.0, feature `juice-shop-basket-authz-api`
- **Khung**: ISO/IEC/IEEE 29119-3 (mẫu Test Plan), rút gọn
- **Liên quan**: `docs/qa-kit/glossary-core.md`, `docs/qa-kit/glossary-security-web-api.md` · `docs/he-thong-duoc-test.md`

## 1. Bối cảnh và mục tiêu kiểm thử

- Đồ án tự học chạy trọn pipeline kiểm thử bảo mật động (DAST, kiểm thử hệ thống đang chạy từ bên ngoài) của qa-agent-kit trên một hệ thống thật, từ tiếp nhận tới báo cáo hoàn tất.
- Mục tiêu 1: xác định API giỏ hàng, đơn hàng có kiểm tra quyền theo đối tượng (`API1:2023`), theo thuộc tính (`API3:2023`) và theo chức năng (`API5:2023`) hay không, với bằng chứng tái hiện được.
- Mục tiêu 2: có một lần quét thụ động ZAP chính thức, mọi cảnh báo Medium trở lên có kết luận đã xác minh.
- Mục tiêu 3: ghi lại vấn đề của mẫu kit gặp khi chạy thật.

## 2. Hệ thống được test và tính năng

| Hệ thống | Feature | Mã | Người duyệt |
|---|---|---|---|
| OWASP Juice Shop 20.5.0 | Phân quyền API giỏ hàng và đơn hàng | `juice-shop-basket-authz-api` | chủ đồ án |

### 2.1 OWASP Juice Shop
- **Bản công khai để tham khảo**: trang dự án https://owasp.org/www-project-juice-shop/ ; repo nguồn https://github.com/juice-shop/juice-shop (MIT)
- **Môi trường chạy test**: http://127.0.0.1:3000, container Docker riêng ghim digest; lý do: ứng dụng cố ý không an toàn, test có ghi dữ liệu, dựng lại container cho trạng thái lặp lại được (`docs/he-thong-duoc-test.md`)

## 3. Phân tích rủi ro và chiến lược theo tính năng

- **Khả năng (K)**: 3 = định danh đối tượng là số nguyên tăng dần, đoán được (O-02); 2 = thuộc tính trong JSON do client gửi; 1 = cần điều kiện hiếm.
- **Ảnh hưởng (A)**: 3 = lộ hay sửa dữ liệu của người khác, đặt hàng thay người khác, chức năng quản lý; 2 = lộ thông tin kỹ thuật; 1 = tiêu đề, cấu hình phòng thủ chiều sâu.
- **Mức**: K × A = 1 – 2 **Thấp**, 3 – 4 **Trung bình**, 6 – 9 **Cao**.

| Mối đe doạ | K | A | Mức | Độ sâu |
|---|---|---|---|---|
| T-01, T-02, T-04: đọc, ghi, thanh toán giỏ của người khác (API1:2023) | 3 | 3 | Cao | mọi thao tác đọc và ghi, đọc lại trạng thái bằng chủ giỏ |
| T-03: đổi thuộc tính `BasketId` (API3:2023) | 2 | 3 | Cao | một TC, kiểm cả giỏ nguồn và giỏ đích |
| T-06: chức năng quản lý đơn (API5:2023) | 2 | 3 | Cao | hai chức năng, đọc lại trạng thái đơn |
| T-05: lịch sử đơn | 2 | 2 | Trung bình | một TC |
| T-07: không token, token sửa chữ ký | 1 | 3 | Trung bình | một TC, ba endpoint |
| Cấu hình HTTP (quét thụ động) | 2 | 1 | Thấp | quét thụ động, xác minh cảnh báo Medium trở lên |

- **Độ sâu test**: mức Cao có lớp trạng thái đọc lại sau mọi thao tác ghi và đối chứng dương ngay trong test; mức Trung bình có đối chứng dương.
- **Priority của TC suy từ rủi ro**: TC của mức Cao là `high`; Trung bình là `medium`; Thấp là `low`.

## 4. Phạm vi trong và ngoài

- **Trong phạm vi**: 9 endpoint giỏ hàng, mục giỏ, thanh toán, lịch sử và quản lý đơn (`qa-runs/juice-shop-basket-authz-api/requirement/requirement.md`); quét thụ động ZAP baseline toàn ứng dụng.
- **Ngoài phạm vi**: quét chủ động (Q1); vai quản trị, kế toán làm chức năng của mình (Q2); tải, từ chối dịch vụ, giới hạn tốc độ (`API4:2023`); xác thực và tài khoản; mã giảm giá, ví, thẻ, địa chỉ; mã hoá đường truyền (chỉ ghi nhận quan sát, không đánh pass / fail).
- **Trình duyệt / nền tảng**: không dùng trình duyệt cho test có chủ đích (project `api` của Playwright); seed smoke dùng Chromium.
- **Tải trên hệ thống dùng chung**: không có hệ thống dùng chung; giới hạn request ở mục 6.1.
- **Theo từng feature**: chi tiết ở `spec-review.md` và `viewpoint.csv` của feature.

## 5. Cách tiếp cận

- **Quy trình**: pipeline `docs/qa-kit/pipeline-security-web-api.md`, `[0a]` → `[9]` và bước phụ `[4z]` (lần quét ZAP); qa-reviewer soát sau mỗi bước; cổng HITL #0 (gồm RoE) → #3 và cổng commit.
- **Mức test (test level)**: kiểm thử hệ thống qua API.
- **Loại test**: kiểm thử bảo mật động: phân quyền theo đối tượng, thuộc tính, chức năng; quét thụ động.
- **Kỹ thuật thiết kế**: ma trận phân quyền (vai × tài nguyên × thao tác × quan hệ sở hữu, `authz-matrix.csv`), đoán lỗi theo OWASP API Security Top 10 2023; khám phá hợp lệ trước khi viết TC, quan sát `O-xx`.
- **Oracle (căn cứ để biết đúng / sai)**: `security-requirements.md` và câu trả lời đã duyệt trong `q-and-a.md`, **không** lấy từ hành vi hiện tại của hệ thống; ba lớp: mã trả về và rò rỉ, trạng thái đọc lại bằng chủ sở hữu, hiệu chuẩn bằng đối chứng dương (SEC-06).
- **Bug đã biết**: test vẫn chạy mọi kiểm tra; lỗ hổng đã duyệt ở HITL #3 ghi ở `tests/security/known-vulns.ts` (loại `bug`, trỏ `BUG-xx`) và đóng bằng `gateThenFail` (PW-18), không `skip`.
- **Tái hiện độc lập**: mỗi bug tái hiện một lần bằng script riêng (không dùng code test) trên container sạch; `defects.md` ghi lệnh `curl` tương đương để người đọc làm lại.
- **Tự động hóa**: Playwright Test TypeScript, fixture `request` có chặn đích (C-47); typecheck và lint 0 error trước khi chạy.
- **Chiến lược hồi quy theo CI**: CI (`.github/workflows/checks.yml`, thêm ngày 2026-12-22) chỉ chạy kiểm tra không cần hệ thống được test: typecheck, lint, test đơn vị, `check:docs`, RTM khớp bản đã commit; lần chạy chính thức tới Juice Shop chạy tay theo `README.md`.
- **Lịch chạy**: quét thụ động chính thức → dựng lại container → test có chủ đích (một worker) → dựng lại container.
- **Mã chuẩn và trang chính thức** (đọc 2026-12-19, SEC-10):
  - OWASP API Security Top 10 2023: https://owasp.org/API-Security/editions/2023/en/0x11-t10/ (API1, API3, API5 và trang chi tiết từng mục);
  - OWASP WSTG v4.2: WSTG-ATHZ-02 "Testing for Bypassing Authorization Schema", WSTG-ATHZ-04 "Testing for Insecure Direct Object References", https://owasp.org/www-project-web-security-testing-guide/v42/ .

### 5.1 Quản lý bug: severity và priority

- **Severity** (QA chốt ở HITL #3), theo bảng C-16; không hạ vì là ứng dụng huấn luyện (SEC-15):

| Severity | Khi nào | Ví dụ của đồ án |
|---|---|---|
| Critical | Lỗ hổng cho vào dữ liệu, chức năng cần bảo vệ của mọi người dùng, công sức gần như bằng 0 | Khách hàng bất kỳ sửa hay thanh toán giỏ của mọi người chỉ bằng cách đổi số |
| High | Lộ hay sửa dữ liệu của người khác, có điều kiện | Đọc được giỏ của người khác khi biết định danh |
| Medium | Lộ thông tin ít nhạy cảm, có cách giảm nhẹ | Lộ trạng thái đơn không kèm dữ liệu cá nhân |
| Low | Cấu hình phòng thủ chiều sâu, thông báo lỗi | Trang lỗi nêu tên thư viện |

- **Priority** (QA đề xuất, chủ đồ án chốt), thang P1–P3 của C-16, không suy từ severity: P1 lỗi bảo mật lộ hay sửa dữ liệu người khác; P2 chức năng phụ; P3 còn lại. Juice Shop không có đội sửa: bug giữ `Deferred` theo quyết định HITL #3 (`pipeline-security-web-api.md` mục 9).

### 5.2 Cỡ mẫu và số lần lặp

- **Kết quả không tất định**: không (phân quyền là hành vi tất định).
- **Số lần lặp của phép đo**: một lần chạy chính thức mỗi phiên bản code; test fail được tái hiện độc lập một lần.
- **Nhãn chập chờn**: dùng theo topic nền; chưa gặp.

## 6. Môi trường và dữ liệu test

| Thành phần | Giá trị |
|---|---|
| Hệ thống | Juice Shop 20.5.0, http://127.0.0.1:3000, ảnh ghim digest (`docs/he-thong-duoc-test.md`) |
| Công cụ | Node.js, Playwright Test, Docker Desktop, ZAP ghim digest |
| Dữ liệu | Hai khách hàng tự đăng ký mỗi lần chạy (`test-data.md`); không dùng dữ liệu mẫu của ứng dụng (Q9) |
| Bí mật | Không có; mật khẩu test sinh trong bộ nhớ, token không in ra, không đính kèm |

- **Ngân sách**: khám phá 150 request; lần chạy chính thức tối đa 300 request, 10 request/giây.

### 6.1 Giới hạn tác động lên hệ thống được test
- **Đích được phép**: chỉ http://127.0.0.1:3000 (`intake.md` mục 6, `qa-targets.json`); mọi host khác bị chặn bằng máy (C-47, SEC-02).
- **Giới hạn**: RoE `security/rules-of-engagement.md`: quét thụ động tối đa 5 phút, không quét chủ động, khung giờ 08:00–23:00 tới 2027-01-02, thử giới hạn tối đa 5 lần, điều kiện dừng khẩn.
- **Ngân sách**: như mục 6.
- **Công cụ tự gửi dữ liệu ra ngoài**: ZAP chạy trong container chỉ tới đích; không dùng dịch vụ quét trực tuyến (SEC-11).

## 7. Tiêu chí bắt đầu, kết thúc, tạm dừng
**Tiêu chí bắt đầu (entry)**
- Requirement có AC đúng dạng máy đọc được; `security-requirements.md` đã duyệt ở HITL #1.
- RoE còn hạn; seed smoke pass; digest của container khớp RoE.
- Test case đã duyệt ở HITL #2 trước khi viết code.

**Tiêu chí kết thúc (exit)**: 2 nhóm, báo trạng thái riêng từng nhóm trong báo cáo hoàn tất.

**Nhóm 1: tiêu chí hoàn tất kiểm thử (quy trình)**
- 100 % AC có ít nhất 1 test case; mỗi test case truy vết được về AC.
- Mọi test case `automatable` có code, và pass hoặc fail kèm bug report đã duyệt; test case `semi-auto` (quét) có kết quả.
- Ma trận phân quyền chạy đủ ô trong phạm vi; mọi cảnh báo quét Medium trở lên có kết luận.
- Không còn test chập chờn chưa rõ nguyên nhân.
- Phát hiện của review cuối đã xử lý; RTM sinh lại từ lần chạy chính thức.
- Mọi dòng của bảng "Cổng ủy quyền" có ngày xác nhận của chủ đồ án.

**Nhóm 2: tiêu chí sẵn sàng phát hành (chất lượng sản phẩm)**
- Ứng dụng huấn luyện không phát hành: thay bằng báo cáo đánh giá có danh sách phát hiện theo mã chuẩn, rủi ro còn lại và giới hạn của đợt (`pipeline-security-web-api.md` mục 11).

**Tiêu chí tạm dừng (suspension)**
- Hệ thống chậm bất thường, 5xx liên tiếp, digest khác RoE: dừng, `env-issue`.
- Hết ngân sách request: dừng nhóm đó, hỏi chủ đồ án.
- RoE hết hạn: dừng mọi request.

**Tiêu chí chạy lại (resumption)**: điều kiện gây tạm dừng đã hết, container dựng lại sạch và chủ đồ án xác nhận chạy tiếp.

## 8. Lịch và sản phẩm bàn giao
| Đợt / mốc | Hoạt động | Sản phẩm bàn giao |
|---|---|---|
| 2026-12-19 | Tiếp nhận, RoE, dựng dự án | `intake.md`, `security/rules-of-engagement.md`, `CLAUDE.md` |
| 2026-12-19 | Phân tích, mô hình đe doạ, thiết kế | `spec-review.md`, `security-requirements.md`, `viewpoint.csv`, `test-cases.csv`, `authz-matrix.csv`, `payloads.md` |
| 2026-12-19 | Code, quét, chạy, phân loại | `tests/specs/`, `run-results/`, `alerts.csv`, `triage.md` |
| 2026-12-19 | Bug report, RTM, review cuối, hoàn tất | `defects.md`, `rtm.md`, `reviews/`, báo cáo hoàn tất |

## 9. Vai trò và trách nhiệm (RACI rút gọn)

| Việc | Chủ đồ án | Orchestrator (AI) | Agent theo bước (AI) | qa-reviewer (AI) |
|---|---|---|---|---|
| RoE, đích, phạm vi | A | R | – | C |
| Câu yêu cầu bảo mật, TC | A | R | R | C |
| Code test, chạy, quét | I | A | R | C |
| Bug, severity, priority | A | R | R | C |
| Commit, push | A | R (commit cục bộ) | – | C |

- PO, dev của sản phẩm: không có (ứng dụng huấn luyện); chủ đồ án đóng vai PO khi chốt priority.

## 10. Giao tiếp và điểm duyệt (HITL)
| Điểm duyệt | Sau bước | Người duyệt nhận | Người quyết | Đầu ra |
|---|---|---|---|---|
| HITL #0 | tiếp nhận `[0a]` | `intake.md`, RoE, câu hỏi mục "Tiếp nhận" | chủ đồ án | phạm vi, đích, RoE |
| HITL #1 | phân tích `[1]` | `security-requirements.md`, `spec-review.md`, câu hỏi bước 1, kế hoạch này | chủ đồ án | SR đã duyệt, kế hoạch đã duyệt |
| HITL #2 | thiết kế `[2]` | `test-cases.csv`, `authz-matrix.csv`, `payloads.md` | chủ đồ án (QA lead) | TC `approved` |
| HITL #3 | chạy `[4]`, quét `[4z]` | `triage.md`, `alerts.csv` | chủ đồ án | bug, severity, dương tính giả |

Quy tắc giao tiếp:
- Agent chỉ trao đổi qua file; chỉ orchestrator gọi agent.
- Phiếu HITL do orchestrator tóm tắt phải qua qa-reviewer đối chiếu với `q-and-a.md`.
- Báo tiến độ 4 phần: Đã xong (kèm kết quả kiểm chứng), Đang làm, Sắp làm, Cần người dùng quyết.
- Quyết định của feature ghi vào `q-and-a.md`; quyết định cấp dự án và sai sót của AI ghi vào `docs/ai-log.md`.
- Push lên repo chung do chủ đồ án quyết; commit cục bộ ở các mốc.
- Cổng ủy quyền cho agent: đợt 2026-12-19 chủ đồ án ủy quyền HITL #0 → #3 cho orchestrator; mỗi cổng một dòng ở bảng "Cổng ủy quyền" của `q-and-a.md`, chủ đồ án xác nhận sau đợt.

## 11. Rủi ro dự án và cách xử lý
| Rủi ro | Cách xử lý |
|---|---|
| AI biết sẵn lời giải thử thách của Juice Shop từ dữ liệu huấn luyện, oracle mất độc lập | Expected lấy từ SR đã duyệt; endpoint chỉ từ mã phía trình duyệt và khám phá hợp lệ; review soát CK-SEC-08 |
| Test ghi dữ liệu làm bẩn đích, kết quả lần sau sai | Dựng lại container trước mỗi lần chạy chính thức, kiểm digest |
| Tag `latest` đổi ảnh | Kiểm digest sau mỗi lần dựng lại; khác thì HITL #0 bổ sung |
| Bằng chứng lộ token | Không in token; kiểm riêng tư bằng `check:docs` và quét chuỗi trước commit; quét bí mật bằng Gitleaks (ảnh Docker ghim digest) trên toàn bộ lịch sử git trước khi đóng đồ án (SEC-14) |
| Quyết định ủy quyền chưa qua người | Bảng Cổng ủy quyền có hạn xác nhận; nêu ở báo cáo |

## 12. Câu hỏi mở và giả định
- Không còn câu hỏi mở; Q1 → Q11 ở `qa-runs/juice-shop-basket-authz-api/q-and-a.md` đã trả lời.
- Giả định: chỉ có hai vai khách hàng để thử; kết luận về vai đặc quyền chỉ ở chiều "khách hàng bị từ chối".

## Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 2026-12-19 | Tạo kế hoạch bản 1.0, duyệt ở HITL #1 theo ủy quyền |
| 2026-12-19 | Mục 5: ghi đúng cách tái hiện độc lập đã dùng (script riêng, lệnh `curl` tương đương trong bug report), theo review cuối C1 |
| 2026-12-22 | Mục 11, rủi ro lộ token: thêm lần quét Gitleaks trên lịch sử git trước khi đóng đồ án |
| 2026-12-22 | Mục 5: thêm CI chạy kiểm tra không cần hệ thống được test |
