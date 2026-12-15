import { useEffect, useRef, useState } from 'react';

/** Keeps Supabase session and password-login state outside the application shell. */
export function canApplyInitialSession(active, authEventReceived) {
  return active && !authEventReceived;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useAuth(supabase, onInitError) {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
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
    if (!supabase || signingIn.current) return;

    signingIn.current = true;
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const identifier = email.trim();
      if (EMAIL_PATTERN.test(identifier)) {
        const { error } = await supabase.auth.signInWithPassword({ email: identifier, password });
        if (error) setAuthError('Não foi possível entrar. Confira suas credenciais.');
      } else {
        const { data, error } = await supabase.functions.invoke('username-login', {
          body: { username: identifier, password },
        });
        if (error || !data?.session?.access_token || !data?.session?.refresh_token) {
          setAuthError('Não foi possível entrar. Confira suas credenciais.');
        } else {
          const { error: sessionError } = await supabase.auth.setSession(data.session);
          if (sessionError) setAuthError('Não foi possível iniciar sua sessão. Tente novamente.');
        }
      }
    } catch {
      setAuthError('Não foi possível entrar. Confira suas credenciais e tente novamente.');
    } finally {
      signingIn.current = false;
      setAuthBusy(false);
    }
  }

  async function signUp(event, { displayName, username, signupEmail, signupPassword, signupConfirmPassword }) {
    event.preventDefault();
    if (!supabase || signingIn.current) return { error: new Error('Autenticação indisponível.') };

    const normalizedUsername = String(username || '').trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,19}$/.test(normalizedUsername)) {
      setAuthError('Use de 3 a 20 caracteres: letras sem acento, números, ponto, hífen ou sublinhado.');
      return { error: new Error('Nome de usuário inválido.') };
    }
    if (String(displayName || '').trim().length < 2) {
      setAuthError('Informe seu nome completo.');
      return { error: new Error('Nome inválido.') };
    }
    if (signupPassword !== signupConfirmPassword) {\n      setAuthError('As senhas não coincidem.');\n      return { error: new Error('As senhas não coincidem.') };\n    }\n    if (String(signupPassword || '').length < 8) {
      setAuthError('A senha precisa ter pelo menos 8 caracteres.');
      return { error: new Error('Senha muito curta.') };
    }

    signingIn.current = true;
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const { data, error } = await supabase.auth.signUp({
        email: String(signupEmail || '').trim().toLowerCase(),
        password: signupPassword,
        options: {
          data: {
            display_name: String(displayName).trim(),
            username: normalizedUsername,
          },
        },
      });
      if (error) {
        const message = error.message || '';
        if (/duplicate key|unique constraint|username/i.test(message)) {
          setAuthError('Este nome de usuário já está em uso. Escolha outro.');
        } else {
          setAuthError('Não foi possível criar a conta. Confira os dados e tente novamente.');
        }
        return { error };
      }
      if (data?.session) {
        setAuthNotice('Conta criada. Você já pode começar a estudar.');
      } else {
        setAuthNotice('Cadastro iniciado. Confirme seu e-mail pelo link enviado para concluir a criação da conta.');
      }
      return { data };
    } catch (error) {
      setAuthError('Não foi possível criar a conta. Tente novamente.');
      return { error };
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
    session, email, setEmail, password, setPassword, authBusy, authError, authNotice,
    signIn, signUp, signOut,
  };
}
