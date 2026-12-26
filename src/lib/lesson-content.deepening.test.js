import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from './lesson-content.test-helper.js';

const cases = [
  ['Raciocínio Lógico', 'Estrutura lógica de relações arbitrárias', /entidades|atributos|dedução/i],
  ['Língua Portuguesa', 'Interpretação textual, inferência e reescrita', /inferência|coesão|pontuação/i],
  ['Atualidades do Mercado Financeiro', 'Indicadores econômicos, política monetária e inovação financeira', /Copom|Open Finance|indicadores macroeconômicos/i],
  ['Ética, Compliance e ESG', 'Ética, integridade, governança e sustentabilidade', /conflitos de interesses|programa de integridade|greenwashing/i],
  ['Conhecimentos Bancários e Securitários', 'Produtos bancários, crédito, seguros e regulação', /intermediação|CET|Susep/i],
  ['Matemática Financeira', 'Juros, descontos, amortização e fluxos financeiros', /data focal|taxas equivalentes|Tabela Price/i],
  ['Probabilidade e Estatística', 'Estatística descritiva, probabilidade e análise de dados', /variância amostral|probabilidade condicional|distribuição normal/i],
  ['Informática e Comportamentos Digitais', 'Sistemas, redes, segurança, LGPD e inteligência artificial', /DNS|phishing|alucinar/i],
  ['Vendas, Negociação e Atendimento', 'Atendimento, venda consultiva, negociação e CRM', /jornada|venda casada|resolução no primeiro contato/i],
];

test('M01–M09: os guias recebem aprofundamento transversal específico da disciplina', () => {
  for (const [subject, title, expected] of cases) {
    const lesson = getLesson(subject, { title });
    assert.ok(lesson, `Aula ausente: ${subject}`);
    assert.ok(lesson.sections.length >= 6, `Seções insuficientes: ${subject}`);
    const text = lesson.sections.map(([heading, body]) => `${heading} ${body}`).join(' ');
    assert.match(text, expected, `Aprofundamento específico ausente: ${subject}`);
    assert.ok(lesson.example, `Exemplo aplicado ausente: ${subject}`);
    assert.ok(lesson.videoUrl, `Videoaula complementar ausente: ${subject}`);
  }
});

test('M06: the annuity example rounds the Price installment correctly', () => {
  const lesson = getLesson('Matemática Financeira', {
    title: 'Séries de pagamentos (anuidades) e sistemas de amortização',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ') + ' ' + lesson.example;
  assert.match(text, /aproximadamente R\$ 408,03/);
  assert.doesNotMatch(text, /R\$ 408,04/);
});

test('M07: Bayes example respects the base rate and false-positive rate', () => {
  const lesson = getLesson('Noções de Probabilidade e Estatística', {
    title: 'Probabilidade condicional e independência de eventos',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ') + ' ' + lesson.example;
  assert.match(text, /P\(Bⱼ\|A\)/);
  assert.match(text, /1% realmente fraudulenta/);
  assert.match(text, /9\/\(9\+49,5\)≈15,4%/);
});

test('Língua Portuguesa: ortografia é ensinada em blocos separados e conectada à matéria', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Ortografia e acentuação' });
  const headings = lesson.sections.map(([heading]) => heading);
  assert.ok(headings.some(x => /Alfabeto e sistema ortográfico/.test(x)));
  assert.ok(headings.some(x => /Trema: o que mudou/.test(x)));
  assert.ok(headings.some(x => /Hífen com prefixos/.test(x)));
  assert.ok(headings.some(x => /Acentuação: identifique/.test(x)));
  assert.ok(headings.some(x => /Como a Língua Portuguesa funciona no texto/.test(x)));
  assert.ok(headings.some(x => /Integração e revisão da matéria/.test(x)));
  assert.ok(lesson.sections.every(([heading, body]) => heading && body && body.length >= 100));
});

test('M05: o MED 2.0 é explicado com os prazos atuais sem misturar o fluxo anterior', () => {
  const lesson = getLesson('Conhecimentos Bancários e Securitários', {
    title: 'Open Finance, Pix, meios eletrônicos e moedas digitais',
  });
  const medSection = lesson.sections.find(([heading]) => /Mecanismo Especial de Devolução/i.test(heading));
  assert.ok(medSection, 'Seção do MED ausente');
  assert.match(medSection[1], /MED 2\.0/);
  assert.match(medSection[1], /80 dias/);
  assert.match(medSection[1], /7 dias/);
  assert.match(medSection[1], /48 horas/);
  assert.match(medSection[1], /prazo de até 11 dias para solicitações procedentes com recursos disponíveis/);
  assert.doesNotMatch(medSection[1], /96 horas|por até 90 dias/);
});


test('M05: banking and insurance topics have dedicated, substantive lesson guides', () => {
  const cases = [
    ['Conhecimentos Bancários/Securitários', 'Títulos de capitalização', /cota de capitalização|provisão matemática/i],
    ['Conhecimentos Bancários/Securitários', 'Consórcio', /patrimônio próprio|contemplação por lance/i],
    ['Conhecimentos Bancários/Securitários', 'Bancassurance', /seguradora assume o risco|venda casada/i],
    ['Conhecimentos Bancários/Securitários', 'Captação, intermediação e aplicação de recursos financeiros', /agentes superavitários|spread bancário/i],
    ['Conhecimentos Bancários/Securitários', 'Mercado financeiro e de capitais: conceitos básicos e principais instrumentos', /mercado primário|mercado secundário/i],
    ['Conhecimentos Bancários/Securitários', 'Regulação e supervisão dos mercados financeiro e securitário', /CNSP|Susep|CNPC|Previc/i],
    ['Conhecimentos Bancários/Securitários', 'Portabilidade', /portabilidade de crédito|Open Finance/i],
  ];
  for (const [subject, title, expected] of cases) {
    const lesson = getLesson(subject, { title });
    assert.ok(lesson, 'Aula ausente: ' + title);
    assert.ok(lesson.sections.length >= 8, 'Aprofundamento insuficiente: ' + title);
    const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
    assert.match(text, expected, 'Conteúdo específico ausente: ' + title);
    assert.ok(lesson.example, 'Exemplo aplicado ausente: ' + title);
    assert.ok(lesson.videoUrl, 'Videoaula ausente: ' + title);
  }
});

test('M05: CMN 4.966 lesson preserves the official 2026 transition details', () => {
  const lesson = getLesson('Conhecimentos Bancários/Securitários', {
    title: 'Resolução CMN nº 4.966/2021',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.match(text, /Resolução CMN nº 5\.346, de 19\/11\/2026/);
  assert.match(text, /DOU extra de 24\/11\/2026/);
  assert.match(text, /demais dispositivos da Res\. 5\.346 vigoram em 1º\/01\/2027/);
  assert.match(text, /até 31\/12\/2027/);
  assert.match(text, /até 30\/06\/2027/);
  assert.match(text, /1º\/01\/2028/);
  assert.match(text, /Capítulo V/i);
  assert.match(text, /Resolução BCB nº 618\/2026/);
});


test('M06: Matemática Financeira includes worked applications and decision checks across the syllabus', () => {
  const cases = [
    ['Razão, proporção, porcentagem e variação percentual', /Conferência de regra de três/, /relação é direta|relação é inversa/i],
    ['Juros simples e compostos', /Isolamento de incógnitas/, /n=J\/\(C·i\)/],
    ['Taxas: nominal, efetiva, proporcional, equivalente e real', /Conversão completa de taxa nominal/, /26,82%/],
    ['Capitalização e desconto simples e composto', /Comparação numérica: por dentro e por fora/, /R\$ 990/],
    ['Valor presente e valor futuro', /Exemplo com mais de um fluxo/, /R\$ 1\.033,06/],
    ['Séries de pagamentos (anuidades) e sistemas de amortização', /Antecipada versus postecipada/, /VP antecipado/],
    ['Fluxo de caixa e equivalência de capitais', /Sinal do VPL e decisão/, /R\$ 41,32/],
    ['Cálculo financeiro aplicado a crédito e investimentos', /CET como taxa que iguala fluxos/, /valor presente/],
    ['Análise de financiamentos e empréstimos', /Leitura da evolução do saldo/, /R\$ 412/],
    ['Matemática financeira aplicada ao mercado financeiro e bancário', /Roteiro de modelagem da operação/, /cinco decisões/],
  ];
  for (const [title, heading, expected] of cases) {
    const lesson = getLesson('Matemática Financeira', { title });
    assert.ok(lesson, 'Aula ausente: ' + title);
    const sections = lesson.sections.map(([h, body]) => h + ' ' + body);
    const section = sections.find(value => heading.test(value));
    assert.ok(section, 'Aprofundamento aplicado ausente: ' + title);
    assert.match(section, expected, 'Exemplo ou procedimento ausente: ' + title);
    assert.ok(lesson.example, 'Exemplo-base ausente: ' + title);
    assert.ok(lesson.videoUrl, 'Videoaula ausente: ' + title);
  }
});

test('Língua Portuguesa: grammar and interpretation guides include applied FCC-style checks', () => {
  const cases = [
    ['Compreensão e interpretação de textos', /Teste de sustentação da alternativa/, /alguns.*todos|hipótese em certeza/i],
    ['Emprego do sinal indicativo de crase', /Teste em construções frequentes/, /à medida que/],
    ['Concordância nominal e verbal', /Pares de correção em contexto/, /Havia dois pedidos pendentes/],
    ['Regência nominal e verbal', /Pares que a FCC costuma contrastar/, /assistiu ao treinamento/],
    ['Pontuação', /Restrição e explicação mudam o referente/, /Os clientes que atualizaram/],
    ['Redação: confronto e reconhecimento', /Checklist de equivalência/, /Nem todos foram aprovados/],
    ['Ortografia e acentuação', /Escolha entre formas homófonas/, /porquê/],
  ];
  for (const [title, heading, expected] of cases) {
    const lesson = getLesson('Língua Portuguesa', { title });
    assert.ok(lesson, 'Aula ausente: ' + title);
    const sections = lesson.sections.map(([h, body]) => h + ' ' + body);
    const section = sections.find(value => heading.test(value));
    assert.ok(section, 'Aprofundamento aplicado ausente: ' + title);
    assert.match(section, expected, 'Regra ou contraste ausente: ' + title);
    assert.ok(lesson.videoUrl, 'Videoaula ausente: ' + title);
  }
});

test('Língua Portuguesa: os demais tópicos gramaticais recebem aprofundamento específico', () => {
  const cases = [
    ['Pronomes', /próclise|ênclise|mesóclise/i],
    ['Vozes do verbo', /passiva sintética|índice de indeterminação do sujeito/i],
    ['Conectivos', /concessão|conclusão|causa/i],
    ['Coordenação e subordinação', /orações subordinadas substantivas|adjetivas|adverbiais/i],
    ['Elementos estruturais e processos de formação de palavras', /radical|afixos|derivação/i],
    ['Flexão nominal e verbal', /gênero e número|tempos, modos e pessoas/i],
    ['Discurso direto, indireto e indireto livre', /discurso indireto livre|narrador|personagem/i],
    ['Intertextualidade', /paródia|paráfrase|citação/i],
    ['Denotação e conotação', /denotação|conotação|ambiguidade/i],
    ['Sinonímia e antonímia', /sinonímia|antonímia|sinônimos|antônimos/i],
  ];

  for (const [title, expected] of cases) {
    const lesson = getLesson('Língua Portuguesa', { title });
    assert.ok(lesson, 'Aula ausente: ' + title);
    assert.ok(lesson.sections.length >= 6, 'Seções insuficientes: ' + title);
    const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
    assert.match(text, expected, 'Aprofundamento específico ausente: ' + title);
    assert.ok(lesson.example, 'Exemplo aplicado ausente: ' + title);
    assert.ok(lesson.videoUrl, 'Videoaula ausente: ' + title);
  }
});

test('Língua Portuguesa: colocação pronominal e voz passiva distinguem estruturas próximas', () => {
  const pronouns = getLesson('Língua Portuguesa', { title: 'Pronomes' });
  const pronounText = pronouns.sections.map(([, body]) => body).join(' ');
  assert.match(pronounText, /negação|palavras negativas/i);
  assert.match(pronounText, /próclise/i);
  assert.match(pronounText, /pronomes relativos/i);
  assert.match(pronounText, /mesóclise/i);
  assert.match(pronounText, /em se tratando/i);
  assert.match(pronounText, /cujo.*não admite artigo/i);
  assert.match(pronounText, /onde.*aonde/i);
  assert.match(pronounText, /concorda em gênero e número com o elemento possuído/i);

  const crase = getLesson('Língua Portuguesa', { title: 'Crase' });
  const craseText = crase.sections.map(([, body]) => body).join(' ');
  assert.match(crase.intro, /aquele\(s\).*aquela\(s\).*aquilo/i);
  assert.match(craseText, /à qual\/às quais/i);

  const voices = getLesson('Língua Portuguesa', { title: 'Vozes do verbo' });
  const voiceText = voices.sections.map(([, body]) => body).join(' ');
  assert.match(voiceText, /Vendem-se casas/i);
  assert.match(voiceText, /Precisa-se de analistas/i);
  assert.match(voiceText, /sujeito paciente/i);
});

test('LGPD: distingue a definição de encarregado do dever de indicação previsto no art. 41', () => {
  const lesson = getLesson('Informática e comportamentos digitais', {
    title: 'LGPD: fundamentos',
  });
  const text = lesson.sections.map(([, body]) => body).join(' ');
  assert.ok(text.includes('Lei nº 15.352/2026'));
  assert.ok(text.includes('art. 41'));
  assert.match(text, /controlador deverá indicar o encarregado/i);
  assert.match(text, /divulgar publicamente sua identidade e informações de contato/i);
});


test('Língua Portuguesa: concordância cobre estruturas especiais e contrastes de prova', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Concordância nominal e verbal' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /sujeito composto anteposto/i);
  assert.match(text, /sujeito composto.*depois do verbo/i);
  assert.match(text, /a maioria dos clientes compareceu\/compareceram/i);
  assert.match(text, /20% dos clientes faltaram/i);
  assert.match(text, /mais de um cliente reclamou/i);
  assert.match(text, /É proibida a entrada/i);
  assert.match(text, /Vendem-se casas.*Precisa-se de analistas/i);
});

test('Língua Portuguesa: regência distingue verbos polissêmicos e preposição dos relativos', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Regência nominal e verbal' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /implicar um custo.*implicar com alguém/i);
  assert.match(text, /esquecer-se de.*lembrar-se de/i);
  assert.match(text, /a pessoa a quem me dirigi/i);
  assert.match(text, /à qual obedeci/i);
  assert.match(text, /obedeceu às normas/i);
});

test('Língua Portuguesa: pontuação relaciona conectivos, deslocamento e estrutura oracional', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Pontuação' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /vírgula antes de mas, porém, contudo e todavia/i);
  assert.match(text, /antes de “e”.*sujeitos diferentes/i);
  assert.match(text, /oração adverbial anteposta.*separada por vírgula/i);
  assert.match(text, /oração substantiva.*não é separada/i);
  assert.match(text, /restritivas delimitam.*explicativas acrescentam/i);
});


test('Língua Portuguesa: conectivos distinguem relações próximas e valores contextuais', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Conectivos' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /mas.*oposição coordenativa/i);
  assert.match(text, /embora.*concessão subordinativa/i);
  assert.match(text, /razão de um fato.*justificativa de uma fala/i);
  assert.match(text, /pois.*explicação.*pois.*valor conclusivo/i);
  assert.match(text, /caso e para que.*subjuntivo/i);
  assert.match(text, /à medida que.*proporção/i);
});

test('Língua Portuguesa: coordenação e subordinação diferenciam causa, explicação e funções oracionais', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Coordenação e subordinação' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /aditivas somam.*adversativas contrapõem/i);
  assert.match(text, /oração causal.*oração explicativa/i);
  assert.match(text, /substituição por “isso”/i);
  assert.match(text, /restritivas delimitam.*explicativas acrescentam/i);
  assert.match(text, /orações subordinadas adverbiais.*causa, consequência, condição, concessão/i);
  assert.match(text, /reduzida.*infinitivo, gerúndio ou particípio/i);
  assert.match(text, /Não confunda oração causal subordinada com explicativa coordenada/i);
});


test('Língua Portuguesa: figuras de linguagem são classificadas pelo efeito contextual', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Figuras de linguagem' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /aliteração.*assonância.*onomatopeia/i);
  assert.match(text, /anáfora.*elipse.*zeugma.*hipérbato/i);
  assert.match(text, /ironia depende.*sentido literal.*intenção contextual/i);
  assert.match(text, /antítese.*paradoxo/i);
});

test('Língua Portuguesa: intertextualidade exige marcas e função da retomada', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Intertextualidade' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /epígrafe.*citação.*referência/i);
  assert.match(text, /paródia.*deslocamento crítico/i);
  assert.match(text, /marcas concretas.*expressão retomada/i);
  assert.match(text, /evite afirmar influência apenas porque dois textos tratam do mesmo assunto/i);
});

test('Língua Portuguesa: discurso relatado preserva pessoa, tempo e força da fala', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Discurso direto, indireto e indireto livre' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /ajustes na transposição/i);
  assert.match(text, /interrogativa indireta/i);
  assert.match(text, /força ilocucionária/i);
  assert.match(text, /vozes se misturam/i);
});

test('Língua Portuguesa: formação de palavras distingue processos próximos', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Elementos estruturais e processos de formação de palavras' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /prefixal e sufixal.*parassintética/i);
  assert.match(text, /infelizmente.*anoitecer/i);
  assert.match(text, /regressiva forma substantivo.*imprópria muda a classe/i);
  assert.match(text, /justaposição.*aglutinação/i);
});

test('Língua Portuguesa: flexão verbal diferencia infinitivo e particípios abundantes', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Flexão nominal e verbal' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /infinitivo pessoal e impessoal/i);
  assert.match(text, /É importante revisarmos/i);
  assert.match(text, /aceitado\/aceito.*entregado\/entregue/i);
  assert.match(text, /correlação verbal/i);
});


test('Língua Portuguesa: semântica lexical distingue polissemia, homonímia e ambiguidade', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Denotação e conotação' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /polissemia x homonímia/i);
  assert.match(text, /sentidos relacionados/i);
  assert.match(text, /ambiguidade lexical.*ambiguidade sintática/i);
  assert.match(text, /campo lexical.*campo semântico/i);
});

test('Língua Portuguesa: relações lexicais orientam substituição sem perda de sentido', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Sinonímia e antonímia' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /paronímia e homonímia/i);
  assert.match(text, /ratificar\/retificar/i);
  assert.match(text, /hiperônimo.*hipônimo/i);
  assert.match(text, /regência, colocação, formalidade/i);
});

test('Língua Portuguesa: flexão nominal distingue gêneros e plurais compostos', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Flexão nominal e verbal' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /comuns de dois gêneros/i);
  assert.match(text, /sobrecomuns/i);
  assert.match(text, /epicenos/i);
  assert.match(text, /plural dos compostos/i);
  assert.match(text, /guarda-chuvas/i);
  assert.match(text, /bastante.*meio.*mesmo.*anexo.*obrigado/i);
});


test('Língua Portuguesa: interpretação distingue pressuposto, implicatura e modalização', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Compreensão e interpretação de textos' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /pressuposto e implicatura/i);
  assert.match(text, /marcas linguísticas/i);
  assert.match(text, /inferência pragmática.*cancelável/i);
  assert.match(text, /modalizadores epistêmicos.*deônticos.*avaliativos/i);
  assert.match(text, /responsabilidade enunciativa/i);
});

test('Língua Portuguesa: contexto histórico orienta leitura sem anacronismo ou extrapolação', () => {
  const lesson = getLesson('Língua Portuguesa', { title: 'Relação do texto com seu contexto histórico' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /contexto de produção e recepção/i);
  assert.match(text, /vocabulário histórico e anacronismo/i);
  assert.match(text, /significado contemporâneo.*significado documentado/i);
  assert.match(text, /contexto como evidência, não como substituto/i);
});


test('Informática: LGPD contempla exceção de encarregado e prazo diferenciado vigente para pequenos agentes', () => {
  const lesson = getLesson('Informática e Comportamentos Digitais', { title: 'LGPD: fundamentos' });
  const text = lesson.sections.map(([heading, body]) => heading + ' ' + body).join(' ');
  assert.match(text, /filiação a sindicato ou a organização de caráter religioso/i);
  assert.match(text, /não são obrigados a indicar encarregado/i);
  assert.match(text, /disponibilizar canal de comunicação com o titular/i);
  assert.match(text, /ANPD pode determinar.*cumprimento/i);
  assert.match(text, /não mantém a exceção.*integridade física ou moral.*segurança nacional/i);
  assert.match(text, /prazos.*contados em dobro/i);
});
