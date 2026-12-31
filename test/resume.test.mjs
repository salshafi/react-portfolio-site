// Tests for resume redaction, the admin-only resume API and the chat text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { redactResume, formatResumes } from '../netlify/functions/lib/resumeText.mjs';
import { createApi } from '../netlify/functions/lib/router.mjs';
import { memoryStore } from '../netlify/functions/lib/store.mjs';
import { hashPassword } from '../netlify/functions/lib/security.mjs';

const SAMPLE = `Sal Shafi
Ottawa, ON | (613) 555-0142 | sal@example.com | 123 Maple Street, Unit 4 | K1A 0B1
Date of birth: 1990-01-01

EXPERIENCE
Security Guard, Example Security — April 2020 to present
Online math tutor — 2023 to 2025

References
Jane Doe, 613 555 0199

`;

test('redaction removes contact details, birth date lines and references', () => {
  const { text, removed } = redactResume(SAMPLE);
  assert.doesNotMatch(text, /555|@|Maple|K1A|1990|Jane Doe|References/i);
  for (const kept of ['Sal Shafi', 'Security Guard', 'Online math tutor', 'Ottawa, ON']) assert.match(text, new RegExp(kept));
  for (const label of ['email address', 'phone number', 'street address', 'postal code', 'references']) {
    assert.ok(removed.includes(label), `reports ${label}`);
  }
});

test('redaction does not eat years or normal numbers', () => {
  const { text } = redactResume('Built 134 tests and 51 API checks, 2018 to 2021, Lighthouse 82 to 100.');
  assert.match(text, /134 tests and 51 API checks, 2018 to 2021, Lighthouse 82 to 100/);
});

test('formatResumes puts newest first and respects the budget', () => {
  const rows = [
    { label: 'New', text: 'n'.repeat(100), createdAt: '2026-12-31T10:00:00Z' },
    { label: 'Old', text: 'o'.repeat(100), createdAt: '2026-01-01T10:00:00Z' },
  ];
  const all = formatResumes(rows);
  assert.ok(all.indexOf('"New"') < all.indexOf('"Old"'));
  assert.match(all, /saved 2026-12-31/);
  assert.doesNotMatch(formatResumes(rows, 150), /"Old"/);
  assert.equal(formatResumes([]), '');
});

async function setup() {
  const store = memoryStore();
  await store.users.create({ name: 'Admin', email: 'admin@site.test', role: 'admin', passwordHash: await hashPassword('admin-password-123') });
  const api = createApi({ store, secret: 'x'.repeat(40) });
  const call = async (method, path, { token, body } = {}) => {
    const res = await api(new Request(`https://site.test/.netlify/functions/api${path}`, {
      method,
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), 'x-nf-client-connection-ip': String(Math.random()) },
      body: body ? JSON.stringify(body) : undefined,
    }));
    return { status: res.status, data: await res.json() };
  };
  const admin = (await call('POST', '/auth/signin', { body: { email: 'admin@site.test', password: 'admin-password-123' } })).data.token;
  const user = (await call('POST', '/auth/signup', { body: { name: 'U', email: 'u@x.co', password: 'long-enough-pass' } })).data.token;
  return { call, admin, user, store };
}

test('resumes are admin only (401 vs 403)', async () => {
  const { call, user } = await setup();
  assert.equal((await call('GET', '/resumes')).status, 401);
  assert.equal((await call('GET', '/resumes', { token: user })).status, 403);
  assert.equal((await call('POST', '/resumes', { token: user, body: { text: SAMPLE } })).status, 403);
  assert.equal((await call('POST', '/resumes/preview', { token: user, body: { text: SAMPLE } })).status, 403);
  assert.equal((await call('DELETE', '/resumes/1', { token: user })).status, 403);
});

test('preview saves nothing; save redacts on the server and keeps history', async () => {
  const { call, admin, store } = await setup();
  const p = await call('POST', '/resumes/preview', { token: admin, body: { text: SAMPLE } });
  assert.equal(p.status, 200);
  assert.doesNotMatch(p.data.text, /555/);
  assert.equal((await store.resumes.list()).length, 0);

  const first = await call('POST', '/resumes', { token: admin, body: { label: 'v1', text: SAMPLE } });
  assert.equal(first.status, 201);
  const second = await call('POST', '/resumes', { token: admin, body: { text: SAMPLE.replace('2023', '2022') } });
  assert.equal(second.status, 201);

  const rows = (await call('GET', '/resumes', { token: admin })).data;
  assert.equal(rows.length, 2);
  assert.equal(rows[0]._id, second.data._id); // newest first
  assert.ok(rows.every((r) => !/555|@|Maple/.test(r.text)), 'stored text is redacted');
  assert.match(rows[1].label, /v1/);

  assert.equal((await call('DELETE', `/resumes/${first.data._id}`, { token: admin })).status, 200);
  assert.equal((await call('GET', '/resumes', { token: admin })).data.length, 1);
});

test('very short resume text is rejected', async () => {
  const { call, admin } = await setup();
  assert.equal((await call('POST', '/resumes', { token: admin, body: { text: 'hi' } })).status, 400);
});
