# Checklist soát riêng của topic web-api-playwright (checklist-web-api-playwright)

Họ checklist của qa-reviewer chỉ dùng cho topic web và API bằng Playwright: code test, kết quả chạy, vòng healer, test API, cùng lệnh máy kiểm và chạy thử của reviewer.

- **Ai dùng**: qa-reviewer, đọc cùng họ chung ở agent qa-reviewer mục 5
- **Họ**: `CK-SG` (17), `CK-EXEC` (12), `CK-HEAL` (4), `CK-API` (9); mã của v0.1 giữ nguyên
- **Đích khi copy**: `docs/qa-kit/checklist-web-api-playwright.md`
- **Họ chung** (`CK-PLAN`, `CK-REQ`, `CK-TD`, `CK-HITL`, `CK-TI`, `CK-DEF`, `CK-RT`, `CK-FINAL`, `CK-CR`, `CK-CI`, `CK-INT`): agent qa-reviewer

## Quy ước

- Mỗi dòng có mã `CK-<bước>-nn` để file review trích (Đạt / Không đạt + bằng chứng). Dòng gắn "(Khuyến nghị)" chỉ áp khi điều kiện có mặt; bỏ qua thì ghi lý do.
- Mã của các họ này có từ v0.1 nên giữ nguyên khi chuyển sang file topic; topic mới chỉ dùng họ riêng, không thêm mục vào họ chung (G-13 của bản gộp hướng dẫn v0.2; [doc-standard-core.md](doc-standard-core.md) mục 9).
- Mã `PW-` tra ở [rules-web-api-playwright.md](rules-web-api-playwright.md), `LPW-` ở [lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md).

## 1. Lệnh của reviewer ở topic này

- **Không ghi vào `qa-runs/` khi chạy thử.** Chỉ executor-playwright được dùng `npm run test:run`, `npm run test:evidence`, `EVIDENCE=1` (ghi vào `run-results/`, `evidence/`).
  - Script đã chặn bằng máy: thiếu cờ `--official` thì `test:run` / `test:evidence` / `test:stability` từ chối chạy.
  - Bạn chạy lại để kiểm: `npx playwright test <spec> -g "<TC>" --reporter=json`, kết quả ghi ra thư mục nháp (xem `qa-orchestrator.md`).
- **Máy kiểm trước, người soát sau** (chốt ở đồ án mẫu 2026-11-29). Trước khi review, chạy `npm run check:docs -- <feature>`:
  - máy bắt: ký tự xuống dòng CRLF, link hỏng, CSV lệch cột, TC / AC / BUG id lệch giữa CSV, spec, `known-issues.md`, `bugs.ts`, `defects.md`, trạng thái bug RTM đọc được, thông tin cá nhân;
  - lỗi script đã báo thì ghi gộp 1 dòng, **không** tốn công dò lại bằng tay; dành thời gian cho phần máy không bắt được: oracle, biến thể, mong đợi so với Q&A **nguyên văn**, severity.
- Kiểm chứng trên web thật bằng công cụ trình duyệt (MCP) của qa-reviewer, ghép lúc copy theo [mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 3; đóng trình duyệt khi xong.

## 2. Code test (CK-SG; script-gen-playwright)

- [ ] **CK-SG-01** Mỗi TC tự động hóa được có đúng 1 test, tên bắt đầu bằng TC id, tag truy vết (AC, màn hình, bug) khớp tài liệu
- [ ] **CK-SG-02** Assertion theo **kết quả mong đợi của TC**, không theo hành vi hiện tại. Không hạ expected để khớp bug
- [ ] **CK-SG-03** Locator theo thứ tự ưu tiên (role → label → test id → CSS). Không XPath, không chỉ số cố định (PW-01)
- [ ] **CK-SG-04** Sau **mỗi lần đổi trang** (click, Back, tải lại, đăng xuất): chờ phần tử **chỉ trang đích mới có**, không chỉ chờ URL. Không dùng phần tử có ở nhiều trang làm mốc (PW-03)
- [ ] **CK-SG-05** Không chờ cứng theo thời gian. Ngưỡng chờ đặc biệt áp cho **mọi** bước liên quan
- [ ] **CK-SG-06** Bug đã biết: đánh dấu "fail như mong đợi" + bug id. Mỗi biến thể kiểm bằng assertion mềm (soft) + thời gian chờ ngắn, bắt đầu từ trạng thái riêng (PW-17, PW-18)
- [ ] **CK-SG-07** Ước lượng thời gian chạy: test nhiều biến thể có đủ thời gian để chạy **hết** mọi biến thể
- [ ] **CK-SG-08** `npm run typecheck` + `npm run lint` 0 error (reviewer tự chạy; lỗi cú pháp, biến chưa khai báo, thiếu `await` không được lọt tới lúc chạy). Mỗi `eslint-disable-next-line` có `-- <lý do>` và lý do đứng vững (luật báo sai thật, không phải tắt cho qua)
- [ ] **CK-SG-09** Test độc lập. Page Object không chứa assertion nghiệp vụ. Dữ liệu dùng chung đặt ở thư mục dữ liệu
- [ ] **CK-SG-10** **Không "lệch chuẩn" (drift) như code AI hay viết** (nguồn: chia sẻ cộng đồng, 2026-11-28):
  - import `test` / `expect` từ `../fixtures` (web) hoặc `../fixtures/api` (API), không từ `@playwright/test`, không kéo thêm thư viện khi dự án đã có helper;
  - dữ liệu lấy từ `tests/data` / helper, **không tự bịa** email, id, ngày cứng;
  - cấu trúc giống spec mẫu tốt nhất đang có trong đồ án (đồ án mẫu: SD-101 cho web, RB-101 cho API): thao tác nằm trong Page Object / client, setup không lặp, đặt tên nhất quán
- [ ] **CK-SG-11** **Mỗi assertion fail được khi tính năng hỏng** (assertion drift, kiểu nguy hiểm nhất):
  - có bước **đối chứng trước thao tác** (thứ được kiểm chưa có sẵn: chữ xác nhận không nằm sẵn trong tiêu đề hay trong chính ô nhập);
  - chỉ đọc phần **mới xuất hiện / mới đổi** sau thao tác, hoặc kiểm trạng thái phía server;
  - nghi ngờ thì **cố tình làm hỏng một lần** trong thư mục nháp (web: `page.route` trả 500 cho request của tính năng; API: trỏ biến base URL của project API (đồ án mẫu: `RB_BASE_URL`) sang máy chủ giả trả sai; chỉ `npx playwright test -g`, kết quả ra thư mục nháp, **không** `EVIDENCE=1` / `test:run`, xem LC-15) rồi xem test có đỏ không (C-02, LPW-08)
- [ ] **CK-SG-12** Ảnh evidence chụp **sau** thao tác gây lỗi, đủ mọi biến thể / mọi trang của bug, ghi chú đúng sự thật
- [ ] **CK-SG-13** Dấu hiệu "xanh giả" (Khuyến nghị; ADD-33):
  - assertion chỉ kiểm có tồn tại (`toBeDefined`, `toBeTruthy` trên status) mà không kiểm giá trị; expected tính bằng chính công thức sản phẩm dùng; `expect` nằm trong `catch`; mock / route giả chính thứ đang test (PW-30); mọi TC của một luồng đều là đường thành công;
  - câu hỏi nhanh: "đổi `>=` thành `>` hay bỏ một bước ghi ở sản phẩm thì test này có đỏ không?" Mức do reviewer chấm như mọi phát hiện.
- [ ] **CK-SG-14** Thao tác ghi thành công kiểm bằng nguồn độc lập (PW-33); fixture dọn dữ liệu sau khi đã lưu evidence, dọn lỗi phải báo (PW-34). (Khuyến nghị)
- [ ] **CK-SG-15** Gửi form nhiều lần trong một phiên: mỗi lần chờ response của chính lần gửi rồi mới đọc thông báo; thông báo kiểm bằng assertion tự thử lại, có dấu hiệu chỉ lần này có (PW-40, LPW-20). (Khuyến nghị)
- [ ] **CK-SG-16** Test phiên giả mạo (token, cookie giả) khởi động lại ứng dụng bằng một lần tải trang đầy đủ, không chỉ đổi hash; có bằng chứng kiểm đột biến một lần (PW-41, LPW-19). (Khuyến nghị)
- [ ] **CK-SG-17** Báo cáo giao việc liệt kê các lần chạy thử của script-gen-playwright (lệnh, số test, kết quả, số request) và số lần nằm trong giới hạn của PW-39; không lần nào ghi vào `qa-runs/`. (Khuyến nghị)

## 3. Kết quả chạy (CK-EXEC; executor-playwright)

- [ ] **CK-EXEC-01** Đọc **từng lỗi** của từng test, không chỉ con số tổng
- [ ] **CK-EXEC-02** Test "bug đã biết" fail **đúng assertion của bug**. Lỗi hết giờ, không tìm thấy phần tử, đóng trang, lỗi cú pháp là **lỗi code test**, không tính là bug (PW-19)
- [ ] **CK-EXEC-03** Phân loại flaky / script-issue / real-bug có bằng chứng (trace, ảnh, log). Đã chạy lặp để loại chập chờn (PW-21):
  - nhãn flaky có bằng chứng nguyên nhân phía test, chưa loại được nguyên nhân sản phẩm thì là real-bug x/N;
  - danh sách flaky có trong phiếu HITL #3; nhãn flaky chỉ đóng bằng `flaky_closed` ở bước "Chốt flaky" hay do người duyệt (R2-03)
- [ ] **CK-EXEC-04** Bug đã biết mà bỗng pass phải được điều tra (đã sửa? hay test không còn bắt được?)
- [ ] **CK-EXEC-05** Kết quả trên CI và trên máy local có khác nhau không, vì sao; đọc số test flaky (pass nhờ retry) của lần chạy CI gần nhất, khác 0 thì đưa vào chốt flaky
- [ ] **CK-EXEC-06** Số test đã chạy bằng số dự kiến (C-04, LPW-04)
- [ ] **CK-EXEC-07** Lần chạy là lần chính thức (file trong `run-results/` do script ghi) và khớp phiên bản code hiện tại (C-05)
- [ ] **CK-EXEC-08** Lỗi môi trường tách khỏi flaky và bug (`env-issue`, C-08, PW-25); `spec-gap` có câu hỏi đề xuất đủ bối cảnh. (Khuyến nghị)
- [ ] **CK-EXEC-09** Kết quả của lần chạy evidence (`run-results/evidence-*.json`) khớp kết quả RTM dùng; evidence chụp trên đúng code hiện tại. (Khuyến nghị; soát QA v0.1 SQ-A03)
- [ ] **CK-EXEC-10** Test tay: mỗi TC làm tay có lý do M1–M7, phiên trình duyệt mới, kết quả trong `manual-*.json` và mục "Chạy tay" của `triage.md`; kết quả M2, M7 có người duyệt xác nhận (`confirmed_by` trong `manual-*.json`; RTM không còn "Chờ xác nhận"). (Khuyến nghị; soát QA v0.1 SQ-B02, SQ-C02, R2-04)
- [ ] **CK-EXEC-11** Phase 0 đã chạy trước lần chạy chính thức; không đạt thì cả lần chạy ghi Blocked (môi trường), có lệnh và lỗi nguyên văn, `labels.json` gắn `env-issue`. (Khuyến nghị; soát QA v0.1 SQ-B02)
- [ ] **CK-EXEC-12** Nhóm cần cài đặt worker riêng chạy trong cùng lần chạy chính thức bằng `--serial=<tag>`: file kết quả có `groups`, tổng số test các nhóm bằng số dự kiến, nhóm có tag không bị skip vì số worker (PW-20, LPW-21). (Khuyến nghị)

## 4. Vòng healer (CK-HEAL; healer-playwright) (Khuyến nghị; F-07)

- [ ] **CK-HEAL-01** `healing-log.md` ghi nguyên nhân gốc, cách sửa, kết quả tự kiểm cho từng TC
- [ ] **CK-HEAL-02** Không đổi expected, không `skip` / `fixme`, không thêm / dời / xóa `test.fail()` / `gateThenFail()` / nhãn `CORRECT`, không tăng timeout, không `force: true` (PW-07, PW-18)
- [ ] **CK-HEAL-03** Locator mới cùng vai trò, cùng nghĩa với phần tử cũ; `reclassify: real-bug` có bằng chứng (snapshot trước / sau)
- [ ] **CK-HEAL-04** Đã soát assertion lân cận; typecheck + lint 0 error; TC `needs-manual-fix` có đề xuất

## 5. API (CK-API; feature `-api`, thêm vào các checklist trên)

- [ ] **CK-API-01** Mã trả về đúng chuẩn HTTP (RFC 9110) và đúng câu trả lời Q&A: 400 dữ liệu sai, 401 / 403 quyền, 404 không có, 405 / 406 / 415 header, **không 5xx** cho lỗi của người gọi
- [ ] **CK-API-02** **Báo lỗi thì không được ghi dữ liệu**: mọi biến thể trả 4xx / 5xx đều `GET` lại so mốc (BUG-49, 58, 60: báo lỗi mà vẫn tạo / sửa)
- [ ] **CK-API-03** Header `Accept` / `Content-Type`: có, không gửi, giá trị lạ, nhiều giá trị; body rỗng thật (0 byte, không phải `""`)
- [ ] **CK-API-04** Gửi lại lần 2 (idempotent): `PUT` / `DELETE` lặp lại cho cùng kết quả; `POST` lặp có tạo trùng không
- [ ] **CK-API-05** Quyền: không token, token sai / hết hạn / của người khác, sai kiểu xác thực, trên **mọi** endpoint ghi
- [ ] **CK-API-06** Hệ thống dùng chung: chỉ khẳng định trên dữ liệu của chính test, dọn bằng `GET` + khớp chủ trước **mọi** lần ghi / xóa (LPW-11), ngân sách request / đăng nhập sai
- [ ] **CK-API-07** Mong đợi trong test và bug report **không hẹp hơn** câu trả lời Q&A (vd Q7 f "400 hoặc `[]`": test phải nhận cả hai)
- [ ] **CK-API-08** Phạm vi có phân quyền: quyền theo thuộc tính (OWASP API3: gửi thêm trường không được sửa, response trả thừa trường nhạy cảm) và theo chức năng (API5: tài khoản thường gọi endpoint quản trị) (PW-37); API4, API6, API9 ghi "ngoài phạm vi" kèm lý do. (Khuyến nghị; ADD-31)
- [ ] **CK-API-09** Thao tác ghi thành công đọc lại bằng nguồn độc lập (PW-33); gửi đồng thời chỉ trên môi trường riêng (PW-38). (Khuyến nghị)

## 6. Quy tắc topic cho họ chung

Dòng của họ chung (agent qa-reviewer mục 5) ghi "quy tắc topic"; ở topic này đọc là:

- CK-TD-09: thao tác tạo dữ liệu đã thử đủ 4 cách (PW-14).
- CK-TI-07: bug đã biết của trang feature khác theo từng tài khoản (PW-15).
- CK-DEF-08: đúng PW-17, PW-18, đạt CK-SG-06, CK-SG-11; lần chạy chính thức `-g` các TC đó; typecheck, lint 0 error.
- CK-CI-01: PW-27, PW-36.

## Nguồn

- Mục 2 → 5: chuyển nguyên văn từ agent qa-reviewer mục 5 (kit v0.1.0; gốc: nguồn P: `.claude/agents/qa-reviewer.md` (`867d71c`), checklist thêm mã `CK-<bước>-nn` theo quyết định chủ kit 5); mã không đổi; dòng dài của CK-SG-10, 11, 13, CK-EXEC-03 tách ý thành dòng con, giữ chữ.
- Mục 1: nguyên văn ý 12, 13 của agent qa-reviewer mục 1 (nguồn P), phần lệnh riêng của topic; ý 13 tách dòng con.
- Mục 6: phần riêng của topic chuyển từ CK-TD-09, CK-TI-07, CK-DEF-08, CK-CI-01 của agent qa-reviewer (v0.2 cụm 8-0 phần C1), mã không đổi.
- CK-SG-15 → 17, CK-EXEC-12: bài học của nguồn W (PW-39, PW-40, PW-41, PW-20), mã mới lấy số trống tiếp theo của họ.
- Lý do tách: hướng dẫn PM v0.2 mục 3.1, 3.7; G-13 của bản gộp hướng dẫn v0.2; quyết định chủ kit 24. Các dòng thêm của v0.1 (CK-SG-13, 14, CK-EXEC-06 → 11, CK-HEAL, CK-API-08, 09) giữ nguồn như ở agent qa-reviewer v0.1: [sources-core.md](sources-core.md) mục 7.
