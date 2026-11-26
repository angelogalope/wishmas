import { createContext, useContext, useEffect, useState } from 'react';
import { ensureSession } from '../lib/session';
import { supabase } from '../lib/supabase';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [state, setState] = useState({ session: null, ready: false, error: null });

  useEffect(() => {
    let active = true;

    ensureSession()
      .then((session) => {
        if (active) setState({ session, ready: true, error: null });
      })
      .catch((error) => {
        if (active) setState({ session: null, ready: true, error });
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && session) setState((current) => ({ ...current, session }));
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}

/** @returns {{ session: import('@supabase/supabase-js').Session | null, ready: boolean, error: Error | null }} */
export function useSupabaseSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSupabaseSession must be used inside a SessionProvider');
  }
  return context;
}
