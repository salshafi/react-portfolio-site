// adminResumes.jsx
// Admin section: paste a resume, preview exactly what the chat will be
// allowed to see (private details are removed), then save it. Every saved
// resume stays in the history and the chat reads all of them.

import { useCallback, useEffect, useState } from 'react';

const MAX = 12000;
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-CA') : '');

export default function AdminResumes({ authRequest }) {
  const [list, setList] = useState([]);
  const [label, setLabel] = useState('');
  const [text, setText] = useState('');
  const [preview, setPreview] = useState(null); // { text, removed }
  const [open, setOpen] = useState('');
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    authRequest('/resumes').then(setList).catch((err) => setProblem(err.message));
  }, [authRequest]);
  useEffect(load, [load]);

  async function run(action, done) {
    setProblem(''); setNote(''); setBusy(true);
    try {
      await action();
      if (done) setNote(done);
    } catch (err) {
      setProblem(err.message);
    } finally {
      setBusy(false);
    }
  }

  const doPreview = () => run(async () => {
    setPreview(await authRequest('/resumes/preview', { method: 'POST', body: { text } }));
  });

  const doSave = () => run(async () => {
    await authRequest('/resumes', { method: 'POST', body: { label, text } });
    setText(''); setLabel(''); setPreview(null);
    load();
  }, 'Saved. The chat reads it within a minute.');

  const doDelete = (r) => {
    if (!window.confirm(`Delete "${r.label}"? The chat will stop using it.`)) return;
    run(async () => { await authRequest(`/resumes/${r._id}`, { method: 'DELETE' }); load(); }, 'Deleted.');
  };

  return (
    <section className="section">
      <h3 className="section-title">Resumes the chat reads ({list.length})</h3>
      <p className="muted small">
        The chat answers questions about your jobs and education only from the resumes saved here.
        Phone numbers, addresses, email, postal codes, birth dates, ID numbers and references are
        removed before saving. Paste plain text copied from your resume.
      </p>
      {note && <p className="form-success" role="status">{note}</p>}
      {problem && <p className="form-error-box" role="alert">{problem}</p>}

      <div className="card auth-form">
        <div className="form-field">
          <label htmlFor="r-label">Name for this version (optional)</label>
          <input id="r-label" value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder="Example: Co-op resume, Dec 2026" />
        </div>
        <div className="form-field">
          <label htmlFor="r-text">Resume text</label>
          <textarea id="r-text" rows="12" maxLength={MAX} value={text}
            onChange={(e) => { setText(e.target.value); setPreview(null); }} />
          <span className="muted small">{text.length} / {MAX} characters</span>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn-ghost" disabled={busy || text.trim().length < 50} onClick={doPreview}>
            Preview what the chat will see
          </button>
          <button type="button" className="btn btn-primary" disabled={busy || !preview} onClick={doSave}>
            Save to chat
          </button>
        </div>
        {preview && (
          <div className="resume-preview-box">
            <p className="small">
              {preview.removed.length
                ? <>Removed automatically: <strong>{preview.removed.join(', ')}</strong>.</>
                : 'Nothing needed removing.'}
              {' '}Check the text below. If something private is still there, edit your paste and preview again.
            </p>
            <pre className="resume-preview">{preview.text}</pre>
          </div>
        )}
      </div>

      <h4>History</h4>
      {list.length === 0 && <p className="muted">No resumes saved yet, so the chat has no work history to share.</p>}
      <div className="admin-list">
        {list.map((r) => (
          <div key={r._id} className="card">
            <div className="admin-row">
              <div>
                <strong>{r.label}</strong>
                <span className="muted small"> · saved {fmt(r.createdAt)} · {r.text.length} characters</span>
              </div>
              <div className="btn-row">
                <button type="button" className="btn btn-ghost" onClick={() => setOpen(open === r._id ? '' : r._id)}>
                  {open === r._id ? 'Hide' : 'View'}
                </button>
                <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => doDelete(r)}>Delete</button>
              </div>
            </div>
            {open === r._id && <pre className="resume-preview">{r.text}</pre>}
          </div>
        ))}
      </div>
    </section>
  );
}
