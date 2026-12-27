// Feedback.jsx
// Visitor feedback with roles: anyone can read approved notes, signed-in
// users can write one, and the admin approves it before it appears.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../src/api';
import { useAuth } from '../src/auth/useAuth';

export default function Feedback() {
  const { user, authRequest } = useAuth();
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    request('/feedback').then((rows) => setItems(Array.isArray(rows) ? rows : [])).catch(() => setItems([]));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    try {
      await authRequest('/feedback', { method: 'POST', body: { message: text } });
      setText('');
      setStatus({ type: 'ok', text: 'Thank you! Your note will appear once it has been approved.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <section className="section">
      <h3 className="section-title">Feedback</h3>
      {items.length > 0 && (
        <div className="grid grid-2">
          {items.map((f) => (
            <blockquote key={f._id} className="card quote">
              <p>“{f.message}”</p>
              <footer className="muted small">{f.name}</footer>
            </blockquote>
          ))}
        </div>
      )}

      {user ? (
        <form className="card auth-form" onSubmit={submit} noValidate>
          {status.text && (
            <p className={status.type === 'ok' ? 'form-success' : 'form-error-box'} role="status">{status.text}</p>
          )}
          <div className="form-field">
            <label htmlFor="fb">Leave a short note about the site or my projects</label>
            <textarea id="fb" rows="3" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={text.trim().length < 5}>Send feedback</button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/signin" className="text-link">Sign in or create an account</Link> to leave feedback.
        </p>
      )}
    </section>
  );
}
