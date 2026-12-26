# Operações no Supabase

Este documento registra o estado observado do projeto Supabase `kcrkcnnensafhfceudob` em 26/12/2026. A TRILORA usa um banco remoto já existente; o Git não é, por enquanto, uma reprodução integral desse ambiente.

## Estado remoto observado

- Projeto: `kcrkcnnensafhfceudob`
- Estado: `ACTIVE_HEALTHY`
- PostgreSQL: 17.12
- Migrations registradas remotamente: **15**
- Arquivos SQL em `supabase/migrations/`: **6**
- Edge Functions ativas: `username-login` (v4), `set-username` (v2) e `trilora-research` (v4)
- As três Edge Functions estão configuradas com verificação JWT habilitada.

## Histórico de migrations remoto

A lista abaixo foi consultada no histórico remoto de migrations. “Arquivo no Git” indica correspondência identificada por nome/versão, não autorização para reaplicar o SQL.

| Versão remota | Nome registrado | Situação no Git |
| --- | --- | --- |
| `20261213192252` | `initial_study_platform_schema` | Não localizado |
| `20261213192304` | `harden_auth_and_question_access` | Não localizado |
| `20261213192627` | `seed_official_exam_subjects` | Não localizado |
| `20261213192940` | `tighten_student_api_access_and_indexes` | Não localizado |
| `20261213192952` | `least_privilege_student_permissions` | Não localizado |
| `20261213193426` | `private_apostila_storage_and_catalog` | Não localizado |
| `20261213223351` | `remove_duplicate_study_indexes` | Não localizado |
| `20261215142858` | `add_username_auth` | Arquivo semelhante no Git, mas timestamp diferente |
| `20261216134013` | `trilora_ai_usage_quota` | Arquivo semelhante no Git, mas timestamp diferente |
| `20261216134100` | `trilora_ai_quota_read_policy` | Não há arquivo individual com essa versão |
| `20261216182410` | `add_missing_fk_indexes_20261216193000` | Arquivo semelhante no Git, mas timestamp/nome diferentes |
| `20261220201823` | `add_option_explanations` | Correspondência exata |
| `20261222122456` | `restrict_market_briefings_grants` | Não localizado |
| `20261226112912` | `username_login_rate_limit` | Correspondência exata |
| `20261226120500` | `harden_backup_and_question_attempts` | Correspondência exata |

### Arquivos de migration atualmente versionados

1. `20261215120000_add_username_auth.sql`
2. `20261216101000_trilora_ai_usage_quota.sql`
3. `20261216193000_add_missing_fk_indexes.sql`
4. `20261220201823_add_option_explanations.sql`
5. `20261226112912_username_login_rate_limit.sql`
6. `20261226120500_harden_backup_and_question_attempts.sql`

**Importante:** os timestamps de três arquivos antigos não correspondem aos timestamps registrados remotamente. O arquivo da cota também pode reunir alterações registradas em duas versões remotas. Não presumir equivalência apenas pelo nome. Antes de usar `supabase db push`, restaurar ambiente ou alterar o histórico, é necessário comparar o SQL original e o schema real. Não gerar migrations históricas fictícias para preencher lacunas.

## Edge Functions

| Função | Caminho versionado | Versão remota observada | Papel |
| --- | --- | ---: | --- |
| `username-login` | `supabase/functions/username-login/index.ts` | 4 | Login por nome de usuário, validação JWT e limitação de tentativas |
| `set-username` | `supabase/functions/set-username/index.ts` | 2 | Definição inicial do nome de usuário por conta autenticada |
| `trilora-research` | `supabase/functions/trilora-research/index.ts` | 4 | Pesquisa de fontes com JWT e cota diária |

O código de `set-username` foi copiado da versão ativa consultada no projeto remoto. Essa cópia **não publica nem altera** a função remota. Antes de um futuro deploy, comparar o conteúdo versionado com a função ativa e executar testes de integração.

A função `set-username` atualmente usa cabeçalho CORS com origem curinga (`*`) na versão remota consultada. Uma eventual restrição de origens deve ser implementada e testada em alteração própria, sem publicar silenciosamente uma mudança de comportamento durante o simples versionamento.

## Schema, RLS, grants e Storage

O aplicativo lê e grava tabelas cujo `CREATE TABLE` e cujas políticas RLS não estão integralmente versionados neste Git, entre elas:

- `subjects`, `topics`, `questions`;
- `topic_progress`, `question_attempts`, `study_sessions`;
- `source_materials`, `market_briefings`;
- `profiles` (além das alterações incrementais posteriores).

O bucket `private-study-materials` e as políticas de Storage também não estão integralmente dumpados.

Para reproduzir o ambiente, ainda é necessário obter e revisar schema, policies, grants, triggers, funções, buckets e policies de Storage a partir do painel/CLI. Não inventariar políticas por suposição.

## Secrets e configuração de Auth

- `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` são usados no servidor pelas Edge Functions conforme o ambiente Supabase.
- `TAVILY_API_KEY` é necessária apenas quando a pesquisa ampla da Intelligence estiver habilitada.
- Nenhuma chave secreta deve ser adicionada ao frontend ou ao `.env.local` do Vite.
- Proteção contra senhas vazadas é uma configuração de Auth, não uma migration SQL. A ferramenta conectada não oferece operação de escrita para essa configuração; a alteração exige o Dashboard e depende do plano contratado. Não fazer upgrade pago sem autorização específica.

Instruções: [SUPABASE-AUTH-PASSWORD-PROTECTION.md](SUPABASE-AUTH-PASSWORD-PROTECTION.md).

## Aplicação de migrations e publicação de funções

As migrations e funções versionadas devem ser tratadas como fonte de revisão. A aplicação no projeto remoto é uma operação separada e deve ocorrer somente depois de:

1. reconciliar o histórico remoto e os arquivos SQL;
2. conferir o schema e as policies que já existem;
3. revisar o diff da migration;
4. confirmar que a operação não recria objetos nem altera dados existentes;
5. validar as funções em ambiente de teste antes de publicar.

Comandos de referência, após reconciliação e autenticação na CLI:

```bash
supabase migration list
supabase db push --dry-run
supabase functions deploy set-username
```

Não executar `supabase db push` em produção enquanto a divergência histórica descrita acima não estiver resolvida.

## Próximos passos de governança

1. Recuperar os SQLs históricos originais ou gerar um baseline revisado a partir de dump controlado.
2. Reconciliar timestamps e nomes de migration sem reescrever o histórico remoto.
3. Manter as três Edge Functions sob controle de versão.
4. Automatizar deploy de funções somente após testes e revisão.
5. Revisar RLS, grants e Storage a partir de dump real.
6. Manter configurações de Auth e secrets documentadas sem expor valores.
