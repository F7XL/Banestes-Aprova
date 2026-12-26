# Operações no Supabase

O frontend da TRILORA depende de um projeto Supabase já existente. Parte desse projeto está versionada neste repositório; outra parte só pode ser inspecionada ou alterada com acesso direto ao **painel** ou à **CLI** do Supabase.

Este arquivo registra o que o Git cobre hoje e o que ainda exige esse acesso. Não inventaria políticas RLS que não estão nos arquivos versionados.

## Versionado neste repositório

### Migrations (`supabase/migrations/`)

| Arquivo | Conteúdo |
| --- | --- |
| `20261215120000_add_username_auth.sql` | `profiles.username`, check de formato, índice único, função `handle_new_user` |
| `20261216101000_trilora_ai_usage_quota.sql` | `trilora_ai_usage_daily`, RLS de leitura da própria cota, `trilora_ai_quota_status`, `consume_trilora_ai_request` |
| `20261216193000_add_missing_fk_indexes.sql` | índices em FKs de `questions`, `source_materials`, `study_sessions`, `topic_progress` e `topics` |
| `20261220201823_add_option_explanations.sql` | coluna JSON `questions.option_explanations` e check das alternativas A–E |

Essas migrations são incrementais. Elas pressupõem tabelas que já existem no projeto remoto (`profiles`, `questions` e as demais usadas pelo app).

### Edge Functions (`supabase/functions/`)

| Função | Pasta | Papel |
| --- | --- | --- |
| `username-login` | `supabase/functions/username-login/` | Login por nome de usuário |
| `trilora-research` | `supabase/functions/trilora-research/` | Pesquisa de fontes com JWT e cota diária |

Publicar ou atualizar essas funções no projeto remoto exige a CLI (`supabase functions deploy`) ou o painel.

### Scripts de conteúdo (`scripts/`)

Arquivos SQL de questões e explicações (`scripts/prioridade-2/`, `scripts/prioridade-4/`). São cargas de conteúdo, não migrations de schema.

## Ainda depende de acesso direto ao painel ou à CLI

### 1. Dump completo do schema e das políticas RLS

O aplicativo lê e grava tabelas cujo `CREATE TABLE` e cujas políticas RLS **não** estão neste Git, entre elas:

- `subjects`, `topics`, `questions`
- `topic_progress`, `question_attempts`, `study_sessions`
- `source_materials`, `market_briefings`
- `profiles` (além da coluna `username` adicionada depois)

O bucket `private-study-materials` e as políticas de Storage também não estão dumpados aqui.

Para auditar o schema real, as políticas RLS, os grants e o Storage, use o painel (Table Editor, Authentication, Storage, Advisors) ou a CLI (`supabase db dump` e equivalentes). Até esse dump ser versionado, o Git **não** reproduz sozinho o banco de produção.

A migration de username habilita o formato e o trigger em `profiles`; ela não descreve o restante das políticas dessa tabela.

### 2. Edge Function `set-username`

`src/hooks/useAuth.js` chama `supabase.functions.invoke('set-username')` quando o estudante define o nome de usuário em Configurações.

No repositório **não** existe `supabase/functions/set-username/`. O código, o deploy e o histórico dessa função ficam no projeto Supabase. Qualquer alteração nela hoje passa pelo painel ou pela CLI, fora deste Git.

`username-login` e `trilora-research` estão versionadas; `set-username` ainda não.

### 3. Secrets e configuração de Auth

- Secrets das Edge Functions (`SUPABASE_SERVICE_ROLE_KEY` injetada pela plataforma, `TAVILY_API_KEY` quando a pesquisa ampla estiver ativa).
- Confirmação de e-mail, comprimento mínimo de senha e proteção contra senhas vazadas: [SUPABASE-AUTH-PASSWORD-PROTECTION.md](SUPABASE-AUTH-PASSWORD-PROTECTION.md).
- Aplicar as migrations versionadas no banco remoto.

Nenhuma dessas etapas é feita por `npm run dev`.

## O que o Git já permite revisar sem o painel

- Contrato do cliente: quais tabelas e funções o React chama.
- Código de `username-login` e `trilora-research`.
- SQL incremental das quatro migrations.
- Cota diária da Intelligence (5 pedidos por usuário, dia UTC), definida na migration e no cliente (`TRILORA_DAILY_LIMIT = 5`).

## Próximo passo de versionamento (ainda não feito neste repositório)

1. Exportar schema + RLS + Storage e gravar o dump de forma revisável.
2. Trazer o código de `set-username` para `supabase/functions/set-username/`.
3. Passar a publicar funções e migrations a partir desses arquivos.

Enquanto isso não ocorrer, trate o painel/CLI como a fonte do schema completo e da função `set-username`.
