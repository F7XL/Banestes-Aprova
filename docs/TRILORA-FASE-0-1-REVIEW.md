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
