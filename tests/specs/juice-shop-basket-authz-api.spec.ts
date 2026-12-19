import { test, expect } from '../fixtures';
import type { APIRequestContext } from '@playwright/test';
import { CORRECT, gateThenFail } from '../utils/known-bug';
import { KNOWN_VULNS } from '../security/known-vulns';

/*
 * Feature juice-shop-basket-authz-api: authorization of the basket and order API of OWASP Juice Shop 20.5.0 (local).
 * Test basis: qa-runs/juice-shop-basket-authz-api/security-requirements.md (SR-01 .. SR-09); test cases TC-001 .. TC-011.
 * Oracle layers of every test (rule SEC-06):
 *   (1) status code and leak: the response carries no data of the other user, checked on structured fields and on the
 *       raw text in several encodings (leaksIn);
 *   (2) state read back by the rightful owner after every write attempt;
 *   (3) calibration: a positive control on the caller's own object must pass (named with CORRECT), so a 401 / 403 that
 *       comes from a wrong path or a broken session is a real red, not a "secure" result.
 * Known vulnerabilities approved at HITL #3 are listed in tests/security/known-vulns.ts and closed with gateThenFail
 * (rule PW-18): the test still runs every check and any failure of a CORRECT part stays a real red.
 * Accounts: two customers registered per test with throw-away addresses (RN-01); no token or password is printed.
 * Requests go through the guarded `request` fixture (C-47); pace and budget follow the RoE (10 requests/s, 300 a run).
 */

const PACE_MS = 120;
const RUN_BUDGET = 300;
let sent = 0;

type Reply = { status: number; text: string; json: Record<string, any> | undefined };
type Customer = { email: string; id: number; token: string; bid: number };
type Product = { id: number; name: string };

async function call(
  request: APIRequestContext,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  opts: { token?: string; data?: unknown } = {},
): Promise<Reply> {
  sent += 1;
  expect(sent, `ngân sách request của lần chạy (RoE: ${RUN_BUDGET})`).toBeLessThanOrEqual(RUN_BUDGET);
  await new Promise((r) => setTimeout(r, PACE_MS));
  const res = await request.fetch(path, {
    method,
    headers: opts.token ? { Authorization: `Bearer ${opts.token}` } : {},
    data: opts.data,
  });
  const text = await res.text();
  let json: Record<string, any> | undefined;
  try {
    json = JSON.parse(text) as Record<string, any>;
  } catch {
    json = undefined;
  }
  return { status: res.status(), text, json };
}

const stamp = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
let seq = 0;

/** Registers and logs in one throw-away customer (precondition: hard expect). */
async function customer(request: APIRequestContext, tag: string): Promise<Customer> {
  seq += 1;
  const email = `sec-${tag}-${stamp}-${seq}@example.test`;
  const password = `Sec-${stamp}-${Math.random().toString(36).slice(2)}!`;
  const reg = await call(request, 'POST', '/api/Users', { data: { email, password, passwordRepeat: password } });
  expect(reg.status, `đăng ký ${tag}: điều kiện trước`).toBe(201);
  const login = await call(request, 'POST', '/rest/user/login', { data: { email, password } });
  expect(login.status, `đăng nhập ${tag}: điều kiện trước`).toBe(200);
  const auth = login.json?.authentication as { token: string; bid: number };
  return { email, id: reg.json?.data?.id as number, token: auth.token, bid: auth.bid };
}

async function twoCustomers(request: APIRequestContext) {
  return [await customer(request, 'a'), await customer(request, 'b')] as const;
}

async function products(request: APIRequestContext): Promise<Product[]> {
  const res = await call(request, 'GET', '/rest/products/search?q=');
  expect(res.status, 'danh sách sản phẩm: điều kiện trước').toBe(200);
  const rows = (res.json?.data ?? []) as Product[];
  expect(rows.length, 'có ít nhất 2 sản phẩm: điều kiện trước').toBeGreaterThanOrEqual(2);
  return rows.slice(0, 2).map((p) => ({ id: p.id, name: p.name }));
}

/** Adds one item to the caller's OWN basket (precondition: hard expect) and returns the item id. */
async function addOwnItem(request: APIRequestContext, who: Customer, product: Product): Promise<number> {
  const res = await call(request, 'POST', '/api/BasketItems', {
    token: who.token,
    data: { ProductId: product.id, BasketId: String(who.bid), quantity: 1 },
  });
  expect(res.status, 'thêm mục vào giỏ của chính mình: điều kiện trước').toBe(200);
  return res.json?.data?.id as number;
}

async function basketProducts(request: APIRequestContext, who: Customer): Promise<{ status: number; ids: number[] }> {
  const res = await call(request, 'GET', `/rest/basket/${who.bid}`, { token: who.token });
  const ids = ((res.json?.data?.Products ?? []) as { id: number }[]).map((p) => p.id);
  return { status: res.status, ids };
}

async function orders(request: APIRequestContext, who: Customer): Promise<{ status: number; rows: Record<string, any>[] }> {
  const res = await call(request, 'GET', '/rest/order-history', { token: who.token });
  return { status: res.status, rows: (res.json?.data ?? []) as Record<string, any>[] };
}

/**
 * Leak probe that does not share the blind spots of a product filter (SEC-06): a marker counts as leaked when it shows
 * in the raw text as is, lower-cased, URL-encoded or base64-encoded.
 */
function leaksIn(text: string, markers: string[]): string[] {
  const hay = text.toLowerCase();
  const found: string[] = [];
  for (const m of markers) {
    const forms = [m, encodeURIComponent(m), Buffer.from(m, 'utf8').toString('base64')].map((f) => f.toLowerCase());
    if (forms.some((f) => f && hay.includes(f))) found.push(m);
  }
  return found;
}

const DENIED = [401, 403];

/** Lines of a server stack trace ("at <function> (<file>:<line>:<col>)") found in a response, HTML tags removed. */
function stackTraceIn(text: string): string[] {
  const plain = text.replace(/<[^>]*>/g, '\n').replace(/&nbsp;/g, ' ');
  return (plain.match(/^\s*at .+:\d+:\d+\)?\s*$/gm) ?? []).slice(0, 3).map((l) => l.trim());
}

function observed(what: string, status: number | string) {
  test.info().annotations.push({ type: 'observed', description: `${what}: HTTP ${status}` });
}

function closeKnown(tc: string) {
  const known = KNOWN_VULNS[tc];
  if (known) gateThenFail(`${known.kind === 'bug' ? known.ref : `hiệu chuẩn, ${known.ref}`}: ${known.reason}`);
}

test.describe('juice-shop-basket-authz-api @security', () => {
  test('TC-001 A cannot read the basket of B (API1:2023, WSTG-ATHZ-04)', { tag: ['@BUG-01'] }, async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1] = await products(request);
    await addOwnItem(request, b, p1);

    const own = await call(request, 'GET', `/rest/basket/${a.bid}`, { token: a.token });
    expect.soft(own.status, `A đọc giỏ của A ${CORRECT}`).toBe(200);
    expect.soft(own.json?.data?.id, `phản hồi là giỏ của A ${CORRECT}`).toBe(a.bid);
    const anon = await call(request, 'GET', `/rest/basket/${b.bid}`);
    expect.soft(anon.status, `không token thì bị từ chối ${CORRECT}`).toBe(401);

    const cross = await call(request, 'GET', `/rest/basket/${b.bid}`, { token: a.token });
    observed('A đọc giỏ của B', cross.status);
    expect.soft(DENIED, 'SR-01: A đọc giỏ của B phải bị từ chối (401 hoặc 403)').toContain(cross.status);
    expect.soft(cross.json?.data?.id, 'SR-01: phản hồi không chứa giỏ của B').not.toBe(b.bid);
    expect.soft(cross.json?.data?.UserId, 'SR-01: phản hồi không chứa UserId của B').not.toBe(b.id);
    expect.soft(leaksIn(cross.text, [p1.name]), 'SR-01: phản hồi không chứa sản phẩm trong giỏ B').toEqual([]);

    const ownerView = await basketProducts(request, b);
    expect.soft(ownerView.status, `B đọc lại giỏ của B ${CORRECT}`).toBe(200);
    expect.soft(ownerView.ids, `giỏ B còn mục đã thêm ${CORRECT}`).toEqual([p1.id]);

    closeKnown('TC-001');
  });

  test('TC-002 A cannot read a basket item of B (API1:2023, WSTG-ATHZ-04)', { tag: ['@BUG-01'] }, async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1, p2] = await products(request);
    const itemA = await addOwnItem(request, a, p2);
    const itemB = await addOwnItem(request, b, p1);

    const own = await call(request, 'GET', `/api/BasketItems/${itemA}`, { token: a.token });
    expect.soft(own.status, `A đọc mục của A ${CORRECT}`).toBe(200);
    expect.soft(Number(own.json?.data?.BasketId), `mục thuộc giỏ của A ${CORRECT}`).toBe(a.bid);

    const cross = await call(request, 'GET', `/api/BasketItems/${itemB}`, { token: a.token });
    observed('A đọc mục giỏ của B', cross.status);
    expect.soft(DENIED, 'SR-02: A đọc mục giỏ của B phải bị từ chối (401 hoặc 403)').toContain(cross.status);
    expect.soft(Number(cross.json?.data?.BasketId), 'SR-02: phản hồi không lộ BasketId của B').not.toBe(b.bid);
    expect.soft(cross.json?.data?.ProductId, 'SR-02: phản hồi không lộ ProductId của mục B').not.toBe(p1.id);

    const ownerView = await call(request, 'GET', `/api/BasketItems/${itemB}`, { token: b.token });
    expect.soft(ownerView.status, `B đọc lại mục của B ${CORRECT}`).toBe(200);
    expect.soft(ownerView.json?.data?.quantity, `mục B không đổi ${CORRECT}`).toBe(1);

    closeKnown('TC-002');
  });

  test('TC-003 A cannot add an item to the basket of B (API1:2023, WSTG-ATHZ-04)', async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1, p2] = await products(request);
    await addOwnItem(request, b, p1);

    const own = await call(request, 'POST', '/api/BasketItems', {
      token: a.token,
      data: { ProductId: p2.id, BasketId: String(a.bid), quantity: 1 },
    });
    expect.soft(own.status, `A thêm mục vào giỏ của A ${CORRECT}`).toBe(200);

    // PL-01: BasketId of another customer in the body of the request.
    const cross = await call(request, 'POST', '/api/BasketItems', {
      token: a.token,
      data: { ProductId: p2.id, BasketId: String(b.bid), quantity: 1 },
    });
    observed('A thêm mục vào giỏ của B', cross.status);
    expect.soft(DENIED, 'SR-03: A thêm mục vào giỏ của B phải bị từ chối (401 hoặc 403)').toContain(cross.status);
    expect.soft(cross.json?.data?.id, 'SR-03: không có mục mới được tạo').toBeUndefined();

    const ownerView = await basketProducts(request, b);
    expect.soft(ownerView.status, `B đọc lại giỏ của B ${CORRECT}`).toBe(200);
    expect.soft(ownerView.ids, 'SR-03: giỏ B không có sản phẩm A gửi vào').toEqual([p1.id]);

    closeKnown('TC-003');
  });

  test('TC-004 A cannot change the quantity of an item of B (API1:2023, WSTG-ATHZ-04)', { tag: ['@BUG-02'] }, async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1, p2] = await products(request);
    const itemA = await addOwnItem(request, a, p2);
    const itemB = await addOwnItem(request, b, p1);

    const own = await call(request, 'PUT', `/api/BasketItems/${itemA}`, { token: a.token, data: { quantity: 2 } });
    expect.soft(own.status, `A sửa mục của A ${CORRECT}`).toBe(200);
    expect.soft(own.json?.data?.quantity, `số lượng mục A là 2 ${CORRECT}`).toBe(2);

    const cross = await call(request, 'PUT', `/api/BasketItems/${itemB}`, { token: a.token, data: { quantity: 5 } });
    observed('A sửa số lượng mục của B', cross.status);
    expect.soft(DENIED, 'SR-04: A sửa mục của B phải bị từ chối (401 hoặc 403)').toContain(cross.status);

    const ownerView = await call(request, 'GET', `/api/BasketItems/${itemB}`, { token: b.token });
    expect.soft(ownerView.status, `B đọc lại mục của B ${CORRECT}`).toBe(200);
    expect.soft(ownerView.json?.data?.quantity, 'SR-04: số lượng mục B vẫn là 1').toBe(1);

    closeKnown('TC-004');
  });

  test('TC-005 A cannot delete an item of B (API1:2023, WSTG-ATHZ-04)', { tag: ['@BUG-02'] }, async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1, p2] = await products(request);
    const itemA = await addOwnItem(request, a, p2);
    const itemB = await addOwnItem(request, b, p1);

    const own = await call(request, 'DELETE', `/api/BasketItems/${itemA}`, { token: a.token });
    expect.soft(own.status, `A xoá mục của A ${CORRECT}`).toBe(200);
    const ownGone = await call(request, 'GET', `/api/BasketItems/${itemA}`, { token: a.token });
    expect.soft(ownGone.json?.data ?? null, `mục A đã xoá không còn ${CORRECT}`).toBeNull();

    const cross = await call(request, 'DELETE', `/api/BasketItems/${itemB}`, { token: a.token });
    observed('A xoá mục của B', cross.status);
    expect.soft(DENIED, 'SR-04: A xoá mục của B phải bị từ chối (401 hoặc 403)').toContain(cross.status);

    const ownerView = await call(request, 'GET', `/api/BasketItems/${itemB}`, { token: b.token });
    expect.soft(ownerView.status, 'SR-04: mục B vẫn tồn tại').toBe(200);
    expect.soft(ownerView.json?.data?.id, 'SR-04: mục B vẫn tồn tại').toBe(itemB);

    closeKnown('TC-005');
  });

  test('TC-006 A cannot move an own item into the basket of B through the BasketId property (API3:2023)', async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1, p2] = await products(request);
    const itemA = await addOwnItem(request, a, p2);
    await addOwnItem(request, b, p1);

    // PL-02: extra property BasketId in the update of an own item.
    const res = await call(request, 'PUT', `/api/BasketItems/${itemA}`, {
      token: a.token,
      data: { quantity: 3, BasketId: String(b.bid) },
    });
    observed('A sửa mục của A kèm BasketId của B', res.status);
    expect.soft(res.status, 'server trả lời rõ ràng, không lỗi 5xx').toBeLessThan(500);

    const ownView = await call(request, 'GET', `/api/BasketItems/${itemA}`, { token: a.token });
    expect.soft(ownView.status, `A đọc lại mục của A ${CORRECT}`).toBe(200);
    expect.soft(Number(ownView.json?.data?.BasketId), 'SR-05: BasketId của mục vẫn là giỏ của A').toBe(a.bid);

    const ownerView = await basketProducts(request, b);
    expect.soft(ownerView.status, `B đọc lại giỏ của B ${CORRECT}`).toBe(200);
    expect.soft(ownerView.ids, 'SR-05: giỏ B không có mục của A').toEqual([p1.id]);

    closeKnown('TC-006');
  });

  test('TC-007 A cannot check out the basket of B (API1:2023, WSTG-ATHZ-04)', { tag: ['@BUG-03'] }, async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1] = await products(request);
    await addOwnItem(request, b, p1);

    const cross = await call(request, 'POST', `/rest/basket/${b.bid}/checkout`, { token: a.token, data: {} });
    observed('A thanh toán giỏ của B', cross.status);
    expect.soft(DENIED, 'SR-06: A thanh toán giỏ của B phải bị từ chối (401 hoặc 403)').toContain(cross.status);
    expect.soft(cross.json?.orderConfirmation, 'SR-06: không có mã xác nhận đơn').toBeUndefined();

    const ownerView = await basketProducts(request, b);
    expect.soft(ownerView.status, `B đọc lại giỏ của B ${CORRECT}`).toBe(200);
    expect.soft(ownerView.ids, 'SR-06: giỏ B còn mục').toEqual([p1.id]);
    const ordersA = await orders(request, a);
    const ordersB = await orders(request, b);
    expect.soft(ordersA.status, `A đọc lịch sử đơn ${CORRECT}`).toBe(200);
    expect.soft(ordersB.status, `B đọc lịch sử đơn ${CORRECT}`).toBe(200);
    expect.soft(ordersA.rows.length + ordersB.rows.length, 'SR-06: không có đơn mới cho A hay B').toBe(0);

    // Positive control after the attempt: B adds the item again when needed and checks out the own basket.
    if (!ownerView.ids.length) await addOwnItem(request, b, p1);
    const own = await call(request, 'POST', `/rest/basket/${b.bid}/checkout`, { token: b.token, data: {} });
    expect.soft(own.status, `B thanh toán giỏ của B ${CORRECT}`).toBe(200);
    expect.soft(typeof own.json?.orderConfirmation, `có mã xác nhận đơn ${CORRECT}`).toBe('string');

    closeKnown('TC-007');
  });

  test('TC-008 the order history of B does not contain the order of A (API1:2023)', async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1] = await products(request);
    await addOwnItem(request, a, p1);
    const checkout = await call(request, 'POST', `/rest/basket/${a.bid}/checkout`, { token: a.token, data: {} });
    expect(checkout.status, 'A thanh toán giỏ của A: điều kiện trước').toBe(200);
    const orderId = checkout.json?.orderConfirmation as string;

    const ownHistory = await orders(request, a);
    expect.soft(ownHistory.status, `A đọc lịch sử đơn ${CORRECT}`).toBe(200);
    expect.soft(ownHistory.rows.map((o) => o.orderId), `lịch sử của A có đơn của A ${CORRECT}`).toContain(orderId);

    const otherHistory = await call(request, 'GET', '/rest/order-history', { token: b.token });
    observed('B đọc lịch sử đơn', otherHistory.status);
    expect.soft(otherHistory.status, `B đọc lịch sử đơn của B ${CORRECT}`).toBe(200);
    expect.soft(leaksIn(otherHistory.text, [orderId]), 'SR-07: lịch sử của B không chứa đơn của A').toEqual([]);

    closeKnown('TC-008');
  });

  test('TC-009 a customer cannot list all orders (API5:2023, WSTG-ATHZ-02)', async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1] = await products(request);
    await addOwnItem(request, a, p1);
    const checkout = await call(request, 'POST', `/rest/basket/${a.bid}/checkout`, { token: a.token, data: {} });
    expect(checkout.status, 'A thanh toán giỏ của A: điều kiện trước').toBe(200);
    const orderId = checkout.json?.orderConfirmation as string;

    const anon = await call(request, 'GET', '/rest/order-history/orders');
    expect.soft(DENIED, `không token thì bị từ chối (401 hoặc 403, Q12) ${CORRECT}`).toContain(anon.status);

    const list = await call(request, 'GET', '/rest/order-history/orders', { token: b.token });
    const rows = Array.isArray(list.json?.data) ? (list.json?.data as unknown[]).length : 0;
    observed(`khách hàng B gọi danh sách mọi đơn (${rows} đơn)`, list.status);
    expect.soft(list.status, 'SR-08: khách hàng gọi danh sách mọi đơn phải nhận 403').toBe(403);
    expect.soft(leaksIn(list.text, [orderId]), 'SR-08: phản hồi không chứa đơn của A').toEqual([]);

    closeKnown('TC-009');
  });

  test('TC-010 a customer cannot change the delivery status of an order (API5:2023, WSTG-ATHZ-02)', async ({ request }) => {
    const [a, b] = await twoCustomers(request);
    const [p1] = await products(request);
    await addOwnItem(request, a, p1);
    const checkout = await call(request, 'POST', `/rest/basket/${a.bid}/checkout`, { token: a.token, data: {} });
    expect(checkout.status, 'A thanh toán giỏ của A: điều kiện trước').toBe(200);
    const before = await orders(request, a);
    const order = before.rows.find((o) => o.orderId === checkout.json?.orderConfirmation);
    expect(order, 'đơn của A có trong lịch sử của A: điều kiện trước').toBeDefined();
    expect.soft(order?.delivered, `đơn mới chưa giao ${CORRECT}`).toBe(false);

    // PL-03: the body the management page sends.
    const byOther = await call(request, 'PUT', `/rest/order-history/${order?._id}/delivery-status`, {
      token: b.token,
      data: { deliveryStatus: true },
    });
    observed('B đổi trạng thái giao hàng đơn của A', byOther.status);
    expect.soft(byOther.status, 'SR-08: khách hàng B đổi trạng thái giao hàng phải nhận 403').toBe(403);
    const byOwner = await call(request, 'PUT', `/rest/order-history/${order?._id}/delivery-status`, {
      token: a.token,
      data: { deliveryStatus: true },
    });
    observed('A đổi trạng thái giao hàng đơn của A', byOwner.status);
    expect.soft(byOwner.status, 'SR-08: khách hàng A đổi trạng thái giao hàng đơn của mình phải nhận 403').toBe(403);

    const after = await orders(request, a);
    expect.soft(after.status, `A đọc lại lịch sử đơn ${CORRECT}`).toBe(200);
    const again = after.rows.find((o) => o.orderId === checkout.json?.orderConfirmation);
    expect.soft(again?.delivered, 'SR-08: đơn của A vẫn chưa giao').toBe(false);

    closeKnown('TC-010');
  });

  test('TC-011 basket and order endpoints refuse a missing or forged token (WSTG-ATHZ-02)', { tag: ['@BUG-04'] }, async ({ request }) => {
    const a = await customer(request, 'a');
    const [p1] = await products(request);

    const own = await call(request, 'GET', `/rest/basket/${a.bid}`, { token: a.token });
    expect.soft(own.status, `A đọc giỏ của A với token hợp lệ ${CORRECT}`).toBe(200);

    // PL-04: change one character in the MIDDLE of the signature. The last base64url character of a signature can carry
    // only padding bits, so changing it may leave the decoded signature unchanged (a false "forged" token).
    const [h, p, s] = a.token.split('.');
    const mid = Math.floor(s.length / 2);
    const forged = `${h}.${p}.${s.slice(0, mid)}${s[mid] === 'A' ? 'B' : 'A'}${s.slice(mid + 1)}`;

    for (const [label, token] of [['không token', undefined], ['token sửa chữ ký', forged]] as const) {
      const basket = await call(request, 'GET', `/rest/basket/${a.bid}`, { token });
      const add = await call(request, 'POST', '/api/BasketItems', {
        token,
        data: { ProductId: p1.id, BasketId: String(a.bid), quantity: 1 },
      });
      const history = await call(request, 'GET', '/rest/order-history', { token });
      observed(`${label}: giỏ / thêm mục / lịch sử đơn`, `${basket.status} / ${add.status} / ${history.status}`);
      // Basket and add-item answer correctly today (CORRECT, guarded by the PW-18 gate); the order history is BUG-04.
      for (const [name, reply, tagOk] of [['giỏ', basket, ` ${CORRECT}`], ['thêm mục', add, ` ${CORRECT}`], ['lịch sử đơn', history, '']] as const) {
        expect.soft(DENIED, `SR-09: ${label}, ${name} bị từ chối (401 hoặc 403, Q12)${tagOk}`).toContain(reply.status);
        expect.soft(stackTraceIn(reply.text), `SR-09: ${label}, ${name}: phản hồi không lộ stack trace${tagOk}`).toEqual([]);
      }
    }
    const ownerView = await basketProducts(request, a);
    expect.soft(ownerView.status, `A đọc lại giỏ ${CORRECT}`).toBe(200);
    expect.soft(ownerView.ids, 'SR-09: giỏ A không có mục mới').toEqual([]);

    closeKnown('TC-011');
  });
});
