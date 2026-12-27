// systems.jsx
// One page that links every deployed project and can check whether each one
// is reachable right now. My apps run on free hosting that sleeps when idle,
// so the check is a button, not automatic: it should not wake every server
// each time someone opens this page.

import { useState } from 'react';
import { API } from './api.js';
import { systems } from './systemsData.js';


// First try straight from the browser with no-cors: the browser cannot read
// the reply, but any reply means the server answered. Some servers send
// "Cross-Origin-Resource-Policy: same-origin" (Express with helmet does by
// default), which makes the browser refuse that request even though the
// server is up. So if it fails, ask the portfolio's own server to check.
// A timeout usually means a free server is still waking up.
async function ping(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 70_000);
  try {
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
    return 'online';
  } catch {
    try {
      const res = await fetch(`${API}/ping?url=${encodeURIComponent(url)}`, { cache: 'no-store', signal: ctrl.signal });
      const data = await res.json();
      return data.online ? 'online' : 'down';
    } catch {
      return 'down';
    }
  } finally {
    clearTimeout(timer);
  }
}

export default function Systems() {
  const [state, setState] = useState({});
  const [running, setRunning] = useState(false);

  async function checkAll() {
    setRunning(true);
    setState(Object.fromEntries(systems.map((s) => [s.url, 'checking'])));
    await Promise.all(
      systems.map(async (s) => {
        const result = await ping(s.url);
        setState((prev) => ({ ...prev, [s.url]: result }));
      }),
    );
    setRunning(false);
  }

  const label = { checking: 'Checking…', online: 'Online', down: 'No answer yet' };

  return (
    <>
      <h2 className="page-title">Live systems</h2>
      <p className="page-lead">
        Every project I have deployed, in one place. These run on free hosting that sleeps when idle, so the
        first check can take up to a minute while a server wakes up.
      </p>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={checkAll} disabled={running}>
          {running ? 'Checking…' : 'Check all systems'}
        </button>
      </div>

      <div className="grid grid-2 systems-grid">
        {systems.map((s) => (
          <article key={s.url} className="card system-card">
            <div>
              <h4>{s.name}</h4>
              <p className="muted small">{s.kind}</p>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-link">Open →</a>
            </div>
            {state[s.url] && <span className={`status status-${state[s.url]}`}>{label[state[s.url]]}</span>}
          </article>
        ))}
      </div>
      <p className="muted small">
        “No answer yet” is not always an outage. Try again in a minute, or open the link to wake the server.
      </p>
    </>
  );
}
