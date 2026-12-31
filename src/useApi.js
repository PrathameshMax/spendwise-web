import { useEffect, useState } from 'react';
import { get } from './gateway';

// Loads one GET path and tracks its state; reload() fetches it again.
export default function useApi(path) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, data: null, error: null });
    get(path)
      .then((data) => {
        if (!cancelled) setState({ loading: false, data, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ loading: false, data: null, error });
      });
    return () => {
      cancelled = true;
    };
  }, [path, attempt]);

  return { ...state, reload: () => setAttempt((n) => n + 1) };
}
