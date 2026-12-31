// security.mjs
// Small, dependency-light helpers: password hashing, JWT, input validation
// and a best-effort rate limiter. The same ideas as the COMP229 API
// (bcrypt + JWT + role in the token), kept in one reviewed place.

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const ROUNDS = 10;
// Compared against when the email is unknown, so "no such user" and
// "wrong password" take about the same time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', ROUNDS);

export const hashPassword = (plain) => bcrypt.hash(plain, ROUNDS);
export async function checkPassword(plain, hash) {
  return bcrypt.compare(plain, hash || DUMMY_HASH).then((ok) => ok && Boolean(hash));
}

export function signToken(user, secret) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, secret, {
    algorithm: 'HS256',
    // Admin sessions are short on purpose: a stolen admin token is worth more.
    expiresIn: user.role === 'admin' ? '2h' : '1d',
  });
}

// Returns the token payload, or null when missing/invalid/expired
export function readToken(req, secret) {
  const header = req.headers.get('authorization') || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), secret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

// ---------- validation ----------
export const CATEGORIES = ['AI/ML', 'Backend', 'Cloud', 'Data', 'Linux', 'Full-stack'];
export const STATUSES = ['live', 'in-progress', 'archived'];

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export const isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL.test(v);

export function cleanText(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

// Only https links are accepted, so a stored "javascript:" URL can never
// end up in an href.
export function cleanUrl(v) {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v !== 'string' || v.length > 300) return null;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export function validateProject(input) {
  const errors = [];
  const id = cleanText(input.id, 60).toLowerCase();
  if (!/^[a-z0-9-]{2,60}$/.test(id)) errors.push('id: use 2-60 lowercase letters, numbers or dashes');
  const title = cleanText(input.title, 100);
  if (!title) errors.push('title is required');
  const summary = cleanText(input.summary, 700);
  if (!summary) errors.push('summary is required');

  const tech = Array.isArray(input.tech)
    ? input.tech.map((t) => cleanText(t, 30)).filter(Boolean).slice(0, 12)
    : [];

  const repo = cleanUrl(input.repo);
  const live = cleanUrl(input.live);
  if (repo === null) errors.push('repo must be an https link');
  if (live === null) errors.push('live must be an https link');

  // A project can belong to several fields (used by the filter chips)
  const fields = Array.isArray(input.fields)
    ? [...new Set(input.fields.filter((f) => CATEGORIES.includes(f)))].slice(0, 4)
    : [];
  const status = STATUSES.includes(input.status) ? input.status : 'live';
  const image = cleanText(input.image, 200);
  if (image && !(image.startsWith('/') && !image.startsWith('//')) && cleanUrl(image) === null) {
    errors.push('image must be a site path like /photo.png or an https link');
  }
  const order = Number.isFinite(Number(input.order)) ? Math.trunc(Number(input.order)) : 100;

  return {
    errors,
    value: {
      id, title, summary, tech,
      repo: repo || '', live: live || '', fields: fields.length ? fields : ['Full-stack'], status, image,
      note: cleanText(input.note, 300),
      featured: Boolean(input.featured),
      order,
    },
  };
}

// ---------- rate limit (best effort, in memory) ----------
export function makeLimiter(max, windowMs) {
  const hits = new Map();
  return function limited(key, now = Date.now()) {
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 2000) hits.clear(); // never grow without bound
    return recent.length > max;
  };
}

// ---------- lock after repeated failures (best effort, in memory) ----------
// Counts failed sign-ins per key (the email address). After `max` failures
// inside the window the key is locked until the oldest failure ages out.
export function makeLockout(max, windowMs) {
  const fails = new Map();
  const recent = (key, now) => (fails.get(key) || []).filter((t) => now - t < windowMs);
  return {
    isLocked: (key, now = Date.now()) => recent(key, now).length >= max,
    recordFailure(key, now = Date.now()) {
      const list = recent(key, now);
      list.push(now);
      fails.set(key, list);
      if (fails.size > 2000) fails.clear();
    },
    clear: (key) => fails.delete(key),
  };
}
