// Run the tests of ONE feature and save a summary for triage + RTM.
// Usage: npm run test:run -- <feature> --official [-g "TC-001|TC-004"] [--serial=@tag] [--triggered-by healer-round-1] [other playwright args]
// --serial=@tag: tests with that tag need one worker (a seed, an account lockout): the run goes in two groups, the others
//   first with the configured workers, then the tagged ones with --workers=1; ONE result file (lib/run-summary.mjs
//   runPlaywright). With -g the subset runs once with one worker. Web features only (the api project has one worker).
// Project: a feature named *-api runs in the `api` project (no browser, + api-teardown sweep), others in `chromium`.
// API features: test:run is THE run that includes the @bad-login group (once per session: bad-login budget of the shared server, PW-24).
//   The @full group (TCs that cost many requests) is excluded unless --include-full is given or -g picks TCs (PW-24).
// Output: qa-runs/<feature>/run-results/run-YYYYMMDD-HHMMSS.json (UTC; schema: tooling-web-api-playwright.md section 4,
//   with commit, code_hash (shared test code) and spec_hashes (per spec file) so build-rtm.mjs can prove each result
//   still matches the current test code, C-05)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { runIdOf, runPlaywright, scopeOf, summarize } from './lib/run-summary.mjs';

const [feature, ...rest] = process.argv.slice(2);
const spec = `tests/specs/${feature}.spec.ts`;
if (!feature || !fs.existsSync(spec)) {
  console.error(`Usage: npm run test:run -- <feature> --official [-g "TC-001|TC-004"]\nKhông thấy ${spec}`);
  process.exit(2);
}
// LC-15: only an official run (executor-playwright) may write into qa-runs/. A trial run once overwrote real,
// uncommitted evidence. Official = --official flag or QA_OFFICIAL_RUN=1. Trial runs: npx playwright test <spec> -g …
const officialAt = rest.indexOf('--official');
if (officialAt >= 0) rest.splice(officialAt, 1);
if (officialAt < 0 && process.env.QA_OFFICIAL_RUN !== '1') {
  console.error(`⛔ test:run ghi vào qa-runs/${feature}/: chỉ dùng cho lần chạy CHÍNH THỨC, thêm --official.\n   Chạy thử: npx playwright test ${spec} -g "TC-xxx" --reporter=json > <thư mục nháp>/kq.json (không ghi qa-runs/).`);
  process.exit(2);
}
let serial = null;
for (let i = rest.length - 1; i >= 0; i--) {
  if (rest[i].startsWith('--serial=')) serial = rest.splice(i, 1)[0].slice('--serial='.length);
  else if (rest[i] === '--serial') serial = rest.splice(i, 2)[1];
}
if (serial !== null && !serial) {
  console.error('--serial cần tag: --serial=@tên-nhóm');
  process.exit(2);
}
let triggeredBy = 'orchestrator';
const tbIndex = rest.indexOf('--triggered-by');
if (tbIndex >= 0) triggeredBy = rest.splice(tbIndex, 2)[1];
// The JSON reporter is required for the summary: drop any --reporter the caller passed (it would replace ours).
for (let i = rest.length - 1; i >= 0; i--) {
  if (rest[i].startsWith('--reporter=')) rest.splice(i, 1);
  else if (rest[i] === '--reporter') rest.splice(i, 2);
}
// Web and API are separate Playwright projects (playwright.config.ts): pick the feature's project unless given
const isApi = feature.endsWith('-api');
const project = isApi ? 'api' : 'chromium';
if (isApi && serial) {
  console.error('--serial chỉ cho feature web: project api đã chạy 1 worker, tuần tự (PW-25).');
  process.exit(2);
}
if (!rest.some((a) => a === '--project' || a.startsWith('--project='))) rest.unshift(`--project=${project}`);
const fullAt = rest.indexOf('--include-full');
const includeFull = fullAt >= 0;
if (includeFull) rest.splice(fullAt, 1);
// -g X, --grep X and --grep=X all pick TCs explicitly (--grep= was once missed, so @full TCs were dropped)
const isGrep = (a) => a === '-g' || a === '--grep' || a.startsWith('--grep=');
const explicitGrep = rest.some(isGrep);
// 'full' only when nothing is filtered out; the default API run drops @full (the RTM never uses it as the base run).
// A --grep-invert given by the caller leaves tests out, so that run is a subset too (two hand-made group runs gave a
// "full" base run without the second group); split groups with --serial instead. Same rule as run-evidence.mjs (scopeOf).
const scope = scopeOf(rest, { api: isApi, includeFull });
if (isApi && !includeFull && !explicitGrep) rest.push('--grep-invert', '@full');

const runId = runIdOf('run'); // UTC, same clock as the run name inside the API data
const outDir = path.join('qa-runs', feature, 'run-results');
fs.mkdirSync(outDir, { recursive: true });
const raw = path.join(outDir, `raw-${runId}.json`);
// Official runs keep a trace of every failed test (triage evidence; PW-21 compares fail and pass traces).
// Traces can hold cookies and tokens: treat them as sensitive data (C-42), they stay in test-results/ (not committed).
if (!rest.some((a) => a === '--trace' || a.startsWith('--trace='))) rest.push('--trace=retain-on-failure');

// Spec path + --grep = only this feature's tests (Playwright applies BOTH filters). No shell → args stay intact.
const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
// API features also write the API evidence (README only, no browser, ~free): ONE run gives results + evidence
let run;
try {
  run = runPlaywright({ cli, spec, args: rest, reporter: 'line,json,html', env: isApi ? { EVIDENCE: '1' } : {}, rawFile: raw, serial });
} catch (e) {
  console.error(`⛔ ${e.message}`);
  process.exit(2);
}
if (!run.json) {
  console.error('⚠️  Không có kết quả JSON, kiểm tra log ở trên.');
  process.exit(run.status);
}

const summary = summarize(run.json, { runId, triggeredBy, scope, browser: isApi ? 'none (api)' : 'chromium', project });
if (run.groups) summary.groups = run.groups;
const tests = summary.tests;
const teardown = summary.api_teardown ?? [];
const out = path.join(outDir, `${runId}.json`);
fs.writeFileSync(out, JSON.stringify(summary, null, 2) + '\n');
const s = summary.summary;
if (s.env_error) console.warn(`⚠️  ${s.env_error} test lỗi môi trường (mạng, máy chủ ngủ, hết ngân sách): RTM ghi Blocked, không phải Failed; tạm dừng theo pipeline-principles-core.md mục 8.`);
// test.fail() turns EVERY error into "expected", including errors of the test code itself.
// Flag known-bug tests whose errors look like a script problem, so they are not reported as the bug (executor-playwright: script-issue).
// API: EnvError = server 503 / network (environment, not a bug); "Hết ngân sách" = bad-login budget used up (PW-24).
const SCRIPT_ERROR = /Test timeout of|Target page.*closed|ReferenceError|TypeError|SyntaxError|strict mode violation|EnvError|Hết ngân sách/;
// Scan the FULL text: with expect.soft(x, 'name') the first line is only the name.
for (const t of tests.filter((x) => x.expected_status === 'failed' && x.error_details.some((e) => SCRIPT_ERROR.test(e)))) {
  const hit = t.error_details.find((e) => SCRIPT_ERROR.test(e));
  console.warn(`⚠️  ${t.tc_id}: test bug đã biết nhưng có lỗi giống lỗi code test (${hit.split('\n')[0]} → ${hit.match(SCRIPT_ERROR)[0]}). Phân loại script-issue, đừng tính là bug.`);
}
// Old web tests without a hard gate (LPW-13): an assertion of the part that is CORRECT today
// ("dự kiến đúng", "dương tính", "Điều kiện trước" in its name) failing inside a test.fail() test is a REGRESSION
// hidden as the known bug. Match the FIRST line only (= assertion name); the code frame below quotes nearby lines
// and once gave a false hit.
const MASKED_CORRECT = /dự kiến đúng|dương tính|Điều kiện trước/;
for (const t of tests.filter((x) => x.expected_status === 'failed')) {
  const hit = t.error_details.find((e) => MASKED_CORRECT.test(e.split('\n')[0]));
  if (hit) console.warn(`⚠️  ${t.tc_id}: phần ĐANG ĐÚNG bị lỗi trong test bug đã biết (${hit.split('\n')[0]}). test.fail() che lỗi này: xem như regression mới, đừng tính là bug đã biết.`);
}
if (run.groups) console.log(`Nhóm: ${run.groups.map((g) => `${g.group} ${g.total} test`).join(' + ')} = ${s.total} test (C-04: so với số dự kiến)`);
for (const t of teardown) console.log(`api-teardown (${t.status}): ${t.annotations.map((a) => a.description).join(' | ')}`);
console.log(`\nKết quả: ${out.replace(/\\/g, '/')} · ${s.total} test · Passed theo TC ${s.passed - s.expected_fail} · Failed theo TC ${s.failed + s.expected_fail} (bug đã biết ${s.expected_fail}) · flaky ${s.flaky} · skipped ${s.skipped}`);
// API: rebuild the evidence index (README) from the evidence just written
if (isApi) {
  const ev = spawnSync(process.execPath, ['scripts/run-evidence.mjs', feature, '--index-only'], { stdio: 'inherit', env: { ...process.env, EVIDENCE_INDEX_CMD: 'npm run test:run' } });
  if (ev.status) console.warn(`⚠️  Dựng lại mục lục evidence lỗi, chạy tay: npm run test:evidence -- ${feature} --index-only`);
}
process.exit(run.status);
