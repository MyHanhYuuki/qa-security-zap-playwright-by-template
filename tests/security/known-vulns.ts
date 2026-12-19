/**
 * Vulnerabilities known to be present on the target, by test id (rule SEC-06, pattern of known-bug.ts in the base topic).
 *
 * A test listed here still runs every check; when its "correct today" checks pass it calls gateThenFail(reason), so the
 * known vulnerability counts as "expected to fail" and any other failure stays a real red. When the target no longer has
 * the vulnerability, the test becomes "unexpectedly passed" (red): the list and the security requirement are reviewed.
 *
 * Kinds:
 * - `bug`: a finding approved at HITL #3, `ref` = BUG-xx of defects.md;
 * - `calibration`: a vulnerability the target ships on purpose (training application), approved as a calibration case
 *   in the test plan; `ref` = the version of the target it was observed on.
 *
 * Filled from the HITL #3 decisions of the feature juice-shop-basket-authz-api (spec tests/specs/juice-shop-basket-authz-api.spec.ts).
 */
export type KnownVuln = { kind: 'bug' | 'calibration'; ref: string; reason: string };

export const KNOWN_VULNS: Record<string, KnownVuln> = {
  'TC-001': { kind: 'bug', ref: 'BUG-01', reason: 'API1:2023: khách hàng đọc được giỏ của người khác qua GET /rest/basket/{id}' },
  'TC-002': { kind: 'bug', ref: 'BUG-01', reason: 'API1:2023: khách hàng đọc được mục giỏ của người khác qua GET /api/BasketItems/{id}' },
  'TC-004': { kind: 'bug', ref: 'BUG-02', reason: 'API1:2023: khách hàng sửa được số lượng mục giỏ của người khác' },
  'TC-005': { kind: 'bug', ref: 'BUG-02', reason: 'API1:2023: khách hàng xoá được mục giỏ của người khác' },
  'TC-007': { kind: 'bug', ref: 'BUG-03', reason: 'API1:2023: khách hàng thanh toán được giỏ của người khác, đơn ghi vào lịch sử của người gọi' },
  'TC-011': { kind: 'bug', ref: 'BUG-04', reason: 'SR-09: GET /rest/order-history không token trả 500 kèm stack trace' },
};
