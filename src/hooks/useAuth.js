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
  const [usernameBusy, setUsernameBusy] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [usernameNotice, setUsernameNotice] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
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
    if (signupPassword !== signupConfirmPassword) {
      setAuthError('As senhas não coincidem.');
      return { error: new Error('As senhas não coincidem.') };
    }
    if (String(signupPassword || '').length < 8) {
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

  async function setUsername(username) {
    const normalizedUsername = String(username || '').trim().toLowerCase();
    if (!supabase || !session?.user) return { error: new Error('Você precisa estar conectado.') };
    if (!/^[a-z0-9][a-z0-9._-]{2,19}$/.test(normalizedUsername)) {
      setUsernameError('Use de 3 a 20 caracteres: letras sem acento, números, ponto, hífen ou sublinhado.');
      setUsernameNotice('');
      return { error: new Error('Nome de usuário inválido.') };
    }
    if (session.user.user_metadata?.username) {
      setUsernameError('Esta conta já possui um nome de usuário.');
      setUsernameNotice('');
      return { error: new Error('Nome de usuário já definido.') };
    }
    setUsernameBusy(true);
    setUsernameError('');
    setUsernameNotice('');
    try {
      const { data, error } = await supabase.functions.invoke('set-username', {
        body: { username: normalizedUsername },
      });
      if (error || !data?.ok) {
        if (data?.code === 'USERNAME_TAKEN') setUsernameError('Este nome de usuário já está em uso. Escolha outro.');
        else if (data?.code === 'USERNAME_ALREADY_SET') setUsernameError('Esta conta já possui um nome de usuário.');
        else setUsernameError('Não foi possível definir o nome de usuário. Confira o formato e tente novamente.');
        return { error: error || new Error(data?.error || 'Falha ao definir nome de usuário.') };
      }
      const { error: refreshError } = await supabase.auth.refreshSession();
      if (refreshError) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) await supabase.auth.updateUser({ data: { ...userData.user.user_metadata, username: normalizedUsername } });
      }
      setUsernameNotice('Nome de usuário definido. Agora você também pode entrar usando esse nome.');
      return { data };
    } catch (error) {
      setUsernameError('Ocorreu um erro ao definir o nome de usuário. Tente novamente.');
      return { error };
    } finally {
      setUsernameBusy(false);
    }
  }

  async function changePassword(currentPassword, newPassword, confirmPassword) {
    if (!supabase || !session?.user?.email) return { error: new Error('Sessão inválida. Entre novamente.') };
    if (!currentPassword) { setPasswordError('Informe sua senha atual.'); setPasswordNotice(''); return { error: new Error('Senha atual obrigatória.') }; }
    if (String(newPassword || '').length < 8) { setPasswordError('A nova senha precisa ter pelo menos 8 caracteres.'); setPasswordNotice(''); return { error: new Error('Nova senha muito curta.') }; }
    if (newPassword !== confirmPassword) { setPasswordError('A nova senha e a confirmação não coincidem.'); setPasswordNotice(''); return { error: new Error('As senhas não coincidem.') }; }
    if (currentPassword === newPassword) { setPasswordError('A nova senha precisa ser diferente da senha atual.'); setPasswordNotice(''); return { error: new Error('A senha nova deve ser diferente.') }; }
    setPasswordBusy(true); setPasswordError(''); setPasswordNotice('');
    try {
      const { error: verifyError } = await supabase.auth.signInWithPassword({ email: session.user.email, password: currentPassword });
      if (verifyError) { setPasswordError('Senha atual incorreta. Confira e tente novamente.'); return { error: verifyError }; }
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) { setPasswordError(updateError.message?.toLowerCase().includes('weak') ? 'A nova senha não atende aos requisitos de segurança.' : 'Não foi possível alterar a senha. Tente novamente.'); return { error: updateError }; }
      setPasswordNotice('Senha alterada com sucesso.'); return { data: true };
    } catch (error) { setPasswordError('Ocorreu um erro ao alterar a senha. Tente novamente.'); return { error }; }
    finally { setPasswordBusy(false); }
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
    signIn, signUp, signOut, setUsername, usernameBusy, usernameError, usernameNotice,
    changePassword, passwordBusy, passwordError, passwordNotice,
  };
}
