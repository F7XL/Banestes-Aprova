import { useEffect, useState } from 'react';

/** Keeps Supabase session and password-login state outside the application shell. */
export function canApplyInitialSession(active, authEventReceived) {
  return active && !authEventReceived;
}
export function useAuth(supabase, onInitError) {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!supabase) {
      onInitError('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.');
      return undefined;
    }

    let active = true;
    let authEventReceived = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventReceived = true;
      if (active) setSession(nextSession);
    });

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!canApplyInitialSession(active, authEventReceived)) return;
        if (error) onInitError('Não foi possível recuperar a sessão: ' + error.message);
        setSession(data?.session || null);
      })
      .catch((error) => {
        if (canApplyInitialSession(active, authEventReceived)) {
          onInitError('Falha ao recuperar a sessão: ' + (error?.message || 'erro inesperado'));
        }
      });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, onInitError]);

  async function signIn(event) {
    event.preventDefault();
    if (!supabase) return;

    setAuthBusy(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    } catch (error) {
      setAuthError(error?.message || 'Não foi possível entrar. Tente novamente.');
    } finally {
      setAuthBusy(false);
    }
  }

  function signOut() {
    return supabase?.auth.signOut();
  }

  return {
    session,
    email,
    setEmail,
    password,
    setPassword,
    authBusy,
    authError,
    signIn,
    signOut,
  };
}
