import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/*
 * scripts/check-target.mjs (SEC-02, C-47): the gate of every security tool. Runs the real script in a temporary project
 * folder with its own qa-targets.json, so the project's own list is never read or changed.
 */
const SCRIPT = path.resolve('scripts/check-target.mjs');

function check(targets: unknown, urls: string[], loopbackAliases = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-target-'));
  try {
    fs.writeFileSync(path.join(dir, 'qa-targets.json'), JSON.stringify({ targets, loopbackAliases }));
    const env = { ...process.env };
    delete env.QA_ALLOWED_TARGETS;
    return spawnSync(process.execPath, [SCRIPT, ...urls], { cwd: dir, env, encoding: 'utf8' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const LOCAL = [{ origin: 'http://127.0.0.1:3000', role: 'web and API under test' }];

test('allowed target passes, also through its loopback alias', () => {
  const r = check(LOCAL, ['http://127.0.0.1:3000/rest/products', 'http://localhost:3000/']);
  expect(r.status, r.stdout + r.stderr).toBe(0);
});

test('a host outside the list is blocked', () => {
  const r = check(LOCAL, ['http://other-host.example:3000/']);
  expect(r.status).toBe(1);
  expect(r.stdout).toContain('CHẶN');
});

test('another port on the same machine is blocked', () => {
  expect(check(LOCAL, ['http://127.0.0.1:3001/']).status).toBe(1);
});

test('loopback alias is blocked when the approver did not accept aliases', () => {
  expect(check(LOCAL, ['http://localhost:3000/'], false).status).toBe(1);
});

test('empty list blocks everything', () => {
  expect(check([], ['http://127.0.0.1:3000/']).status).toBe(1);
});

test('a target written as a bare string stops with exit 2', () => {
  expect(check(['http://127.0.0.1:3000'], ['http://127.0.0.1:3000/']).status).toBe(2);
});

test('a target without scheme stops with exit 2', () => {
  expect(check([{ origin: '127.0.0.1:3000' }], ['http://127.0.0.1:3000/']).status).toBe(2);
});
