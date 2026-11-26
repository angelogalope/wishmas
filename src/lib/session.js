import { supabase } from './supabase';

let pendingSignIn = null;

/**
 * Returns the current Supabase session, creating an anonymous guest session
 * when the visitor has none. Concurrent callers share one sign-in request.
 */
export async function ensureSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) return data.session;

  if (!pendingSignIn) {
    pendingSignIn = supabase.auth.signInAnonymously().finally(() => {
      pendingSignIn = null;
    });
  }

  const { data: signIn, error: signInError } = await pendingSignIn;
  if (signInError) throw signInError;
  return signIn.session;
}
