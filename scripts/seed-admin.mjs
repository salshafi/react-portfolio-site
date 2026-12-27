// seed-admin.mjs
// Creates (or resets) the one admin account. Run it on your own computer:
//
//   $env:MONGODB_URI = "your Atlas connection string"
//   node scripts/seed-admin.mjs you@example.com "A long private password" "Your Name"
//
// The password is only ever typed on the command line. Nothing is stored
// in the repo. Run `cls` afterwards so it is not left on screen.

import { MongoClient } from 'mongodb';
import { hashPassword, isEmail } from '../netlify/functions/lib/security.mjs';

const [email, password, name = 'Admin'] = process.argv.slice(2);
if (!process.env.MONGODB_URI || !isEmail(email || '') || !password || password.length < 10) {
  console.error('Usage: set MONGODB_URI, then: node scripts/seed-admin.mjs <email> <password 10+ chars> [name]');
  process.exit(1);
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || 'portfolio_site');
await db.collection('users').createIndex({ email: 1 }, { unique: true });
await db.collection('users').updateOne(
  { email: email.toLowerCase() },
  { $set: { name, role: 'admin', passwordHash: await hashPassword(password) },
    $setOnInsert: { createdAt: new Date() } },
  { upsert: true },
);
console.log(`Admin ready: ${email.toLowerCase()}`);
await client.close();
