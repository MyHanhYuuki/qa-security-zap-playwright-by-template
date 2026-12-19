# Quy tắc riêng kiểm thử bảo mật web và API (rules-security-web-api)

Quy tắc riêng của kiểm thử bảo mật động web và REST API, mỗi quy tắc một mã `SEC-nn`; đọc sau `rules-core.md` và `rules-web-api-playwright.md`.

- **Áp dụng cho**: orchestrator, agent của topic `security-web-api`, người làm cùng
- **Mã**: `SEC-01` → `SEC-15`
- **Hiệu lực**: Bắt buộc hoặc Khuyến nghị (cách đọc ở [rules-core.md](rules-core.md) mục 1)
- **Topic nền**: `web-api-playwright`; quy tắc `PW-nn` vẫn áp
- **Khi trái quy tắc core hay topic nền**: quy tắc này thắng, lý do ghi trong khối

## 1. Cách đọc

- Khối `### SEC-nn. <tên>` có 5 nhãn như quy tắc core: **Quy tắc**, **Vì sao**, **Kiểm bằng**, **Hiệu lực**, **Nguồn** ([rules-core.md](rules-core.md) mục 1).
- Mã nguồn P, L, O, K, B ở [sources-core.md](sources-core.md) mục 1; trang chính thức của nguồn O và ngày đọc ở [sources-core.md](sources-core.md) mục 2.9.
- Không lặp quy tắc core và topic nền: chỗ đã có (C-47 đích được phép, PW-23 dữ liệu của mình, PW-24 ngân sách, PW-26 che bí mật, PW-37 phân quyền theo thuộc tính và chức năng, PW-38 gửi đồng thời) thì khối ở đây trỏ mã và chỉ thêm phần riêng.
- Mã theo luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9; quy tắc bỏ thì giữ khối, thêm dòng **Trạng thái**.
- Mã chuẩn ngoài ghi kèm năm hay phiên bản: `API1:2023`, `WSTG-ATHZ-04` (WSTG v4.2), `CVSS:4.0/…` (SEC-10).

## 2. Cho phép và phạm vi

### SEC-01. RoE được duyệt ở HITL #0 trước mọi request bảo mật
- **Quy tắc**:
  - Quy tắc tham gia (RoE) viết theo [template-rules-of-engagement-security-web-api.md](template-rules-of-engagement-security-web-api.md), lưu ở `security/rules-of-engagement.md` của đồ án, là mục của phiếu HITL #0 (không phải cổng riêng).
  - RoE có đủ: đích được phép (khớp `qa-targets.json`), ảnh và digest của hệ thống được test, đích loại trừ, kỹ thuật được phép và bị cấm, quét chủ động có được phép không, khung giờ, giới hạn số lần thử, tài khoản test, xử lý dữ liệu và bằng chứng, điều kiện dừng, người liên hệ, ngày duyệt, hạn.
  - Chưa có dòng `Duyệt RoE` hay RoE đã hết hạn: không gửi request bảo mật nào (quét thụ động, script tấn công, payload); agent chỉ đọc tài liệu. Đổi phạm vi là RoE mới, duyệt lại ở HITL #0 bổ sung.
- **Vì sao**: tác động lên hệ thống chưa được phép là vi phạm pháp luật và đạo đức; ngày hạn buộc xác nhận lại khi đợt test kéo dài.
- **Kiểm bằng**: máy: `scripts/run-zap.mjs` từ chối chạy khi thiếu dòng duyệt hay quá hạn; orchestrator kiểm trước bước `[1]` và `[4]`; qa-reviewer CK-SEC-01.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: quyết định chủ kit 25, 30; C-47; hướng dẫn QA v0.2 SEC-01

### SEC-02. Mọi công cụ bảo mật qua máy kiểm đích trước khi gửi
- **Quy tắc**:
  - Script Playwright đi qua chặn đích của topic nền (`tests/utils/target-guard.ts`); công cụ ngoài Playwright (ZAP trong Docker, script dùng một lần) gọi `scripts/check-target.mjs` với mọi URL sẽ gửi, kể cả URL tài liệu OpenAPI và địa chỉ server khai trong tài liệu đó; URL bị chặn thì dừng, không hỏi lại, không đổi danh sách.
  - Container không tới được `127.0.0.1` của máy chủ (tài liệu Docker của ZAP): chỉ đổi tên host của một đích đã kiểm sang mạng container của hệ thống được test hoặc tên host đặc biệt của Docker (`host.docker.internal`), giữ nguyên cổng; không thêm đích mới.
  - Đích của ca SSRF, webhook, URL gọi lại chỉ là địa chỉ nội bộ của chính hệ thống được test hay dịch vụ giả lập cục bộ có trong danh sách.
- **Vì sao**: với bảo mật, gõ nhầm host là tấn công bên thứ ba; luật quan trọng được chặn bằng máy thay vì nhắc (PW-20, PW-24).
- **Kiểm bằng**: máy: test đơn vị `tests/unit/check-target.unit.ts` có ca host lạ, cổng khác phải bị chặn; qa-reviewer CK-SEC-02.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: quyết định chủ kit 25 (chỉ hệ thống được phép); C-47; O ZAP Docker (mục "Scanning an app running on the host OS"), Docker Desktop (`host.docker.internal`)

### SEC-03. Payload chỉ từ nguồn chính thức, lành tính, ghi nguồn từng payload
- **Quy tắc**:
  - Payload lấy từ tài liệu chính thức của OWASP (WSTG v4.2, trang OWASP API Security Top 10 2023) hay tài liệu chính thức của công cụ; mỗi payload ghi ở `payloads.md` của feature kèm nguồn (mã WSTG hay trang, URL) và ngày đọc.
  - Chỉ chuỗi đánh dấu lành tính (vd chuỗi thử XSS của WSTG-INPV-01 với giá trị đánh dấu riêng); không payload ghi, xoá dữ liệu hay chạy lệnh hệ điều hành, không mã độc, không payload do AI sinh mà chưa đối chiếu nguồn.
  - Thuộc tính thừa để thử phân quyền theo thuộc tính (vd `role`) là payload, cũng ghi nguồn.
- **Vì sao**: payload tự chế có thể phá dữ liệu, môi trường; nguồn ghi rõ thì người soát đối chiếu được.
- **Kiểm bằng**: qa-reviewer đối chiếu từng payload với nguồn (CK-SEC-05).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: quyết định chủ kit 25 (BL-30); O WSTG v4.2 WSTG-INPV-01

### SEC-04. Quét thụ động trước, chủ động sau, chỉ trên đích cục bộ, có giới hạn thời gian
- **Quy tắc**:
  - Thứ tự trong một feature: quét thụ động (ZAP baseline, quét API ở chế độ an toàn `-S`) → test có chủ đích (Playwright) → quét chủ động.
  - Quét chủ động chỉ khi RoE ghi "Quét chủ động: được phép", chỉ trên đích cục bộ, có giới hạn thời gian (`run-zap.mjs` xoá container khi quá giờ, vì `-T` chỉ giới hạn lúc khởi động và chờ quét thụ động; `maxScanDurationInMins` khi dùng Automation Framework) và chạy sau khi quét thụ động không có lỗi môi trường.
  - Mỗi lần quét ghi `run.json`: lệnh, ảnh và digest, đích, thời lượng, mã thoát.
- **Vì sao**: baseline của ZAP không tấn công; full scan "does perform actual 'attacks'" và có thể chạy rất lâu; job activeScan mặc định không giới hạn thời gian.
- **Kiểm bằng**: máy: `run-zap.mjs` thêm `-S` khi thiếu `--active`, từ chối `--active` khi RoE không cho; qa-reviewer CK-SEC-06.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O ZAP Baseline Scan, API Scan, Full Scan, Automation Framework job activeScan

### SEC-05. Cảnh báo máy quét chưa phải bug; luật IGNORE có lý do và người duyệt
- **Quy tắc**:
  - Mỗi cảnh báo được đánh mã `ALR-nnn`, xác minh bằng request tái hiện có bằng chứng trước HITL #3; kết luận: `real-bug`, `false-positive` (ghi lý do), `needs-manual-verify`.
  - Cảnh báo chưa xác minh không vào HITL #3 và không đếm là bug.
  - Mỗi dòng IGNORE hay INFO của `security/zap/rules.tsv` có "lý do:" và "duyệt:"; không IGNORE cả nhóm luật để bớt nhiễu. Nới luật để lần quét "xanh" là đổi oracle (C-48).
- **Vì sao**: máy quét báo dương tính giả; báo nhầm làm mất niềm tin như bug báo nhầm khi khám phá (LPW-02); file luật nới dần che lỗi.
- **Kiểm bằng**: máy: `run-zap.mjs` từ chối file luật thiếu lý do; qa-reviewer CK-SEC-07 và `git diff` của file luật.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O ZAP Baseline Scan (file cấu hình WARN / IGNORE / FAIL / INFO); P LPW-02 (ý); C-48

### SEC-13. Thử giới hạn và vét cạn với số lần nhỏ, không chạy từ chối dịch vụ
- **Quy tắc**:
  - Thử rate limit, khoá tài khoản bằng số lần vừa đủ vượt ngưỡng ghi trong RoE (vd ngưỡng + 2), đếm bằng máy như ngân sách của PW-24.
  - Không chạy test từ chối dịch vụ, không gửi tải lớn (tải thuộc topic hiệu năng); `API4:2023` chỉ kiểm có giới hạn (kích thước trang, số lần), không kiểm sức chịu.
  - Hệ thống được test chậm bất thường hay trả lỗi 5xx liên tiếp: dừng, ghi `env-issue`, hỏi người duyệt.
- **Vì sao**: hướng dẫn chính thức của Juice Shop ghi máy chủ có thể sập khi bị công cụ tự động, nhất là script vét cạn, tấn công; một lần sập làm mọi kết quả sau sai.
- **Kiểm bằng**: máy (bộ đếm); qa-reviewer CK-SEC-06.
- **Hiệu lực**: Bắt buộc cho bộ đếm (P PW-24); Khuyến nghị cho phần còn lại
- **Nguồn**: P PW-24; O Juice Shop companion guide "Running OWASP Juice Shop"

## 3. Thiết kế và oracle

### SEC-06. Oracle bảo mật có lớp trạng thái và ca hiệu chuẩn
- **Quy tắc**:
  - Mỗi TC bảo mật kiểm ba lớp: (1) mã trả về và rò rỉ (phản hồi không chứa dữ liệu người khác, hash, stack trace, đường dẫn máy); (2) trạng thái đọc lại bằng chủ sở hữu hợp lệ hay từ chính câu trả lời của server (token cấp ra), so với trước khi gửi; (3) hiệu chuẩn: một đối chứng dương phải đạt, và test phải đỏ khi lỗ hổng có mặt.
  - Phép dò rò rỉ không dùng cùng luật với bộ lọc của sản phẩm: dò cả biến dạng (mã hoá URL, base64, hoa thường, khoảng trắng).
  - Lỗ hổng đã biết đánh dấu bằng dữ liệu (`tests/security/known-vulns.ts`, loại `bug` trỏ `BUG-xx`, loại `calibration` cho lỗ hổng chủ đích của ứng dụng huấn luyện) và đóng bằng `gateThenFail` của topic nền (PW-18); không `skip`, không sửa expected.
- **Vì sao**: chỉ xem mã 403 là xanh giả khi server báo lỗi mà vẫn ghi (CK-API-02 của topic nền); 403 / 404 vì đường dẫn sai trông như phân quyền đúng nếu không có ca hiệu chuẩn; phép đo trùng điểm mù với bộ lọc thì báo sạch cả khi lộ.
- **Kiểm bằng**: qa-reviewer CK-SEC-04; lần chạy thử đổi một dòng `known-vulns.ts` thì test phải đỏ.
- **Hiệu lực**: Bắt buộc cho lớp trạng thái (P PW-16); Khuyến nghị cho ca hiệu chuẩn và phép dò biến dạng
- **Nguồn**: P PW-16, PW-18, CK-API-02; B `.claude/agents/qa-reviewer.md` mục 7 L3 (phép đo trùng điểm mù); hướng dẫn QA v0.2 SEC-06, SEC-07

### SEC-07. Ma trận phân quyền đủ vai, đủ thao tác, đọc và ghi
- **Quy tắc**:
  - Trục: vai (khách, người dùng A, người dùng B cùng vai, vai khác, quản trị, token hết hạn, token giả) × loại tài nguyên × thao tác (đọc, tạo, sửa, xoá, hành động nghiệp vụ) × quan hệ sở hữu (của mình, của người khác, không tồn tại).
  - Mỗi ô có kết quả mong đợi từ `security-requirements.md` của đồ án; ô không có câu trả lời thành câu hỏi (C-19), không đoán.
  - Ma trận lưu ở `authz-matrix.csv` (khuôn ở [tooling-security-web-api.md](tooling-security-web-api.md) mục 5); ma trận nhỏ thì chạy hết bằng script (LC-13); phân loại đúng mã: đổi định danh đối tượng là `API1:2023`, thuộc tính là `API3:2023`, gọi chức năng của vai khác là `API5:2023`.
- **Vì sao**: lỗ hổng lộ dữ liệu từng chỉ được thử chiều đọc (LC-09); AI bỏ sót bảo mật ở lượt đầu (LC-03); WSTG-ATHZ-04 dùng ít nhất hai người dùng và thử cả thao tác đổi trạng thái.
- **Kiểm bằng**: qa-reviewer CK-SEC-03; script đếm ô đã chạy trên tổng.
- **Hiệu lực**: Bắt buộc cho chiều đọc và ghi (P LC-09); Khuyến nghị cho phần còn lại
- **Nguồn**: P LC-03, LC-09, LC-13, PW-37; O WSTG v4.2 WSTG-ATHZ-04

### SEC-15. Ứng dụng huấn luyện: test basis là yêu cầu bảo mật, kiểm hộp đen
- **Quy tắc**:
  - Hệ thống cố ý có lỗ hổng (Juice Shop) không có đặc tả: đồ án viết `security-requirements.md`, mỗi câu kiểm được và trỏ mã WSTG hay `APIn:2023`, người duyệt duyệt ở HITL #1; bug đối chiếu với các câu này.
  - Kiểm hộp đen: không đọc mã nguồn, repo, lời giải hay bảng `Challenges`, không dùng endpoint cấu hình lộ đáp án; bảng điểm thử thách chỉ dùng làm ca hiệu chuẩn sau HITL #2.
  - Severity không hạ vì là ứng dụng huấn luyện (SEC-09).
- **Vì sao**: đọc đáp án làm oracle mất độc lập (C-09, C-11); luật chơi chính thức của Juice Shop coi các đường đó là gian lận.
- **Kiểm bằng**: qa-reviewer CK-SEC-08 (bằng chứng là thao tác hộp đen).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O Juice Shop companion guide "Rules of the game"; C-09, C-11; hướng dẫn QA v0.2 mục 3.2.1

## 4. Bằng chứng, dữ liệu, phân loại

### SEC-08. Bằng chứng che bí mật, kể cả giá trị suy ra; chỉ đủ để chứng minh
- **Quy tắc**:
  - Che token, cookie, mật khẩu, khoá và mọi giá trị suy ra từ chúng (token cắt bớt, đổi chữ ký) trong bằng chứng, log, báo cáo máy quét trước khi commit (PW-26).
  - Bằng chứng chỉ đủ chứng minh: đọc được một bản ghi của tài khoản test khác là đủ, không tải hàng loạt.
  - Sản phẩm thật: phát hiện Critical / High chỉ ghi ở repo riêng tư hay kênh riêng tới khi sửa (C-41); ứng dụng huấn luyện công khai thì ghi được.
- **Vì sao**: token suy ra không che từng lộ gần trọn token thật ở đồ án mẫu (PW-26); bằng chứng khai thác chi tiết là hướng dẫn tấn công.
- **Kiểm bằng**: máy kiểm tài liệu của topic nền (riêng tư); quét bí mật (SEC-14); qa-reviewer CK-SEC-09.
- **Hiệu lực**: Bắt buộc cho phần che (P PW-26); Khuyến nghị cho phần còn lại
- **Nguồn**: P PW-26; C-39, C-41, C-42

### SEC-09. Severity theo core; CVSS v4.0 là trường phụ
- **Quy tắc**: Severity của phát hiện chấm theo bảng của C-16 và chốt ở HITL #3. Phát hiện bảo mật ghi thêm vector CVSS v4.0 (`CVSS:4.0/…`, nhóm Base; Threat, Environmental khi biết; ghi rõ là CVSS-B hay CVSS-BTE) làm trường phụ tùy chọn; không suy severity từ điểm CVSS, không suy priority từ severity.
- **Vì sao**: CVSS cho điểm mức nghiêm trọng tương đối giữa các lỗ hổng, yêu cầu pháp lý và tổn thất tiền nằm ngoài phạm vi của nó; severity của kit là ảnh hưởng tới sản phẩm, một quyết định ở HITL #3 (LC-19).
- **Kiểm bằng**: qa-reviewer CK-SEC-10.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O FIRST CVSS v4.0 Specification Document; C-16; P LC-19

### SEC-10. Mã chuẩn ghi kèm phiên bản, lấy từ trang chính thức
- **Quy tắc**: Ghi `API1:2023`, `WSTG-ATHZ-04` kèm "WSTG v4.2", `CVSS:4.0/…`; không ghi số thứ tự trơn hay tên dịch; danh sách mã dùng trong đồ án lấy từ trang chính thức, ghi URL và ngày đọc ở kế hoạch test.
- **Vì sao**: danh sách OWASP dễ điền từ trí nhớ bản cũ; mã kèm phiên bản thì người soát đối chiếu được (doc-standard-core mục 8; K23 của kit).
- **Kiểm bằng**: qa-reviewer CK-SEC-08.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: K-05 (hướng dẫn QA v0.2); O OWASP API Security Top 10 2023, WSTG v4.2

### SEC-11. Không gửi dữ liệu của đợt test ra ngoài
- **Quy tắc**: Tắt telemetry, chia sẻ báo cáo, tính năng đám mây của công cụ quét; không dùng dịch vụ quét trực tuyến hay dịch vụ sinh đòn từ xa; kết quả, bằng chứng chỉ ở máy và repo của đồ án. Dùng dịch vụ ngoài là quyết định của người duyệt ở RoE.
- **Vì sao**: dữ liệu của hệ thống được test và phát hiện chưa sửa là dữ liệu nhạy cảm (C-42).
- **Kiểm bằng**: mục "Xử lý dữ liệu" của RoE; qa-reviewer CK-SEC-11.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-42; hướng dẫn QA v0.2 SEC-12

### SEC-12. Ảnh ghim digest; dựng lại hệ thống được test sau đợt tấn công
- **Quy tắc**:
  - Ảnh Docker của hệ thống được test và của ZAP ghim theo digest (`<ảnh>@sha256:…`), ghi ở RoE và `security/zap/settings.json`; `run.json` của mỗi lần quét ghi digest thật của ảnh đã chạy.
  - Sau quét chủ động hay test ghi dữ liệu (kể cả thăm dò bằng tay có `DELETE`, `PUT`), huỷ và dựng lại container từ digest trước lần chạy chính thức kế tiếp; bí mật đã dùng được xoay vòng ở hoàn tất.
- **Vì sao**: tag `latest`, `stable` đổi theo thời gian, kết quả không lặp lại được; dữ liệu rác của đợt tấn công làm sai lần chạy sau (PW-27, C-45).
- **Kiểm bằng**: máy: `run-zap.mjs` từ chối ảnh ZAP chưa ghim digest ở lần chạy chính thức; `run.json`; qa-reviewer CK-SEC-12.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: P PW-27; C-45; O ZAP Docker (ảnh `stable` dựng lại hằng tháng)

### SEC-14. Quét bí mật repo trước commit
- **Quy tắc**: Đồ án bảo mật chạy công cụ quét bí mật (vd Gitleaks; cài thêm phải hỏi, C-44) trên thay đổi trước mỗi commit và trên CI; báo cáo máy quét, phản hồi HTTP thô, ảnh chụp là chỗ dễ lọt token nhất.
- **Vì sao**: C-39 dựa vào máy kiểm; topic bảo mật sinh nhiều bằng chứng thô hơn mọi topic.
- **Kiểm bằng**: máy; qa-reviewer CK-FINAL-03.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-39; hướng dẫn QA v0.2 SEC-15

## Nguồn

- Đề xuất SEC-01 → SEC-15 của hướng dẫn QA v0.2 mục 3.3 và hướng dẫn PM v0.2 mục 2.1 (bản lưu ở `reviews/`, chỉ ở kit); mã chính thức do topic cấp, khác số tạm của hướng dẫn: đề xuất SEC-07 gộp vào SEC-06, đề xuất SEC-11 thành SEC-10, SEC-12 thành SEC-11, SEC-13 thành SEC-12, SEC-14 thành SEC-13, SEC-15 thành SEC-14; SEC-15 mới (ứng dụng huấn luyện).
- Ba luật an toàn Bắt buộc (SEC-01, SEC-02, SEC-03): quyết định chủ kit 25.
- Nguồn O đọc ngày 2026-12-19, danh sách trang ở [sources-core.md](sources-core.md) mục 2.9.
