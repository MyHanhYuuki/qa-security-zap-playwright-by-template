# Quy tắc tham gia (RoE) của đồ án qa-security-zap-playwright-by-template

Phạm vi được phép của đợt kiểm thử bảo mật phân quyền API giỏ hàng, đơn hàng của OWASP Juice Shop: đích, kỹ thuật, thời gian, giới hạn và xử lý dữ liệu, do người có quyền duyệt.

- **Duyệt RoE**: 2026-12-19, orchestrator theo ủy quyền của chủ đồ án (xem bảng Cổng ủy quyền của `qa-runs/juice-shop-basket-authz-api/q-and-a.md`)
- **Hạn RoE**: 2027-01-02
- **Quét chủ động**: không
- **Hệ thống được test**: OWASP Juice Shop 20.5.0, chạy cục bộ bằng Docker

## 1. Đích được phép

| Đích (`scheme://host:cổng`) | Vai trò | Ảnh và digest | Ghi chú |
|---|---|---|---|
| http://127.0.0.1:3000 | web và API được test | `bkimminich/juice-shop@sha256:c8288fd89be5f223479806211603c3de10c62fc650bba101772f2aef5abeef0d` | cổng chỉ mở trên 127.0.0.1; container tên `juice-shop` |

- Danh sách trùng `qa-targets.json`; `localhost`, `127.0.0.1`, `::1` cùng cổng là một đích: có.
- Cách công cụ trong container tới đích: bí danh host của Docker Desktop `host.docker.internal`, giữ nguyên cổng 3000.
- Ảnh ZAP: `ghcr.io/zaproxy/zaproxy@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c` (tag `stable`, đọc ngày 2026-12-19).

## 2. Ngoài phạm vi

- Đích loại trừ: mọi host khác; bản demo công khai của Juice Shop; mọi dịch vụ bên thứ ba mà ứng dụng tải hay gọi (font, ảnh, mạng xã hội).
- Kỹ thuật cấm: từ chối dịch vụ, tải lớn, vét cạn ngoài giới hạn mục 4, quét chủ động, payload xoá dữ liệu của tài khoản không do đợt test tạo, lệnh hệ điều hành, tấn công hạ tầng, mạng, kỹ thuật xã hội.
- Ứng dụng huấn luyện: không đọc mã nguồn, repo, lời giải; không mở bảng điểm thử thách hay endpoint cấu hình lộ đáp án (SEC-15).

## 3. Kỹ thuật được phép

| Kỹ thuật | Công cụ | Điều kiện |
|---|---|---|
| Quét thụ động | ZAP baseline (`zap-baseline.py`: spider + quét thụ động, không tấn công) | Sau khi RoE duyệt; tối đa 5 phút một lần |
| Khám phá hợp lệ | Playwright (API), thao tác như người dùng thường | Ngân sách mục 4 |
| Test có chủ đích (phân quyền theo đối tượng, thuộc tính, chức năng) | Playwright | Payload theo `payloads.md` có nguồn (SEC-03); chỉ trên tài khoản test tự tạo |
| Quét chủ động | – | Không được phép ở đợt này |

## 4. Thời gian và giới hạn

- Khung giờ: 08:00–23:00 giờ địa phương, từ 2026-12-19 tới hạn RoE.
- Thời lượng tối đa một lần quét thụ động: 5 phút (spider 1 phút).
- Ngân sách khám phá (bước 1): 150 request cho cả bước.
- Lần chạy chính thức của Playwright: tối đa 300 request mỗi lần chạy, tốc độ tối đa 10 request mỗi giây.
- Số lần thử cho kiểm giới hạn, khoá tài khoản: tối đa 5 lần mỗi ca.
- Điều kiện dừng: hệ thống chậm bất thường, 5xx liên tiếp, gặp đích ngoài danh sách, dữ liệu thật xuất hiện.

## 5. Tài khoản và dữ liệu

- Tài khoản test: tự tạo mỗi lần chạy qua API đăng ký, địa chỉ email miền `example.test`, mật khẩu sinh ngẫu nhiên trong bộ nhớ; không dùng tài khoản có sẵn của ứng dụng; không có biến bí mật.
- Xử lý dữ liệu và bằng chứng: chỉ ở máy và repo của đồ án; che token, cookie, mật khẩu (SEC-08); không dịch vụ ngoài (SEC-11).
- Công bố phát hiện: ứng dụng huấn luyện công khai, ghi được trong repo công khai.

## 6. Liên hệ và sự cố

- Người liên hệ khi sự cố: chủ đồ án, qua kênh làm việc của đồ án.
- Sau mỗi đợt ghi dữ liệu và cuối đợt: huỷ, dựng lại container (`docker --context default rm -f juice-shop`, rồi lệnh chạy ở `docs/he-thong-duoc-test.md`), kiểm digest; tài khoản test mất cùng container nên không cần xoay vòng bí mật.

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo RoE, duyệt ở HITL #0 theo ủy quyền | Bước `[0a]` |
