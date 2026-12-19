import { test, expect } from '@playwright/test';

/**
 * Known-bug pattern for web tests (lesson LPW-13, rule PW-18).
 *
 * Problem: `test.fail()` marks the WHOLE test as "expected to fail", so a regression in a part that is correct today
 * (or a broken precondition) is counted as "the known bug" and nobody sees it.
 *
 * Pattern used by the web specs, where correct and buggy steps interleave on the page:
 *  1. run the steps; name every soft assertion of a part that is correct today with CORRECT ("(dự kiến đúng)"),
 *     bug assertions keep their normal name; hard `expect` = precondition (throws → real red, test.fail() not active yet);
 *  2. at the END call `gateThenFail(reason)`: hard gate "no CORRECT assertion failed", and only then `test.fail()`.
 * Result: the bug still counts as expected-fail; a failure of a CORRECT part, a broken precondition or a timeout is a
 * real red. Playwright applies `test.fail()` to the whole test whenever it is called (checked in 1.65.1, audit §2).
 */
export const CORRECT = '(dự kiến đúng)';

export function gateThenFail(reason: string) {
  const failedCorrect = test
    .info()
    .errors.map((e) => (e.message ?? '').split('\n')[0])
    .filter((first) => first.includes(CORRECT));
  expect(failedCorrect, `Cổng PW-18: phần ${CORRECT} phải xanh trước khi khai báo bug đã biết`).toEqual([]);
  test.fail(true, reason);
}
