# Supabase Auth — leaked password protection

O diagnóstico do projeto conectado registra `auth_leaked_password_protection` como aviso de segurança.

## Situação verificada em 26/12/2026

- Organização Supabase: `thjxkftqgjjlzarsexsb`.
- Plano confirmado: **Free** (`tier_free`).
- A proteção contra senhas vazadas via HaveIBeenPwned é disponibilizada pelo Supabase nos planos Pro e superiores.
- Portanto, o controle **não pode ser ativado no plano atual**.
- Nenhum upgrade foi iniciado ou contratado. Não realizar upgrade pago sem autorização específica do proprietário.

## Como ativar se o plano for alterado no futuro

1. Abrir **Supabase Dashboard → Authentication → Sign In / Providers → Email**.
2. Habilitar **Prevent use of leaked passwords**.
3. Salvar a configuração.
4. Executar novamente o Security Advisor e confirmar que `auth_leaked_password_protection` deixou de aparecer.

## Mitigações disponíveis no plano atual

No plano Free, manter:
- comprimento mínimo de senha de pelo menos 8 caracteres;
- requisitos de complexidade de senha adequados;
- limitação de tentativas de login, já implementada para login por nome de usuário.

Essas medidas reduzem riscos, mas **não substituem** a verificação de senhas comprometidas por HaveIBeenPwned.

## Limite operacional

As ferramentas conectadas ao projeto não oferecem uma operação de escrita para a configuração de Auth. A alteração exige o Dashboard e, neste projeto, também depende de mudança para um plano que disponibilize o recurso.
