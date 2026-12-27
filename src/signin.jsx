// signin.jsx
// Sign in or create an account. New accounts are always the "user" role;
// the admin account is created separately by the site owner.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './auth/useAuth';

export default function SignIn() {
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('signin'); // signin | signup
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const who = mode === 'signin'
        ? await signIn(form.email, form.password)
        : await signUp(form.name, form.email, form.password);
      navigate(who.role === 'admin' ? '/admin' : '/contact');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <>
        <h2 className="page-title">You are signed in</h2>
        <p className="page-lead">
          Signed in as {user.name} ({user.role}).{' '}
          {user.role === 'admin' ? <Link to="/admin" className="text-link">Open admin →</Link> : <Link to="/contact" className="text-link">Leave feedback →</Link>}
        </p>
      </>
    );
  }

  return (
    <>
      <h2 className="page-title">{mode === 'signin' ? 'Sign in' : 'Create an account'}</h2>
      <p className="page-lead">
        Accounts let you leave feedback on the Contact page. The site owner signs in here to manage projects.
      </p>

      <form className="card auth-form" onSubmit={submit} noValidate>
        {error && <p className="form-error-box" role="alert">{error}</p>}

        {mode === 'signup' && (
          <div className="form-field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" autoComplete="name" value={form.name} onChange={change} />
          </div>
        )}
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={change} />
        </div>
        <div className="form-field">
          <label htmlFor="password">Password {mode === 'signup' && <span className="muted small">(10+ characters)</span>}</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={change}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
        <button
          type="button"
          className="text-link as-button"
          onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }}
        >
          {mode === 'signin' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </form>
    </>
  );
}
