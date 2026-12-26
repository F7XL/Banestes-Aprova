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
| Runtime de desenvolvimento e CI | Node.js 26 |
| Autenticação | Supabase Auth: login por e-mail **ou** nome de usuário |
| Banco | Postgres no Supabase |
| Arquivos | Storage privado, bucket `private-study-materials`, URLs assinadas |
| Funções | Edge Functions `username-login`, `set-username` e `trilora-research` |

Detalhes de tabelas, filas e funções: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Autenticação

O cadastro pede nome completo, nome de usuário, e-mail e senha (mínimo de 8 caracteres). O login aceita e-mail ou nome de usuário:

- se o identificador for um e-mail, o cliente chama `supabase.auth.signInWithPassword`;
- se for um nome de usuário, o cliente chama a Edge Function `username-login`, que resolve o e-mail no servidor e devolve a sessão.

Contas antigas sem nome de usuário podem defini-lo em Configurações. O código da Edge Function `set-username` agora está versionado em `supabase/functions/set-username/index.ts`; a versão publicada no projeto remoto continua sendo administrada separadamente.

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

Pré-requisito: **Node.js 26**, conforme `.nvmrc`, `package.json` e o workflow de validação.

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

O projeto remoto registra **15 migrations**. O repositório contém **seis arquivos SQL de migration**, e nem todos têm o mesmo timestamp/versão registrados no banco remoto. Essa divergência está inventariada em [docs/SUPABASE-OPERATIONS.md](docs/SUPABASE-OPERATIONS.md).

Não execute `supabase db push` nem reaplique migrations de produção antes de reconciliar o histórico remoto com os arquivos versionados. O repositório ainda não reproduz integralmente o schema, as políticas RLS e as configurações de Storage do projeto remoto.

Scripts SQL de conteúdo (questões e explicações) ficam em `scripts/`. Eles não substituem as migrations.

## O que ainda depende do painel ou da CLI do Supabase

O repositório ainda não cobre tudo o que o app usa em produção. Continua sendo necessário acesso direto ao painel ou à CLI do Supabase para:

1. **Dump completo do schema e das políticas RLS** — tabelas como `subjects`, `topics`, `questions`, `topic_progress`, `question_attempts`, `study_sessions`, `source_materials` e o bucket `private-study-materials` existem no projeto remoto; o Git não reproduz todo esse estado.
2. **Aplicação e reconciliação de migrations** — 15 versões estão registradas remotamente; seis arquivos SQL estão no Git e há divergências de versão a resolver.
3. **Publicação de Edge Functions** — o código de `username-login`, `set-username` e `trilora-research` está versionado, mas publicar funções e configurar secrets no projeto remoto é uma operação separada.
4. **Configuração de Auth** — proteção contra senhas vazadas e demais controles do provedor de e-mail dependem das configurações do projeto e do plano Supabase contratado.

Inventário e limites: [docs/SUPABASE-OPERATIONS.md](docs/SUPABASE-OPERATIONS.md).

## Documentação complementar

- [Arquitetura](docs/ARCHITECTURE.md)
- [Desenvolvimento local](docs/LOCAL-DEVELOPMENT.md)
- [Operações no Supabase](docs/SUPABASE-OPERATIONS.md)
- [Pesquisa da TRILORA Intelligence](docs/TRILORA-INTELLIGENCE-RESEARCH.md)
- [Proteção contra senhas vazadas no Auth](docs/SUPABASE-AUTH-PASSWORD-PROTECTION.md)
