// project.jsx
// Projects page: real, verifiable work. Filter by field; every card links to
// the public code, and to a working demo when there is one.

import { useMemo, useState } from 'react';
import { safeHref } from './api';
import { FIELDS } from './projectsData';
import { useProjects } from './useProjects';

export default function Project() {
  const { projects } = useProjects();
  const [field, setField] = useState('All');

  const shown = useMemo(
    () => projects.filter((p) => p.status !== 'archived' && (field === 'All' || (p.fields || []).includes(field))),
    [projects, field],
  );

  return (
    <>
      <h2 className="page-title">Projects</h2>
      <p className="page-lead">
        Real work you can check: public repos link straight to the code, and live demos open the running app.
        Free servers sleep, so a first load can take about a minute.
      </p>

      <div className="filter-row" role="group" aria-label="Filter projects by field">
        {['All', ...FIELDS].map((f) => (
          <button
            key={f}
            type="button"
            className={f === field ? 'filter active' : 'filter'}
            aria-pressed={f === field}
            onClick={() => setField(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-2">
        {shown.map((p) => (
          <article key={p.id} className="card project-card">
            {p.image ? (
              <img className="project-img" src={p.image} alt={`${p.title} screenshot`} loading="lazy" />
            ) : (
              <div className="project-thumb" aria-hidden="true">{p.thumb || p.title.slice(0, 2).toUpperCase()}</div>
            )}
            <h4>
              {p.title}
              {p.status === 'in-progress' && <span className="badge">In progress</span>}
            </h4>
            {p.note && /^team project/i.test(p.note) && <p className="role-line">{p.note}</p>}
            <p>{p.summary}</p>
            {p.note && !/^team project/i.test(p.note) && <p className="muted small">{p.note}</p>}
            <ul className="chips">
              {(p.tech || []).map((t) => <li key={t}>{t}</li>)}
            </ul>
            <div className="link-row">
              {safeHref(p.live) && (
                <a href={p.live} target="_blank" rel="noopener noreferrer" className="text-link">
                  Live demo →
                </a>
              )}
              {safeHref(p.repo) && (
                <a href={p.repo} target="_blank" rel="noopener noreferrer" className="text-link">
                  GitHub →
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      {shown.length === 0 && <p className="muted">No projects in this field yet.</p>}
    </>
  );
}
