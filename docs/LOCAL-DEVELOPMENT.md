# Desenvolvimento local

Guia para subir a TRILORA a partir do repositório `Banestes-Aprova`.

## Pré-requisitos

- Node.js 22 (versão usada em `.github/workflows/validate.yml`)
- npm
- URL e chave anônima de um projeto Supabase já configurado (Auth, Postgres, Storage e Edge Functions)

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
| `VITE_SUPABASE_ANON_KEY` | Vite / navegador | Chave publicável (anon). Pode ir no cliente. |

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
npm run build
npm run preview
```

| Script | Efeito |
| --- | --- |
| `npm test` | `node --test` |
| `npm run build` | executa `npm test` e depois `vite build` |
| `npm run preview` | serve a pasta `dist` gerada pelo build |

`npm run build` falha se qualquer teste falhar.

## Conferência rápida depois de `npm run dev`

1. A landing mostra a marca TRILORA e o percurso Banestes 2026.
2. É possível abrir o cadastro e o login (e-mail ou nome de usuário).
3. Depois do login, Disciplinas lista `subjects` e `topics` publicados.
4. Marcar um tópico como estudado atualiza a tela e, com rede, grava `topic_progress`.
5. Um material com arquivo pede URL assinada do bucket `private-study-materials`.

Login por nome de usuário depende da Edge Function `username-login` publicada no mesmo projeto. Definir nome de usuário em Configurações depende de `set-username` publicada no projeto, mesmo sem o código dessa função neste Git.

## Migrations

Os arquivos em `supabase/migrations/` documentam alterações já aplicadas ou a aplicar no banco remoto. Aplicá-las exige a CLI ou o painel do Supabase. Este guia de frontend não aplica migrations sozinho.

Lista e limites: [SUPABASE-OPERATIONS.md](SUPABASE-OPERATIONS.md).

## Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| Pedido para configurar as variáveis | `.env.local` existe, nomes `VITE_*` corretos, servidor reiniciado |
| Login por e-mail falha | usuário existe no Auth do projeto apontado pelas variáveis |
| Login por nome de usuário falha | `username-login` publicada; `profiles.username` preenchido |
| Disciplinas vazias | projeto correto; linhas com `is_published = true` |
| Arquivo da biblioteca não abre | `storage_path` válido; sessão autenticada; bucket privado acessível pelas políticas do projeto |
