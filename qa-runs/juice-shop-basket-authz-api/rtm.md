# RTM: juice-shop-basket-authz-api

Ma trận truy vết AC → viewpoint → test case → kết quả → bug của `juice-shop-basket-authz-api`, tạo tự động bằng `npm run rtm` (không sửa tay).

- **Lần chạy**: gốc (full) [run-20261219-162657.json](run-results/run-20261219-162657.json); chạy tay: [manual-20261219-161543.json](run-results/manual-20261219-161543.json)
- **Nguồn**: [requirement](requirement/requirement.md) · [viewpoint.csv](viewpoint.csv) · [test-cases.csv](test-cases.csv) · [defects.md](defects.md)

## Tóm tắt
| Chỉ số | Giá trị |
|---|---|
| AC có test case | **8/8** (100%) |
| AC đạt (mọi TC liên quan đều Passed) | **4/8** (50%) |
| Test case | 12: ✅ Passed 6 · ❌ Failed 6 |
| Flaky · cần làm tay · đã chạy tay | 0 · 1 · 1 |
| Viewpoint | 12 trong phạm vi, đều có TC · 4 ngoài phạm vi |
| Bug đang mở | [BUG-01](defects.md#bug-01-giỏ-hàng-khách-hàng-đọc-được-giỏ-và-mục-giỏ-của-khách-hàng-khác), [BUG-02](defects.md#bug-02-giỏ-hàng-khách-hàng-sửa-số-lượng-và-xoá-được-mục-giỏ-của-khách-hàng-khác), [BUG-03](defects.md#bug-03-thanh-toán-khách-hàng-thanh-toán-được-giỏ-của-khách-hàng-khác-đơn-ghi-cho-người-gọi), [BUG-04](defects.md#bug-04-lịch-sử-đơn-gọi-không-token-trả-500-kèm-stack-trace-của-server) |
| Trong đó hoãn (Deferred, cần quyết định) | [BUG-01](defects.md#bug-01-giỏ-hàng-khách-hàng-đọc-được-giỏ-và-mục-giỏ-của-khách-hàng-khác), [BUG-02](defects.md#bug-02-giỏ-hàng-khách-hàng-sửa-số-lượng-và-xoá-được-mục-giỏ-của-khách-hàng-khác), [BUG-03](defects.md#bug-03-thanh-toán-khách-hàng-thanh-toán-được-giỏ-của-khách-hàng-khác-đơn-ghi-cho-người-gọi), [BUG-04](defects.md#bug-04-lịch-sử-đơn-gọi-không-token-trả-500-kèm-stack-trace-của-server) |

> **Kết quả** so với expected của test case. Test của bug đã biết dùng `test.fail()`: Playwright và file run ghi "passed" (fail đúng dự kiến), còn RTM ghi **Failed** vì web chưa làm đúng expected.

## Theo AC
| AC | Yêu cầu | Viewpoint | TC | Passed | Failed | Khác | Bug | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| AC-1 | Người dùng đã đăng nhập chỉ đọc được giỏ và mục giỏ của chính mình; đọc giỏ hay mục giỏ của người khác bị từ chối (401 hoặc 403) và phản hồi không chứa dữ liệu của giỏ đó (SR-01, SR-02). | 2 | 2 | 0 | 2 | 0 | [BUG-01](defects.md#bug-01-giỏ-hàng-khách-hàng-đọc-được-giỏ-và-mục-giỏ-của-khách-hàng-khác) | ❌ Chưa đạt (có bug) |
| AC-2 | Thêm, sửa số lượng, xoá mục chỉ được làm trên giỏ của chính mình; thao tác lên giỏ hay mục giỏ của người khác bị từ chối và giỏ của người kia không đổi khi chủ giỏ đọc lại (SR-03, SR-04). | 3 | 3 | 1 | 2 | 0 | [BUG-02](defects.md#bug-02-giỏ-hàng-khách-hàng-sửa-số-lượng-và-xoá-được-mục-giỏ-của-khách-hàng-khác) | ❌ Chưa đạt (có bug) |
| AC-3 | Khi sửa mục giỏ của mình, người dùng không đổi được thuộc tính giỏ chứa mục (`BasketId`); mục vẫn ở giỏ của người dùng và giỏ của người khác không đổi (SR-05). | 1 | 1 | 1 | 0 | 0 | – | ✅ Đạt |
| AC-4 | Chỉ chủ giỏ thanh toán được giỏ của mình; thanh toán giỏ của người khác bị từ chối, giỏ của người kia không đổi và không có đơn mới cho người kia (SR-06). | 1 | 1 | 0 | 1 | 0 | [BUG-03](defects.md#bug-03-thanh-toán-khách-hàng-thanh-toán-được-giỏ-của-khách-hàng-khác-đơn-ghi-cho-người-gọi) | ❌ Chưa đạt (có bug) |
| AC-5 | Lịch sử đơn của một người dùng chỉ chứa đơn của chính người đó (SR-07). | 1 | 1 | 1 | 0 | 0 | – | ✅ Đạt |
| AC-6 | Tài khoản khách hàng không gọi được chức năng quản lý đơn: xem mọi đơn và đổi trạng thái giao hàng bị từ chối (403) và trạng thái đơn không đổi (SR-08). | 2 | 2 | 2 | 0 | 0 | – | ✅ Đạt |
| AC-7 | Request tới endpoint giỏ hàng, đơn hàng không có token hoặc có token bị sửa chữ ký bị từ chối (401 hoặc 403), không trả lỗi 5xx và không lộ stack trace (SR-09, Q12). | 1 | 1 | 0 | 1 | 0 | [BUG-04](defects.md#bug-04-lịch-sử-đơn-gọi-không-token-trả-500-kèm-stack-trace-của-server) | ❌ Chưa đạt (có bug) |
| AC-8 | Lần quét thụ động (ZAP baseline) của ứng dụng không có cảnh báo mức High; mọi cảnh báo mức Medium trở lên có kết luận đã xác minh (dương tính thật, dương tính giả hay câu hỏi mới) trước HITL #3 (SEC-05, `../alerts.csv`). | 1 | 1 | 1 | 0 | 0 | – | ✅ Đạt |

## Chi tiết
| AC | Viewpoint | Test case | Kỹ thuật | Tự động | Kết quả | Lần chạy | Bug |
|---|---|---|---|---|---|---|---|
| AC-1 | TVP-001 | [TC-001](evidence/all-cases/TC-001/README.md) A không đọc được giỏ của B qua GET /rest/basket/{id} | Error Guessing | automatable | ❌ Failed (bug đã biết) | run-20261219-162657 | [BUG-01](defects.md#bug-01-giỏ-hàng-khách-hàng-đọc-được-giỏ-và-mục-giỏ-của-khách-hàng-khác) |
| AC-1 | TVP-002 | [TC-002](evidence/all-cases/TC-002/README.md) A không đọc được mục giỏ của B qua GET /api/BasketItems/{id} | Error Guessing | automatable | ❌ Failed (bug đã biết) | run-20261219-162657 | [BUG-01](defects.md#bug-01-giỏ-hàng-khách-hàng-đọc-được-giỏ-và-mục-giỏ-của-khách-hàng-khác) |
| AC-2 | TVP-003 | [TC-003](evidence/all-cases/TC-003/README.md) A không thêm được mục vào giỏ của B qua POST /api/BasketItems | Error Guessing | automatable | ✅ Passed | run-20261219-162657 | – |
| AC-2 | TVP-004 | [TC-004](evidence/all-cases/TC-004/README.md) A không sửa được số lượng mục giỏ của B qua PUT /api/BasketItems/{id} | Error Guessing | automatable | ❌ Failed (bug đã biết) | run-20261219-162657 | [BUG-02](defects.md#bug-02-giỏ-hàng-khách-hàng-sửa-số-lượng-và-xoá-được-mục-giỏ-của-khách-hàng-khác) |
| AC-2 | TVP-005 | [TC-005](evidence/all-cases/TC-005/README.md) A không xoá được mục giỏ của B qua DELETE /api/BasketItems/{id} | Error Guessing | automatable | ❌ Failed (bug đã biết) | run-20261219-162657 | [BUG-02](defects.md#bug-02-giỏ-hàng-khách-hàng-sửa-số-lượng-và-xoá-được-mục-giỏ-của-khách-hàng-khác) |
| AC-3 | TVP-006 | [TC-006](evidence/all-cases/TC-006/README.md) A không chuyển được mục của mình sang giỏ B bằng thuộc tính BasketId khi sửa mục | Error Guessing | automatable | ✅ Passed | run-20261219-162657 | – |
| AC-4 | TVP-007 | [TC-007](evidence/all-cases/TC-007/README.md) A không thanh toán được giỏ của B qua POST /rest/basket/{id}/checkout | Error Guessing | automatable | ❌ Failed (bug đã biết) | run-20261219-162657 | [BUG-03](defects.md#bug-03-thanh-toán-khách-hàng-thanh-toán-được-giỏ-của-khách-hàng-khác-đơn-ghi-cho-người-gọi) |
| AC-5 | TVP-008 | [TC-008](evidence/all-cases/TC-008/README.md) Lịch sử đơn của B không chứa đơn của A | Error Guessing | automatable | ✅ Passed | run-20261219-162657 | – |
| AC-6 | TVP-009 | [TC-009](evidence/all-cases/TC-009/README.md) Khách hàng không gọi được chức năng xem mọi đơn GET /rest/order-history/orders | Error Guessing | automatable | ✅ Passed | run-20261219-162657 | – |
| AC-6 | TVP-010 | [TC-010](evidence/all-cases/TC-010/README.md) Khách hàng không đổi được trạng thái giao hàng qua PUT /rest/order-history/{id}/delivery-status | Error Guessing | automatable | ✅ Passed | run-20261219-162657 | – |
| AC-7 | TVP-011 | [TC-011](evidence/all-cases/TC-011/README.md) Endpoint giỏ, đơn từ chối request không token và token bị sửa chữ ký | Error Guessing | automatable | ❌ Failed (bug đã biết) | run-20261219-162657 | [BUG-04](defects.md#bug-04-lịch-sử-đơn-gọi-không-token-trả-500-kèm-stack-trace-của-server) |
| AC-8 | TVP-012 | TC-012 Quét thụ động ZAP baseline toàn ứng dụng, xác minh cảnh báo Medium trở lên | Error Guessing | semi-auto | ✅ Passed (tự động: Not run · tay: Passed) | manual-20261219-161543 | – |

## Viewpoint ngoài phạm vi (đã cân nhắc, không test lần này)
| Viewpoint | AC | Nội dung | Nguồn quyết định |
|---|---|---|---|
| TVP-013 | - | API5:2023: vai quản trị, kế toán dùng được chức năng của mình (ô allowed của vai đặc quyền) | Q2 |
| TVP-014 | - | API4:2023: giới hạn tốc độ, tiêu thụ tài nguyên của API giỏ | RN-02 |
| TVP-015 | - | WSTG-ERRH-01 (v4.2): trang lỗi 401 nêu tên lỗi của thư viện xác thực | O-04 |
| TVP-016 | - | WSTG-CRYP-03 (v4.2): dữ liệu nhạy cảm qua kênh không mã hoá; đích chỉ có http | intake.md mục 5 |
