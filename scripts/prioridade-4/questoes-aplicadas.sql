-- BANESTES Aprova | Prioridade 4 — questões aplicadas de maior complexidade
-- Revisar integralmente antes de executar. Não altera questões existentes.
-- Idempotente por prompt: reexecutar não duplica os itens já inseridos.

begin;

with new_questions(topic_id, prompt, options, correct_option, explanation, source_reference) as (
  values
  (
    '851dcb43-c6d7-4f82-bd2f-7c4fd4139a13'::uuid,
    'Durante uma auditoria interna, uma gerente identifica que um empregado aprovou operações de crédito de um parente sem declarar o vínculo, embora os critérios formais de crédito tenham sido atendidos. A gerente deve recomendar, prioritariamente:',
    '["Arquivar o caso, pois o atendimento aos critérios financeiros elimina qualquer risco ético.","Registrar o possível conflito de interesses, preservar evidências e encaminhar o caso pelo fluxo de integridade competente, sem antecipar conclusão sobre responsabilidade.","Solicitar ao empregado que altere a decisão apenas se houver prejuízo financeiro comprovado.","Divulgar o caso a todos os empregados para reforçar o caráter educativo da situação.","Desconsiderar o vínculo familiar, pois conflitos de interesses só existem quando há pagamento indevido."]'::jsonb,
    'B',
    'O cumprimento dos critérios técnicos não afasta o dever de identificar e tratar conflito de interesses. A resposta adequada combina registro, preservação de evidências e encaminhamento pelos canais institucionais, respeitando confidencialidade, apuração imparcial e presunção de não culpabilidade.',
    'Princípios de governança corporativa, controles internos e programas de integridade; Lei nº 12.846/2013.'
  ),
  (
    '690e85ac-8f89-47b8-a82e-9dde0bbe6237'::uuid,
    'Uma instituição financeira recebe alerta de movimentações incompatíveis com o perfil de um cliente. A documentação disponível não permite concluir que houve crime. À luz da abordagem baseada em risco e dos deveres de prevenção à lavagem de dinheiro, a conduta mais adequada é:',
    '["Encerrar imediatamente a conta e comunicar publicamente a suspeita para alertar outros clientes.","Aguardar prova criminal definitiva antes de qualquer providência de monitoramento ou comunicação.","Aplicar os procedimentos internos de análise, registrar os elementos relevantes e realizar as comunicações legalmente exigidas às autoridades competentes, sem alertar indevidamente o cliente.","Ignorar o alerta se cada operação, isoladamente, estiver abaixo de limites internos.","Solicitar ao cliente que classifique as próprias operações como suspeitas ou não suspeitas."]'::jsonb,
    'C',
    'A prevenção à lavagem de dinheiro não exige que a instituição prove previamente a ocorrência de crime. Ela deve aplicar controles proporcionais ao risco, manter registros e cumprir os deveres legais de comunicação, preservando o sigilo da comunicação e evitando tipping off.',
    'Lei nº 9.613/1998; regulamentação do Banco Central sobre política, procedimentos e controles internos de PLD/FTP.'
  ),
  (
    '04e9073e-ea9b-4209-a8af-4606606fae20'::uuid,
    'Um banco pretende reutilizar dados pessoais coletados para abertura de conta em um novo modelo de avaliação de comportamento de consumo. A área de negócios afirma que a reutilização é automaticamente permitida porque os dados já estão armazenados. Considerando a LGPD, a avaliação correta é:',
    '["O armazenamento anterior autoriza qualquer uso posterior, desde que os dados permaneçam no banco.","A reutilização exige avaliar finalidade, compatibilidade, necessidade, transparência e base legal aplicável; o fato de os dados já estarem armazenados não legitima por si só o novo tratamento.","A reutilização é proibida em qualquer hipótese, mesmo quando houver base legal e compatibilidade com a finalidade informada.","A instituição pode dispensar análise de impacto porque dados financeiros nunca são dados pessoais.","Apenas o consentimento pode fundamentar tratamento de dados pessoais em instituições financeiras."]'::jsonb,
    'B',
    'A LGPD exige finalidade legítima, específica e informada, adequação, necessidade e uma base legal válida para cada operação de tratamento. A existência prévia dos dados não equivale a autorização irrestrita para finalidade nova; também devem ser observados transparência, direitos do titular e regras aplicáveis a decisões automatizadas.',
    'Lei nº 13.709/2018 (LGPD), especialmente arts. 6º, 7º, 9º e 20.'
  ),
  (
    'b8bffc78-460e-4d04-b5be-8140ce351672'::uuid,
    'Um modelo automatizado de crédito apresenta taxa de aprovação significativamente menor para determinado grupo, mesmo após a inclusão de variáveis consideradas economicamente relevantes. Qual medida de governança é mais consistente com o uso responsável de IA no setor bancário?',
    '["Manter o modelo sem revisão, pois decisões matemáticas são necessariamente neutras.","Retirar toda explicação do processo para evitar questionamentos sobre segredo comercial.","Avaliar dados, variáveis e resultados por grupos, testar vieses e desempenho, documentar critérios, manter supervisão humana proporcional ao risco e oferecer mecanismos de revisão compatíveis com a legislação.","Substituir o modelo por decisões exclusivamente intuitivas dos empregados.","Eliminar os registros de decisão para reduzir riscos de privacidade."]'::jsonb,
    'C',
    'Modelos podem reproduzir ou amplificar vieses presentes nos dados e nas variáveis utilizadas. Governança responsável requer avaliação contínua de resultados, documentação, explicabilidade adequada, segurança, proteção de dados e mecanismos de contestação ou revisão quando aplicáveis.',
    'Lei nº 13.709/2018, art. 20; princípios de governança, gestão de riscos e uso responsável de IA.'
  ),
  (
    'cdd9ef98-ae95-47b9-9d93-ab170d5943c2'::uuid,
    'Considere: “A gerente encaminhou a proposta ___ diretoria e informou ___ equipe que a análise seria concluída ___ partir das 14 horas”. Assinale a alternativa que preenche corretamente as lacunas, segundo a regência e o emprego do sinal indicativo de crase.',
    '["à – à – à","a – à – a","à – a – à","a – a – à","à – à – a"]'::jsonb,
    'A',
    '“Encaminhar algo a alguém”: diante de “diretoria”, ocorre a fusão da preposição a com o artigo feminino a (à). “Informar algo a alguém”: em “à equipe”, também há preposição exigida pelo verbo e artigo feminino. Em “a partir”, não ocorre crase porque a expressão é formada por preposição seguida de verbo no infinitivo.',
    'Gramática normativa: regência verbal de encaminhar e informar; emprego do acento grave.'
  ),
  (
    '39c3d7f8-c174-49ee-8979-a002447c426f'::uuid,
    'Leia: “Mais de um analista revisou os contratos, mas 20% das propostas ainda apresentavam inconsistências.” Considerando a concordância verbal no período, assinale a análise correta.',
    '["“Revisou” está incorreto, pois a expressão “mais de um” exige sempre o plural.","“Revisou” concorda normalmente com “mais de um analista”; “apresentavam” concorda com “20% das propostas”, admitindo-se a concordância com a expressão percentual ou com o especificador, conforme a construção.","“Apresentavam” deveria estar no singular porque o núcleo numérico é “20%”.","Os dois verbos deveriam estar no singular, pois o sujeito está posposto.","Os dois verbos deveriam estar no plural, pois toda expressão quantitativa exige plural."]'::jsonb,
    'B',
    'A expressão “mais de um” normalmente leva o verbo ao singular, salvo construções especiais, como reciprocidade ou repetição. Em expressões percentuais, a concordância pode ocorrer com o número percentual ou com o termo especificador; com “20% das propostas”, o plural em “apresentavam” é adequado e natural.',
    'Gramática normativa: concordância verbal com expressões partitivas e percentuais.'
  ),
  (
    'cef652f3-58f8-4f08-99a2-474053e9315b'::uuid,
    'Uma cliente procura uma aplicação com reserva de emergência, liquidez diária e baixa tolerância a perdas. O atendente recebe incentivo comercial maior para oferecer um produto de prazo longo, com carência e oscilação de valor. A conduta compatível com atendimento ético e venda responsável é:',
    '["Priorizar o produto de maior remuneração para o banco, desde que as características sejam mencionadas rapidamente.","Oferecer o produto incentivado e deixar que a cliente descubra as restrições no contrato.","Identificar objetivos, horizonte e tolerância a risco, explicar custos, liquidez e riscos de alternativas adequadas e não induzir a contratação incompatível com o perfil.","Omitir a comparação entre produtos para evitar confusão e acelerar a venda.","Recomendar o produto mais rentável historicamente, pois rentabilidade passada assegura adequação futura."]'::jsonb,
    'C',
    'A oferta deve considerar as necessidades e o perfil do cliente, com informação clara sobre riscos, custos, prazo e liquidez. Incentivos comerciais não justificam recomendação incompatível nem omissão de características relevantes; rentabilidade passada não garante resultado futuro.',
    'Código de Defesa do Consumidor; normas de relacionamento com clientes e usuários de serviços financeiros; princípios de suitability e transparência.'
  ),
  (
    'daa90119-cfd7-4881-bc7a-fb63b927edc2'::uuid,
    'Após uma reclamação sobre cobrança não reconhecida, o cliente está irritado e exige solução imediata. O sistema indica que a análise depende de documentos ainda não disponíveis. Qual resposta demonstra melhor técnica de tratamento de conflito?',
    '["Interromper a fala do cliente e repetir que o procedimento interno deve ser cumprido.","Prometer estorno imediato, mesmo sem autorização ou confirmação dos fatos.","Reconhecer o transtorno, ouvir sem julgamento, esclarecer o que já foi verificado, informar etapas e prazo realista, registrar a demanda e acompanhar o retorno.","Transferir a ligação sem explicar o motivo para reduzir o tempo de atendimento.","Afirmar que a responsabilidade é de outra área e orientar o cliente a procurá-la sozinho."]'::jsonb,
    'C',
    'A resolução profissional combina escuta ativa, acolhimento, transparência sobre limites e prazos, registro correto e acompanhamento. Não se deve prometer resultado não confirmado, transferir responsabilidade ao cliente nem tratar a reclamação de forma defensiva.',
    'Princípios de qualidade no atendimento, transparência e tratamento de reclamações em serviços financeiros.'
  )
)
insert into questions (
  topic_id, prompt, options, correct_option, explanation,
  difficulty, question_type, source_reference, is_published
)
select
  nq.topic_id, nq.prompt, nq.options, nq.correct_option, nq.explanation,
  'hard', 'multiple_choice', nq.source_reference, true
from new_questions nq
where exists (
  select 1 from topics t
  where t.id = nq.topic_id and t.is_published
)
and not exists (
  select 1 from questions q
  where q.topic_id = nq.topic_id and q.prompt = nq.prompt
);

-- Auditoria pós-inserção: quantidade por disciplina e nível.
select s.name as subject,
       count(q.id) filter (where q.is_published) as published_questions,
       count(q.id) filter (where q.is_published and q.difficulty = 'hard') as hard_questions
from subjects s
left join topics t on t.subject_id = s.id
left join questions q on q.topic_id = t.id
group by s.name, s.sort_order
order by s.sort_order;

commit;
