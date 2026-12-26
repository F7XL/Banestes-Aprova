/** Subject-specific lesson material, loaded only when this discipline is opened. */
export function resolveLessonData(subject, title) {
const m06TopicDeepening = [
[/^Razão, proporção/i,[
['1. Razão e grandezas','Razão compara duas grandezas por quociente. Antes de dividir, confira se as unidades são compatíveis; converta minutos em horas, meses em anos e percentuais em números decimais quando necessário. A ordem importa: a razão de A para B é A/B, não B/A.'],
['2. Proporção e propriedade','Proporção é igualdade entre razões: a/b=c/d, com b e d diferentes de zero. Na proporção, o produto dos extremos é igual ao produto dos meios: a·d=b·c. Essa propriedade fundamenta regra de três e divisão proporcional.'],
['3. Percentual e base de cálculo','x% de V é (x/100)·V. Identifique sempre a base: aumento de 20% sobre 100 resulta em 120; desconto de 20% sobre 120 resulta em 96, não em 100. Percentuais sucessivos incidem sobre bases sucessivamente alteradas.'],
['4. Variação relativa','Variação percentual=(valor final−valor inicial)/valor inicial ×100%. O denominador é o valor inicial. Para comparar variações em períodos, mantenha a mesma base e diferencie pontos percentuais de variação percentual.'],
['5. Divisão proporcional e regra de três','Na divisão diretamente proporcional, distribua o total na razão indicada; na inversa, use os inversos dos fatores. Na regra de três, defina as grandezas e analise se crescem juntas ou em sentidos opostos antes de montar a proporção.'],
['6. Conferência de regra de três','Antes de multiplicar em cruz, identifique a relação entre as grandezas. Se ambas crescem ou diminuem juntas, a relação é direta; se uma cresce enquanto a outra diminui, é inversa. Exemplo: 4 atendentes processam 120 cadastros em 3 horas; mantendo produtividade, 6 atendentes fazem o mesmo volume em 2 horas. Confira a unidade final e se a resposta é compatível com a situação.']
]],
[/^Juros simples/i,[
['1. Modelo e fórmula','Juros simples incidem sempre sobre o capital inicial: J=C·i·n. Montante M=C+J=C(1+i·n). C é capital, i é taxa por período e n é número de períodos; taxa e prazo precisam estar na mesma unidade temporal.'],
['2. Interpretação da taxa','Taxa de 2% ao mês corresponde a 0,02 por mês. Em juros simples, 2% ao mês por 6 meses gera juros de 12% do capital inicial. A proporcionalidade temporal não significa equivalência financeira entre taxas de regimes diferentes.'],
['3. Juros compostos','Nos compostos, cada período incide sobre o montante anterior: M=C(1+i)^n e J=M−C. Não aplique a fórmula simples em regime composto. A diferença cresce com taxa e prazo, pois há juros sobre juros.'],
['4. Comparação dos regimes','Para C e i positivos, os montantes simples e compostos coincidem em n=0 e n=1; para períodos inteiros maiores que um, compostos superam simples. Compare sempre o mesmo capital, taxa, prazo e convenção.'],
['5. Taxas e prazos fracionários','Não misture taxa mensal com prazo anual sem conversão. Em compostos, taxa equivalente usa potência; em simples, taxas proporcionais são lineares. Prazo fracionário exige observar a convenção contratual e o regime indicado.'],['6. Exemplo resolvido','Capital de R$ 1.000 a 2% ao mês por 3 meses: em juros simples, J=1.000×0,02×3=R$ 60 e M=R$ 1.060; em compostos, M=1.000×(1,02)³=R$ 1.061,21 (aprox.). A diferença decorre da capitalização dos juros.'],
['7. Isolamento de incógnitas','Quando a questão pede prazo ou taxa, reorganize a fórmula antes de substituir: n=J/(C·i) e i=J/(C·n). Exemplo: juros simples de R$ 90 sobre capital de R$ 1.500, à taxa de 1,5% ao mês, correspondem a n=90/(1.500×0,015)=4 meses. Não confunda prazo com quantidade de capitalizações.']
]],
[/^Taxas: nominal/i,[
['1. Taxa nominal','Taxa nominal anual é cotada para um ano, mas pode ser convertida em taxa periódica proporcional quando há capitalização subperiódica. Informe a frequência de capitalização; a taxa nominal, isoladamente, não revela o rendimento efetivo.'],
['2. Taxa efetiva','Taxa efetiva representa a variação financeira efetiva no período de referência, considerando capitalização. Se taxa nominal anual j capitaliza m vezes ao ano, a taxa periódica proporcional é j/m e a efetiva anual é (1+j/m)^m−1.'],
['3. Taxas proporcionais','Taxas proporcionais mantêm razão linear com o tempo: em regime simples, 12% ao ano corresponde a 1% ao mês. Essa relação não deve ser usada como equivalência composta.'],
['4. Taxas equivalentes','Taxas equivalentes produzem o mesmo fator de capitalização em horizontes iguais. Para compostos: (1+i_a)=(1+i_m)^12. Exemplo: converter taxa mensal para anual exige elevar o fator a 12, não multiplicar a taxa por 12.'],
['5. Taxa real e inflação','Taxa real desconta a inflação. Relação exata de Fisher: 1+i_nominal=(1+i_real)(1+π). Logo i_real=(1+i_nominal)/(1+π)−1. A subtração i_nominal−π é aproximação para taxas pequenas.'],['6. Exemplo resolvido','Se a taxa nominal efetiva é 10% no ano e a inflação no mesmo período é 4%, a taxa real exata é 1,10/1,04−1=0,057692..., ou aproximadamente 5,77%, e não 6% (resultado da subtração aproximada).'],
['7. Conversão completa de taxa nominal','Se uma taxa nominal anual de 24% prevê capitalização mensal, a taxa periódica é 24%/12=2% ao mês; a taxa efetiva anual é (1,02)^12−1≈26,82%. O resultado supera 24% porque há capitalização intranual. Só compare taxas depois de igualar período e regime.']
]],
[/^Capitalização e desconto/i,[
['1. Capitalização simples e composta','Capitalização transforma capital presente em montante futuro. Simples: M=C(1+in). Composta: M=C(1+i)^n. A escolha depende do regime contratual e do enunciado; não são fórmulas intercambiáveis.'],
['2. Desconto racional simples','Desconto racional simples é calculado sobre o valor atual: A=N/(1+in), D=N−A. O desconto é “por dentro”, pois a taxa incide sobre o valor atual, e não diretamente sobre o nominal.'],
['3. Desconto comercial simples','Desconto comercial simples incide sobre o valor nominal: D=N·i·n e A=N(1−in). É desconto “por fora”. Para mesmas condições, tende a produzir valor atual menor que o desconto racional simples.'],
['4. Desconto composto racional','No desconto racional composto, valor atual A=N/(1+i)^n. O desconto é N−A. É a operação inversa da capitalização composta e preserva equivalência financeira na mesma taxa e prazo.'],
['5. Desconto comercial composto','No desconto comercial composto, A=N(1−i)^n, conforme convenção do modelo. Não confunda com o racional composto. Confira se o enunciado usa desconto bancário/comercial ou racional e identifique a base da taxa.'],
['6. Comparação numérica: por dentro e por fora','Para nominal de R$ 1.100, taxa simples de 10% e um período, o desconto racional dá A=1.100/1,10=R$ 1.000; o comercial dá A=1.100×(1−0,10)=R$ 990. A diferença decorre da base de cálculo. Identifique no enunciado se o desconto incide sobre valor atual ou nominal.']
]],
[/^Valor presente/i,[
['1. Valor presente e futuro','Valor futuro capitaliza o valor presente: VF=VP(1+i)^n. Valor presente desconta fluxo futuro: VP=VF/(1+i)^n. A taxa deve corresponder ao período entre datas e o fluxo deve ser posicionado no tempo correto.'],
['2. Equivalência de capitais','Capitais em datas diferentes só podem ser comparados após deslocamento para uma mesma data focal por capitalização ou desconto. A escolha da data focal não altera a equivalência se taxa e convenções forem consistentes.'],
['3. Fluxos múltiplos','Para fluxos distintos, some os valores presentes de cada fluxo: VP=Σ CF_t/(1+i)^t. Entradas e saídas devem conservar sinais; o instante zero não é descontado.'],
['4. Taxa e prazo','Use taxa efetiva compatível com o intervalo entre períodos. Se fluxos mensais e taxa anual, converta a taxa para mês ou períodos para ano conforme regime. Em compostos, equivalência requer fator de potência.'],
['5. Aplicação bancária','Em crédito, valor liberado pode diferir do valor nominal financiado por tarifas, tributos e seguros. Para avaliar custo, considere fluxo de caixa efetivo e CET, não apenas taxa anunciada.'],
['6. Exemplo com mais de um fluxo','À taxa efetiva de 10% por período, receber R$ 500 em t=1 e R$ 700 em t=2 equivale hoje a VP=500/1,10+700/(1,10)^2≈R$ 1.033,06. Desconte cada fluxo pelo número de períodos correspondente; não desconte a soma como se todos os valores fossem recebidos na mesma data.']
]],
[/^Séries de pagamentos/i,[
['1. Anuidade e periodicidade','Série uniforme possui pagamentos iguais em intervalos regulares. Identifique número de parcelas, valor, taxa por período e momento do primeiro pagamento. Anuidade postecipada paga ao final de cada período; antecipada, no início.'],
['2. Valor presente postecipado','Para n pagamentos R ao fim de cada período, VP=R[1−(1+i)^−n]/i. A fórmula supõe taxa constante, pagamentos uniformes e primeiro fluxo em t=1.'],
['3. Valor futuro da série','VF=R[(1+i)^n−1]/i para pagamentos postecipados. Para série antecipada, multiplique o valor da série postecipada por (1+i), pois cada parcela é deslocada um período para antes.'],
['4. Sistemas de amortização','No SAC, amortização é constante e prestação tende a cair com juros decrescentes. Na Tabela Price, prestação é constante sob taxa e periodicidade constantes; juros caem e amortização cresce.'],
['5. Componentes e saldo','Prestação=amortização+juros+encargos, conforme contrato. Saldo devedor evolui subtraindo amortização; no período seguinte, juros incidem sobre saldo atualizado segundo convenção. Não confunda amortização com prestação.'],['6. Exemplo comparativo','Financiamento de R$ 1.200 em 3 meses, sem entrada e à taxa de 1% ao mês: no SAC, amortização mensal é R$ 400; juros são R$ 12, R$ 8 e R$ 4, gerando prestações de R$ 412, R$ 408 e R$ 404. Na Price, a prestação constante é calculada por PV·i/[1−(1+i)⁻ⁿ], aproximadamente R$ 408,03.'],
['7. Antecipada versus postecipada','Em uma série antecipada, cada pagamento ocorre um período antes da série postecipada correspondente. Por isso, para a mesma prestação, taxa e quantidade, VP antecipado=VP postecipado×(1+i). Antes de aplicar a fórmula, desenhe a linha do tempo e confirme se a primeira parcela ocorre hoje ou ao fim do primeiro período.']
]],
[/^Fluxo de caixa/i,[
['1. Linha do tempo','Represente cada entrada e saída com data e sinal. A data zero é a data focal inicial; recebimentos são positivos e pagamentos negativos sob convenção usual, mas mantenha consistência.'],
['2. Equivalência financeira','Dois fluxos são equivalentes se, descontados/capitalizados à mesma taxa e para a mesma data focal, resultarem no mesmo valor. Igualdade nominal em datas distintas não significa equivalência.'],
['3. Valor presente líquido','VPL é soma dos fluxos descontados, incluindo investimento inicial: VPL=Σ CF_t/(1+i)^t. VPL positivo indica valor presente dos benefícios superior ao custo, sob taxa e estimativas adotadas.'],
['4. Taxa interna de retorno','TIR é taxa que zera o VPL. Pode haver múltiplas TIR ou nenhuma TIR economicamente interpretável em fluxos com mais de uma mudança de sinal; não trate a TIR como resposta universal.'],
['5. Comparação de alternativas','Compare alternativas com mesmo horizonte e premissas. Considere datas, risco, tributos, custos, valor residual e taxa mínima de atratividade. Evite comparar taxa nominal de um produto com retorno efetivo de outro.'],
['6. Sinal do VPL e decisão','Considere investimento inicial de R$ 1.000 e entradas de R$ 600 ao fim de cada um dos dois anos. A 10% ao ano, VPL=−1.000+600/1,10+600/(1,10)^2≈R$ 41,32. O sinal positivo indica valor presente líquido positivo sob essas premissas; não elimina risco nem garante que as projeções se realizem.']
]],
[/^Cálculo financeiro aplicado/i,[
['1. Custo efetivo total','A Resolução CMN nº 4.881/2020 define o CET como taxa anual que consolida, na data do cálculo, encargos e despesas da operação; ele é obtido a partir do fluxo completo de liberações e pagamentos, com os intervalos de tempo entre as datas. O cálculo considera amortizações, juros, tarifas, tributos, seguros e demais despesas vinculadas, inclusive serviços de terceiros contratados pela instituição e de responsabilidade do tomador, ainda que não integrem o valor financiado. A norma disciplina a oferta e a contratação de crédito e arrendamento mercantil financeiro com pessoas naturais (inclusive empresários individuais) e pessoas jurídicas enquadradas como microempresas e empresas de pequeno porte. Não se aplica a operações de repasse de recursos externos nem a crédito rural (art. 9º). O CET deve ser informado previamente ao cliente e também na publicidade que apresente taxas de juros; o demonstrativo deve ser disponibilizado e inserido em destaque no contrato quando a operação for contratada (arts. 5º a 8º). Compare CETs com mesma base, valor, prazo e condições.'],
['2. Crédito e saldo','Em empréstimos, separe valor contratado, valor líquido recebido, saldo devedor, juros, amortização e encargos. Antecipação de pagamento pode reduzir juros futuros conforme regras legais e contratuais.'],
['3. Investimentos','Compare rentabilidade bruta e líquida, tributação, taxas, prazo, liquidez, risco de crédito e garantias. Rentabilidade passada não garante futura; produtos com indexadores diferentes exigem horizonte e base comparáveis.'],
['4. Inflação e poder de compra','Retorno nominal mede variação monetária; retorno real considera inflação. Um ganho nominal positivo pode representar perda real se ficar abaixo da inflação no período.'],
['5. Conferência de cálculo','Verifique unidade da taxa, número de períodos, arredondamento, sinal dos fluxos e coerência do resultado. Faça estimativa de ordem de grandeza antes de aceitar resultado de calculadora.'],
['6. CET como taxa que iguala fluxos','O CET não é a soma simples de juros, tarifas e tributos. Ele é a taxa anual que iguala, em valor presente, o crédito efetivamente disponibilizado aos pagamentos e despesas da operação, respeitando as datas. Monte a linha do tempo com valor líquido recebido e cada desembolso; a taxa que zera a diferença entre esses valores presentes representa o custo efetivo.']
]],
[/^Análise de financiamentos/i,[
['1. Estrutura da operação','Identifique preço à vista, entrada, valor financiado, número de parcelas, taxa, sistema de amortização, periodicidade e despesas. O valor financiado pode incluir encargos quando contratualmente permitidos.'],
['2. SAC','Amortização constante A=PV/n. Juros do período são taxa multiplicada pelo saldo inicial do período; prestação é amortização mais juros. Com taxa fixa, prestações decrescem ao longo do tempo.'],
['3. Price','Prestação uniforme R=PV·i/[1−(1+i)^−n]. Juros são calculados sobre saldo devedor; amortização é a diferença entre prestação e juros. No início, parcela maior da prestação costuma ser juros.'],
['4. Comparação e custo','Compare custo total, CET, saldo ao longo do tempo, seguros e tarifas, e não apenas a parcela inicial. Uma parcela menor pode decorrer de prazo maior e elevar custo total.'],
['5. Liquidação antecipada','A liquidação antecipada total ou parcial deve observar redução proporcional de juros e demais acréscimos, nos termos do CDC e da regulamentação. Diferencie amortização extraordinária de quitação integral.'],
['6. Leitura da evolução do saldo','Em um financiamento de R$ 1.200, a 1% ao mês por três meses, o SAC amortiza R$ 400 por mês: juros de R$ 12, R$ 8 e R$ 4 e prestações de R$ 412, R$ 408 e R$ 404. Na Price, a prestação uniforme é aproximadamente R$ 408,03; no início, a parcela de juros é maior e a amortização menor. Arredondamentos podem exigir ajuste residual na última prestação.']
]],
[/^Matemática financeira aplicada/i,[
['1. Produtos e indexadores','Identifique se a remuneração é prefixada, pós-fixada ou híbrida. CDI, Selic, TR, IPCA e outros indexadores têm natureza e periodicidade próprias; não some taxas sem verificar a fórmula contratual.'],
['2. Rentabilidade líquida','Desconte IR, IOF quando aplicável, taxas e custos para comparar retorno líquido. Em produtos tributados, prazo pode alterar alíquota; não aplique tabela tributária sem identificar produto e regime.'],
['3. Risco e garantia','FGC cobre apenas produtos elegíveis, dentro de limites e condições; fundos de investimento, ações e debêntures não têm cobertura do FGC. Garantia não elimina risco de liquidez ou de mercado.'],
['4. Comparação de taxas','Converta taxas para mesma base temporal e regime. Uma taxa anual efetiva deve ser comparada a outra anual efetiva; percentual do CDI não é taxa prefixada.'],
['5. Decisão financeira','A escolha depende de objetivo, prazo, liquidez, risco, tributação e custos. O maior retorno anunciado não é necessariamente o maior retorno líquido nem o mais adequado.'],
['6. Roteiro de modelagem da operação','Traduza o enunciado em cinco decisões: (1) qual é o capital ou valor líquido; (2) qual regime e convenção de desconto; (3) qual taxa e período; (4) quais datas e fluxos; (5) qual grandeza é pedida. Só então escolha a fórmula. Ao final, confira unidade, sinal, arredondamento e plausibilidade econômica do resultado.']
]]
];
const m06Specific = /matemática financeira/i.test(subject) ? (m06TopicDeepening.find(entry => entry && entry[0] instanceof RegExp && entry[0].test(title))?.[1] || null) : null;
return { specificDeepening: m06Specific };
}
