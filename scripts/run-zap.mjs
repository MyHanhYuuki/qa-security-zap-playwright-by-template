#!/usr/bin/env node
// ZAP scan in Docker for one feature (tooling-security-web-api.md section 4; rules SEC-01, SEC-02, SEC-04, SEC-05, SEC-12).
// Usage:
//   node scripts/run-zap.mjs --mode=baseline --feature=<feature> [--target=<url>] [--minutes=<n>] [--draft]
//   node scripts/run-zap.mjs --mode=api --feature=<feature> --api-def=<url of the OpenAPI document> [--active] [--draft]
//   --mode=baseline  zap-baseline.py: spider + passive scan, no attack (ZAP docs "Baseline Scan")
//   --minutes=<n>    spider minutes of the baseline (whole number, 1 .. maxMinutes of settings.json)
//   --mode=api       zap-api-scan.py -f openapi; without --active it adds -S (safe mode: no active scan, SEC-04)
//   --active         active scan of the API: only when the RoE line "Quét chủ động" says "được phép" (SEC-01, SEC-04)
//   --draft          trial run: output under test-results/zap-draft/ (git-ignored, cleared by the next Playwright run; not qa-runs/), image tag without digest accepted (PW-39)
// Before Docker starts: the target (and the API document URL) must be in qa-targets.json (scripts/check-target.mjs), the
// RoE file must carry "Duyệt RoE" and an unexpired "Hạn RoE", every IGNORE / INFO line of the rules file needs "lý do:"
// and "duyệt:" (an OUTOFSCOPE line: on the comment line just above it), the official image must be pinned by digest, and
// in API mode every server address declared in the OpenAPI document (servers[].url, or host of Swagger 2.0) must be an
// approved target, since the scan sends its requests to the addresses the document declares. Output folder: qa-runs/<feature>/run-results/
// zap-<mode>-<UTC stamp>/ with report.html, report.json, the rules file used and run.json (command, image digest, target,
// duration, exit code). Time limit: -T bounds only the ZAP start-up and the passive-scan wait (ZAP docs), so the script
// names the container and removes it (docker rm -f) when the run passes maxMinutes + 5 minutes; the scan never outlives
// the limit. One summary line is printed. Docker context: the DOCKER_CONTEXT variable of the Docker CLI.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { assertAllowed, loadTargets } from './check-target.mjs';

const args = process.argv.slice(2);
const opt = (n) => {
  const a = args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`));
  return a === undefined ? undefined : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const KNOWN = ['mode', 'feature', 'target', 'api-def', 'minutes', 'active', 'draft'];
for (const a of args) if (!a.startsWith('--') || !KNOWN.includes(a.slice(2).split('=')[0])) stop(`Cờ lạ: ${a}`, 2);
function stop(msg, code = 1) {
  console.error(msg);
  process.exit(code);
}

const MODE = opt('mode'), FEATURE = opt('feature'), DRAFT = !!opt('draft'), ACTIVE = !!opt('active');
if (!['baseline', 'api'].includes(MODE)) stop('Cần --mode=baseline hoặc --mode=api', 2);
if (typeof FEATURE !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(FEATURE)) stop('Cần --feature=<feature> (chữ thường, số, -)', 2);
if (MODE === 'baseline' && ACTIVE) stop('--active chỉ dùng với --mode=api; quét chủ động toàn trang không có trong code mẫu (SEC-04)', 2);
const S = JSON.parse(fs.readFileSync('security/zap/settings.json', 'utf8'));
const minutesOpt = opt('minutes') ?? S.spiderMinutes;
const minutes = Number(minutesOpt);
if (!Number.isInteger(minutes) || minutes < 1 || minutes > S.maxMinutes) stop(`--minutes cần số nguyên 1 → ${S.maxMinutes} (maxMinutes của settings.json): ${minutesOpt}`, 2);

// 1. Targets (SEC-02, C-47)
let cfg;
try {
  cfg = loadTargets();
} catch (e) {
  stop(e.message, 2);
}
const targetsFrom = (process.env.QA_ALLOWED_TARGETS ?? '').trim() ? 'QA_ALLOWED_TARGETS' : 'qa-targets.json';
const TARGET = typeof opt('target') === 'string' ? opt('target') : cfg.targets[0];
const API_DEF = opt('api-def');
if (MODE === 'api' && typeof API_DEF !== 'string') stop('--mode=api cần --api-def=<URL tài liệu OpenAPI trên đích được phép>', 2);
try {
  for (const u of [TARGET, ...(MODE === 'api' ? [API_DEF] : [])]) assertAllowed(u, cfg);
} catch (e) {
  stop(e.message, 2);
}

// 2. RoE approved and not expired (SEC-01)
const roe = fs.existsSync(S.roeFile) ? fs.readFileSync(S.roeFile, 'utf8') : '';
const line = (name) => (roe.match(new RegExp(`^- \\*\\*${name}\\*\\*:\\s*(.*)$`, 'm')) ?? [])[1]?.trim() ?? '';
const today = new Date().toISOString().slice(0, 10);
const approved = line('Duyệt RoE').match(/^(\d{4}-\d{2}-\d{2})\b/);
const until = line('Hạn RoE').match(/^(\d{4}-\d{2}-\d{2})\b/);
if (!approved || !until) stop(`${S.roeFile}: thiếu dòng "- **Duyệt RoE**: <ngày>, <người duyệt>" hoặc "- **Hạn RoE**: <ngày>" (SEC-01)`);
if (until[1] < today) stop(`${S.roeFile}: RoE hết hạn ${until[1]}; cần duyệt lại ở HITL #0 (SEC-01)`);
if (ACTIVE && !/^được phép/i.test(line('Quét chủ động'))) stop(`${S.roeFile}: dòng "Quét chủ động" không ghi "được phép" (SEC-01, SEC-04)`);

// 3. Rules file: IGNORE / INFO need a reason and an approver (SEC-05)
const rules = fs.readFileSync(S.rulesFile, 'utf8').replace(/\r/g, '');
const ruleLines = rules.split('\n');
const reasoned = (l) => /lý do:\s*\S/.test(l) && /duyệt:\s*\S/.test(l);
// IGNORE / INFO: reason on the line itself; OUTOFSCOPE (third column is a regex): reason on the comment line above it
const badRules = ruleLines.map((l, i) => [l, i + 1]).filter(([l, n]) => (/^\S+\t(IGNORE|INFO)\b/.test(l) && !reasoned(l))
  || (/^\S+\tOUTOFSCOPE\b/.test(l) && !(/^#/.test(ruleLines[n - 2] ?? '') && reasoned(ruleLines[n - 2]))));
if (badRules.length) stop(`${S.rulesFile}: dòng ${badRules.map((x) => x[1]).join(', ')} IGNORE / INFO / OUTOFSCOPE thiếu "lý do:" hoặc "duyệt:" (SEC-05)`);

// 4. Image pinned by digest (SEC-12); digest of the local image recorded either way
if (!/@sha256:[0-9a-f]{64}$/.test(S.image) && !DRAFT) stop(`security/zap/settings.json: "image" chưa ghim digest (${S.image}); lần chạy thử thêm --draft (SEC-12)`);
const docker = (...a) => spawnSync('docker', a, { encoding: 'utf8' });
const image = S.image.includes('<digest>') ? S.image.replace(/@sha256:<digest>$/, '') : S.image;
const inspect = docker('image', 'inspect', '--format', '{{index .RepoDigests 0}}', image);
if (inspect.status !== 0) stop(`Không thấy ảnh ${image} ở Docker (docker pull trước, hỏi người dùng khi cần cài thêm: C-44): ${inspect.stderr.trim()}`);
const imageDigest = inspect.stdout.trim();

// 4b. API mode, after every local check (reading the document is already a request to the target): the scan sends its
// requests to the server addresses the OpenAPI document declares (relative ones resolve against the document URL), so
// each of them passes the same target check. JSON documents are parsed; YAML ones are read line by line.
if (MODE === 'api') {
  let text;
  try {
    const res = await fetch(API_DEF, { redirect: 'manual' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    text = await res.text();
  } catch (e) {
    stop(`Không đọc được tài liệu OpenAPI ${API_DEF}: ${e.message}`, 2);
  }
  let servers = [];
  try {
    const doc = JSON.parse(text);
    servers = (doc.servers ?? []).map((x) => x?.url).filter((x) => typeof x === 'string');
    if (typeof doc.host === 'string') servers.push(`${(doc.schemes ?? ['http'])[0]}://${doc.host}`);
  } catch {
    const lines = text.replace(/\r/g, '').split('\n');
    const at = lines.findIndex((l) => /^servers:\s*$/.test(l));
    if (at >= 0) for (const l of lines.slice(at + 1)) {
      if (/^\S/.test(l)) break;
      const m = l.match(/^\s*-?\s*url:\s*['"]?([^'"\s#]+)/);
      if (m) servers.push(m[1]);
    }
    const host = lines.map((l) => l.match(/^host:\s*['"]?([^'"\s#]+)/)).find(Boolean);
    if (host) servers.push(`http://${host[1]}`);
  }
  try {
    for (const sv of servers) assertAllowed(new URL(sv.replace(/\{[^}]*\}/g, 'x'), API_DEF).href, cfg);
  } catch (e) {
    stop(`Tài liệu OpenAPI khai server ngoài danh sách: ${e.message}`, 2);
  }
}

// 5. Network: inside a container 127.0.0.1 is the container itself (ZAP docs "Docker"); reach the target through the
// target's own container network, or through the Docker host alias. Only the host name changes, never the port.
const scanUrl = (u) => {
  if (S.network === 'container') return u;
  const x = new URL(u);
  if (['127.0.0.1', 'localhost', '[::1]'].includes(x.hostname)) x.hostname = S.hostAlias;
  return x.href.replace(/\/$/, u.endsWith('/') ? '/' : '');
};
const netArgs = S.network === 'container'
  ? (S.targetContainer ? ['--network', `container:${S.targetContainer}`] : stop('settings.json: network "container" cần "targetContainer"'))
  : ['--add-host', `${S.hostAlias}:host-gateway`];

// 6. Run
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const out = path.resolve(DRAFT ? `test-results/zap-draft/${FEATURE}` : `qa-runs/${FEATURE}/run-results`, `zap-${MODE}-${stamp}`);
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(S.rulesFile, path.join(out, 'rules.tsv'));
const zapArgs = MODE === 'baseline'
  ? ['zap-baseline.py', '-t', scanUrl(TARGET), '-m', String(minutes)]
  : ['zap-api-scan.py', '-t', scanUrl(API_DEF), '-f', 'openapi', ...(ACTIVE ? [] : ['-S'])];
zapArgs.push('-c', 'rules.tsv', '-r', 'report.html', '-J', 'report.json', '-T', String(S.maxMinutes), '-I');
const container = `zap-${FEATURE}-${stamp}`.toLowerCase();
const cmd = ['run', '--rm', '--name', container, ...netArgs, '-v', `${out}:/zap/wrk/:rw`, '-t', image, ...zapArgs];
const started = Date.now();
const run = spawnSync('docker', cmd, { encoding: 'utf8', timeout: (S.maxMinutes + 5) * 60_000 });
const timedOut = run.error?.code === 'ETIMEDOUT';
// The Docker CLI stopped by the timeout leaves the container running: remove it, so the scan stops at the limit (SEC-04)
if (run.status !== 0 && run.status !== 1) docker('rm', '-f', container);
const durationSec = Math.round((Date.now() - started) / 1000);
fs.writeFileSync(path.join(out, 'zap-output.txt'), `${run.stdout ?? ''}\n${run.stderr ?? ''}`);

// 7. Record and summarise (alerts are candidates, not bugs: SEC-05)
let counts = {};
const report = path.join(out, 'report.json');
if (fs.existsSync(report)) {
  for (const site of JSON.parse(fs.readFileSync(report, 'utf8')).site ?? []) for (const a of site.alerts ?? []) {
    const risk = String(a.riskdesc ?? '').split(' ')[0] || 'Unknown';
    counts[risk] = (counts[risk] ?? 0) + 1;
  }
}
const record = {
  mode: MODE, active: ACTIVE, draft: DRAFT, feature: FEATURE, target: TARGET, scannedUrl: scanUrl(MODE === 'api' ? API_DEF : TARGET),
  image, imageDigest, network: S.network, rulesFile: S.rulesFile, roeApproved: approved[1], roeUntil: until[1],
  startedAt: new Date(started).toISOString(), durationSec, exitCode: run.status, timedOut, targetsFrom,
  command: `docker ${cmd.join(' ').replace(out, '<run folder>')}`, alertsByRisk: counts,
};
fs.writeFileSync(path.join(out, 'run.json'), `${JSON.stringify(record, null, 2)}\n`);
const rel = path.relative(process.cwd(), out).split(path.sep).join('/');
const summary = Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ') || 'không có cảnh báo';
console.log(`ZAP ${MODE}${ACTIVE ? ' (chủ động)' : ''}: exit ${run.status ?? 'không chạy'}, ${durationSec}s, cảnh báo theo mức: ${summary} (chưa xác minh, SEC-05); kết quả: ${rel}`);
// ZAP exit codes: 0 ok, 1 FAIL rule hit, 2 WARN only (not returned with -I), 3 other failure
process.exit(run.status === 0 || run.status === 1 ? run.status : 3);
