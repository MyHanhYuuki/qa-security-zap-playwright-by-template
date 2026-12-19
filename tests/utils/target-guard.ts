/**
 * Allowed targets (C-47): tests and exploration reach only the targets approved at HITL #0.
 *
 * Target unit = `scheme://host:port` (an origin). The default port is filled in (http/ws 80, https/wss 443), so
 * `http://127.0.0.1:4200` allows that one service only, never another port on the same machine.
 * - ws:// matches http://, wss:// matches https:// on the same host and port (a page's own WebSocket).
 * - Loopback aliases: `localhost`, `127.0.0.1` and `[::1]` are the same machine; with `loopbackAliases` (default true,
 *   confirmed at HITL #0) they match each other only when scheme and port match too.
 *
 * Source of the list: intake.md "Đích được phép" → setup-env row "Danh sách đích được phép" → `qa-targets.json` at the
 * project root (committed, reviewed like any test file). `QA_ALLOWED_TARGETS` (comma-separated origins) overrides the
 * file, e.g. on CI; `.env` is only for secrets and is optional.
 *
 * Used by: playwright.config.ts (assertTargets on every base URL), tests/fixtures/index.ts (context, request, new
 * contexts, WebSockets), exploration scripts (guardContext), hand-written API clients (assertAllowedUrl).
 */
import fs from 'node:fs';
import path from 'node:path';
import type { APIRequestContext, BrowserContext } from '@playwright/test';

export type TargetFile = {
  /** Approved targets, one origin each: `http://127.0.0.1:4200`. Role and evidence live in intake.md section 6. */
  targets: { origin: string; role?: string }[];
  /** Shape example shipped with the starter; never read as a target. Delete it once `targets` is filled. */
  _example_targets?: { origin: string; role?: string }[];
  /** localhost ≡ 127.0.0.1 ≡ [::1] on the same scheme and port (HITL #0 question). Default true. */
  loopbackAliases?: boolean;
  /** Exploration request budget of step 1 (HITL #0); informative for the counter. */
  explorationBudget?: number;
  /** Public demo / test-data e-mails allowed in project docs (check-docs privacy check): `user@host` or `@domain`. */
  allowedEmails?: string[];
};

export const TARGETS_FILE = 'qa-targets.json';
const DEFAULT_PORT: Record<string, string> = { 'http:': '80', 'https:': '443', 'ws:': '80', 'wss:': '443' };
const FAMILY: Record<string, string> = { 'http:': 'http', 'ws:': 'http', 'https:': 'https', 'wss:': 'https' };
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Normalised key `family://host:port` of a network URL, or null for relative / non-network URLs (data:, blob:, about:). */
export function targetKey(url: string, loopbackAliases = true): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const family = FAMILY[u.protocol];
  if (!family) return null;
  const host = u.hostname.toLowerCase();
  const port = u.port || DEFAULT_PORT[u.protocol];
  return `${family}://${loopbackAliases && LOOPBACK.has(host) ? 'loopback' : host}:${port}`;
}

/** Parses one approved entry; it must be a bare origin with a scheme (`http://127.0.0.1:4200`, no path). */
export function parseTarget(entry: string): string {
  const s = entry.trim();
  if (!/^(https?|wss?):\/\//i.test(s)) throw new Error(`Đích "${s}" thiếu scheme: ghi dạng scheme://host:cổng (C-47).`);
  const u = new URL(s);
  if ((u.pathname && u.pathname !== '/') || u.search || u.hash) throw new Error(`Đích "${s}" có đường dẫn: chỉ ghi scheme://host:cổng (C-47).`);
  return `${u.protocol}//${u.host}`;
}

export type TargetConfig = { targets: string[]; loopbackAliases: boolean; explorationBudget?: number };

const ENTRY_FORMAT = '{ "origin": "scheme://host:cổng", "role": "…" }';

/**
 * Origins of the `targets` array of qa-targets.json. Every entry must be an object with a string `origin`; anything else
 * (a bare URL string, a missing origin) stops with the index and the expected shape, instead of a TypeError later.
 */
export function originsOf(targets: unknown, file = TARGETS_FILE): string[] {
  if (targets === undefined) return [];
  if (!Array.isArray(targets)) throw new Error(`${file}: "targets" phải là mảng dạng [${ENTRY_FORMAT}] (C-47).`);
  return targets.map((t: unknown, i) => {
    const origin = t && typeof t === 'object' && !Array.isArray(t) ? (t as { origin?: unknown }).origin : undefined;
    if (typeof origin !== 'string') throw new Error(`${file}: targets[${i}] = ${JSON.stringify(t)} sai dạng: mỗi đích là ${ENTRY_FORMAT} (C-47).`);
    return origin;
  });
}

/** Reads QA_ALLOWED_TARGETS (override) or qa-targets.json from the project root (cwd). Missing file → empty list. */
export function loadTargets(cwd = process.cwd(), env: NodeJS.ProcessEnv = process.env): TargetConfig {
  const file = path.join(cwd, TARGETS_FILE);
  let json: Partial<TargetFile> = {};
  if (fs.existsSync(file)) {
    try {
      json = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      throw new Error(`${TARGETS_FILE} không phải JSON hợp lệ: ${(e as Error).message} (C-47).`);
    }
  }
  const fromEnv = (env.QA_ALLOWED_TARGETS ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const raw = fromEnv.length ? fromEnv : originsOf(json.targets);
  return { targets: raw.map(parseTarget), loopbackAliases: json.loopbackAliases !== false, explorationBudget: json.explorationBudget };
}

let cached: TargetConfig | undefined;
const config = () => (cached ??= loadTargets());

/** True when `url` is relative / not a network URL, or its scheme://host:port is an approved target. */
export function isAllowedUrl(url: string, cfg: TargetConfig = config()): boolean {
  const key = targetKey(url, cfg.loopbackAliases);
  if (key === null) return true; // relative URL: resolved against an already checked baseURL
  return cfg.targets.some((t) => targetKey(t, cfg.loopbackAliases) === key);
}

/** Throws when `url` is outside the list (hand-written API clients call this before each absolute request). */
export function assertAllowedUrl(url: string, cfg: TargetConfig = config()): void {
  if (!isAllowedUrl(url, cfg)) throw new Error(`Đích ngoài danh sách được phép (C-47): ${url}. Được phép: ${cfg.targets.join(', ') || '(trống)'}`);
}

/** Throws before any test runs when the list is empty or a base URL points outside it. */
export function assertTargets(urls: (string | undefined)[], cfg: TargetConfig = config()): void {
  if (!cfg.targets.length) {
    throw new Error(`Danh sách đích trống: ghi "targets" của ${TARGETS_FILE} từ phiếu setup-env (sau HITL #0), mỗi đích ${ENTRY_FORMAT} (mẫu ở khoá "_example_targets"), hoặc đặt QA_ALLOWED_TARGETS (C-47).`);
  }
  const bad = urls.filter((u): u is string => !!u && !isAllowedUrl(u, cfg));
  if (bad.length) throw new Error(`Base URL ngoài danh sách đích được phép (C-47): ${bad.join(', ')}. Được phép: ${cfg.targets.join(', ')}`);
}

/**
 * Request counter of this process. "Request" = every HTTP request or WebSocket the browser or an API client sends to a
 * target: navigations, page resources (scripts, styles, images, fonts), XHR / fetch, API calls. Blocked = stopped by the
 * guard before leaving the machine. Exploration prints it and compares it with the exploration budget.
 */
export const requestCounter = { allowed: 0, blocked: 0, blockedUrls: new Set<string>() };

/** Blocks every off-list request of any method and every off-list WebSocket of `context`; counts allowed requests. */
export async function guardContext(context: BrowserContext, cfg: TargetConfig = config()): Promise<BrowserContext> {
  await context.route(
    (url) => !isAllowedUrl(url.href, cfg),
    (route) => {
      requestCounter.blocked++;
      requestCounter.blockedUrls.add(new URL(route.request().url()).origin);
      return route.abort('blockedbyclient');
    },
  );
  await context.routeWebSocket(
    (url) => !isAllowedUrl(url.href, cfg),
    (ws) => {
      requestCounter.blocked++;
      requestCounter.blockedUrls.add(new URL(ws.url()).origin);
      return ws.close({ code: 1008, reason: 'C-47: đích ngoài danh sách' });
    },
  );
  context.on('request', (req) => {
    if (isAllowedUrl(req.url(), cfg) && targetKey(req.url()) !== null) requestCounter.allowed++;
  });
  return context;
}

const REQUEST_METHODS = new Set(['fetch', 'get', 'post', 'put', 'patch', 'delete', 'head']);

/** Wraps an APIRequestContext: an absolute URL outside the list is rejected before it is sent; allowed calls are counted. */
export function guardRequest<T extends APIRequestContext>(req: T, cfg: TargetConfig = config()): T {
  return new Proxy(req, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value !== 'function') return value;
      if (typeof prop !== 'string' || !REQUEST_METHODS.has(prop)) return value.bind(target);
      return (url: string | { url(): string }, ...rest: unknown[]) => {
        const href = typeof url === 'string' ? url : url.url();
        if (!isAllowedUrl(href, cfg)) {
          requestCounter.blocked++;
          return Promise.reject(new Error(`Đích ngoài danh sách được phép (C-47): ${href}`));
        }
        if (targetKey(href) !== null || !/^[a-z]+:/i.test(href)) requestCounter.allowed++;
        return value.call(target, url, ...rest);
      };
    },
  });
}
