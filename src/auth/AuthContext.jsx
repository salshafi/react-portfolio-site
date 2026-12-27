// AuthContext.jsx
// Holds the signed-in user and token for the whole app. The token is kept in
// localStorage so a refresh does not sign you out. It expires after 1 day.

import { useCallback, useMemo, useState } from 'react';
import { request } from '../api';
import { AuthContext } from './authContext';

const KEY = 'portfolio-auth';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    return saved?.token && saved?.user ? saved : { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(load);

  const save = useCallback((next) => {
    setSession(next);
    try {
      if (next.token) localStorage.setItem(KEY, JSON.stringify(next));
      else localStorage.removeItem(KEY);
    } catch {
      /* storage can be blocked; the session then lasts until refresh */
    }
  }, []);

  const signIn = useCallback(async (email, password) => {
    const data = await request('/auth/signin', { method: 'POST', body: { email, password } });
    save({ token: data.token, user: data.user });
    return data.user;
  }, [save]);

  const signUp = useCallback(async (name, email, password) => {
    const data = await request('/auth/signup', { method: 'POST', body: { name, email, password } });
    save({ token: data.token, user: data.user });
    return data.user;
  }, [save]);

  const signOut = useCallback(() => save({ token: null, user: null }), [save]);

  // Calls the API with the token; an expired or invalid token signs the user out
  const authRequest = useCallback(async (path, options = {}) => {
    try {
      return await request(path, { ...options, token: session.token });
    } catch (err) {
      if (err.status === 401) signOut();
      throw err;
    }
  }, [session.token, signOut]);

  const value = useMemo(
    () => ({ ...session, isAdmin: session.user?.role === 'admin', signIn, signUp, signOut, authRequest }),
    [session, signIn, signUp, signOut, authRequest],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

