# Desenvolvimento local

Guia para subir a TRILORA a partir do repositório `Banestes-Aprova`.

## Pré-requisitos

- **Node.js 26** (versão declarada em `.nvmrc`, `package.json` e usada pelo workflow de validação)
- npm
- URL e chave publicável de um projeto Supabase já configurado (Auth, Postgres, Storage e Edge Functions)

O app **não** sobe um Supabase local a partir deste repositório. Não há `supabase/config.toml` versionado. O frontend aponta para o projeto cujas variáveis você colocar em `.env.local`.

## Variáveis públicas

Copie o exemplo:

```bash
cp .env.example .env.local
```

`.env.example` contém:

```
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publicavel
```

| Variável | Onde entra | Observação |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Vite / navegador | URL do projeto |
| `VITE_SUPABASE_ANON_KEY` | Vite / navegador | Chave publicável. Pode ir no cliente. |

Ficam só no servidor, fora do `.env.local` do Vite:

- `SUPABASE_SERVICE_ROLE_KEY` — Edge Functions
- `TAVILY_API_KEY` — secret da função `trilora-research`

Sem as duas variáveis `VITE_*`, `src/App.jsx` não cria o cliente e a tela de login informa: `Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.`

O Vite carrega `.env.local` automaticamente. Reinicie `npm run dev` depois de alterar o arquivo.

## Comandos

```bash
npm install
npm run dev
```

O servidor de desenvolvimento do Vite informa a URL local (em geral `http://localhost:5173`).

Outros scripts de `package.json`:

```bash
npm test
npm run lint
npm run build
npm run preview
```

| Script | Efeito |
| --- | --- |
| `npm test` | `node --test` |
| `npm run lint` | ESLint |
| `npm run build` | executa `npm test` e depois `vite build` |
| `npm run preview` | serve a pasta `dist` gerada pelo build |

`npm run build` falha se qualquer teste falhar.

## Conferência depois de `npm run dev`

1. A landing mostra a marca TRILORA e o percurso Banestes 2026.
2. É possível abrir o cadastro e o login (e-mail ou nome de usuário).
3. Depois do login, Disciplinas lista `subjects` e `topics` publicados.
4. Marcar um tópico como estudado atualiza a tela e, com rede, grava `topic_progress`.
5. Um material com arquivo pede URL assinada do bucket privado `private-study-materials`.
6. Configurações permite definir nome de usuário em contas antigas.
7. Simulado, caderno de erros, Pomodoro e evolução devem ser validados com uma conta de teste dedicada.

**Não use a conta pessoal para testes que criem progresso, tentativas ou sessões.** Para testes autenticados com gravação, use somente uma conta de teste autorizada e confira os dados gerados antes/depois. Não finalize um simulado real nem marque tópicos de estudo durante validação.

## Edge Functions

As funções versionadas estão em:

- `supabase/functions/username-login/index.ts`
- `supabase/functions/set-username/index.ts`
- `supabase/functions/trilora-research/index.ts`

A função `set-username` foi trazida para o Git a partir da versão ativa consultada no Supabase. O código versionado ainda deve ser comparado com o remoto antes de qualquer deploy.

Login por nome de usuário depende de `username-login` publicada no mesmo projeto. Definir nome de usuário em Configurações depende de `set-username` publicada no projeto.

## Migrations

O histórico remoto e os arquivos versionados não estão totalmente reconciliados. Consulte [SUPABASE-OPERATIONS.md](SUPABASE-OPERATIONS.md) antes de aplicar migrations ou preparar outro ambiente.

Não execute `supabase db push` contra produção até que a divergência esteja resolvida.

## Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| Pedido para configurar as variáveis | `.env.local` existe, nomes `VITE_*` corretos, servidor reiniciado |
| Login por e-mail falha | usuário existe no Auth do projeto apontado pelas variáveis |
| Login por nome de usuário falha | `username-login` publicada; `profiles.username` preenchido |
| Definir username falha | `set-username` publicada; perfil sem username; JWT válido |
| Disciplinas vazias | projeto correto; linhas com `is_published = true` |
| Arquivo da biblioteca não abre | `storage_path` válido; sessão autenticada; bucket privado acessível pelas policies |
