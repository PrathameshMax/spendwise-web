import { createContext, useContext, useEffect, useState } from 'react';
import { fetchSessionUser, GatewayUnreachableError } from './gateway';

// One GET /bff/user per page load; every component reads the answer from here.
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [attempt, setAttempt] = useState(0);
  const [session, setSession] = useState({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setSession({ kind: 'loading' });
    fetchSessionUser()
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setSession({ kind: 'signed-in', user: result.body, check: result });
        } else if (result.status === 401) {
          setSession({ kind: 'signed-out', check: result });
        } else {
          setSession({ kind: 'gateway-error', check: result });
        }
      })
      .catch((error) => {
        if (cancelled) return;
        if (error instanceof GatewayUnreachableError) {
          setSession({ kind: 'unreachable', url: error.url });
        } else {
          setSession({ kind: 'client-error', message: error.message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => setAttempt((n) => n + 1);

  return <SessionContext.Provider value={{ ...session, retry }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
