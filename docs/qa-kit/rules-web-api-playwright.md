# Quy tắc riêng web và API bằng Playwright (rules-web-api-playwright)

Quy tắc chỉ đúng với web, API và Playwright, hợp nhất từ đồ án đã chạy thật và nguồn ngoài đã kiểm, mỗi quy tắc một mã `PW-nn`; đọc sau `rules-core.md`.

- **Áp dụng cho**: orchestrator, agent của topic `web-api-playwright`, người làm cùng
- **Mã**: `PW-01` → `PW-42`
- **Hiệu lực**: Bắt buộc hoặc Khuyến nghị (cách đọc ở [rules-core.md](rules-core.md) mục 1)
- **Khi trái quy tắc core**: quy tắc topic thắng, lý do ghi trong khối
- **Cách làm chi tiết**: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md)

## 1. Cách đọc

- Khối `### PW-nn. <tên>` có 5 nhãn như quy tắc core: **Quy tắc**, **Vì sao**, **Kiểm bằng**, **Hiệu lực**, **Nguồn** ([rules-core.md](rules-core.md) mục 1).
- Mã nguồn P, L, O, K, B định nghĩa ở [sources-core.md](sources-core.md) mục 1; mã gốc (R1–R31, lời dặn n, ai-log #n, L-n của qa-reviewer) ghi ở dòng **Nguồn**.
- Lệnh, tên thư mục, tag của đồ án mẫu (`npm run …`, `qa-runs/<feature>/`, `@bad-login`, `@full`, `RB_*`) là ví dụ; đồ án mới đặt giá trị của mình ở phiếu `setup-env-web-api-playwright.md` và `CLAUDE.md` của đồ án.
- Không lặp quy tắc core: chỗ nào core đã nói thì khối ở đây chỉ thêm phần thao tác Playwright và trỏ mã `C-nn`.
- Mã theo luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9 (khối đặt theo chủ đề, nên PW-39 → PW-42 nằm ở mục hợp nội dung); quy tắc bỏ thì giữ khối, thêm dòng **Trạng thái** và liệt kê ở mục 9.

## 2. Code test

### PW-01. Locator theo thứ tự ưu tiên, không XPath, không `.nth()` cố định
- **Quy tắc**: Locator: `getByRole` → `getByLabel`/`getByPlaceholder` → `getByTestId` (thuộc tính test id của hệ thống) → CSS. Không dùng XPath, không dùng `.nth()` cố định. Phần tử có hiệu ứng (menu trượt) thì chờ đúng trạng thái hoặc dùng test id.
- **Vì sao**: locator theo vị trí hay CSS dài gãy khi giao diện đổi, bấm nhầm phần tử. Quy tắc này chặt hơn lời dặn 6 ("không dùng XPath dài"); khi viết code thì quy tắc topic thắng (sổ xung đột ở [sources-core.md](sources-core.md) mục 3, dòng 10). Ví dụ (đồ án mẫu): thuộc tính test id là `data-test`.
- **Kiểm bằng**: máy: lint `playwright/no-nth-methods` ở mức `error` (code mẫu; ngoại lệ có lý do theo PW-04); reviewer ở review script-gen (checklist code test của qa-reviewer).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 1; L R18; lời dặn 6

### PW-02. Web-first assertion, không chờ cứng, không tăng retries để che flaky
- **Quy tắc**: Web-first assertion (`await expect(locator).toBeVisible()`). **Không** dùng `waitForTimeout`, `networkidle`, không tăng `retries` để che flaky. Hàm đọc trạng thái không tự chờ (vd `isEnabled()`, `isVisible()`) phải có giới hạn thời gian.
- **Vì sao**: chờ cứng chậm mà vẫn chập chờn (lời dặn 5); `isEnabled()` không giới hạn chờ làm test treo tới hết giờ khi nút biến mất, và `test.fail()` che mất các biến thể sau (đồ án mẫu, Bài 9).
- **Kiểm bằng**: máy: lint (chờ cứng, `networkidle`, `prefer-web-first-assertions`); reviewer ở review script-gen.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 2; L R19; lời dặn 5; nguồn P: `docs/learning/09-luong-thanh-toan.md` "Lỗi hay gặp"

### PW-03. Sau mỗi lần đổi trang, chờ phần tử chỉ trang đích mới có
- **Quy tắc**: Sau mỗi lần đổi trang: chờ phần tử **chỉ trang đích mới có**, không chỉ chờ URL. Method đổi trang của Page Object tự chờ dấu hiệu này; phần tử có ở nhiều trang không được dùng làm dấu hiệu. Ngưỡng chờ áp cho mọi bước của thao tác, không chỉ bước chờ URL.
- **Vì sao**: web đổi trang phía trình duyệt đổi URL trước, trang mới hiện sau; test chỉ chờ URL chập chờn trên CI và đọc nhầm phần tử của trang cũ mà vẫn pass (LPW-05).
- **Kiểm bằng**: reviewer ở review script-gen (mọi điểm đổi trang); máy: chạy lặp với CPU giả lập chậm (PW-21).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 3; P ai-log #9; P qa-reviewer L2, L3

### PW-04. Kiểm kiểu và lint sau mỗi lần sửa code test
- **Quy tắc**: Chạy kiểm kiểu và lint sau khi sửa code test (đồ án mẫu: `npm run typecheck` và `npm run lint`), phải 0 error trước khi giao. Tắt một luật lint chỉ bằng `// eslint-disable-next-line <luật> -- <lý do>` (có lý do); không tắt cả file.
- **Vì sao**: Playwright chạy TypeScript mà không kiểm kiểu; lỗi gõ nhầm chỉ lộ khi chạy và còn bị `test.fail()` che (LPW-06). Tắt luật không lý do che lỗi thật ở cả file.
- **Kiểm bằng**: máy: kiểm kiểu và lint trên CI ở mọi PR (PW-27); reviewer soát lý do của mọi `eslint-disable`.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 4; P ai-log #10; P qa-reviewer L5; nguồn P: `docs/learning/11-eslint-ci-va-hoan-thien.md` "Lỗi hay gặp"

### PW-05. Một test một TC, tên bắt đầu bằng TC id, có tag AC, độc lập
- **Quy tắc**: Một `test()` = một TC. Tên test bắt đầu bằng TC id (`TC-001 ...`), gắn tag `@AC-x` (thêm `@smoke`, `@BUG-xx`, tag màn hình khi cần). Mỗi test độc lập: tự chuẩn bị dữ liệu và trạng thái, không dựa vào test khác đã chạy trước.
- **Vì sao**: script kết quả và RTM nối kết quả về TC theo TC id ở đầu tên; test phụ thuộc thứ tự fail khi chạy song song hoặc chạy lẻ (lời dặn 7).
- **Kiểm bằng**: máy: máy kiểm tài liệu của topic so TC id giữa `test-cases.csv` và spec; `npx playwright test --list` khớp số TC tự động hóa; reviewer ở review script-gen.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 5; L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 5 Bước 3; lời dặn 7, 8

### PW-06. Không hardcode mật khẩu, dữ liệu test ở một chỗ
- **Quy tắc**: Không hardcode mật khẩu. Dùng thư mục dữ liệu test (đồ án mẫu: `tests/data/`), đọc `process.env` (xem `.env.example`). Dữ liệu dùng chung thêm vào file có sẵn (đồ án mẫu: `tests/data/users.ts`, `messages.ts`, nhóm mới cho feature), không tạo file trùng.
- **Vì sao**: mật khẩu trong code bị commit (C-39); dữ liệu trùng ở hai file thì sửa một quên một.
- **Kiểm bằng**: máy: máy kiểm tài liệu của topic (mục riêng tư); reviewer ở review script-gen.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 6; P `CLAUDE.md` "Bắt đầu chức năng mới" ý 6; L R26

### PW-07. Không sửa expected hay skip test để che bug
- **Quy tắc**: **Không bao giờ sửa expected hay dùng `test.skip`/`fixme` để che bug.** Agent sửa test (healer-playwright) chỉ sửa script-issue.
- **Vì sao**: test bị sửa cho xanh làm mất dấu bug đã biết; healer mặc định của Playwright được phép trả về test bị skip khi cho rằng chức năng hỏng, đồ án mẫu tự viết healer để cấm việc này (`pipeline-web-api-playwright.md` mục 14).
- **Kiểm bằng**: máy: lint `playwright/no-skipped-test` với `disallowFixme: true` (thiếu tùy chọn này thì `test.fixme()` lọt; đã thử với eslint-plugin-playwright 2.12.2, soát QA v0.1 SQ-D04); reviewer ở review script-gen và review sau vòng healer.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Quy ước viết test" ý 7; L R21
- **Quy tắc core**: C-48 (v0.2 nâng ý "không nới oracle để xanh" lên core cho mọi topic); khối này giữ cách làm riêng của Playwright

### PW-08. Page Object giữ locator và thao tác, spec giữ assertion
- **Quy tắc**:
  - Mỗi màn hình một Page Object: locator khai báo **một lần**, thao tác gói thành method; Page Object không chứa `expect`.
  - Trước khi tạo Page Object mới, kiểm Page Object có sẵn để dùng lại; chỉ thêm method mới.
  - Spec import `test`, `expect` từ fixture của dự án (đồ án mẫu: `../fixtures`, spec API từ `../fixtures/api`), không import thẳng từ `@playwright/test`.
- **Vì sao**: UI đổi một chỗ thì chỉ sửa một chỗ (lời dặn 8); import thẳng từ `@playwright/test` làm mất fixture evidence và điều kiện trước, import nhầm fixture web vào spec API sẽ mở trình duyệt.
- **Kiểm bằng**: reviewer ở review script-gen.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 5 Bước 3, mục 7 (dòng script-gen); nguồn L: `.claude/agents/script-gen.md` (dùng lại Page Object có sẵn); nguồn P: `docs/huong-dan-automation.md` mục 3, 4; lời dặn 8

### PW-09. Khám phá web: mỗi tình huống một phiên sạch
- **Quy tắc**: Khám phá web: **mỗi tình huống một phiên trình duyệt sạch** (context mới), chờ theo điều kiện, không chờ cứng. Kết quả lạ thì chạy lại trong phiên sạch, nghi script của mình trước khi báo bug.
- **Vì sao**: dùng chung phiên và chờ 300 ms làm báo nhầm 3 tài khoản không đăng nhập được (LPW-02).
- **Kiểm bằng**: reviewer ở review test-design (quan sát `O-xx` có ghi cách khám phá).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L R2; P ai-log #4

### PW-10. Script gọi Playwright không qua shell
- **Quy tắc**: Gọi Playwright từ script Node bằng `process.execPath` + `@playwright/test/cli`, **không qua shell**. Script chạy test cảnh báo khi exit code khác 0 hoặc không có test nào chạy.
- **Vì sao**: shell Windows cắt tham số `-g "A|B"` ở dấu `|`, 0 test chạy mà script vẫn tạo mục lục evidence (LPW-04).
- **Kiểm bằng**: người sửa script chạy thử với tham số có ký tự đặc biệt; kết hợp C-04 (đối chiếu số test đã chạy).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L R6; P ai-log #7

### PW-11. Evidence chụp ở bước quan trọng, ghi chú trung tính
- **Quy tắc**:
  - Gọi hàm chụp evidence ở **mỗi bước quan trọng** (đồ án mẫu: `evidence.shot(tên bước, { highlight, note })`: `highlight` = phần tử khoanh đỏ, `note` = người xem phải kiểm tra gì).
  - Ghi chú trên ảnh evidence phải trung tính hoặc chụp **sau** assertion, để khi bug được sửa ảnh không nói sai.
- **Vì sao**: ảnh có ghi chú khẳng định kết quả mà chụp trước assertion sẽ nói sai khi sản phẩm đổi; người xem cần biết kiểm chỗ nào.
- **Kiểm bằng**: reviewer ở review script-gen và review executor (mở ảnh evidence).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 5 Bước 3; L R22

### PW-12. Cấu hình thiết bị và test id đặt đúng chỗ
- **Quy tắc**: `devices[...]` ghi đè `viewport` đặt ở cấp trên: đặt trong project hoặc trong option video. `testIdAttribute` đặt trong `use` của config, truyền vào `browser.newContext()` không có tác dụng.
- **Vì sao**: cấu hình đặt sai chỗ bị bỏ qua mà không báo lỗi.
- **Kiểm bằng**: máy: smoke `@smoke` của code mẫu kiểm trang chủ có ít nhất một phần tử mang thuộc tính test id đã cấu hình (`tests/seed.spec.ts`), chạy ở bước 0 trước khám phá (Khuyến nghị; LPW-16); người sửa cấu hình chạy thử một test dùng `getByTestId` và một test đo kích thước; reviewer khi PR đổi `playwright.config.ts`.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L R23; W bài học 4 (smoke kiểm thuộc tính test id)

### PW-40. Gửi nhiều lần trong một phiên: đọc kết quả của chính lần gửi
- **Quy tắc**:
  - Luồng gửi một form nhiều lần trong cùng phiên (đăng nhập sai liên tiếp, khoá sau N lần, gửi lại sau lỗi): mỗi lần gửi đăng ký chờ response của chính lần đó **trước** khi bấm, chờ response kết thúc, rồi mới đọc thông báo hay trạng thái trên trang.
  - Kiểm thông báo bằng web-first assertion so với nội dung mong đợi của lần gửi này (`toHaveText`, `not.toHaveText`), không đọc một lần bằng `textContent()` / `innerText()` ngay khi phần tử thông báo hiện.
  - Thông báo của lần trước và lần này có thể giống nhau thì kiểm thêm một dấu hiệu chỉ lần này có (body của response lần này, bộ đếm, thông báo cũ biến mất trước).
- **Vì sao**: phần tử thông báo của lần gửi trước còn trên trang nên lệnh chờ "thông báo hiện" xong ngay và test đọc chữ cũ; test của luồng khoá tài khoản xanh hay đỏ theo thông báo của lần trước, không phải lần đang kiểm (LPW-20).
- **Kiểm bằng**: reviewer ở review script-gen (mọi vòng lặp gửi form, CK-SG-15).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: W bài học 13; W review script-gen L2

## 3. Thiết kế test và oracle trên web, API

### PW-13. Kiểm request thật sự gửi đi
- **Quy tắc**: Test API (và khám phá API): kiểm header và độ dài body **thật sự gửi đi**, không tin tham số truyền vào. Body rỗng thật là 0 byte (`Buffer.alloc(0)`); muốn thử "không có header" mà thư viện tự thêm header thì gửi request thô.
- **Vì sao**: `data: ''` bị Playwright đổi thành chuỗi JSON `""` (2 byte): test bỏ lọt một biến thể bug và AI đề xuất sai "bug đã hết" (LPW-12). Oracle chỉ có nghĩa khi request đúng là thứ định thử (C-11).
- **Kiểm bằng**: reviewer ở review script-gen (thử trên API thật các biến thể body rỗng, thiếu header).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P ai-log #17; nguồn P: `docs/learning/10-test-api.md` mục 4

### PW-14. Thao tác tạo dữ liệu thử đủ 4 cách
- **Quy tắc**: Với mọi thao tác tạo / gửi dữ liệu (Finish, Submit, đặt đơn): thử **2 tab**, **Back rồi gửi lại**, **bấm 2 lần**, gửi sau khi dữ liệu nguồn đã đổi; thêm mở thẳng URL của từng bước.
- **Vì sao**: thao tác tạo đơn chỉ thử một lần, một tab; thực tế 2 tab đặt được 2 đơn (LPW-09).
- **Kiểm bằng**: reviewer ở review test-design và test-impl (viewpoint luồng, TC trạng thái).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P qa-reviewer L14; nguồn P: `docs/learning/09-luong-thanh-toan.md` "Lỗi hay gặp", "Checklist"

### PW-15. TC đi qua trang của feature khác phải đối chiếu bug đã biết của trang đó
- **Quy tắc**: TC đi qua trang của feature khác: liệt kê bug đã biết của trang đó (`known-issues.md` / `defects.md` feature gốc) **theo từng tài khoản**; oracle lỗi console / mạng chỉ tính trên trang của feature đang test, lỗi ở trang kia ghi tham khảo.
- **Vì sao**: TC dương tính đặt oracle "0 lỗi suốt test" đi qua trang có bug đã biết của feature khác, lọt qua thiết kế và 2 lần review, tới lúc chạy mới lộ (LPW-10).
- **Kiểm bằng**: reviewer ở review test-impl (TC đi qua nhiều trang).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P qa-reviewer L16; nguồn P: `docs/learning/09-luong-thanh-toan.md` "Lỗi hay gặp"

### PW-16. Test API kiểm cả trạng thái đã lưu
- **Quy tắc**: Test API kiểm mã trả về, header, body **thô** và trạng thái **lưu ở server** (đọc lại bằng `GET`, so từng trường), không chỉ kiểm mã 200.
- **Vì sao**: bug nặng thường là "trả 200 mà làm sai": đăng nhập sai vẫn 200, ghi dữ liệu hỏng vẫn 200 (đồ án mẫu: BUG-37, BUG-43, BUG-44).
- **Kiểm bằng**: reviewer ở review test-impl và script-gen (checklist API của qa-reviewer).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: nguồn P: `docs/learning/10-test-api.md` "Ngoài thực tế", "Lỗi hay gặp", "Checklist"; nguồn P: `docs/huong-dan-automation.md` mục 4 "Công cụ test API"

### PW-41. Phiên giả mạo trên SPA: khởi động lại ứng dụng, kiểm đột biến một lần
- **Quy tắc**:
  - Test ghi token, cookie hay trạng thái phiên giả (token sai, hết hạn, của người khác) rồi kiểm kiểm soát truy cập: sau khi ghi giá trị giả, ứng dụng phải khởi động lại để đọc giá trị đó, bằng một lần tải trang đầy đủ từ trang trống (`about:blank`, rồi `page.goto` tới trang cần kiểm) hoặc trang mới trong context đã có giá trị giả.
  - Đổi phần sau dấu `#` (điều hướng trong cùng tài liệu) hay bấm link nội bộ không khởi động lại SPA: ứng dụng giữ trạng thái phiên trong bộ nhớ nên test không kiểm được giá trị giả.
  - Mỗi test kiểu này kiểm đột biến một lần ở lần chạy thử: thay giá trị giả bằng giá trị thật (test có cổng của PW-18 thì cố ý làm sai phần `CORRECT`), test phải đỏ; kết quả ghi vào bảng "Xử lý sau review" hay báo cáo giao việc.
- **Vì sao**: test token giả mở trang tài khoản bằng cách đổi hash; ứng dụng không khởi động lại, guard luôn chuyển về trang đăng nhập, test xanh dù sản phẩm sai (LPW-19).
- **Kiểm bằng**: reviewer ở review script-gen (CK-SG-16); bằng chứng kiểm đột biến của bên sửa.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: W bài học 13; W ai-log #4; W review script-gen L1, N10

### PW-42. Test case không đoán chi tiết cài đặt chưa quan sát
- **Quy tắc**:
  - Test case và `test-data.md` không ghi chi tiết cài đặt chưa ai quan sát (nơi lưu token: `localStorage`, `sessionStorage` hay cookie; tên khoá; tên cookie; endpoint phụ). Test case mô tả hành vi không phụ thuộc chi tiết đó; chi tiết cần biết là một dòng của mục `## Giá trị quan sát trên hệ thống` trong `test-data.md`, cột Trạng thái `Chưa quan sát` ([doc-standard-core.md](doc-standard-core.md) mục 15).
  - Ở bước 3, script-gen-playwright đọc giá trị thật trên hệ thống, ghi vào dòng đó (giá trị, Trạng thái `Đã quan sát`, căn cứ: `O-xx` hay lần chạy thử và ngày) và báo orchestrator sửa chữ của TC khi cần; expected không đổi.
- **Vì sao**: TC ghi token nằm ở `localStorage` trong khi giao diện giữ ở `sessionStorage`; tên test và tài liệu nói sai, phải sửa sau review. Đoán trước chi tiết cài đặt làm TC sai mà không thêm giá trị kiểm thử.
- **Kiểm bằng**: reviewer ở review test-impl (chi tiết cài đặt có quan sát `O-xx` hoặc nằm ở mục "Giá trị quan sát trên hệ thống" với trạng thái `Chưa quan sát`).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: W bài học 10, 15 (dạng mục "Giá trị quan sát trên hệ thống" thay cho chữ hẹn theo bước); W review script-gen N1, N6

## 4. Bug đã biết

### PW-17. Đánh dấu bug đã biết ở dữ liệu, code và tag
- **Quy tắc**:
  - Ghi `BUG-xx` vào **câu đầu** cột `notes` của TC, vd `Bug đã biết BUG-08 (O-18): dự kiến FAIL. …` (RTM chỉ đọc câu đầu; nhắc BUG id ở câu sau chỉ là tham khảo).
  - Thêm vào bảng bug → ticket (đồ án mẫu: `tests/data/bugs.ts`).
  - Test dùng `test.fail()` + tag `@BUG-xx`; test có phần đang đúng theo PW-18.
- **Vì sao**: RTM và máy kiểm tài liệu đọc BUG id ở câu đầu `notes`; thư mục evidence của bug đặt tên theo ticket.
- **Kiểm bằng**: máy: máy kiểm tài liệu của topic (BUG id giữa các file); RTM cảnh báo bug trong `notes` chưa có trong `defects.md`.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Bắt đầu chức năng mới" ý 5; L R20 (phần `test.fail()`)

### PW-18. Có phần đang đúng thì đặt cổng trước `test.fail()`
- **Quy tắc**:
  - Test bug đã biết có phần đang đúng (web): tên assertion phần đúng chứa `CORRECT` = "(dự kiến đúng)", gọi `gateThenFail(lý do)` ở **cuối** test thay cho `test.fail()` ở đầu (đồ án mẫu: `tests/utils/known-bug.ts`, có trong code mẫu của topic).
  - API (hoặc web cần thu trạng thái trước): mẫu 5 bước có `GATE`:
    1. gửi / chạy mọi biến thể;
    2. `expect.soft` phần đang đúng;
    3. **cổng cứng** `expect(test.info().errors…).toEqual([])`;
    4. **sau đó** mới `test.fail()`;
    5. `expect.soft` phần bug.
  - Không gọi `test.fail()` trong vòng lặp trước cổng. Kiểm đột biến cổng một lần: cố tình làm sai phần đúng ở lần chạy thử (web: `page.route()` hoặc sửa `localStorage` trong test nháp, không commit), test phải đỏ.
  - Thay thế: tách phần đang đúng thành TC dương tính riêng.
- **Vì sao**: `test.fail()` gọi ở đâu cũng đánh dấu cả test là "dự kiến fail", lỗi của phần đang đúng ghi trước đó cũng thành "fail như dự kiến" (LPW-13). Rà soát ở đồ án mẫu: 41 lời gọi, 22 rủi ro cao lúc soát.
- **Kiểm bằng**: reviewer ở review script-gen (mọi test có `@BUG-xx`); script chạy test cảnh báo khi phần `CORRECT` bị lỗi trong test bug.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Bắt đầu chức năng mới" ý 5; nguồn P: `docs/audit-test-fail-l18.md` mục 3, 7; P qa-reviewer L18; nguồn P: `docs/learning/10-test-api.md` mục 3

### PW-19. Đọc từng lỗi của test bug đã biết
- **Quy tắc**: Test bug đã biết phải fail **đúng assertion của bug**: đọc từng dòng lỗi trong kết quả chạy, không tin con số "fail như dự kiến" hay chữ "passed". Lỗi hết giờ, `ReferenceError`, `TypeError`, `strict mode violation`, lỗi môi trường là script-issue hoặc lỗi môi trường, không tính là bug.
- **Vì sao**: `test.fail()` tính mọi lỗi là "fail như mong đợi": test hết giờ làm 5/12 biến thể chưa từng chạy, biến chưa khai báo bị tính là bug (LPW-06).
- **Kiểm bằng**: executor-playwright ghi mục "Bug đã biết" trong `triage.md`; script chạy test cảnh báo khi lỗi của test bug giống lỗi code test; reviewer ở review executor.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L R20 (phần "kiểm tra test fail đúng assertion"); P ai-log #10; P qa-reviewer L4, L5

## 5. Lần chạy chính thức, chạy thử, độ ổn định

### PW-20. Chỉ executor-playwright chạy lần chính thức; chạy thử ra thư mục nháp
- **Quy tắc**:
  - Lần chạy chính thức một feature chỉ do executor-playwright chạy, bằng lệnh ghi kết quả có cờ chính thức (đồ án mẫu: `npm run test:run -- <feature> --official`, `npm run test:evidence -- <feature> --official`, `npm run test:stability -- <feature> --official`; thiếu `--official` thì script từ chối).
  - Chạy thử, chạy với server giả, chạy của reviewer: `npx playwright test <spec> -g "<TC>"`, ghi ra thư mục nháp.
  - Lệnh trần `npx playwright test` chạy mọi project (web và API): luôn thêm `--project=`.
  - Nhóm test cần cài đặt worker riêng (một worker vì seed lại dữ liệu hay khoá tài khoản) gắn một tag và chạy trong **cùng** lần chạy chính thức bằng `--serial=<tag>` của script: nhóm còn lại chạy trước, nhóm có tag chạy sau với một worker, một file kết quả. (Khuyến nghị; LPW-21)
    - Không tách thành hai lần chạy bằng `--grep-invert` và `--grep`: lần chạy có `--grep-invert` là tập con, không làm lần chạy gốc của RTM.
  - Sau lần chạy chính thức, sửa không có giao việc trong `tests/`, `playwright.config.ts`, `package.json`, `package-lock.json` (chú thích, trình bày, đổi tên) không làm cho tới khi RTM và review cuối xong; sửa đó ghi vào bảng "Xử lý sau review" để làm ở lần sửa sau. (Khuyến nghị)
    - Sửa có giao việc vẫn làm: healer-playwright sửa test ở bước 5; ở bước 6 script-gen-playwright đánh dấu test của bug đã duyệt, bug-reporter ghi `tests/data/bugs.ts` và `tests/repro/`; vòng sửa testware của orchestrator. Mỗi sửa đổi băm đi kèm lần chạy lại mà RTM yêu cầu (C-05).
    - Phạm vi băm (`run-summary.mjs`): `spec_hashes` cho từng file spec; `code_hash` cho mọi file khác của `tests/` cùng `playwright.config.ts`, `package.json`, `package-lock.json`. `tests/data/bugs.ts` và `tests/repro/` nằm ngoài cả hai, nên ghi vào đó ở bước 6 không làm kết quả hết hiệu lực ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 4).
- **Vì sao**:
  - một lần chạy thử đã đè evidence thật chưa commit (LC-15); lệnh trần gửi nhóm test API tốn request lên máy chủ công khai; nguyên tắc chung ở [pipeline-principles-core.md](pipeline-principles-core.md) mục 6;
  - nhóm một worker tách thành hai lệnh làm RTM lấy lần chạy thiếu nhóm làm gốc và cảnh báo sai số test (LPW-21);
  - máy băm cả chú thích vì bỏ chú thích TypeScript cho đúng cần trình phân tích cú pháp, lọc bằng biểu thức dễ cắt nhầm chuỗi có `//`; luật "không sửa khi không có giao việc sau lần chạy chính thức" rẻ và chắc hơn; sửa có giao việc của bước 5, 6 là một phần của pipeline nên được giữ, kèm lần chạy lại.
- **Kiểm bằng**: máy: script từ chối khi thiếu cờ; reviewer đối chiếu `triggered_by` của file kết quả.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Lệnh"; nguồn P: `docs/ai-agent-workflow.md` mục 5 luật 3; nguồn P: `.claude/commands/qa-orchestrator.md` mục "Review sau mỗi bước"; W bài học 12, 17 và W review script-gen N8 (hai ý cuối)

### PW-39. script-gen-playwright chạy thử có giới hạn; lần chạy chính thức vẫn của executor-playwright
- **Quy tắc**:
  - script-gen-playwright được chạy thử test vừa viết trên hệ thống thật trước khi giao, theo dạng chạy thử của PW-20 (kết quả ra thư mục nháp, không ghi `qa-runs/`), để bắt xanh giả và lỗi chờ trước lượt soát.
  - Giới hạn: một lần cho mỗi nhóm chạy (nhóm thường; nhóm `--serial` một worker), sau đó chỉ chạy lại riêng test đã sửa (`-g`), mỗi test tối đa 2 lần sau sửa. Kiểm đột biến (PW-18, PW-41) là một lần chạy một test, tính riêng.
  - Cần chạy nhiều hơn (nghi chập chờn, `--repeat-each`): dừng, ghi nghi vấn vào báo cáo giao việc; orchestrator quyết, việc đo ổn định theo PW-21.
  - Báo cáo giao việc liệt kê từng lần chạy thử: lệnh, số test, kết quả, số request khi đích có giới hạn (C-47).
  - Lần chạy chính thức vẫn do executor-playwright chạy bằng script có cờ `--official`, sau khi luật trước lần chạy chính thức cho phép (`pipeline-web-api-playwright.md` mục 5.2). Lần chạy thử của script-gen không thay lần chạy chính thức, kể cả khi code không đổi; sau lượt soát không thêm lần chạy thử toàn bộ, lần chạy toàn bộ kế tiếp là lần chạy chính thức.
- **Vì sao**:
  - không chạy thì xanh giả chỉ lộ ở lần chạy chính thức (biểu thức `/valid email/` khớp nhầm câu "Invalid email or password", bắt được nhờ tự chạy, LPW-18);
  - chạy không giới hạn thì số lần chạy thử trước lần chạy chính thức phình ra (tự chạy, chạy lại sau sửa, điều tra chập chờn 8 lần, kiểm đột biến) và tốn request của đích;
  - lần chạy chính thức giữ ở executor-playwright vì lần chạy thử không có file kết quả, `code_hash`, trace theo hợp đồng script và do chính người viết code tự chấm; tách người viết và người chạy chính thức giữ bằng chứng độc lập (LC-15).
- **Kiểm bằng**: reviewer ở review script-gen (danh sách lần chạy thử trong báo cáo giao việc, CK-SG-17); máy: `run-results/` chỉ có file do script chính thức ghi (`triggered_by`).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: W bài học 9, 14; W ai-log #5; K (ý của kit: lần chạy chính thức giữ ở executor-playwright)

### PW-21. Flaky: lọc nhanh bằng chạy lại 2 lần, chốt bằng chạy lặp
- **Quy tắc**:
  - Test fail lần đầu: executor-playwright chạy lại riêng test đó 2 lần ở lần chạy thử (`npx playwright test <spec> -g "TC-xxx" --repeat-each=2`, kết quả ra thư mục nháp). 2/2 pass mới xét nhãn `flaky`; 1/2 hay 0/2 là test fail thật, phân loại như mọi test fail.
  - Chỉ gắn `flaky` khi có bằng chứng nguyên nhân nằm ở phía test (chờ thiếu, dữ liệu dùng chung, phụ thuộc thứ tự, môi trường chạy). (Khuyến nghị; soát QA v0.1 SQ-D02)
    - Chưa loại trừ được nguyên nhân phía sản phẩm (race, tranh chấp dữ liệu): gắn `real-bug` kèm tần suất x/N và đưa HITL #3 ("không chắc thì chọn real-bug" của executor-playwright).
    - Danh sách test `flaky` luôn có trong phiếu HITL #3 để người duyệt thấy.
  - Nhãn flaky không chặn bước sau nhưng **chặn điều kiện xong** của feature: không còn test chập chờn chưa rõ nguyên nhân (Bắt buộc; P kế hoạch test mục 7, sổ xung đột dòng 21).
  - Cách chốt, thẻ "Chốt flaky" ở `pipeline-web-api-playwright.md` mục 4 (Khuyến nghị; K soát QA v0.1 F-12, SQ-E01, ADD-28 bản QA sửa; O: playwright.dev/docs/test-retries):
    - orchestrator giao executor-playwright chạy lặp không retry bằng lệnh ổn định (đồ án mẫu: `npm run test:stability -- <feature> --official 10 -g "TC-xxx"`, web thêm `--cpu 4`), giữ trace lần fail;
    - so trace lần fail với lần pass, ghi ít nhất 2 giả thuyết và phép thử loại trừ, tìm nguyên nhân gốc (lời dặn 5);
    - kết quả ra đúng một đường: lỗi code test → bước 5; lỗi sản phẩm → `real-bug` x/N, HITL #3; chưa rõ → người duyệt quyết (cách ly theo PW-31 hoặc điều tra tiếp).
  - Test có chuyển trang chạy lặp nhiều lần (đồ án mẫu: 10 lần) trước khi chốt; không tăng `retries`.
- **Vì sao**: "pass trên máy mình" chưa đủ (LPW-05); một lần pass lại có thể che lỗi chờ thiếu hay bug race của sản phẩm. Ba cách đo ổn định khác nhau ở bản gom thô gộp thành một quy tắc.
- **Kiểm bằng**: máy: lần chạy chính thức và lần chạy lặp giữ trace của test fail (`--trace=retain-on-failure` trong script của code mẫu); RTM hiện Flaky theo `run-results/labels.json` và giữ "Flaky" tới khi khóa `flaky_closed` đóng nhãn ở bước "Chốt flaky" (lần pass sau không xoá nhãn; R2-03); reviewer ở review executor và review cuối; `run-results/stability-*.json`.
- **Hiệu lực**: Bắt buộc (lọc bằng chạy lại 2 lần, chạy lặp test chuyển trang, flaky chặn điều kiện xong); Khuyến nghị (chỉ gắn flaky khi có bằng chứng phía test; cách chốt bằng chạy lặp)
- **Nguồn**: nguồn P: `.claude/agents/executor.md` mục "flaky"; P `CLAUDE.md` "Lệnh" (`test:stability`); nguồn P: `docs/learning/08-tinh-nang-nhieu-man-hinh.md` "Checklist"; nguồn P: `docs/ke-hoach-kiem-thu.md` mục 7; ADD-28; soát QA F-12, F-26; soát QA v0.1 SQ-C03, SQ-D02, SQ-D03, SQ-E01; lượt 2 R2-03, R2-06, SP-24

### PW-22. Evidence chụp một lần cho cả feature
- **Quy tắc**: Chụp evidence **một lần cho cả feature** sau khi hết script-issue; chỉ chụp lại TC đã đổi (`-g`). Chế độ giữ video cũ (đồ án mẫu: `EVIDENCE_KEEP_VIDEOS=1`) chỉ dùng khi code của test không đổi; test đã sửa thì quay lại video của test đó.
- **Vì sao**: chụp lại cả feature tốn thời gian và thêm video trùng vào git; giữ video cũ của test đã sửa thì evidence không khớp code.
- **Kiểm bằng**: reviewer ở review executor (đối chiếu thời điểm evidence với commit của spec).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 8 ý 5; P `CLAUDE.md` "Lệnh" (`test:evidence`)

## 6. API trên hệ thống dùng chung

Áp khi phiếu setup-env ghi hệ thống test là **dùng chung**; hệ thống riêng (bản cục bộ, Docker) vẫn áp PW-23, PW-26.

### PW-23. Chỉ đụng dữ liệu của mình
- **Quy tắc**:
  - Mỗi lần chạy có mã riêng (đồ án mẫu: `QA-RB10x-<RUN>`), mọi bản ghi test tạo ra mang mã này và được ghi vào sổ lần chạy **trước** khi gửi request.
  - Ngay trước mỗi `PUT` / `PATCH` / `DELETE`: `GET` và kiểm chủ sở hữu khớp chính xác; không dựa vào id cũ.
  - Cuối lần chạy, teardown quét sổ, dọn sót 0; còn sót thì lần chạy fail.
  - Không thử trường định danh (id trong body, URL) trên dữ liệu của người khác.
- **Vì sao**: trên API công khai, test-design lỡ tạo bản ghi trùng id của người khác (LPW-11); dữ liệu có thể bị đặt lại giữa chừng nên id có thể đã thuộc người khác.
- **Kiểm bằng**: máy: teardown báo số bản ghi sót; reviewer ở review script-gen và executor.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P qa-reviewer L17; nguồn P: `docs/learning/10-test-api.md` mục 2, "Checklist"; nguồn P: `docs/huong-dan-automation.md` mục 4 "Lớp client API"

### PW-24. Ngân sách request và thao tác nhạy cảm
- **Quy tắc**:
  - Ước lượng số request trước lần chạy, đo lại sau lần chạy đầu, có biên sai số, tính cả dọn dẹp; ghi vào `test-data.md`.
  - Thao tác nhạy cảm (đồ án mẫu: đăng nhập sai) có ngân sách đếm theo **ngày UTC** trong file tạm ngoài thư mục kết quả; vượt thì test **từ chối gửi** (đỏ, không phải "fail như dự kiến"); chỉ mở lại khi người dùng đồng ý (đồ án mẫu: `RB_BAD_LOGIN_RESET=1`).
  - Nhóm TC tốn nhiều request gắn tag riêng và mặc định bị bỏ (đồ án mẫu: `@full`; nhóm đăng nhập sai `@bad-login` chỉ chạy một lần mỗi buổi bằng lần chạy chính thức).
  - Ước lượng của test web tính cả tài nguyên trang: số phiên trình duyệt mới × số request của một lần tải trang đầu (đo một lần bằng `requestCounter` của chặn đích), cộng lời gọi API. SPA đo được khoảng 65 request mỗi phiên mới, nên bộ test web mỗi TC mở vài phiên mới có thể cần vài nghìn request cho một lần chạy chính thức. (Khuyến nghị; W bài học 8, LPW-17)
- **Vì sao**: số request là tài nguyên của người khác; ước lượng 864 mà thực tế 1015 (+17 %) vì dọn dẹp lấy token mới cho từng bản ghi (LPW-14).
- **Kiểm bằng**: máy: bộ đếm ngân sách từ chối gửi; annotation `requests` của từng test; reviewer cộng số request ở review script-gen.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Lệnh" (Web và API tách theo tên file); P ai-log #20; nguồn P: `docs/learning/10-test-api.md` mục 2

### PW-25. Project API không retry; đặt lại dữ liệu và lỗi môi trường tách khỏi bug
- **Quy tắc**:
  - Test API chạy ở project riêng: không trình duyệt, `retries: 0`, 1 worker, tuần tự, sau đó project teardown quét sổ.
  - Nghi máy chủ đặt lại dữ liệu: kiểm đủ **3 dấu hiệu** (bản ghi của mình trả 404 khi chưa xóa; token mới không bị từ chối; đang trong cửa sổ đặt lại đã biết) mới coi là đặt lại, đánh dấu và làm lại cả test **một lần**.
  - 503, máy chủ ngủ, lỗi mạng là lỗi môi trường (C-08), không báo bug.
- **Vì sao**: retry che lỗi thật và nhân đôi request lên máy chủ công khai; một dấu hiệu đơn lẻ có thể là bug thật.
- **Kiểm bằng**: máy: `playwright.config.ts` của code mẫu; reviewer ở review executor (mọi lần làm lại có đủ 3 dấu hiệu).
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Lệnh" (Web và API tách theo tên file); nguồn P: `docs/learning/10-test-api.md` mục 2, "Lỗi hay gặp"

### PW-26. Che bí mật trong evidence API
- **Quy tắc**: Client API che token, mật khẩu, chuỗi `Basic` trước khi ghi evidence (`***`); token suy ra (bớt / thêm ký tự để thử token sai) cũng phải đăng ký để che.
- **Vì sao**: token suy ra không được che làm lộ 14/15 ký tự token thật (đồ án mẫu, review script-gen RB-101 B2). Quy tắc chung: C-39, C-42.
- **Kiểm bằng**: máy: máy kiểm tài liệu của topic (riêng tư); reviewer đọc README evidence API.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: nguồn P: `docs/learning/10-test-api.md` mục 2; P `CLAUDE.md` "Cấu trúc" (`tests/api/`)

## 7. CI

### PW-27. CI chặn PR bằng kiểm tĩnh và smoke, chạy đủ trên nhánh chính
- **Quy tắc**:
  - PR: kiểm kiểu + lint (+ máy kiểm tài liệu) **trước** bước chạy test, rồi web `@smoke`; API `@smoke` chạy trên bản cục bộ (container trong runner), 0 request lên máy chủ công khai.
  - Push vào nhánh chính: toàn bộ test web. API đầy đủ: chạy tay và theo lịch, không chặn PR.
  - Job chặn gộp là check bắt buộc của branch protection; lỗi là đỏ thật (không `continue-on-error`).
  - Image container ghim theo digest; chạy bản cục bộ thì không truyền secret.
  - Executor không sửa code: lint hay typecheck fail trên CI là lỗi của code test, trả về script-gen-playwright / healer-playwright.
- **Vì sao**: PR chỉ chạy smoke mà không có cổng tĩnh thì lỗi ở test ngoài smoke lộ sau khi gộp; image `latest` làm lần chạy khác nhau mà không biết vì sao. Gộp PR theo C-38.
- **Kiểm bằng**: máy: workflow CI; reviewer khi PR sửa `.github/workflows/`.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P `CLAUDE.md` "Lệnh" (dòng CI); nguồn P: `docs/ai-agent-workflow.md` mục 7; nguồn P: `docs/learning/11-eslint-ci-va-hoan-thien.md` "Lỗi hay gặp", "Checklist"

## 8. Khuyến nghị từ nguồn ngoài

Quy tắc trong mục này chưa chạy ở đồ án thật. Agent làm theo khi điều kiện áp dụng có mặt; bỏ qua thì ghi lý do trong file đầu ra của bước.

### PW-28. Đăng nhập một lần bằng setup project
- **Quy tắc**:
  - Web cần đăng nhập: một project `setup` đăng nhập rồi lưu `storageState` vào `playwright/.auth/<vai>.json`; project khác khai báo `dependencies: ['setup']` và `storageState` tương ứng.
  - Thêm `playwright/.auth` vào `.gitignore`: file chứa cookie và header đủ để giả danh tài khoản test.
  - Test làm đổi trạng thái phía server: mỗi worker một tài khoản riêng (chọn theo `testInfo.parallelIndex`); test chỉ đọc mới dùng chung tài khoản.
  - Test về chính màn hình đăng nhập vẫn đăng nhập qua giao diện.
  - Đăng nhập qua API rồi nạp `storageState` vào context trình duyệt để nhanh hơn.
- **Vì sao**: đăng nhập lại ở mọi test tốn thời gian; file trạng thái đăng nhập lọt vào git là lộ phiên. Đồ án mẫu đăng nhập qua giao diện ở fixture, chưa dùng `storageState`.
- **Kiểm bằng**: reviewer khi PR thêm project `setup`; quét `.gitignore`.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://playwright.dev/docs/auth, https://playwright.dev/docs/api-testing; ADD-15

### PW-29. Cố định múi giờ, ngôn ngữ; test thời gian dùng đồng hồ giả
- **Quy tắc**:
  - Test liên quan giờ, ngày chạy với múi giờ khác UTC (`timezoneId`), để phân biệt giờ địa phương với UTC.
  - Đặt `locale` và `timezoneId` trong `use` của config để máy local và CI cho cùng kết quả; đổi cho một nhóm test bằng `test.use()`. Code chạy trong test runner (tạo dữ liệu theo ngày) cần thêm biến môi trường `TZ`.
  - Test phụ thuộc giờ (hết phiên, ngày hết hạn, đếm ngược) dùng `page.clock` (`setFixedTime`, `install` + `fastForward` / `runFor`), không chờ thật.
- **Vì sao**: test giờ giấc chỉ chạy ở UTC không bắt được lỗi lệch múi giờ (đồ án mẫu, Bài 9); chờ thật cho test thời gian vừa chậm vừa chập chờn.
- **Kiểm bằng**: reviewer ở review test-impl (TC thời gian) và script-gen.
- **Hiệu lực**: Bắt buộc (chạy với múi giờ khác UTC); Khuyến nghị (phần còn lại)
- **Nguồn**: nguồn P: `docs/learning/09-luong-thanh-toan.md` "Lỗi hay gặp", "Checklist"; O https://playwright.dev/docs/emulation, https://playwright.dev/docs/clock; ADD-16

### PW-30. Mock chỉ cho thứ mình không kiểm soát
- **Quy tắc**:
  - Chỉ dùng `page.route` / server giả cho dịch vụ bên thứ ba hoặc để tạo lỗi có chủ đích; không mock API của chính sản phẩm trong test chức năng.
  - Test có mock gắn tag `@mock` và ghi trong `notes` của TC phần nào bị giả; test `@mock` không phải bằng chứng AC đạt trên sản phẩm thật.
  - Mỗi luồng có test `@mock` có ít nhất 1 test chạy thật song song.
- **Vì sao**: mock che lỗi backend: giao diện xanh mà API đỏ. Script RTM của code mẫu chưa tự loại test `@mock`; tới khi script được sửa, reviewer kiểm tay ở review cuối.
- **Kiểm bằng**: reviewer ở review script-gen và review cuối.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://playwright.dev/docs/best-practices; ADD-17

### PW-31. Cách ly test chập chờn chỉ khi người duyệt quyết, có hạn
- **Quy tắc**:
  - Chỉ cách ly một test flaky khi người duyệt quyết, và đã có: mục theo dõi ghi nguyên nhân nghi ngờ, trace của lần fail, người chịu trách nhiệm, hạn sửa.
  - Test cách ly gắn tag `@quarantine`: bỏ khỏi job CI chặn gộp nhưng vẫn chạy ở job theo lịch hoặc chạy tay; báo cáo liệt kê riêng, không tính vào Passed; vẫn chặn điều kiện xong của feature.
  - Gỡ cách ly sau khi bản sửa chạy xanh N lần liên tiếp không retry trên cấu hình giống CI (N do đồ án đặt).
  - Cách ly không thay cho tìm nguyên nhân gốc (lời dặn 5); test bug đã biết dùng `test.fail()`, không dùng `@quarantine`.
- **Vì sao**: một test flaky chặn CI của cả đội mà chưa sửa được ngay; cách ly không kiểm soát là che lỗi.
- **Kiểm bằng**: người duyệt (quyết cách ly); reviewer ở review cuối (danh sách test cách ly).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: K (ý của kit); ADD-18 bản QA sửa

### PW-32. Quét tiếp cận tự động khi có AC tiếp cận
- **Quy tắc**:
  - Chỉ khi có AC hoặc yêu cầu tiếp cận: dùng `@axe-core/playwright` (cài thêm phải hỏi, C-44), quét theo `withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`, chỉ quét vùng liên quan bằng `include()`; phần tử hiện sau thao tác thì chờ nó hiện rồi mới quét.
  - Lỗi đã biết: lưu "dấu vân tay" (mã luật + selector bị ảnh hưởng) thay cho `exclude()` cả vùng lớn.
  - Ghi trong kế hoạch test: quét tự động chỉ bắt một phần lỗi tiếp cận; phần còn lại kiểm tay.
- **Vì sao**: không có cách làm thì test tiếp cận hoặc bị bỏ, hoặc `exclude()` tắt mọi luật của cả vùng.
- **Kiểm bằng**: reviewer ở review script-gen.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://playwright.dev/docs/accessibility-testing; ADD-19

### PW-33. Thao tác ghi thành công cũng kiểm bằng nguồn độc lập
- **Quy tắc**:
  - Test của `POST` / `PUT` / `PATCH` / `DELETE` thành công đọc lại trạng thái bằng đường khác (`GET` riêng hoặc màn hình web), không chỉ tin mã 2xx và body.
  - Test web làm thay đổi dữ liệu kiểm thêm bằng API rằng server đã lưu đúng.
  - Gửi cùng một yêu cầu 2 lần: so id trả về và đếm bản ghi thật, không chỉ kiểm hai lần đều 201.
  - Request kiểm thêm tính vào ngân sách request (PW-24).
- **Vì sao**: mở rộng PW-16 sang chiều giao diện → API và sang mọi thao tác ghi thành công.
- **Kiểm bằng**: reviewer ở review test-impl và script-gen (checklist API của qa-reviewer).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://playwright.dev/docs/api-testing; ADD-20

### PW-34. Dọn dữ liệu sau khi đã lưu evidence, dọn lỗi phải báo
- **Quy tắc**:
  - Thứ tự trong fixture: kiểm → ghi evidence → mới dọn; không xóa dữ liệu test trước khi bằng chứng đã lưu.
  - Dọn đúng các id test đã tạo, theo thứ tự ngược lúc tạo; không xóa rộng theo mẫu tên trên hệ thống dùng chung.
  - Dọn lỗi (khác 404) không nuốt trong `catch` rỗng: báo lỗi kèm danh sách id còn sót và ghi vào kết quả lần chạy.
- **Vì sao**: dọn trước khi lưu bằng chứng làm mất evidence; dọn lỗi âm thầm làm đỏ dây chuyền ở lần chạy sau. Bổ sung PW-23.
- **Kiểm bằng**: reviewer ở review script-gen (fixture dọn dẹp).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: K (ý của kit); ADD-21 (gộp ADD-13)

### PW-35. Chạy song song ở local để lộ lỗi phụ thuộc dữ liệu (project web)
- **Quy tắc**:
  - Project web giữ `fullyParallel: true` ở local; test mới hay test vừa sửa phải pass cả khi chạy song song ở local (`--workers=4`) trước khi nộp. CI giữ `workers: 1`.
  - Project API trên hệ thống dùng chung giữ 1 worker, tuần tự (PW-25).
  - Một test chạy riêng thì xanh, chạy cùng bộ thì đỏ: nghi dữ liệu dùng chung trước khi nghi sản phẩm.
- **Vì sao**: code mẫu đã có `fullyParallel` nhưng kit chưa ghi mục đích và chưa yêu cầu thử song song.
- **Kiểm bằng**: người viết test chạy thử song song; reviewer hỏi ở review script-gen.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://playwright.dev/docs/ci; ADD-22 bản QA sửa

### PW-36. An toàn workflow CI
- **Quy tắc**:
  - Không chèn giá trị người dùng gửi lên (tiêu đề PR, tên nhánh, nội dung issue) trực tiếp vào lệnh `run:` qua `${{ }}`; gán vào biến môi trường rồi dùng biến, có dấu ngoặc kép.
  - Không dùng `pull_request_target` khi không thật cần; dùng thì không checkout và chạy code của PR.
  - PR từ fork không nhận secret: job cần tài khoản test ghi "không chạy" vào tóm tắt, không để xanh như đã chạy.
  - Mỗi bí mật một secret riêng; không gói nhiều giá trị vào một secret dạng JSON / YAML.
  - Mỗi job có `timeout-minutes`; upload báo cáo và `test-results/` với `if: ${{ !cancelled() }}`, đặt `retention-days`.
  - Trace và báo cáo HTML có thể chứa header, body, ảnh: chỉ lưu artifact khi biết ai đọc được; repo public thì kiểm nội dung trước.
- **Vì sao**: code mẫu đã có quyền `contents: read`, ghim action theo SHA, `concurrency`; các mục trên chưa có. Che log của GitHub dựa vào khớp chuỗi chính xác nên secret gộp không được che đủ.
- **Kiểm bằng**: reviewer khi PR sửa `.github/workflows/` (checklist ở [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md) mục 13.5).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://docs.github.com/en/actions/reference/security/secure-use, https://playwright.dev/docs/ci; ADD-23

### PW-37. Kiểm quyền theo thuộc tính và theo chức năng khi phạm vi có phân quyền
- **Quy tắc**:
  - Khi requirement có phân quyền và ngân sách request cho phép, thêm vào thiết kế và checklist API:
    - quyền theo đối tượng (OWASP API1): đổi id sang tài nguyên của người khác, chỉ trên dữ liệu mình tạo (PW-23);
    - quyền theo thuộc tính (API3): gửi thêm trường không được sửa (trạng thái, giá, vai trò), xem server có nhận; response có trả thừa trường nhạy cảm không;
    - quyền theo chức năng (API5): tài khoản thường gọi endpoint quản trị (đổi method, đổi đường dẫn).
  - Dùng tài nguyên không giới hạn (API4), luồng nghiệp vụ nhạy cảm (API6), quản lý danh mục API (API9: host, phiên bản, endpoint cũ hay endpoint debug còn mở) cần ngân sách lớn: để cho topic `security-web-api`; mục không test ghi "ngoài phạm vi" kèm lý do.
- **Vì sao**: checklist API của đồ án mẫu có quyền theo token, chưa có gửi trường thừa và quyền theo chức năng.
- **Kiểm bằng**: reviewer ở review test-design và test-impl (checklist API của qa-reviewer).
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O https://api-security.owasp.org/editions/2023/en/0x11-t10 (API9:2023 "Improper Inventory Management"); ADD-31 bản QA sửa; tên API9 theo soát QA v0.1 SQ-C09

### PW-38. Gửi đồng thời và khóa idempotency chỉ trên môi trường riêng
- **Quy tắc**:
  - Tài nguyên có giới hạn (chỗ cuối, mã dùng một lần, số dư): gửi vài request cùng lúc (`Promise.all`); mong đợi đúng 1 thành công, trạng thái đọc lại khớp.
  - Bấm 2 lần liên tiếp trên web: server chỉ tạo 1 bản ghi (bổ sung PW-14).
  - API có khóa idempotency: cùng khóa + cùng body trả lại kết quả cũ; cùng khóa + body khác bị từ chối (tài liệu không nói thì hỏi ở `q-and-a.md`).
  - Chỉ chạy trên môi trường riêng hoặc trong ngân sách request đã duyệt; không gửi đồng thời vào máy chủ công khai ngoài ngân sách.
- **Vì sao**: đồ án mẫu chỉ thử gửi lại tuần tự; lỗi race chỉ lộ khi gửi đồng thời.
- **Kiểm bằng**: người duyệt (ngân sách, môi trường); reviewer ở review test-impl.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: K (ý của kit); ADD-32

## 9. Đã bỏ

Chưa có quy tắc nào bị bỏ ở v0.1.

## Nguồn

- Mục 2–7: khối mã `PW-nn`, nguồn ghi ở từng khối. Câu chữ của P `CLAUDE.md` mục "Quy ước viết test" (7 ý), "Bắt đầu chức năng mới" ý 5, 6 và của L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 3.3 (R18–R23) giữ nguyên văn; chi tiết của đồ án mẫu (`data-test`, `tests/data/bugs.ts`, `RB_*`, `@bad-login`, `@full`) chuyển thành "Ví dụ (đồ án mẫu)".
- Mục 8: đề xuất bổ sung ADD-15 đến ADD-23, ADD-31, ADD-32 theo kết luận soát QA (quyết định chủ kit 6), lời văn của kit, viết từ danh sách đề xuất.
- PW-39 → PW-42 và các ý gắn "W bài học n" ở PW-12, PW-20, PW-24: bài học của đồ án đầu tiên dựng từ kit (nguồn W, [sources-core.md](sources-core.md) mục 1, 2.8); mỗi khối đặt ở mục theo chủ đề, số mã theo thứ tự cấp; hiệu lực Khuyến nghị vì mới gặp ở một đồ án.
- Bảng đối chiếu R2, R6, R18–R23, lời dặn 5–8 sang mã: [sources-core.md](sources-core.md) mục 2.
- Không lặp ở đây: chạy thử lệnh (C-01), số liệu do script (C-14), tự làm việc tự kiểm được (C-17), gộp PR (C-38), cài thêm phải hỏi (C-44), test phải fail được (C-02), biến thể bug (C-06).
- Đổi có chủ đích so với bản gom: bỏ khung chia theo nguồn (kiểu "Nguồn X1"); mục "Tối ưu thời gian" của L chuyển sang `pipeline-web-api-playwright.md` mục 13; khối "Lệnh" chuyển sang [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 3; "Bắt đầu chức năng mới" ý 1–4, 7 chuyển sang pipeline mục 7.
