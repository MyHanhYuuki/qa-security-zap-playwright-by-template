/**
 * BUG-xx → ticket id of the bug tracker, used by tests/utils/evidence.ts, tests/utils/known-bug.ts and tests/repro/.
 * Empty in a new project; one line per approved bug after HITL #3, e.g. `'BUG-01': 'PROJ-123',` (check-docs check 6).
 */
export const BUG_TICKETS: Record<string, string> = {};
