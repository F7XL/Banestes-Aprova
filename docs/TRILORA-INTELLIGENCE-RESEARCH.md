# TRILORA Intelligence — pesquisa de fontes

## Estado

A pesquisa está isolada em uma Supabase Edge Function chamada `trilora-research`. Ela exige JWT válido e aplica a cota diária do usuário antes de consultar fontes.

### Fontes

- **Radar Concursos — dados abertos:** CSV público sob CC BY 4.0. A busca usa órgão, sigla, banca, número do edital, ano, situação, UF e cidade. O campo `edital_url` é priorizado como link para o documento oficial. A cobertura não é completa; consulte as limitações descritas em https://radardeconcurso.com.br/dados/.
- **Tavily Search API (opcional):** pesquisa ampla, limitada a domínios governamentais e domínios de bancas previamente permitidos no código. A chave é lida exclusivamente no servidor pela variável `TAVILY_API_KEY`.

## Ativar pesquisa ampla sem contratar plano

1. Crie uma conta gratuita em https://app.tavily.com/.
2. O plano Researcher informa 1.000 créditos por mês, sem cartão de crédito: https://www.tavily.com/pricing.
3. Cadastre a chave como secret da Edge Function no Supabase, com o nome exato `TAVILY_API_KEY`.
4. Não coloque a chave em `.env` do Vite, no navegador, no GitHub ou em mensagens públicas.

A pesquisa básica consome créditos do saldo mensal da Tavily. Quando o saldo gratuito termina, a API bloqueia novas chamadas até a renovação ou uma mudança de plano; não habilite upgrade automático nem plano pago para este projeto.

## Cotas

A função aplica o limite de 5 solicitações por usuário por dia, no horário UTC, no banco. A cota é compartilhada entre pesquisa e futuras gerações de IA. A chave Tavily também tem o limite global mensal do plano gratuito, compartilhado por todos os usuários da plataforma.

## Segurança e confiabilidade

- JWT é validado com Supabase Auth.
- A função de consumo de cota é chamada no servidor usando a chave service role; essa chave nunca é enviada ao cliente.
- Apenas URLs HTTPS são retornadas.
- Resultados externos são referências para conferência, não confirmação de autenticidade. O edital publicado pelo órgão prevalece.
- Se a chave Tavily não estiver configurada, a função ainda tenta consultar o catálogo aberto e informa que a pesquisa ampla está indisponível.
