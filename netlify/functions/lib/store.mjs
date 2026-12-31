// store.mjs
// Data access in one place. The router only talks to this interface, so the
// same code runs against MongoDB Atlas in production and an in-memory store
// in the automated tests.

import { MongoClient, ObjectId } from 'mongodb';

// ---------- MongoDB (production) ----------
let clientPromise;

// Safe description of a connection string for the function log: it shows the
// username, host and password LENGTH, plus common copy-paste mistakes, but
// never the password itself.
export function describeUri(uri = '') {
  const m = String(uri).match(/^(mongodb(?:\+srv)?):\/\/([^:@/]*):([^@]*)@([^/?]*)/);
  return {
    scheme: m ? m[1] : 'unrecognised',
    user: m ? m[2] : null,
    host: m ? m[4] : null,
    passwordLength: m ? m[3].length : null,
    passwordNeedsEncoding: m ? /[^A-Za-z0-9\-_.~%]/.test(m[3]) : null,
    hasWhitespace: /\s/.test(String(uri)),
    hasAngleBrackets: /[<>]/.test(String(uri)),
    hasParentheses: /[()]/.test(String(uri)),
    totalLength: String(uri).length,
  };
}

function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (!clientPromise) {
    // Reused across invocations while the function instance stays warm
    clientPromise = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect();
    // If the first attempt fails, try again on the next request
    clientPromise.catch((err) => {
      console.error('DB connect failed', err?.name, JSON.stringify(describeUri(uri)));
      clientPromise = undefined;
    });
  }
  return clientPromise.then((c) => c.db(process.env.MONGODB_DB || 'portfolio_site'));
}

const oid = (id) => (ObjectId.isValid(id) ? new ObjectId(id) : null);
const out = (doc) => {
  if (!doc) return null;
  const { _id, passwordHash, ...rest } = doc;
  return { ...rest, _id: String(_id), ...(passwordHash ? { passwordHash } : {}) };
};

let indexed = false;
async function ready() {
  const db = await getDb();
  if (!indexed) {
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('projects').createIndex({ id: 1 }, { unique: true });
    indexed = true;
  }
  return db;
}

export function mongoStore() {
  return {
    users: {
      async findByEmail(email) {
        return out(await (await ready()).collection('users').findOne({ email }));
      },
      async create(user) {
        const res = await (await ready()).collection('users').insertOne({ ...user, createdAt: new Date() });
        return { ...user, _id: String(res.insertedId) };
      },
      async list() {
        const rows = await (await ready()).collection('users').find({}).sort({ createdAt: -1 }).limit(200).toArray();
        return rows.map((r) => {
          const o = out(r);
          delete o.passwordHash;
          return o;
        });
      },
    },
    projects: {
      async list() {
        const rows = await (await ready()).collection('projects').find({}).sort({ order: 1, title: 1 }).toArray();
        return rows.map(out);
      },
      async get(id) {
        return out(await (await ready()).collection('projects').findOne({ id }));
      },
      async create(doc) {
        await (await ready()).collection('projects').insertOne({ ...doc, createdAt: new Date() });
        return doc;
      },
      async createMany(docs) {
        if (docs.length) await (await ready()).collection('projects').insertMany(docs.map((d) => ({ ...d, createdAt: new Date() })));
        return docs.length;
      },
      async update(id, patch) {
        const res = await (await ready()).collection('projects').findOneAndUpdate(
          { id }, { $set: { ...patch, updatedAt: new Date() } }, { returnDocument: 'after' });
        return out(res);
      },
      async remove(id) {
        const res = await (await ready()).collection('projects').deleteOne({ id });
        return res.deletedCount > 0;
      },
      async count() {
        return (await ready()).collection('projects').countDocuments();
      },
    },
    resumes: {
      async list() {
        const rows = await (await ready()).collection('resumes').find({}).sort({ createdAt: -1 }).limit(50).toArray();
        return rows.map(out);
      },
      async create(doc) {
        const createdAt = new Date();
        const res = await (await ready()).collection('resumes').insertOne({ ...doc, createdAt });
        return { ...doc, createdAt, _id: String(res.insertedId) };
      },
      async remove(id) {
        const _id = oid(id);
        if (!_id) return false;
        return (await (await ready()).collection('resumes').deleteOne({ _id })).deletedCount > 0;
      },
    },
    feedback: {
      async list({ approvedOnly }) {
        const q = approvedOnly ? { approved: true } : {};
        const rows = await (await ready()).collection('feedback').find(q).sort({ createdAt: -1 }).limit(100).toArray();
        return rows.map(out);
      },
      async get(id) {
        const _id = oid(id);
        return _id ? out(await (await ready()).collection('feedback').findOne({ _id })) : null;
      },
      async create(doc) {
        const res = await (await ready()).collection('feedback').insertOne({ ...doc, createdAt: new Date() });
        return { ...doc, _id: String(res.insertedId) };
      },
      async setApproved(id, approved) {
        const _id = oid(id);
        if (!_id) return null;
        const res = await (await ready()).collection('feedback').findOneAndUpdate(
          { _id }, { $set: { approved } }, { returnDocument: 'after' });
        return out(res);
      },
      async remove(id) {
        const _id = oid(id);
        if (!_id) return false;
        return (await (await ready()).collection('feedback').deleteOne({ _id })).deletedCount > 0;
      },
    },
  };
}

// ---------- in memory (tests) ----------
export function memoryStore() {
  let n = 0;
  const nextId = () => String(++n);
  const users = [];
  const projects = [];
  const feedback = [];
  const resumes = [];
  const strip = (u) => {
    const { passwordHash, ...rest } = u;
    return rest;
  };
  return {
    users: {
      async findByEmail(email) { return users.find((u) => u.email === email) || null; },
      async create(u) {
        if (users.some((x) => x.email === u.email)) {
          const e = new Error('duplicate'); e.code = 11000; throw e;
        }
        const row = { ...u, _id: nextId() };
        users.push(row);
        return row;
      },
      async list() { return users.map(strip); },
    },
    projects: {
      async list() { return [...projects].sort((a, b) => a.order - b.order); },
      async get(id) { return projects.find((p) => p.id === id) || null; },
      async create(d) {
        if (projects.some((p) => p.id === d.id)) { const e = new Error('duplicate'); e.code = 11000; throw e; }
        projects.push({ ...d }); return d;
      },
      async createMany(ds) { ds.forEach((d) => projects.push({ ...d })); return ds.length; },
      async update(id, patch) {
        const p = projects.find((x) => x.id === id);
        if (!p) return null;
        Object.assign(p, patch); return p;
      },
      async remove(id) {
        const i = projects.findIndex((p) => p.id === id);
        if (i < 0) return false;
        projects.splice(i, 1); return true;
      },
      async count() { return projects.length; },
    },
    resumes: {
      async list() { return [...resumes].reverse(); },
      async create(d) { const row = { ...d, _id: nextId(), createdAt: new Date() }; resumes.push(row); return row; },
      async remove(id) {
        const i = resumes.findIndex((r) => r._id === id);
        if (i < 0) return false;
        resumes.splice(i, 1); return true;
      },
    },
    feedback: {
      async list({ approvedOnly }) { return feedback.filter((f) => !approvedOnly || f.approved); },
      async get(id) { return feedback.find((f) => f._id === id) || null; },
      async create(d) { const row = { ...d, _id: nextId() }; feedback.push(row); return row; },
      async setApproved(id, approved) {
        const f = feedback.find((x) => x._id === id);
        if (!f) return null;
        f.approved = approved; return f;
      },
      async remove(id) {
        const i = feedback.findIndex((f) => f._id === id);
        if (i < 0) return false;
        feedback.splice(i, 1); return true;
      },
    },
  };
}
