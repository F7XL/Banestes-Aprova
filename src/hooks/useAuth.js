import { useEffect, useRef, useState } from 'react';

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
  const signingIn = useRef(false);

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

    if (signingIn.current) return;
    signingIn.current = true;
    setAuthBusy(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    } catch (error) {
      setAuthError(error?.message || 'Não foi possível entrar. Tente novamente.');
    } finally {
      signingIn.current = false;
      setAuthBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return { error: new Error('Serviço de autenticação indisponível.') };
    setAuthError('');
    try {
      const result = await supabase.auth.signOut();
      if (result.error) setAuthError('Não foi possível encerrar a sessão: ' + result.error.message);
      return result;
    } catch (error) {
      setAuthError('Falha ao encerrar a sessão: ' + (error?.message || 'erro inesperado'));
      return { error };
    }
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
