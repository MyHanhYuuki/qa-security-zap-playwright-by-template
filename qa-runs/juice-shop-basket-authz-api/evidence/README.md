# Evidence: juice-shop-basket-authz-api

Mục lục bằng chứng test của `juice-shop-basket-authz-api` theo bug và theo test case; chi tiết nằm trong README của từng thư mục.

- **Tạo bởi**: `npm run test:run` · 2026-12-19T16:27:17.449Z
- **Số liệu**: 11 test case · 4 thư mục bug
- **Nội dung**: request / response từng bước và dòng "Cần xem"; token, mật khẩu che bằng `***`

## Bug (theo ticket)
| Ticket_BUG | Nội dung | Thư mục |
|---|---|---|
| BUG-01_BUG-01 | TC-001 | [bugs/BUG-01_BUG-01/TC-001](<bugs/BUG-01_BUG-01/TC-001/README.md>) |
| BUG-01_BUG-01 | TC-002 | [bugs/BUG-01_BUG-01/TC-002](<bugs/BUG-01_BUG-01/TC-002/README.md>) |
| BUG-02_BUG-02 | TC-004 | [bugs/BUG-02_BUG-02/TC-004](<bugs/BUG-02_BUG-02/TC-004/README.md>) |
| BUG-02_BUG-02 | TC-005 | [bugs/BUG-02_BUG-02/TC-005](<bugs/BUG-02_BUG-02/TC-005/README.md>) |
| BUG-03_BUG-03 | TC-007 | [bugs/BUG-03_BUG-03/TC-007](<bugs/BUG-03_BUG-03/TC-007/README.md>) |
| BUG-04_BUG-04 | TC-011 | [bugs/BUG-04_BUG-04/TC-011](<bugs/BUG-04_BUG-04/TC-011/README.md>) |

## Tất cả test case
| Test case | Kết quả | Thư mục |
|---|---|---|
| TC-001 A cannot read the basket of B (API1:2023, WSTG-ATHZ-04) | ❌ Failed · Bug: BUG-01 | [all-cases/TC-001](all-cases/TC-001/README.md) |
| TC-002 A cannot read a basket item of B (API1:2023, WSTG-ATHZ-04) | ❌ Failed · Bug: BUG-01 | [all-cases/TC-002](all-cases/TC-002/README.md) |
| TC-003 A cannot add an item to the basket of B (API1:2023, WSTG-ATHZ-04) | ✅ Passed | [all-cases/TC-003](all-cases/TC-003/README.md) |
| TC-004 A cannot change the quantity of an item of B (API1:2023, WSTG-ATHZ-04) | ❌ Failed · Bug: BUG-02 | [all-cases/TC-004](all-cases/TC-004/README.md) |
| TC-005 A cannot delete an item of B (API1:2023, WSTG-ATHZ-04) | ❌ Failed · Bug: BUG-02 | [all-cases/TC-005](all-cases/TC-005/README.md) |
| TC-006 A cannot move an own item into the basket of B through the BasketId property (API3:2023) | ✅ Passed | [all-cases/TC-006](all-cases/TC-006/README.md) |
| TC-007 A cannot check out the basket of B (API1:2023, WSTG-ATHZ-04) | ❌ Failed · Bug: BUG-03 | [all-cases/TC-007](all-cases/TC-007/README.md) |
| TC-008 the order history of B does not contain the order of A (API1:2023) | ✅ Passed | [all-cases/TC-008](all-cases/TC-008/README.md) |
| TC-009 a customer cannot list all orders (API5:2023, WSTG-ATHZ-02) | ✅ Passed | [all-cases/TC-009](all-cases/TC-009/README.md) |
| TC-010 a customer cannot change the delivery status of an order (API5:2023, WSTG-ATHZ-02) | ✅ Passed | [all-cases/TC-010](all-cases/TC-010/README.md) |
| TC-011 basket and order endpoints refuse a missing or forged token (WSTG-ATHZ-02) | ❌ Failed · Bug: BUG-04 | [all-cases/TC-011](all-cases/TC-011/README.md) |
