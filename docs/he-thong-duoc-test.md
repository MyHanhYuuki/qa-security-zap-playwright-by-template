# Hệ thống được test: OWASP Juice Shop

Mô tả hệ thống được test, nguồn tham khảo, môi trường chạy test, cách dựng lại và giấy phép của OWASP Juice Shop.

- **Hệ thống**: OWASP Juice Shop 20.5.0
- **Phạm vi**: một feature, phân quyền API giỏ hàng và đơn hàng (`juice-shop-basket-authz-api`)
- **Môi trường chạy test**: container Docker cục bộ, http://127.0.0.1:3000
- **Đích được phép**: `qa-targets.json`; quy tắc tham gia: `security/rules-of-engagement.md`
- **Cập nhật**: 2026-12-19

## Nguồn

| Mục | Link |
|---|---|
| Trang dự án (OWASP) | https://owasp.org/www-project-juice-shop/ |
| Mã nguồn (GitHub, giấy phép MIT) | https://github.com/juice-shop/juice-shop |
| Ảnh Docker | https://hub.docker.com/r/bkimminich/juice-shop |

- Juice Shop là ứng dụng web cửa hàng nước ép do OWASP phát triển, cố ý chứa lỗ hổng thuộc mọi nhóm OWASP Top Ten, dùng để luyện tập, trình diễn và thử công cụ bảo mật (trang dự án, đọc 2026-12-19).
- Trang dự án ghi bản mới nhất là v20.2.0 tại ngày đọc; bản đang chạy là 20.5.0, đọc từ endpoint phiên bản công khai `/rest/admin/application-version` của chính ứng dụng. Trang dự án có thể cập nhật chậm hơn bản phát hành.
- Đồ án chỉ đọc trang dự án để mô tả hệ thống; không đọc mã nguồn, lời giải hay bảng điểm thử thách (SEC-15: kiểm hộp đen).

## Bản công khai và bản chạy test

| | Bản công khai | Bản chạy test |
|---|---|---|
| Địa chỉ | Trang dự án và repo nguồn ở trên | http://127.0.0.1:3000 |
| Người dựng và vận hành | OWASP (dự án Juice Shop) | Người chạy đồ án, từ ảnh Docker chính thức |
| Phiên bản | Bản phát hành mới nhất trên GitHub | 20.5.0, ảnh `bkimminich/juice-shop@sha256:c8288fd89be5f223479806211603c3de10c62fc650bba101772f2aef5abeef0d` |
| Vai trò trong đồ án | Để người đọc tìm hiểu sản phẩm và tự dựng | Nơi chạy toàn bộ test, quét và thu bằng chứng |

Lý do chạy trên bản cục bộ:

1. Ứng dụng cố ý không an toàn; test phân quyền và quét bảo mật chỉ được gửi tới hệ thống mà người chạy có quyền (RoE, C-47).
2. Test có ghi dữ liệu (tạo tài khoản, thêm mục giỏ, thanh toán); một máy chủ Juice Shop phục vụ một người dùng, dữ liệu dùng chung làm kết quả không lặp lại được.
3. Dựng lại container đưa dữ liệu về trạng thái ban đầu, nên mỗi lần chạy chính thức bắt đầu từ cùng một trạng thái.

## Môi trường chạy test

| Thành phần | Giá trị |
|---|---|
| Web và REST API | http://127.0.0.1:3000 (cổng chỉ mở trên 127.0.0.1) |
| Container | `juice-shop`, Docker Desktop trên Windows, context `default` |
| Kiểm sẵn sàng | trang chủ `/` trả 200, tiêu đề "OWASP Juice Shop" (`tests/seed.spec.ts`) |
| ZAP | `ghcr.io/zaproxy/zaproxy@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c` (tag `stable`, Apache-2.0), tới đích qua bí danh `host.docker.internal` |

### Dựng lại

Chạy sau mỗi đợt ghi dữ liệu và trước mỗi lần chạy chính thức:

```bash
docker --context default rm -f juice-shop
docker --context default run -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop:latest
docker --context default image inspect bkimminich/juice-shop:latest --format "{{index .RepoDigests 0}}"
```

- Lệnh cuối phải in đúng digest ở bảng trên; digest khác nghĩa là tag `latest` đã đổi, cần HITL #0 bổ sung trước khi chạy tiếp (SEC-12).
- Ứng dụng sẵn sàng sau khoảng 10–20 giây; kiểm bằng `npm run test:smoke`.

## Giấy phép

Juice Shop phát hành theo giấy phép MIT. Repo này không chứa mã nguồn hay ảnh Docker của Juice Shop và ZAP; người chạy kéo ảnh chính thức theo lệnh ở trên.

## Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 2026-12-19 | Tạo tài liệu: nguồn, bảng so sánh bản công khai và bản chạy test, cách dựng lại |
