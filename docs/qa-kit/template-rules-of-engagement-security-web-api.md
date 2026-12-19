# Khung quy tắc tham gia RoE (template-rules-of-engagement-security-web-api)

Khung `security/rules-of-engagement.md` của đồ án bảo mật: điều người có quyền cho phép trước request bảo mật đầu tiên, duyệt cùng phiếu HITL #0.

- **Quy tắc**: SEC-01 ([rules-security-web-api.md](rules-security-web-api.md)); C-47
- **Duyệt ở**: HITL #0 (mục của phiếu, không phải cổng riêng); đổi phạm vi là HITL #0 bổ sung
- **Máy đọc**: `scripts/run-zap.mjs` đọc ba dòng `Duyệt RoE`, `Hạn RoE`, `Quét chủ động`
- **Giọng văn**: [doc-standard-core.md](doc-standard-core.md) mục 15

## Cách dùng

- Chép phần trong khối khung vào `security/rules-of-engagement.md`, thay mọi `<…>`; giá trị lấy từ `intake.md` và phiếu setup-env.
- Ba dòng máy đọc giữ đúng nhãn và dạng ngày `YYYY-MM-DD`; thiếu hay quá hạn thì script quét từ chối chạy.
- Thay đổi sau khi duyệt ghi ở mục "Lịch sử thay đổi" của file, kèm mốc HITL #0 bổ sung.

## Khung

````markdown
# Quy tắc tham gia (RoE) của đồ án <tên đồ án>

Phạm vi được phép của đợt kiểm thử bảo mật: đích, kỹ thuật, thời gian, giới hạn và xử lý dữ liệu, do người có quyền duyệt.

- **Duyệt RoE**: <YYYY-MM-DD>, <người duyệt, vai>
- **Hạn RoE**: <YYYY-MM-DD>
- **Quét chủ động**: <được phép, trong khung giờ mục 4 | không>
- **Hệ thống được test**: <tên, phiên bản>

## 1. Đích được phép

| Đích (`scheme://host:cổng`) | Vai trò | Ảnh và digest | Ghi chú |
|---|---|---|---|
| <http://127.0.0.1:3000> | <web và API được test> | <ảnh@sha256:…> | <cổng chỉ mở trên 127.0.0.1> |

- Danh sách trùng `qa-targets.json`; `localhost`, `127.0.0.1`, `::1` cùng cổng là một đích: <có | không>.
- Cách công cụ trong container tới đích: <mạng container của hệ thống được test | bí danh host của Docker>, giữ nguyên cổng.

## 2. Ngoài phạm vi

- Đích loại trừ: <mọi host khác; bản demo công khai của hệ thống; dịch vụ bên thứ ba mà ứng dụng gọi>.
- Kỹ thuật cấm: từ chối dịch vụ, tải lớn, vét cạn ngoài giới hạn mục 4, payload ghi / xoá dữ liệu hay lệnh hệ điều hành, tấn công hạ tầng, mạng, kỹ thuật xã hội, <khác>.
- Ứng dụng huấn luyện: không đọc mã nguồn, repo, lời giải; không dùng endpoint lộ đáp án (SEC-15).

## 3. Kỹ thuật được phép

| Kỹ thuật | Công cụ | Điều kiện |
|---|---|---|
| Quét thụ động | ZAP baseline, quét API chế độ an toàn | Sau khi RoE duyệt |
| Test có chủ đích (phân quyền, đầu vào, phiên) | Playwright | Payload theo `payloads.md` có nguồn (SEC-03) |
| Quét chủ động | ZAP API scan, Automation Framework | Chỉ khi dòng "Quét chủ động" ghi được phép; giới hạn thời gian mục 4 |

## 4. Thời gian và giới hạn

- Khung giờ: <ví dụ: ngày làm việc, 09:00–18:00 giờ địa phương>.
- Thời lượng tối đa một lần quét: <phút>; quét chủ động: <phút>.
- Số lần thử cho kiểm giới hạn, khoá tài khoản: <ngưỡng + 2>; tốc độ tối đa: <request / giây>.
- Điều kiện dừng: hệ thống chậm bất thường, 5xx liên tiếp, gặp đích ngoài danh sách, dữ liệu thật xuất hiện.

## 5. Tài khoản và dữ liệu

- Tài khoản test: <tự tạo mỗi lần chạy | danh sách vai, tên biến trong `.env`>; không dùng tài khoản thật.
- Xử lý dữ liệu và bằng chứng: chỉ ở máy và repo của đồ án; che bí mật (SEC-08); không dịch vụ ngoài (SEC-11) trừ: <không có>.
- Công bố phát hiện: <repo riêng tư tới khi sửa | ứng dụng huấn luyện công khai, ghi được>.

## 6. Liên hệ và sự cố

- Người liên hệ khi sự cố: <tên, kênh>.
- Sau đợt: huỷ, dựng lại container từ digest; xoay vòng bí mật đã dùng (SEC-12).

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do |
|---|---|---|
````

## Nguồn

- Mục của RoE: hướng dẫn QA v0.2 mục 3.1, SEC-01; hướng dẫn PM v0.2 mục 2.1 (e) khung phiếu cho phép (bản lưu ở `reviews/`, chỉ ở kit); quyết định chủ kit 25, 30.
- Điều kiện dừng và giới hạn: O Juice Shop companion guide "Running OWASP Juice Shop" (một người dùng một máy chủ, máy chủ có thể sập khi bị công cụ tự động); O ZAP Automation Framework job activeScan (mặc định không giới hạn thời gian).
