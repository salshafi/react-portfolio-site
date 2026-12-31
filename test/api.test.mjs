// Tests for the portfolio API: auth, roles, validation. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../netlify/functions/lib/router.mjs';
import { memoryStore } from '../netlify/functions/lib/store.mjs';
import { hashPassword, cleanUrl, validateProject } from '../netlify/functions/lib/security.mjs';

const SECRET = 'x'.repeat(40);
const BASE = 'https://site.test/.netlify/functions/api';

async function setup() {
  const store = memoryStore();
  await store.users.create({
    name: 'Admin', email: 'admin@site.test', role: 'admin',
    passwordHash: await hashPassword('admin-password-123'),
  });
  const api = createApi({ store, secret: SECRET });
  const call = async (method, path, { token, body } = {}) => {
    const res = await api(new Request(BASE + path, {
      method,
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), 'x-nf-client-connection-ip': String(Math.random()) },
      body: body ? JSON.stringify(body) : undefined,
    }));
    return { status: res.status, data: await res.json() };
  };
  const signin = async (email, password) => (await call('POST', '/auth/signin', { body: { email, password } })).data.token;
  return { call, signin };
}

const project = { id: 'demo-app', title: 'Demo', summary: 'A demo project.', tech: ['React'], repo: 'https://github.com/x/y' };

test('rejects short signup passwords and bad emails', async () => {
  const { call } = await setup();
  assert.equal((await call('POST', '/auth/signup', { body: { name: 'A', email: 'a@b.co', password: 'short' } })).status, 400);
  assert.equal((await call('POST', '/auth/signup', { body: { name: 'A', email: 'nope', password: 'long-enough-pass' } })).status, 400);
});

test('signup creates a user and never an admin', async () => {
  const { call } = await setup();
  const r = await call('POST', '/auth/signup', { body: { name: 'Rec', email: 'rec@x.co', password: 'long-enough-pass', role: 'admin' } });
  assert.equal(r.status, 201);
  assert.equal(r.data.user.role, 'user');
});

test('duplicate email gives a friendly 409', async () => {
  const { call } = await setup();
  const r = await call('POST', '/auth/signup', { body: { name: 'A', email: 'admin@site.test', password: 'long-enough-pass' } });
  assert.equal(r.status, 409);
  assert.match(r.data.error, /already exists/);
});

test('wrong password and unknown email look the same', async () => {
  const { call } = await setup();
  const a = await call('POST', '/auth/signin', { body: { email: 'admin@site.test', password: 'wrong-wrong-wrong' } });
  const b = await call('POST', '/auth/signin', { body: { email: 'ghost@site.test', password: 'wrong-wrong-wrong' } });
  assert.equal(a.status, 401);
  assert.deepEqual(a.data, b.data);
});

test('projects: public read, admin-only write (401 vs 403)', async () => {
  const { call, signin } = await setup();
  assert.equal((await call('GET', '/projects')).status, 200);
  assert.equal((await call('POST', '/projects', { body: project })).status, 401);

  await call('POST', '/auth/signup', { body: { name: 'U', email: 'u@x.co', password: 'long-enough-pass' } });
  const userToken = await signin('u@x.co', 'long-enough-pass');
  assert.equal((await call('POST', '/projects', { token: userToken, body: project })).status, 403);

  const adminToken = await signin('admin@site.test', 'admin-password-123');
  assert.equal((await call('POST', '/projects', { token: adminToken, body: project })).status, 201);
  assert.equal((await call('POST', '/projects', { token: adminToken, body: project })).status, 409);
  assert.equal((await call('PUT', '/projects/demo-app', { token: adminToken, body: { ...project, title: 'Renamed' } })).data.title, 'Renamed');
  assert.equal((await call('DELETE', '/projects/demo-app', { token: userToken })).status, 403);
  assert.equal((await call('DELETE', '/projects/demo-app', { token: adminToken })).status, 200);
});

test('project links must be https', () => {
  assert.equal(cleanUrl('javascript:alert(1)'), null);
  assert.equal(cleanUrl('http://insecure.test'), null);
  assert.equal(cleanUrl('https://ok.test/a'), 'https://ok.test/a');
  assert.ok(validateProject({ ...project, live: 'javascript:alert(1)' }).errors.length > 0);
});

test('seed only works on an empty database', async () => {
  const { call, signin } = await setup();
  const t = await signin('admin@site.test', 'admin-password-123');
  assert.equal((await call('POST', '/projects/seed', { token: t, body: { projects: [project] } })).status, 201);
  assert.equal((await call('POST', '/projects/seed', { token: t, body: { projects: [project] } })).status, 409);
});

test('feedback: needs sign-in, starts hidden, admin approves, owner-or-admin deletes', async () => {
  const { call, signin } = await setup();
  assert.equal((await call('POST', '/feedback', { body: { message: 'Great work here' } })).status, 401);

  await call('POST', '/auth/signup', { body: { name: 'U1', email: 'u1@x.co', password: 'long-enough-pass' } });
  await call('POST', '/auth/signup', { body: { name: 'U2', email: 'u2@x.co', password: 'long-enough-pass' } });
  const t1 = await signin('u1@x.co', 'long-enough-pass');
  const t2 = await signin('u2@x.co', 'long-enough-pass');
  const admin = await signin('admin@site.test', 'admin-password-123');

  const created = await call('POST', '/feedback', { token: t1, body: { message: 'Great work here' } });
  assert.equal(created.status, 201);
  const id = created.data._id;

  assert.equal((await call('GET', '/feedback')).data.length, 0); // not approved yet
  assert.equal((await call('GET', '/feedback?all=1', { token: t1 })).status, 403);
  assert.equal((await call('PATCH', `/feedback/${id}`, { token: t1, body: { approved: true } })).status, 403);
  assert.equal((await call('PATCH', `/feedback/${id}`, { token: admin, body: { approved: true } })).status, 200);
  assert.equal((await call('GET', '/feedback')).data.length, 1);

  assert.equal((await call('DELETE', `/feedback/${id}`, { token: t2 })).status, 403); // not the owner
  assert.equal((await call('DELETE', `/feedback/${id}`, { token: t1 })).status, 200); // owner
});

test('users list is admin only and never exposes password hashes', async () => {
  const { call, signin } = await setup();
  assert.equal((await call('GET', '/users')).status, 401);
  const admin = await signin('admin@site.test', 'admin-password-123');
  const r = await call('GET', '/users', { token: admin });
  assert.equal(r.status, 200);
  assert.ok(!JSON.stringify(r.data).includes('passwordHash'));
});

test('a token signed with another secret is rejected', async () => {
  const { call } = await setup();
  const forged = (await import('jsonwebtoken')).default.sign({ sub: '1', role: 'admin', name: 'x' }, 'y'.repeat(40));
  assert.equal((await call('POST', '/projects', { token: forged, body: project })).status, 401);
});

test('errorCode gives short safe reason codes', async () => {
  const { errorCode } = await import('../netlify/functions/lib/router.mjs');
  assert.equal(errorCode(Object.assign(new Error('bad auth : Authentication failed.'), { name: 'MongoServerError' })), 'db_auth');
  assert.equal(errorCode(Object.assign(new Error('x'), { name: 'MongoServerSelectionError' })), 'db_unreachable');
  assert.equal(errorCode(new Error('Invalid scheme, expected connection string to start with mongodb')), 'db_config');
  assert.equal(errorCode(new Error('boom')), 'server_error');
});

test('describeUri reports safe facts and never the password', async () => {
  const { describeUri } = await import('../netlify/functions/lib/store.mjs');
  const d = describeUri('mongodb+srv://portfolio_app:Secret123@cluster0.example.mongodb.net/?retryWrites=true');
  assert.equal(d.user, 'portfolio_app');
  assert.equal(d.host, 'cluster0.example.mongodb.net');
  assert.equal(d.passwordLength, 9);
  assert.equal(d.hasWhitespace, false);
  assert.ok(!JSON.stringify(d).includes('Secret123'));
  const bad = describeUri('mongodb+srv://u:(pw)@h.net/ ');
  assert.equal(bad.hasParentheses, true);
  assert.equal(bad.hasWhitespace, true);
});

test('ping only checks listed apps and reports online/offline', async () => {
  const { systems } = await import('../src/systemsData.js');
  const listed = systems[0].url;
  const calls = [];
  const store = memoryStore();
  const mk = (impl) => createApi({ store, secret: SECRET, fetchImpl: async (u) => { calls.push(u); return impl(u); } });
  const ask = (api, url) => api(new Request(`${BASE}/ping?url=${encodeURIComponent(url)}`, {
    headers: { 'x-nf-client-connection-ip': String(Math.random()) },
  }));

  const up = mk(() => new Response('ok', { status: 200 }));
  assert.deepEqual(await (await ask(up, listed)).json(), { online: true });

  const waking = mk(() => new Response('waking', { status: 503 }));
  assert.deepEqual(await (await ask(waking, listed)).json(), { online: false });

  const down = mk(() => { throw new Error('boom'); });
  assert.deepEqual(await (await ask(down, listed)).json(), { online: false });

  const before = calls.length;
  const res = await ask(up, 'http://169.254.169.254/latest/meta-data');
  assert.equal(res.status, 400);
  assert.equal(calls.length, before, 'an unlisted URL must never be fetched');
});

test('feedback is rate limited per signed-in user', async () => {
  const { call } = await setup();
  const t = (await call('POST', '/auth/signup', { body: { name: 'Spam', email: 'spam@x.co', password: 'long-enough-pass' } })).data.token;
  for (let i = 0; i < 5; i++) {
    assert.equal((await call('POST', '/feedback', { token: t, body: { message: `Message number ${i}` } })).status, 201);
  }
  assert.equal((await call('POST', '/feedback', { token: t, body: { message: 'One too many' } })).status, 429);
});

test('five wrong passwords lock that email, even from different addresses', async () => {
  const { call } = await setup();
  for (let i = 0; i < 5; i++) {
    assert.equal((await call('POST', '/auth/signin', { body: { email: 'admin@site.test', password: `wrong-${i}` } })).status, 401);
  }
  // correct password is refused while locked (each call uses a new fake IP)
  assert.equal((await call('POST', '/auth/signin', { body: { email: 'admin@site.test', password: 'admin-password-123' } })).status, 429);
});

test('admin tokens expire in 2 hours, user tokens in 1 day', async () => {
  const { call } = await setup();
  const jwt = (await import('jsonwebtoken')).default;
  const admin = (await call('POST', '/auth/signin', { body: { email: 'admin@site.test', password: 'admin-password-123' } })).data.token;
  const user = (await call('POST', '/auth/signup', { body: { name: 'U', email: 'u@x.co', password: 'long-enough-pass' } })).data.token;
  const life = (t) => { const p = jwt.decode(t); return p.exp - p.iat; };
  assert.equal(life(admin), 2 * 3600);
  assert.equal(life(user), 24 * 3600);
});
