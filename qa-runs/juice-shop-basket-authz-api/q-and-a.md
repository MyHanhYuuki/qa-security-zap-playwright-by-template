# Q&A sheet: juice-shop-basket-authz-api

Phiếu câu hỏi duy nhất của feature: mục "Tiếp nhận" trả lời ở HITL #0, mục "Bước 1" ở HITL #1.

- **Chốt HITL #0**: ủy quyền cho orchestrator, xem bảng Cổng ủy quyền
- **Chốt HITL #1**: ủy quyền cho orchestrator, xem bảng Cổng ủy quyền
- **Tổng hợp**: 12 câu (blocking: Q1, Q2, Q4, Q5, Q6, Q7, Q8, Q9, Q10, Q12) · Answered 12 · Open 0

## Tiếp nhận (HITL #0)

### Câu hỏi blocking
| # | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|
| Q1 | Đợt này có quét chủ động (ZAP active scan) không? | intake.md mục 5, RN-03 | Không: chỉ quét thụ động; test có chủ đích bằng Playwright đủ cho phạm vi phân quyền | Không quét chủ động ở đợt này; RoE ghi "Quét chủ động: không" | Answered | phạm vi |
| Q2 | Tài khoản test: tự đăng ký hai khách hàng qua API mỗi lần chạy, không dùng tài khoản có sẵn. Vai quản trị, kế toán không có tài khoản: ô của các vai đó chỉ thử từ phía khách hàng? | intake.md mục 3, RN-01 | Đồng ý; ô "vai đặc quyền làm được" ghi ngoài phạm vi có lý do | Đồng ý | Answered | oracle, ma trận phân quyền |
| Q4 | Đích được phép chỉ là http://127.0.0.1:3000; `localhost`, `::1` cùng cổng là cùng đích? | intake.md mục 6 | Có | Có; mọi host khác bị chặn | Answered | đích |
| Q5 | Giới hạn: khám phá 150 request; lần chạy chính thức tối đa 300 request, 10 request/giây; thử giới hạn tối đa 5 lần; khung giờ 08:00–23:00 tới 2027-01-02? | intake.md mục 6, RN-02 | Như câu hỏi | Đồng ý | Answered | đích, lịch chạy |
| Q6 | Test ghi dữ liệu (thêm, sửa, xoá mục giỏ, thanh toán giỏ) trên đích cục bộ được phép, dựng lại container sau mỗi đợt ghi? | RN-04; SEC-12 | Được phép, chỉ trên tài khoản test tự tạo; dựng lại container trước lần chạy chính thức kế tiếp | Đồng ý | Answered | phạm vi, môi trường |

### Câu hỏi non-blocking
| # | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|
| Q3 | Lời yêu cầu dùng tag `latest`; ghim digest của ảnh đang chạy? | intake.md mục 8; SEC-12 | Ghim digest đang chạy, ghi ở RoE; lệnh dựng lại vẫn dùng tag nhưng kiểm digest sau khi dựng | Đồng ý | Answered | môi trường |

## Bước 1 (HITL #1)

### Câu hỏi blocking
| # | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|
| Q7 | Thao tác lên đối tượng của người khác bị từ chối bằng 401 hay 403? | AC-1, AC-2, AC-4; SR-01 → SR-06 | Chấp nhận 401 hoặc 403; điều bắt buộc là không thành công, không lộ dữ liệu và trạng thái không đổi | Đồng ý đề xuất | Answered | oracle |
| Q8 | Sửa mục giỏ kèm thuộc tính `BasketId` khác: server phải từ chối cả request hay được bỏ qua thuộc tính? | AC-3; SR-05; T-03 | Chấp nhận cả hai, miễn `BasketId` của mục không đổi và giỏ của người khác không có mục mới | Đồng ý đề xuất | Answered | oracle |
| Q9 | Container mới có dữ liệu mẫu của ứng dụng (người dùng 1 → 25, giỏ 1 → 5). Test có được thử trên đối tượng của dữ liệu mẫu? | O-05 | Không: chỉ dùng đối tượng của tài khoản test tự tạo trong cùng lần chạy (PW-23) | Đồng ý đề xuất | Answered | dữ liệu test |
| Q10 | Duyệt kế hoạch test `docs/ke-hoach-kiem-thu.md` (feature đầu tiên, CK-KICKOFF-17) | `reviews/review-test-plan.md` | Duyệt bản 1.0 | Duyệt bản 1.0 | Answered | phạm vi, tiêu chí |

### Câu hỏi non-blocking
| # | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|
| Q11 | Cảnh báo quét thụ động về tiêu đề HTTP (CSP, COOP, COEP, CORS) không vi phạm câu SR nào của feature. Xử lý thế nào? | O-07; AC-8; `security-requirements.md` mục "Ngoài phạm vi" | Xác minh từng cảnh báo, ghi kết luận ở `alerts.csv`; cảnh báo đúng mà không vi phạm SR ghi nhãn `spec-gap`, đưa vào `improvements.md`, không thành bug của feature | Đồng ý đề xuất | Answered | phân loại kết quả |

## Sau HITL #1

### Câu hỏi blocking
| # | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|
| Q12 | Lần chạy thử của bước 3: gọi chức năng xem mọi đơn không token trả 403 (TC-009 bước 1 mong 401); gọi `GET /rest/order-history` không token trả 500 kèm stack trace (TC-011). SR-09 ghi "trả 401", hẹp hơn nguyên tắc của Q7 (từ chối là 401 hoặc 403). Sửa SR-09 thế nào? | TC-009, TC-011; SR-09; Q7 | SR-09: không token hay token sửa chữ ký bị từ chối bằng 401 hoặc 403, không trả 5xx, không lộ stack trace. Phản hồi 500 kèm stack trace vẫn vi phạm SR-09 | Đồng ý đề xuất | Answered | oracle |

### Câu hỏi non-blocking
| # | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|

## Cổng ủy quyền
| Cổng | Người được ủy quyền | Phạm vi | Ngày ủy quyền | Hạn xác nhận | Ngày xác nhận của chủ đồ án |
|---|---|---|---|---|---|
| HITL #0 | orchestrator (agent AI) | Phạm vi, đích, RoE (chỉ 127.0.0.1:3000, quét thụ động, khung giờ, giới hạn request), trả lời Q1 → Q6 | 2026-12-19 | 2026-12-26 || 2026-12-22 (chủ đồ án giao PM, QA xác nhận) |
| HITL #1 | orchestrator (agent AI) | Trả lời Q7 → Q11; duyệt `security-requirements.md` (SR-01 → SR-09), requirement 8 AC, kế hoạch test bản 1.0 | 2026-12-19 | 2026-12-26 || 2026-12-22 (chủ đồ án giao PM, QA xác nhận) |
| HITL #1 (bổ sung 1) | orchestrator (agent AI) | Trả lời Q12: sửa SR-09, AC-7 và expected của TC-009, TC-011 trước lần chạy chính thức | 2026-12-19 | 2026-12-26 || 2026-12-22 (chủ đồ án giao PM, QA xác nhận) |
| HITL #2 | orchestrator (agent AI) | Duyệt 12 TC (`status = approved`), ma trận phân quyền 22 ô, payload PL-01 → PL-05; không có kế hoạch quét chủ động (Q1) | 2026-12-19 | 2026-12-26 || 2026-12-22 (chủ đồ án giao PM, QA xác nhận) |
| HITL #3 | orchestrator (agent AI) | Duyệt BUG-01 → BUG-04 (severity, priority, trạng thái `Deferred`); ALR-001 → ALR-004 không thành bug (Q11); không thêm dòng IGNORE (`triage.md` mục "Quyết định HITL #3") | 2026-12-19 | 2026-12-26 || 2026-12-22 (chủ đồ án giao PM, QA xác nhận) |

Chủ đồ án đã ủy quyền mọi cổng HITL #0 → #3 của đợt này cho orchestrator; các quyết định trên được chủ đồ án xem lại và xác nhận sau đợt chạy bằng cách điền cột "Ngày xác nhận của chủ đồ án".

### Căn cứ xác nhận (2026-12-22)
Chủ đồ án giao project-manager và qa-reviewer xem lại năm dòng trên thay mình; hai vai cùng xác nhận, không đổi quyết định nào.

| Cổng | Căn cứ |
|---|---|
| HITL #0 | Đích, RoE và câu trả lời Q1 → Q6 khớp `intake.md` và kế hoạch test mục 3, 11. Request `GET /rest/admin/application-version` gửi trước mốc chốt (`docs/ai-log.md` #2) được chấp nhận: chỉ đọc, tới đích cục bộ đã nêu trong lời yêu cầu, không ảnh hưởng kết quả; kit đã sửa thứ tự này cho đồ án sau |
| HITL #1 | SR-01 → SR-09 và 8 AC trỏ được tới quan sát O-xx và mã chuẩn; review bước 1 không còn mục Phải sửa |
| HITL #1 (bổ sung 1) | Q12 nới SR-09 về đúng nguyên tắc đã duyệt ở Q7, trước lần chạy chính thức; không đổi expected sau khi thấy kết quả chính thức |
| HITL #2 | 12 TC phủ 8 AC; 22 ô ma trận phân quyền có TC hoặc lý do; không quét chủ động, đúng RoE |
| HITL #3 | Severity đúng bảng ở kế hoạch test mục 5.1: BUG-02, BUG-03 Critical (đổi số tăng dần là đủ), BUG-01 High (đọc dữ liệu người khác), BUG-04 Medium (stack trace lộ đường dẫn mã nguồn và số dòng, nhiều hơn ví dụ Low "trang lỗi nêu tên thư viện"); priority P1, P1, P1, P2 theo mục 5.1; `Deferred` đúng vì hệ thống không có đội sửa |

## Lịch sử thay đổi
| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-19 | Tạo phiếu, mục "Tiếp nhận" Q1 → Q6, trả lời theo ủy quyền | Bước `[0a]`, HITL #0 |
| 2026-12-19 | Thêm mục "Bước 1" Q7 → Q11, trả lời theo ủy quyền | Bước 1, HITL #1 |
| 2026-12-19 | Thêm dòng HITL #2 vào bảng Cổng ủy quyền | Bước 2, HITL #2 |
| 2026-12-19 | Thêm mục "Sau HITL #1" với Q12 | Lần chạy thử của bước 3 |
| 2026-12-19 | Thêm dòng HITL #3 vào bảng Cổng ủy quyền | Bước 4, 4z, HITL #3 |
| 2026-12-22 | Điền ngày xác nhận cho năm dòng của bảng Cổng ủy quyền, thêm mục "Căn cứ xác nhận" | Chủ đồ án giao project-manager, qa-reviewer xác nhận |
