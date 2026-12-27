// api.mjs
// Netlify function entry for the portfolio API: /.netlify/functions/api/...
// Secrets (MONGODB_URI, JWT_SECRET) live only in Netlify's environment
// variables, never in the repo. Logic is in lib/router.mjs so it can be
// tested without a database.

import { createApi } from './lib/router.mjs';
import { mongoStore } from './lib/store.mjs';

let handler;

export default async (req) => {
  try {
    handler ||= createApi({ store: mongoStore(), secret: process.env.JWT_SECRET || '' });
  } catch (err) {
    console.error('API not configured:', err.message);
    return new Response(JSON.stringify({ error: 'The accounts service is not configured yet.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return handler(req);
};
