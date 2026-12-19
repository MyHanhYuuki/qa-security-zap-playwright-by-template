/**
 * BUG-xx → ticket id of the bug tracker, used by tests/utils/evidence.ts, tests/utils/known-bug.ts and tests/repro/.
 * Empty in a new project; one line per approved bug after HITL #3, e.g. `'BUG-01': 'PROJ-123',` (check-docs check 6).
 */
export const BUG_TICKETS: Record<string, string> = {
  // No bug tracker for the training application: the ticket id is the BUG id itself (defects.md).
  'BUG-01': 'BUG-01',
  'BUG-02': 'BUG-02',
  'BUG-03': 'BUG-03',
  'BUG-04': 'BUG-04',
};
