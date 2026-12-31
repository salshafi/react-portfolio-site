// router.mjs
// The portfolio API: sign-in with roles (visitor / user / admin), an
// admin-managed project list and moderated visitor feedback.
//
//   visitor  (no token)  read projects, read approved feedback
//   user     (signed in) + leave feedback, delete own feedback
//   admin                + create/edit/delete projects, approve feedback,
//                          delete any feedback, list users
//
// 401 = who are you?   403 = I know who you are, but you may not do this.

import { systems } from '../../../src/systemsData.js';
import { MAX_RESUME_CHARS, MAX_RESUMES, redactResume } from './resumeText.mjs';
import {
  checkPassword, cleanText, hashPassword, isEmail, makeLimiter, makeLockout,
  readToken, signToken, validateProject,
} from './security.mjs';

const MAX_BODY = 20_000; // bytes
const authLimited = makeLimiter(10, 15 * 60_000);
const pingLimited = makeLimiter(40, 60_000);
const PING_URLS = new Set(systems.map((s) => s.url));

// Is a deployed app answering? Any reply below 500 counts; a sleeping free
// server usually answers 503 from its host until it has woken up.
export async function checkServer(url, fetchImpl = fetch, timeoutMs = 9000) {
  if (!PING_URLS.has(url)) return null; // only the listed apps, never arbitrary URLs
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
    return res.status < 500;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// Short, safe reason codes for unexpected failures. They never include
// connection strings, passwords or stack traces.
export function errorCode(err) {
  const text = `${err?.name || ''} ${err?.codeName || ''} ${err?.message || ''}`;
  if (/AuthenticationFailed|bad auth|Authentication failed/i.test(text)) return 'db_auth';
  if (/MongoParseError|Invalid scheme|Invalid connection string|URI/i.test(text)) return 'db_config';
  if (/ServerSelection|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|timed out/i.test(text)) return 'db_unreachable';
  if (/not authorized|Unauthorized|requires authentication/i.test(text)) return 'db_permission';
  if (/MongoServerError|MongoNetworkError|Mongo/i.test(text)) return 'db_error';
  return 'server_error';
}

export function createApi({ store, secret, prefix = '/.netlify/functions/api', fetchImpl = fetch }) {
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');

  const feedbackLimited = makeLimiter(5, 60 * 60_000); // per signed-in user
  const lockout = makeLockout(5, 15 * 60_000); // failed sign-ins per email

  async function body(req) {
    const text = await req.text();
    if (text.length > MAX_BODY) throw Object.assign(new Error('Request too large'), { status: 413 });
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw Object.assign(new Error('Invalid JSON'), { status: 400 });
    }
  }

  const need = (auth, role) => {
    if (!auth) return json({ error: 'Please sign in first.' }, 401);
    if (role && auth.role !== role) return json({ error: 'Admin access required.' }, 403);
    return null;
  };

  return async function handle(req) {
    const url = new URL(req.url);
    let path = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : url.pathname;
    path = path.replace(/\/+$/, '') || '/';
    const method = req.method;
    const auth = readToken(req, secret);
    const ip = req.headers.get('x-nf-client-connection-ip') || 'unknown';

    try {
      if (path === '/health') return json({ ok: true });

      // Server-side status check for the Systems page (listed apps only).
      if (path === '/ping' && method === 'GET') {
        if (pingLimited(`ping:${ip}`)) return json({ error: 'Too many checks. Try again in a minute.' }, 429);
        const online = await checkServer(url.searchParams.get('url') || '', fetchImpl);
        if (online === null) return json({ error: 'Unknown system.' }, 400);
        return json({ online });
      }

      // ---------- auth ----------
      if (path === '/auth/signup' && method === 'POST') {
        if (authLimited(`signup:${ip}`)) return json({ error: 'Too many attempts. Try again later.' }, 429);
        const b = await body(req);
        const name = cleanText(b.name, 60);
        const email = cleanText(b.email, 254).toLowerCase();
        const password = typeof b.password === 'string' ? b.password : '';
        if (!name) return json({ error: 'Name is required.' }, 400);
        if (!isEmail(email)) return json({ error: 'Enter a valid email address.' }, 400);
        if (password.length < 10 || password.length > 100) {
          return json({ error: 'Password must be 10 to 100 characters.' }, 400);
        }
        try {
          // Role is always "user" here. Admins are created only by the seed script.
          const user = await store.users.create({
            name, email, role: 'user', passwordHash: await hashPassword(password),
          });
          return json({ token: signToken({ id: user._id, role: 'user', name }, secret), user: publicUser(user) }, 201);
        } catch (err) {
          if (err.code === 11000) return json({ error: 'An account with this email already exists.' }, 409);
          throw err;
        }
      }

      if (path === '/auth/signin' && method === 'POST') {
        if (authLimited(`signin:${ip}`)) return json({ error: 'Too many attempts. Try again later.' }, 429);
        const b = await body(req);
        const email = cleanText(b.email, 254).toLowerCase();
        // Guessing one account from many addresses still stops after 5 misses.
        if (lockout.isLocked(email)) {
          return json({ error: 'Too many failed attempts. Try again in 15 minutes.' }, 429);
        }
        const user = await store.users.findByEmail(email);
        const ok = await checkPassword(typeof b.password === 'string' ? b.password : '', user?.passwordHash);
        if (!user || !ok) {
          lockout.recordFailure(email);
          return json({ error: 'Email and password do not match.' }, 401);
        }
        lockout.clear(email);
        return json({
          token: signToken({ id: user._id, role: user.role, name: user.name }, secret),
          user: publicUser(user),
        });
      }

      if (path === '/auth/me' && method === 'GET') {
        const denied = need(auth);
        if (denied) return denied;
        return json({ user: { id: auth.sub, name: auth.name, role: auth.role } });
      }

      // ---------- projects ----------
      if (path === '/projects' && method === 'GET') return json(await store.projects.list());

      if (path === '/projects' && method === 'POST') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        const { errors, value } = validateProject(await body(req));
        if (errors.length) return json({ error: errors.join('; ') }, 400);
        try {
          return json(await store.projects.create(value), 201);
        } catch (err) {
          if (err.code === 11000) return json({ error: 'A project with this id already exists.' }, 409);
          throw err;
        }
      }

      // One-time import of the built-in project list into an empty database
      if (path === '/projects/seed' && method === 'POST') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        if ((await store.projects.count()) > 0) return json({ error: 'Projects already exist.' }, 409);
        const b = await body(req);
        const rows = (Array.isArray(b.projects) ? b.projects : []).slice(0, 50).map(validateProject);
        const bad = rows.find((r) => r.errors.length);
        if (bad) return json({ error: bad.errors.join('; ') }, 400);
        return json({ inserted: await store.projects.createMany(rows.map((r) => r.value)) }, 201);
      }

      const pm = path.match(/^\/projects\/([a-z0-9-]{2,60})$/);
      if (pm && (method === 'PUT' || method === 'DELETE')) {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        if (method === 'DELETE') {
          return (await store.projects.remove(pm[1])) ? json({ message: 'Deleted' }) : json({ error: 'Not found' }, 404);
        }
        const { errors, value } = validateProject({ ...(await body(req)), id: pm[1] });
        if (errors.length) return json({ error: errors.join('; ') }, 400);
        const updated = await store.projects.update(pm[1], value);
        return updated ? json(updated) : json({ error: 'Not found' }, 404);
      }

      // ---------- feedback ----------
      if (path === '/feedback' && method === 'GET') {
        const all = url.searchParams.get('all') === '1';
        if (all) {
          const denied = need(auth, 'admin');
          if (denied) return denied;
        }
        return json(await store.feedback.list({ approvedOnly: !all }));
      }

      if (path === '/feedback' && method === 'POST') {
        const denied = need(auth);
        if (denied) return denied;
        if (feedbackLimited(`feedback:${auth.sub}`)) {
          return json({ error: 'Too many messages. Please try again later.' }, 429);
        }
        const message = cleanText((await body(req)).message, 500);
        if (message.length < 5) return json({ error: 'Write at least a few words.' }, 400);
        const row = await store.feedback.create({
          message, name: auth.name, userId: auth.sub, approved: false,
          createdAt: new Date().toISOString(),
        });
        return json(row, 201);
      }

      const fm = path.match(/^\/feedback\/([A-Za-z0-9]{1,40})$/);
      if (fm && method === 'PATCH') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        const b = await body(req);
        const row = await store.feedback.setApproved(fm[1], Boolean(b.approved));
        return row ? json(row) : json({ error: 'Not found' }, 404);
      }
      if (fm && method === 'DELETE') {
        const denied = need(auth);
        if (denied) return denied;
        const row = await store.feedback.get(fm[1]);
        if (!row) return json({ error: 'Not found' }, 404);
        // owner OR admin, the same rule FindIt uses for listings
        if (row.userId !== auth.sub && auth.role !== 'admin') return json({ error: 'Not allowed.' }, 403);
        await store.feedback.remove(fm[1]);
        return json({ message: 'Deleted' });
      }

      // ---------- resumes (admin only; the chat reads them from the database) ----------
      if (path === '/resumes' && method === 'GET') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        return json(await store.resumes.list());
      }

      // Shows what would be saved without saving anything
      if (path === '/resumes/preview' && method === 'POST') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        const b = await body(req);
        const { text, removed } = redactResume(typeof b.text === 'string' ? b.text : '');
        return json({ text, removed, length: text.length });
      }

      if (path === '/resumes' && method === 'POST') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        const b = await body(req);
        // Always redact on the server, whatever the browser sent
        const { text, removed } = redactResume(typeof b.text === 'string' ? b.text : '');
        if (text.length < 50) return json({ error: 'Paste more of your resume (at least a few lines).' }, 400);
        if (typeof b.text === 'string' && b.text.length > MAX_RESUME_CHARS * 2) {
          return json({ error: `That is too long. Keep each resume under ${MAX_RESUME_CHARS} characters.` }, 400);
        }
        if ((await store.resumes.list()).length >= MAX_RESUMES) {
          return json({ error: `You already have ${MAX_RESUMES} saved resumes. Delete an old one first.` }, 409);
        }
        const label = cleanText(b.label, 80) || `Resume ${new Date().toISOString().slice(0, 10)}`;
        const row = await store.resumes.create({ label, text });
        return json({ ...row, removed }, 201);
      }

      const rm = path.match(/^\/resumes\/([A-Za-z0-9]{1,40})$/);
      if (rm && method === 'DELETE') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        return (await store.resumes.remove(rm[1])) ? json({ message: 'Deleted' }) : json({ error: 'Not found' }, 404);
      }

      // ---------- users (admin overview) ----------
      if (path === '/users' && method === 'GET') {
        const denied = need(auth, 'admin');
        if (denied) return denied;
        return json(await store.users.list());
      }

      return json({ error: 'Not found' }, 404);
    } catch (err) {
      if (err.status) return json({ error: err.message }, err.status);
      const code = errorCode(err);
      console.error('API error', code, method, path, err?.name, err?.codeName || '', err?.message);
      return json({ error: `Something went wrong. Please try again. (${code})`, code }, 500);
    }
  };
}
