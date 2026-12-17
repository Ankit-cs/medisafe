import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from './api.js';

const mockFetch = (t, handler) => {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  t.after(() => { globalThis.fetch = original; });
};

test('medicine GET uses fresh data and Bearer authentication', async (t) => {
  mockFetch(t, async (url, options) => {
    assert.equal(url, '/api/medicines?date=2026-12-18');
    assert.equal(options.cache, 'no-store');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    return Response.json([{_id: 'demo', date: '2026-12-18', status: 'Pending'}]);
  });
  const medicines = await request('/medicines?date=2026-12-18', { token: 'test-token' });
  assert.equal(medicines[0].date, '2026-12-18');
});

test('create sends JSON and returns the saved record', async (t) => {
  const body = {medicineName: 'Sample entry', date: '2026-12-18'};
  mockFetch(t, async (url, options) => {
    assert.equal(url, '/api/medicines');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(options.body), body);
    return Response.json({...body, _id: 'demo', status: 'Pending'}, { status: 201 });
  });
  const saved = await request('/medicines', { method: 'POST', token: 'test-token', body });
  assert.equal(saved._id, 'demo');
  assert.equal(saved.date, body.date);
});

test('HTML response cannot be mistaken for a successful save', async (t) => {
  mockFetch(t, async () => new Response('<html>Frontend fallback</html>', { status: 200 }));
  await assert.rejects(request('/medicines', { method: 'POST', body: {} }), /invalid response/);
});

test('server validation failure remains an error', async (t) => {
  mockFetch(t, async () => Response.json({message: 'Choose a valid date.'}, {status: 400}));
  await assert.rejects(request('/medicines', { method: 'POST', body: {} }), {message: 'Choose a valid date.', status: 400});
});

test('HTTP 204 delete succeeds without JSON', async (t) => {
  mockFetch(t, async () => new Response(null, {status: 204}));
  assert.equal(await request('/medicines/demo', {method: 'DELETE', token: 'test-token'}), null);
});

test('401 with a token expires the session', async (t) => {
  mockFetch(t, async () => Response.json({message: 'Invalid token.'}, {status: 401}));
  const oldWindow = globalThis.window;
  let expired = false;
  globalThis.window = new EventTarget();
  globalThis.window.addEventListener('medisafe:expired', () => { expired = true; });
  t.after(() => { if (oldWindow === undefined) delete globalThis.window; else globalThis.window = oldWindow; });
  await assert.rejects(request('/medicines', { token: 'test-token' }), {status: 401});
  assert.equal(expired, true);
});
