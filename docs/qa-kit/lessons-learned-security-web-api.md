# Bài học riêng kiểm thử bảo mật web và API (lessons-learned-security-web-api)

Các sự cố đã xảy ra ở đồ án thật mà bài học chỉ đúng với kiểm thử bảo mật web và API, mỗi sự cố một mã `LSEC-nn`.

- **Số mục**: 0; topic chưa có đồ án đóng
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Topic nền**: [lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md), đọc trước file này
- **Dùng khi**: qa-reviewer, test-design, executor-zap, script-gen-playwright đọc trước khi làm

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước"; mã `LSEC-nn` theo ngày xảy ra, cấp lúc đưa bài học về kit (luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9).
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn`, `PW-nn`, `SEC-nn` ở [rules-security-web-api.md](rules-security-web-api.md)); "chưa" là bài học chưa thành quy tắc.
- Sự cố thật đã có mã ở core hay topic nền không cấp mã mới; mục 2 trỏ mã cũ.

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|

## 2. Bài học đã có mã, áp cho topic này

| Mã | Nội dung | Áp ở topic này |
|---|---|---|
| LC-03 | AI bỏ sót lỗ hổng bảo mật ở lượt đầu, chỉ lộ khi review lại | Ma trận phân quyền đủ trục (SEC-07); review sau mỗi bước |
| LC-09 | Lỗi lộ dữ liệu chỉ được thử chiều đọc | Ma trận có chiều ghi, xoá và chiều ngược lại (SEC-07) |
| LC-13 | Không gian nhỏ mà chọn tay vài trường hợp | Ma trận nhỏ chạy hết bằng script (SEC-07) |
| LC-19 | Severity bị hạ vì là hệ thống demo | Không hạ severity vì là ứng dụng huấn luyện (SEC-09, SEC-15) |
| LPW-11 | Thử trường định danh trên dữ liệu người khác ở hệ thống dùng chung | Chỉ trên hệ thống cục bộ của RoE, tài khoản test tự tạo (SEC-01, SEC-07) |
| LPW-12 | Request thật sự gửi đi khác tham số truyền vào | Payload kiểm ở request thật (PW-13, SEC-03) |

## Nguồn

- Mục 2: [lessons-learned-core.md](lessons-learned-core.md), [lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md); chọn theo hướng dẫn QA v0.2 mục 3.4 (bản lưu ở `reviews/`, chỉ ở kit).
- Ba sự cố đề xuất ở hướng dẫn QA v0.2 mục 3.4 không cấp mã ở đây: token suy ra không che đã có ở PW-26 và SEC-08; danh sách OWASP điền từ trí nhớ đã thành LC-20 ở core; phép đo trùng điểm mù xảy ra ở đồ án chatbot (nguồn B), ý đã vào SEC-06, mã bài học đặt ở topic `ai-chatbot-llm`.
