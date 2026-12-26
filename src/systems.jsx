// systems.jsx
// One page that links every deployed project and can check whether each one
// is reachable right now. My apps run on free hosting that sleeps when idle,
// so the check is a button, not automatic: it should not wake every server
// each time someone opens this page.

import { useState } from 'react';

const systems = [
  { name: 'FindIt (web)', kind: 'React on Netlify', url: 'https://findit-group10.netlify.app' },
  { name: 'FindIt (API)', kind: 'Express on Render', url: 'https://findit-api-group10.onrender.com/api/health' },
  { name: 'Welcome Compass', kind: 'React + Express on Render', url: 'https://welcome-compass.onrender.com' },
  { name: 'Portfolio App (web)', kind: 'React on Netlify', url: 'https://comp229-a3-portfoli.netlify.app' },
  { name: 'Portfolio App (API)', kind: 'Express on Render', url: 'https://comp229-assignment3-portfoli.onrender.com' },
  { name: 'GradeTracker (web)', kind: 'JavaScript on Netlify', url: 'https://salshafi-gradetracker.netlify.app' },
  { name: 'GradeTracker (API)', kind: 'ASP.NET Core in Docker on Render', url: 'https://gradetrackerapi.onrender.com/api/grades' },
];

// no-cors: the browser cannot read the reply, but a reply at all means the
// server answered. A timeout usually means a free server is still waking up.
async function ping(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 70_000);
  try {
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
    return 'online';
  } catch {
    return 'down';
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
