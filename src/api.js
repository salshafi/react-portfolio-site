// api.js
// One place for every call to the portfolio API (Netlify function).

export const API = '/.netlify/functions/api';

export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  // A 200 that is not JSON means the function is not deployed on this host
  // (the site's catch-all would return index.html), so treat it as a failure.
  if (data === null) throw new Error('The server returned an unexpected reply.');
  return data;
}

// Only ever put http(s) links into an href
export const safeHref = (url) => (/^https:\/\//i.test(url || '') ? url : undefined);
