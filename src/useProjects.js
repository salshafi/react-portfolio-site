// useProjects.js
// Shows the built-in list immediately, then swaps in the admin-managed list
// from the database when there is one. If the API is down or the database is
// empty, visitors still see the built-in list, never an empty page.

import { useEffect, useState } from 'react';
import { request } from './api';
import { projects as builtIn } from './projectsData';

export function useProjects() {
  const [projects, setProjects] = useState(builtIn);
  const [source, setSource] = useState('built-in');

  useEffect(() => {
    let cancelled = false;
    request('/projects')
      .then((rows) => {
        if (!cancelled && Array.isArray(rows) && rows.length > 0) {
          setProjects(rows);
          setSource('database');
        }
      })
      .catch(() => {
        /* keep the built-in list */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { projects, source };
}
