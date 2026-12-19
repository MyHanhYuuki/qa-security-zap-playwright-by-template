# Thuật ngữ kiểm thử bảo mật web và API (glossary-security-web-api)

Thuật ngữ riêng của topic `security-web-api`; thuật ngữ chung ở `glossary-core.md`, thuật ngữ Playwright và API ở `glossary-web-api-playwright.md`.

- **Dùng khi**: gặp thuật ngữ lạ trong quy tắc, pipeline, checklist của topic
- **Nguồn**: trang chính thức ghi ở [sources-core.md](sources-core.md) mục 2.9; định nghĩa viết lại bằng lời của kit
- **Mã chuẩn ngoài**: ghi kèm năm hay phiên bản (SEC-10)

## Thuật ngữ

| Thuật ngữ | Nghĩa trong kit |
|---|---|
| DAST | Kiểm thử bảo mật động: gửi request tới ứng dụng đang chạy và quan sát phản hồi; topic này chỉ làm DAST |
| SAST | Phân tích mã nguồn tĩnh; ngoài phạm vi topic (SEC-15 cấm đọc mã nguồn của ứng dụng huấn luyện) |
| RoE (quy tắc tham gia) | Văn bản người có quyền duyệt: đích, kỹ thuật, thời gian, giới hạn, xử lý dữ liệu, hạn; khung ở `template-rules-of-engagement-security-web-api.md` (SEC-01) |
| Quét thụ động | Máy quét chỉ phân tích request và phản hồi đi qua, không gửi đòn tấn công; spider của ZAP baseline vẫn gửi request duyệt trang trên đích |
| Quét chủ động | Máy quét gửi request tấn công (ZAP active scan, full scan, API scan không có `-S`); chỉ khi RoE cho phép (SEC-04) |
| Cảnh báo (`ALR-nnn`) | Kết quả của máy quét, là ứng viên chưa phải bug; xác minh bằng request tái hiện (SEC-05) |
| Dương tính giả (false positive) | Cảnh báo không phải lỗ hổng thật; ghi lý do, có thể vào `rules.tsv` dạng IGNORE có người duyệt |
| Âm tính giả (false negative) | Lỗ hổng có thật mà công cụ hay test không báo; ca hiệu chuẩn dùng để phát hiện (SEC-06) |
| Đối chứng dương | Thao tác hợp lệ phải đạt trong cùng test (chủ sở hữu đọc được dữ liệu của mình), để phân biệt "bị từ chối vì phân quyền" với "lỗi vì đường dẫn sai" |
| Ca hiệu chuẩn | Ca chứng minh test đỏ khi lỗ hổng có mặt: lỗ hổng chủ đích của ứng dụng huấn luyện hay bản có lỗi có chủ đích (SEC-06) |
| BOLA / IDOR | Phân quyền theo đối tượng bị hỏng: đổi định danh đối tượng để đọc, sửa đối tượng của người khác (`API1:2023`, WSTG-ATHZ-04) |
| BOPLA | Phân quyền theo thuộc tính bị hỏng: đọc thừa hay ghi được thuộc tính không được phép, vd thuộc tính vai gửi kèm khi đăng ký (`API3:2023`) |
| BFLA | Phân quyền theo chức năng bị hỏng: vai thường gọi được chức năng của vai khác, thường là quản trị (`API5:2023`) |
| SSRF | Server bị dẫn gửi request tới đích ngoài ý muốn (`API7:2023`); đích thử chỉ nội bộ (SEC-02) |
| XSS | Chèn script chạy trong trình duyệt người khác; topic chỉ dùng chuỗi đánh dấu lành tính (SEC-03) |
| CSRF | Trang khác dẫn trình duyệt của người đã đăng nhập gửi request đổi trạng thái |
| CWE | Danh mục loại điểm yếu phần mềm, dùng để phân loại phát hiện; kit chỉ chép mã CWE mà luật ZAP hay nguồn đã đọc nêu (trang chính thức của CWE chưa đọc ở đợt viết topic) |
| CVSS v4.0 | Hệ chấm điểm mức nghiêm trọng tương đối của lỗ hổng (FIRST); nhóm Base, Threat, Environmental, Supplemental; tên gọi CVSS-B, CVSS-BT, CVSS-BE, CVSS-BTE; trường phụ, không thay severity (SEC-09) |
| Ứng dụng huấn luyện | Ứng dụng cố ý có lỗ hổng để học và thử công cụ (OWASP Juice Shop); chỉ chạy cục bộ, kiểm hộp đen (SEC-15) |
| Bí danh host của Docker | Tên `host.docker.internal` để container tới dịch vụ trên máy chủ, vì `127.0.0.1` trong container là chính container (SEC-02) |

## Nguồn

- Định nghĩa theo trang OWASP API Security Top 10 2023, WSTG v4.2, tài liệu ZAP, FIRST CVSS v4.0, tài liệu Docker Desktop (đọc 2026-12-19; [sources-core.md](sources-core.md) mục 2.9), viết lại bằng lời của kit; danh sách thuật ngữ theo hướng dẫn PM v0.2 mục 2.1.
