// admin.jsx
// Admin dashboard (admin role only): manage projects, moderate feedback,
// save resumes for the chat, see who signed up. The server checks the role on every request too; this
// page only hides what you are not allowed to use.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './auth/useAuth';
import { FIELDS, projects as builtIn } from './projectsData';
import AdminResumes from './adminResumes';

const blank = {
  id: '', title: '', summary: '', tech: '', repo: '', live: '', image: '', note: '',
  fields: ['Full-stack'], status: 'live', featured: false, order: 100,
};

const toForm = (p) => ({ ...blank, ...p, tech: (p.tech || []).join(', '), repo: p.repo || '', live: p.live || '' });
const toPayload = (f) => ({
  ...f,
  tech: f.tech.split(',').map((t) => t.trim()).filter(Boolean),
  order: Number(f.order) || 100,
});

export default function Admin() {
  const { user, isAdmin, authRequest } = useAuth();
  const [projects, setProjects] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [tick, setTick] = useState(0); // bump to reload everything

  useEffect(() => {
    if (!isAdmin) return undefined;
    let cancelled = false;
    Promise.all([authRequest('/projects'), authRequest('/feedback?all=1'), authRequest('/users')])
      .then(([p, f, u]) => {
        if (cancelled) return;
        setProjects(p); setFeedback(f); setUsers(u);
      })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [isAdmin, authRequest, tick]);

  async function run(action, done) {
    setError(''); setMessage('');
    try {
      await action();
      setMessage(done);
      setTick((t) => t + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return (
      <>
        <h2 className="page-title">Admin</h2>
        <p className="page-lead">Please <Link to="/signin" className="text-link">sign in</Link> first.</p>
      </>
    );
  }
  if (!isAdmin) {
    return (
      <>
        <h2 className="page-title">Admin</h2>
        <p className="page-lead">This page is for the site owner. Your account is a regular user account.</p>
      </>
    );
  }

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };
  const toggleField = (field) =>
    setForm((f) => ({
      ...f,
      fields: f.fields.includes(field) ? f.fields.filter((x) => x !== field) : [...f.fields, field],
    }));

  const save = (e) => {
    e.preventDefault();
    const payload = toPayload(form);
    run(
      () => editing
        ? authRequest(`/projects/${form.id}`, { method: 'PUT', body: payload })
        : authRequest('/projects', { method: 'POST', body: payload }),
      editing ? 'Project updated.' : 'Project added.',
    ).then(() => { setForm(blank); setEditing(false); });
  };

  return (
    <>
      <h2 className="page-title">Admin</h2>
      <p className="page-lead">Signed in as {user.name}. Changes here update the public Projects page.</p>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error-box" role="alert">{error}</p>}

      <section className="section">
        <h3 className="section-title">Projects ({projects.length})</h3>
        {projects.length === 0 && (
          <div className="card">
            <p>The database has no projects yet, so visitors see the built-in list. Import it once to start editing it here.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => run(() => authRequest('/projects/seed', { method: 'POST', body: { projects: builtIn } }), 'Built-in projects imported.')}
            >
              Import {builtIn.length} built-in projects
            </button>
          </div>
        )}
        <div className="admin-list">
          {projects.map((p) => (
            <div key={p.id} className="card admin-row">
              <div>
                <strong>{p.title}</strong>
                <span className="muted small"> · {p.id} · {(p.fields || []).join(', ')} · {p.status}</span>
              </div>
              <div className="btn-row">
                <button type="button" className="btn btn-ghost" onClick={() => { setForm(toForm(p)); setEditing(true); window.scrollTo(0, document.body.scrollHeight); }}>Edit</button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => window.confirm(`Delete "${p.title}"?`) && run(() => authRequest(`/projects/${p.id}`, { method: 'DELETE' }), 'Project deleted.')}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <form className="card auth-form" onSubmit={save} noValidate>
          <h4>{editing ? `Edit ${form.id}` : 'Add a project'}</h4>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="p-id">Id (letters, numbers, dashes)</label>
              <input id="p-id" name="id" value={form.id} onChange={change} disabled={editing} />
            </div>
            <div className="form-field">
              <label htmlFor="p-title">Title</label>
              <input id="p-title" name="title" value={form.title} onChange={change} />
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="p-summary">Summary</label>
            <textarea id="p-summary" name="summary" rows="4" value={form.summary} onChange={change} />
          </div>
          <div className="form-field">
            <label htmlFor="p-tech">Tech (comma separated)</label>
            <input id="p-tech" name="tech" value={form.tech} onChange={change} />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="p-repo">GitHub link (https)</label>
              <input id="p-repo" name="repo" value={form.repo} onChange={change} />
            </div>
            <div className="form-field">
              <label htmlFor="p-live">Live demo link (https)</label>
              <input id="p-live" name="live" value={form.live} onChange={change} />
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="p-image">Screenshot (site path like /project-findit.png, or an https link)</label>
            <input id="p-image" name="image" value={form.image} onChange={change} />
          </div>
          <div className="form-field">
            <label htmlFor="p-note">Note (optional, e.g. your role)</label>
            <input id="p-note" name="note" value={form.note} onChange={change} />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="p-status">Status</label>
              <select id="p-status" name="status" value={form.status} onChange={change}>
                <option value="live">Live</option>
                <option value="in-progress">In progress</option>
                <option value="archived">Archived (hidden)</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="p-order">Order (lower shows first)</label>
              <input id="p-order" name="order" type="number" value={form.order} onChange={change} />
            </div>
          </div>
          <fieldset className="check-group">
            <legend>Fields</legend>
            {FIELDS.map((f) => (
              <label key={f}><input type="checkbox" checked={form.fields.includes(f)} onChange={() => toggleField(f)} /> {f}</label>
            ))}
            <label><input type="checkbox" name="featured" checked={form.featured} onChange={change} /> Featured on Home</label>
          </fieldset>
          <div className="btn-row">
            <button type="submit" className="btn btn-primary">{editing ? 'Save changes' : 'Add project'}</button>
            {editing && <button type="button" className="btn btn-ghost" onClick={() => { setForm(blank); setEditing(false); }}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="section">
        <h3 className="section-title">Feedback ({feedback.length})</h3>
        {feedback.length === 0 && <p className="muted">No feedback yet.</p>}
        <div className="admin-list">
          {feedback.map((f) => (
            <div key={f._id} className="card admin-row">
              <div>
                <p>{f.message}</p>
                <span className="muted small">{f.name} · {f.approved ? 'Shown on site' : 'Waiting for approval'}</span>
              </div>
              <div className="btn-row">
                <button type="button" className="btn btn-ghost" onClick={() => run(() => authRequest(`/feedback/${f._id}`, { method: 'PATCH', body: { approved: !f.approved } }), f.approved ? 'Hidden.' : 'Approved.')}>
                  {f.approved ? 'Hide' : 'Approve'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => run(() => authRequest(`/feedback/${f._id}`, { method: 'DELETE' }), 'Deleted.')}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <AdminResumes authRequest={authRequest} />

      <section className="section">
        <h3 className="section-title">Accounts ({users.length})</h3>
        <div className="admin-list">
          {users.map((u) => (
            <div key={u._id} className="card admin-row">
              <span>{u.name} · {u.email}</span>
              <span className="badge">{u.role}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
