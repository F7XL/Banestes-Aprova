# TRILORA — Do edital ao seu plano de estudos

A **TRILORA** é uma plataforma de preparação para concursos. O primeiro percurso disponível é o de **Técnico Bancário Banestes 2026**.

O repositório Git continua se chamando `Banestes-Aprova`. O pacote npm permanece `banestes-aprova`. A interface, o título da página e a marca visível ao estudante usam **TRILORA**.

Aplicação em produção: [https://trilora-aprova.vercel.app](https://trilora-aprova.vercel.app)

## O que a plataforma oferece neste percurso

- Plano de estudos e ciclo de revisão até a prova.
- Disciplinas e tópicos publicados no Supabase, com aulas e questões de treino.
- Simulado no formato do edital (70 questões autorais de treino).
- Evolução, mapa de domínio, caderno de erros e Pomodoro.
- Biblioteca com materiais complementares (capítulos 10–15) e arquivos cadastrados em `source_materials`.
- Edge Function `trilora-research` e o componente `TriloraIntelligence` para pesquisa de fontes. Na navegação atual, o item TRILORA Intelligence abre o aviso “Em breve”.

A plataforma organiza o estudo. Ela não garante aprovação.

## Arquitetura atual

| Camada | Tecnologia |
| --- | --- |
| Interface | React 18 + Vite 6 |
| Autenticação | Supabase Auth: login por e-mail **ou** nome de usuário |
| Banco | Postgres no Supabase |
| Arquivos | Storage privado, bucket `private-study-materials`, URLs assinadas |
| Funções | Edge Functions `username-login` e `trilora-research`; o cliente também chama `set-username` |

Detalhes de tabelas, filas e funções: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Autenticação

O cadastro pede nome completo, nome de usuário, e-mail e senha (mínimo de 8 caracteres). O login aceita e-mail ou nome de usuário:

- se o identificador for um e-mail, o cliente chama `supabase.auth.signInWithPassword`;
- se for um nome de usuário, o cliente chama a Edge Function `username-login`, que resolve o e-mail no servidor e devolve a sessão.

Contas antigas sem nome de usuário podem defini-lo em Configurações. Esse fluxo chama a Edge Function `set-username`.

### Sincronização de estudo

O progresso **não** fica só no navegador. Com sessão ativa, o app lê e grava no Supabase:

- `topic_progress` — tópicos marcados como estudados;
- `question_attempts` — tentativas de questões e de simulado;
- `study_sessions` — sessões de simulado e blocos de foco do Pomodoro.

Quando a rede falha, cada usuário tem filas offline no `localStorage` (por exemplo `banestes-topic-progress-outbox-<userId>`, `banestes-local-question-attempts-<userId>` e `banestes-mock-sync-outbox-<userId>`). Ao voltar a conexão, o app tenta reenviar essas filas.

Alguns estados continuam só no dispositivo: preferências de aparência, rascunho do simulado, respostas do quiz do tópico, ciclo de revisão e histórico local de diagnóstico/revisão. As preferências de aparência não são sincronizadas entre dispositivos.

### Conteúdo e arquivos

Disciplinas, tópicos, questões publicadas, briefings e materiais vêm do Postgres. Arquivos com `storage_path` abrem pelo bucket privado `private-study-materials` com URL assinada válida por 1 hora.

## Como rodar localmente

Pré-requisito: Node.js 22 (o workflow de validação usa essa versão).

```bash
cp .env.example .env.local
```

Preencha em `.env.local` as variáveis **públicas** do projeto Supabase:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

A chave `service_role` e `TAVILY_API_KEY` ficam só no servidor (Edge Functions). Elas não entram no `.env.local` do Vite.

```bash
npm install
npm run dev
npm test
npm run build
```

- `npm run dev` sobe o Vite.
- `npm test` executa `node --test`.
- `npm run build` roda os testes e, em seguida, `vite build`.
- `npm run preview` serve o build localmente.

Passo a passo e o que conferir depois de subir o app: [docs/LOCAL-DEVELOPMENT.md](docs/LOCAL-DEVELOPMENT.md).

## Banco e migrations

As migrations versionadas estão em `supabase/migrations/`:

| Arquivo | O que altera |
| --- | --- |
| `20261215120000_add_username_auth.sql` | Coluna `username` em `profiles`, formato, unicidade e trigger `handle_new_user` |
| `20261216101000_trilora_ai_usage_quota.sql` | Tabela e funções da cota diária da TRILORA Intelligence |
| `20261216193000_add_missing_fk_indexes.sql` | Índices de chaves estrangeiras |
| `20261220201823_add_option_explanations.sql` | Coluna `option_explanations` em `questions` |

Esses arquivos são incrementais. Eles **não** são um dump completo do schema nem das políticas RLS do projeto.

Scripts SQL de conteúdo (questões e explicações) ficam em `scripts/`. Eles não substituem as migrations.

## O que ainda depende do painel ou da CLI do Supabase

O repositório ainda não cobre tudo o que o app usa em produção. Continua sendo necessário acesso direto ao painel ou à CLI do Supabase para:

1. **Dump completo do schema e das políticas RLS** — tabelas como `subjects`, `topics`, `questions`, `topic_progress`, `question_attempts`, `study_sessions`, `source_materials` e o bucket `private-study-materials` existem no projeto remoto; o Git só versiona as quatro migrations acima.
2. **Versionamento da Edge Function `set-username`** — o cliente chama `set-username`, mas o código dessa função **não** está em `supabase/functions/`. No repositório estão apenas `username-login` e `trilora-research`.

Também dependem do painel/CLI: publicar as Edge Functions, cadastrar secrets (`TAVILY_API_KEY`, chaves do projeto) e aplicar migrations no banco remoto.

Inventário e limites: [docs/SUPABASE-OPERATIONS.md](docs/SUPABASE-OPERATIONS.md).

## Documentação complementar

- [Arquitetura](docs/ARCHITECTURE.md)
- [Desenvolvimento local](docs/LOCAL-DEVELOPMENT.md)
- [Operações no Supabase](docs/SUPABASE-OPERATIONS.md)
- [Pesquisa da TRILORA Intelligence](docs/TRILORA-INTELLIGENCE-RESEARCH.md)
- [Proteção contra senhas vazadas no Auth](docs/SUPABASE-AUTH-PASSWORD-PROTECTION.md)
