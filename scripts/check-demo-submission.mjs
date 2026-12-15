import assert from 'node:assert/strict';
import { POST } from '../app/api/request-demo/route.ts';
const originalFetch = globalThis.fetch;
const payload = {
  firstName: 'Test User',
  email: 'test@example.com',
  organization: 'Test Organization',
  role: 'Test Role',
  orgSize: 'Under 500 employees',
  interest: 'AI Agents',
  message: 'Test only',
};
const request = (data = payload, headers = {}) =>
  new Request('https://preview.example/api/request-demo', {
    method: 'POST',
    headers: {
      host: 'preview.example',
      origin: 'https://preview.example',
      'content-type': 'application/json',
      ...headers,
    },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  });
let calls = 0;
try {
  globalThis.fetch = async () => {
    calls++;
    throw new Error('Should not forward invalid input');
  };
  for (const invalid of [
    { ...payload, firstName: '' },
    { ...payload, email: 'invalid' },
    { ...payload, interest: 'Unknown' },
    { ...payload, message: 'x'.repeat(4001) },
    { ...payload, firstName: {} },
    'invalid json',
  ])
    assert.equal((await POST(request(invalid))).status, 400);
  assert.equal(
    (await POST(request(payload, { origin: 'https://other.example' }))).status,
    403,
  );
  assert.equal((await POST(request(payload, { origin: 'null' }))).status, 403);
  assert.equal((await POST(request(payload, { 'content-type': 'text/plain' }))).status, 415);
  assert.equal((await POST(request('x'.repeat(20001)))).status, 413);
  assert.equal(calls, 0);
  globalThis.fetch = async (url, init) => {
    calls++;
    assert.equal(url, 'https://firstpass.ai/send_mail.php');
    assert.equal(init.method, 'POST');
    assert.equal(init.redirect, 'error');
    assert.deepEqual(JSON.parse(init.body), payload);
    return Response.json({ success: true });
  };
  const success = await POST(
    request({ ...payload, email: ' test@example.com ', unexpected: 'never forward' }),
  );
  assert.equal(success.status, 200);
  assert.deepEqual(await success.json(), { success: true });
  assert.equal(success.headers.get('cache-control'), 'no-store');
  for (const response of [
    Response.json({ success: false, error: 'private upstream details' }),
    new Response('<html>error</html>', { status: 502 }),
    Response.json({ success: true }, { status: 500 }),
  ]) {
    globalThis.fetch = async () => response;
    const result = await POST(request());
    assert.equal(result.status, 502);
    assert.equal((await result.json()).success, false);
  }
  globalThis.fetch = async () => {
    throw new Error('network failure');
  };
  assert.equal((await POST(request())).status, 502);
  console.log(
    'Passed: submission validation, bounded payload, origin checks, exact existing endpoint/payload, confirmed success only, and failure handling. All upstream requests mocked; no demo request sent.',
  );
} finally {
  globalThis.fetch = originalFetch;
}
