# TRILORA Intelligence — Fase 0/1

## Escopo implementado nesta branch

- Estrutura multi-concurso: perfis, fontes, tópicos, vínculos, aulas e referências de questões.
- Execuções de pipeline com estados, idempotência por usuário, data UTC imutável e retentativa única.
- Núcleo de quota diária compartilhado por `consume_trilora_ai_request` e `reserve_trilora_quota`, com limite fixo de cinco e advisory lock por usuário/data.
- Fluxo da pesquisa atualizado para reservar, iniciar e finalizar uma execução.
- Contratos de entrada, validação de questão A–E e sanitização de metadados de fontes externas.
- Políticas RLS por proprietário para as novas tabelas; associações de fontes com escrita restrita ao servidor.
- Testes unitários dos contratos e sanitizador.

## Arquivos principais

- `supabase/migrations/20261216143000_trilora_pipeline_phase_0_1.sql`
- `supabase/functions/trilora-research/index.ts`
- `src/lib/trilora-contracts.js`
- `tests/trilora-contracts.test.mjs`

## Limitações e pendências antes de produção

1. A migration está versionada, mas **não foi aplicada** em nenhum banco.
2. Não foram executados testes SQL em PostgreSQL isolado; concorrência, deadlocks, RLS com roles reais, constraints e retentativa cross-midnight continuam pendentes de validação de integração.
3. O validador de URL no frontend/backend de contrato não substitui proteção SSRF de rede. A pesquisa atual não faz fetch arbitrário das URLs retornadas; só consulta endpoint fixo do catálogo e Tavily. Se uma etapa futura baixar páginas indicadas por fontes, deverá implementar resolução DNS segura, bloqueio de IPs reservados, redirect manual por salto, timeout, limite de bytes e content-type.
4. Não existe provedor LLM de inferência configurado nesta fase. Aulas e questões não são geradas por IA nesta entrega.
5. A UI de pesquisa envia chave de idempotência por solicitação; o fluxo de retentativa com reaproveitamento da mesma chave ainda precisa de interface explícita.
6. A associação de fontes a questões deve ser validada com o modelo real de autoria/ownership de `questions` antes de habilitar escrita por usuários.
7. Nenhum E2E autenticado foi executado.

## Restrições respeitadas

- Sem alteração de schema/dados no Supabase.
- Sem aplicação de migration.
- Sem merge.
- Sem deploy.
- Sem contratação de serviços.

## Revisão técnica complementar — 16/12/2026

Correções realizadas nesta branch após revisão do SQL e do fluxo:

- Corrigido o núcleo de quota: a autorização agora depende de o INSERT ... ON CONFLICT ... RETURNING ter efetivamente incrementado a linha. Ao atingir cinco usos, a sexta solicitação retorna allowed=false e daily_limit_reached.
- Corrigida a retentativa: reserve_trilora_quota já muda a execução elegível para running de forma atômica; a Edge Function não chama start_trilora_run novamente nessa segunda tentativa.
- Reforçada a integridade das associações: aula_fontes valida que aula e fonte pertencem ao mesmo usuário; questao_fontes valida a propriedade da fonte associada.
- Confirmado no arquivo versionado que start_trilora_run usa dollar quoting $$ ... $$ válido.

## Pendências e limites que permanecem

- A execução de SQL em PostgreSQL isolado continua pendente. Não foram validados por execução real: concorrência, deadlocks, RLS por role, constraints compostas, estorno e retentativa entre datas UTC.
- O CI precisa ser confirmado para o head mais recente da branch; uma execução bem-sucedida em commit anterior não valida estes commits.
- A interface ainda cria uma nova chave de idempotência a cada solicitação. O usuário não consegue acionar uma retentativa reaproveitando a mesma chave pela UI.
- A tabela questions existente é compartilhada/publicável e não possui user_id. Esta fase acrescenta referências opcionais a perfil/tópico, mas não implementa autoria privada nem gravação de questões geradas.
- A associação questao_fontes garante propriedade da fonte, mas a questão referenciada continua seguindo o modelo global atual de questions; validar o desenho de autoria antes de permitir gravação por usuário.
- O provedor LLM permanece não configurado; geração de aulas e questões não faz parte desta entrega.
- Não foi executado E2E autenticado nem pesquisa real com a sessão de um aluno.

As correções acima são alterações apenas na branch da PR. A migration segue sem aplicação, e não houve alteração no banco, merge ou deploy.
### Atualização após CI e correção da interface

- O workflow Validate concluiu com sucesso no commit 8654d180d9959a98977156de640005482ff67ad9 (npm ci, npm test e npm run build).
- A interface agora mantém a chave de idempotência da primeira pesquisa quando o servidor retorna failed_recoverable e oferece uma ação explícita de retentativa. A retentativa usa a mesma chave; após a segunda tentativa ou outros estados, a chave é descartada.
- A alteração da interface foi enviada posteriormente; portanto, o CI do commit anterior não valida ainda o head atualizado.
- A consulta read-only ao Supabase de produção confirmou que questions_read_published é SELECT-only e que a tabela questions permanece no modelo global/publicável existente. Nenhuma escrita ou alteração de schema foi executada.

### Recuperação de execuções abandonadas — revisão complementar

- Cada tentativa recebe um `lease_token` exclusivo e validade de dois minutos. A transição final exige o token da tentativa ativa e lease ainda válido; uma execução antiga não consegue concluir depois que outra tentativa assumiu o mesmo `run_id`.
- `reserve_trilora_quota` recupera registros `reserved` com mais de dois minutos e `running` com lease expirado. Na primeira tentativa, marca `failed_recoverable`, estorna a cota uma única vez e libera a retentativa de 15 minutos; na segunda tentativa, encerra como `failed_terminal`.
- `start_trilora_run` e a retentativa devolvem o token da lease; a Edge Function o envia na transição final.
- A migration permanece apenas versionada. A recuperação ainda requer teste de integração em PostgreSQL isolado, especialmente concorrência, expiração e estorno.
