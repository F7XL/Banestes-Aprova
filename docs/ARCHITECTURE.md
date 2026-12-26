# Arquitetura da TRILORA

Este documento descreve o comportamento observado no código atual do repositório `Banestes-Aprova`. A marca da aplicação é **TRILORA**. O primeiro percurso é o Técnico Bancário Banestes 2026.

## Visão geral

```
Navegador (React 18 + Vite 6)
  ├─ Supabase Auth (sessão JWT)
  ├─ Postgres via @supabase/supabase-js (chave publicável)
  ├─ Storage privado (URL assinada)
  ├─ Edge Functions
  └─ localStorage (cache por usuário + filas offline)
```

O cliente Supabase só é criado quando `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão definidos (`src/App.jsx`). Sem essas variáveis, o login fica indisponível.

## Frontend

- Entrada: `src/main.jsx` monta `App` em `#root`.
- Sem sessão: `src/components/LandingPage.jsx`.
- Com sessão: área de estudos em `src/App.jsx` (visão geral, disciplinas, plano, evolução, mapa de domínio, caderno de erros, simulado, biblioteca, configurações).
- Build: Vite 6 com `@vitejs/plugin-react`. React e React DOM vão para o chunk `react-vendor`; `lucide-react` vai para `icons`.
- Runtime local e CI: Node.js 26, conforme `.nvmrc` e `.github/workflows/validate.yml`.

## Autenticação

Implementação principal: `src/hooks/useAuth.js`.

| Ação | Como o cliente faz |
| --- | --- |
| Cadastro | `supabase.auth.signUp` com `display_name` e `username` nos metadados |
| Login por e-mail | `supabase.auth.signInWithPassword` |
| Login por nome de usuário | `supabase.functions.invoke('username-login')` e depois `setSession` |
| Definir nome de usuário depois | `supabase.functions.invoke('set-username')` |
| Troca de senha | revalida a senha atual com o e-mail da sessão e chama `updateUser` |
| Encerrar sessão | `supabase.auth.signOut` |

Regras de nome de usuário no cliente: 3 a 20 caracteres, `^[a-z0-9][a-z0-9._-]{2,19}$`. A migration de username replica o formato em `profiles` e cria índice único em `lower(username)`.

### Edge Functions

| Função | Código | Responsabilidade |
| --- | --- | --- |
| `username-login` | `supabase/functions/username-login/index.ts` | Resolve o username no servidor, aplica rate limit e autentica com senha. |
| `set-username` | `supabase/functions/set-username/index.ts` | Valida o JWT, confirma que a conta ainda não possui username e atualiza perfil/metadados. |
| `trilora-research` | `supabase/functions/trilora-research/index.ts` | Pesquisa fontes e consome a cota diária. |

O código de `set-username` foi versionado a partir da versão 2 ativa no projeto remoto. A cópia no Git não altera a função publicada. Comparar e testar antes de publicar uma atualização.

A service role não vai para o navegador.

### TRILORA Intelligence

A função `trilora-research`:

- exige JWT válido (`auth.getUser`);
- consome a cota diária com `consume_trilora_ai_request` (somente `service_role`);
- limita a 5 solicitações por usuário por dia UTC (`trilora_ai_usage_daily`);
- usa o catálogo aberto Radar Concursos e, se `TAVILY_API_KEY` existir no servidor, busca na web.

A interface está em `src/components/TriloraIntelligence.jsx`. Em `src/App.jsx`, o item de navegação TRILORA Intelligence abre hoje o diálogo “Em breve”; `App.jsx` não importa esse componente na árvore atual.

## Postgres — o que o app lê e grava

Leituras na carga da sessão (`src/App.jsx`):

| Tabela | Uso |
| --- | --- |
| `subjects` | Disciplinas publicadas (`is_published`) |
| `topics` | Tópicos publicados |
| `questions` | Questões publicadas (paginação em `src/lib/question-bank-query.js`) |
| `source_materials` | Biblioteca de arquivos e notas |
| `market_briefings` | Briefings atuais |
| `topic_progress` | Progresso do usuário autenticado |
| `question_attempts` | Tentativas do usuário (paginação em `src/lib/question-attempt-query.js`) |
| `study_sessions` | Sessões do usuário (paginação em `src/lib/study-session-query.js`) |

Escritas feitas pelo cliente autenticado:

| Tabela | Quando |
| --- | --- |
| `topic_progress` | `upsert` em `user_id,topic_id` ao sincronizar a fila de progresso |
| `question_attempts` | insert de exercícios, revisões com UUID e tentativas do simulado |
| `study_sessions` | insert de simulado (`simulated_exam`) e de bloco Pomodoro (`study`) |

A cota da Intelligence é lida pelo cliente (`trilora_ai_quota_status`) e consumida só no servidor.

O histórico remoto de migrations contém 15 versões. O repositório possui seis arquivos SQL e ainda há divergência de timestamps e de cobertura histórica. O schema completo e as políticas RLS não estão dumpados neste Git. Consulte [SUPABASE-OPERATIONS.md](SUPABASE-OPERATIONS.md) antes de qualquer operação de migration.

## Storage privado

`openMaterial` em `src/App.jsx`:

1. Se o material tem `storage_path`, pede `createSignedUrl` no bucket `private-study-materials` com validade de 3600 segundos.
2. Se não há arquivo, mas `notes` contém um link `https://`, abre esse link.
3. Caso contrário, informa que o material ainda não tem arquivo vinculado.

## Sincronização e filas offline

Três conjuntos de dados de estudo sincronizam com o Supabase e usam fila por usuário no `localStorage`.

### `topic_progress`

- Estado local imediato: `banestes-progress-<userId>`.
- Fila: `banestes-topic-progress-outbox-<userId>`.
- Lógica: `src/lib/topic-progress-sync.js` e `syncPendingTopicProgress` em `src/App.jsx`.
- Na carga, o app mescla o mapa local, as linhas remotas e a fila pendente (`mergeTopicProgressState`). Progresso local antigo sem linha remota entra na fila para envio.
- Envio: lotes de até 100 upserts. Itens confirmados saem da fila.

### `question_attempts`

- Fila de exercícios: `banestes-local-question-attempts-<userId>`.
- Se o insert remoto falha, a tentativa fica na fila com origem `*-offline`.
- `syncPendingTopicAttempts` reconcilia com o banco (mesma questão + mesmo `attempted_at`) e insere o que faltar.
- Questões só locais (sem UUID) permanecem no dispositivo; não vão para `question_attempts`.

### `study_sessions`

- Simulado: ao finalizar, o app grava um registro em `banestes-mock-sync-outbox-<userId>` (`src/lib/mock-exam-sync.js`) e chama `syncMockExamRecord`, que insere a sessão e as tentativas.
- Pomodoro: `src/components/Pomodoro.jsx` grava o bloco em `study_sessions` e mantém histórico local; se a rede falhar, reenvia quando a conexão volta.
- Na carga, o histórico de simulados mistura sessões remotas `simulated_exam` com o histórico local `banestes-mock-history-<userId>`.

As filas usam `src/lib/user-queue.js`: cada mutação filtra pelo `userId` (ou `user_id`) e, quando o navegador oferece, usa `navigator.locks`.

O reenvio dispara na carga da sessão e no evento `online` do navegador.

## O que permanece só no dispositivo

Estes dados não são a fonte de verdade no Postgres:

- Preferências de aparência: `trilora-preferences-<userId>` (Configurações deixa isso explícito).
- Plano adaptativo: `banestes-adaptive-plan-<userId>`.
- Ciclo de revisão: `banestes-study-cycle-<userId>`.
- Quiz do tópico: `banestes-topic-quiz-answers-<userId>` e `banestes-topic-quiz-results-<userId>`.
- Etapa de estudo do tópico: `banestes-topic-study-stage-<userId>`.
- Rascunho do simulado: `banestes-mock-draft-<userId>`.
- Diagnóstico e revisão detalhada: `trilora-diagnostic-attempts-<userId>` e `trilora-review-attempts-<userId>`.
- Plano diário local em `src/components/DailyStudyPlan.jsx`.

## Conteúdo no repositório

Além do banco, o frontend traz aulas, quizzes, glossário, plano intensivo e materiais de véspera em `src/data/` e `src/lib/lesson-content.js`. O simulado monta 70 questões a partir do banco publicado e do conteúdo local de treino.

## Testes

`npm test` executa `node --test` sobre `tests/` e os `*.test.js` em `src/lib/`. O workflow `.github/workflows/validate.yml` usa Node.js 26, roda `npm ci`, `npm run lint`, `npm test` e `npm run build`.
