import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { assertTargets, guardRequest, isAllowedUrl, loadTargets, parseTarget, targetKey, type TargetConfig } from '../utils/target-guard';

/** Unit tests of the C-47 guard: pure logic, no browser, no request. Run: npm run test:unit */
const cfg = (targets: string[], loopbackAliases = true): TargetConfig => ({ targets, loopbackAliases });
const local = cfg(['http://127.0.0.1:4200', 'http://127.0.0.1:8091']);

test.describe('target unit = scheme://host:port', () => {
  test('same origin is allowed, any path', () => {
    expect(isAllowedUrl('http://127.0.0.1:4200/#/auth/login', local)).toBe(true);
    expect(isAllowedUrl('http://127.0.0.1:8091/users/login', local)).toBe(true);
  });

  test('another port of the same host is blocked', () => {
    expect(isAllowedUrl('http://127.0.0.1:3306/', local)).toBe(false);
    expect(isAllowedUrl('http://127.0.0.1/', local)).toBe(false);
  });

  test('scheme must match: https on an http target is blocked', () => {
    expect(isAllowedUrl('https://127.0.0.1:4200/', local)).toBe(false);
  });

  test('default ports are filled in', () => {
    const c = cfg(['https://shop.example.test']);
    expect(isAllowedUrl('https://shop.example.test:443/cart', c)).toBe(true);
    expect(isAllowedUrl('https://shop.example.test:8443/', c)).toBe(false);
    expect(targetKey('http://shop.example.test/')).toBe('http://shop.example.test:80');
  });

  test('third-party hosts are blocked whatever the path', () => {
    expect(isAllowedUrl('https://cdn.example.org/libs/x.css', local)).toBe(false);
    expect(isAllowedUrl('https://payments.example.net/pay', local)).toBe(false);
  });

  test('relative and non-network URLs are not targets', () => {
    for (const u of ['/api/x', 'data:text/plain,hi', 'about:blank', 'blob:http://127.0.0.1:4200/1']) expect(isAllowedUrl(u, cfg([]))).toBe(true);
  });
});

test.describe('loopback aliases', () => {
  test('localhost, 127.0.0.1 and [::1] match on the same port', () => {
    expect(isAllowedUrl('http://localhost:8091/users/login', local)).toBe(true);
    expect(isAllowedUrl('http://[::1]:4200/', local)).toBe(true);
  });

  test('aliases never widen the port', () => {
    expect(isAllowedUrl('http://localhost:9000/', local)).toBe(false);
  });

  test('aliases off: localhost is a different host', () => {
    expect(isAllowedUrl('http://localhost:8091/', cfg(local.targets, false))).toBe(false);
  });

  test('a non-loopback host is never an alias of loopback', () => {
    expect(isAllowedUrl('http://shop.example.test:4200/', local)).toBe(false);
  });
});

test.describe('WebSocket', () => {
  test('ws matches http, wss matches https on the same host and port', () => {
    expect(isAllowedUrl('ws://127.0.0.1:4200/socket', local)).toBe(true);
    expect(isAllowedUrl('wss://127.0.0.1:4200/socket', local)).toBe(false);
    expect(isAllowedUrl('ws://127.0.0.1:9999/socket', local)).toBe(false);
  });
});

test.describe('list entries and loading', () => {
  test('entry needs a scheme and no path', () => {
    expect(parseTarget('http://127.0.0.1:4200/')).toBe('http://127.0.0.1:4200');
    expect(() => parseTarget('127.0.0.1:4200')).toThrow(/scheme/);
    expect(() => parseTarget('http://127.0.0.1:4200/api')).toThrow(/đường dẫn/);
  });

  test('empty list or a base URL outside it stops the run', () => {
    expect(() => assertTargets(['http://127.0.0.1:4200'], cfg([]))).toThrow(/trống/);
    expect(() => assertTargets(['http://127.0.0.1:5000'], local)).toThrow(/ngoài danh sách/);
    expect(() => assertTargets(['http://127.0.0.1:4200', 'http://localhost:8091'], local)).not.toThrow();
  });

  test('qa-targets.json is read; QA_ALLOWED_TARGETS overrides it', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-targets-'));
    fs.writeFileSync(path.join(dir, 'qa-targets.json'), JSON.stringify({ targets: [{ origin: 'http://127.0.0.1:4200' }], loopbackAliases: false }));
    expect(loadTargets(dir, {})).toEqual({ targets: ['http://127.0.0.1:4200'], loopbackAliases: false, explorationBudget: undefined });
    expect(loadTargets(dir, { QA_ALLOWED_TARGETS: 'http://127.0.0.1:8091' }).targets).toEqual(['http://127.0.0.1:8091']);
    expect(loadTargets(path.join(dir, 'none'), {}).targets).toEqual([]);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  test('a malformed entry stops with its index and the expected shape', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-targets-'));
    const write = (json: unknown) => fs.writeFileSync(path.join(dir, 'qa-targets.json'), typeof json === 'string' ? json : JSON.stringify(json));
    write({ targets: ['http://127.0.0.1:4200'] });
    expect(() => loadTargets(dir, {})).toThrow(/targets\[0\].*"origin"/);
    write({ targets: [{ origin: 'http://127.0.0.1:4200' }, { role: 'api' }] });
    expect(() => loadTargets(dir, {})).toThrow(/targets\[1\]/);
    write({ targets: 'http://127.0.0.1:4200' });
    expect(() => loadTargets(dir, {})).toThrow(/phải là mảng/);
    write('{ "targets": [ }');
    expect(() => loadTargets(dir, {})).toThrow(/không phải JSON hợp lệ/);
    write({ targets: [], _example_targets: [{ origin: 'http://127.0.0.1:3000', role: 'web' }] });
    expect(loadTargets(dir, {}).targets).toEqual([]);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

test.describe('request fixture guard', () => {
  test('off-list absolute URLs are rejected before sending, of every method', async () => {
    const sent: string[] = [];
    const fake = new Proxy({}, { get: (_t, prop) => async (url: string) => { sent.push(`${String(prop)} ${url}`); return 'ok'; } }) as unknown as APIRequestContext;
    const req = guardRequest(fake, local);
    await expect(req.get('https://payments.example.net/x')).rejects.toThrow(/C-47/);
    await expect(req.post('http://127.0.0.1:9999/x')).rejects.toThrow(/C-47/);
    await expect(req.fetch('http://127.0.0.1:8091/users/login')).resolves.toBe('ok');
    await expect(req.get('/relative')).resolves.toBe('ok');
    expect(sent).toEqual(['fetch http://127.0.0.1:8091/users/login', 'get /relative']);
  });
});
