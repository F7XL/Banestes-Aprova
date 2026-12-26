/** Subject-specific lesson material, loaded only when this discipline is opened. */
export function resolveLessonData(subject, title) {
const m07TopicDeepening = [
[/^Conceitos básicos de estatística/i,[
['1. Estatística descritiva e inferencial','Descritiva organiza, resume e apresenta dados observados. Inferencial usa amostras para estimar características da população e testar hipóteses, sujeita a incerteza e desenho amostral.'],
['2. Unidade, variável e dado','Unidade estatística é elemento observado; variável é característica medida. Variáveis qualitativas classificam categorias; quantitativas discretas contam e contínuas medem. Identifique unidade de análise e escala antes de calcular.'],
['3. Escalas de mensuração','Nominal classifica sem ordem; ordinal possui ordem sem distâncias necessariamente iguais; intervalar tem diferenças comparáveis e zero arbitrário; razão possui zero absoluto. A escala condiciona operações e estatísticas válidas.'],
['4. Parâmetro e estatística','Parâmetro descreve população (μ, σ²); estatística é calculada na amostra (x̄, s²). Não use símbolos ou fórmulas amostrais como se descrevessem automaticamente toda a população.'],
['5. Qualidade e viés','Erros de cobertura, não resposta, seleção e mensuração comprometem conclusões. Grande amostra não corrige automaticamente viés sistemático. Verifique origem, período, definição e completude dos dados.'],
['6. Exemplo de leitura de base','Uma base registra 8.000 contratos ativos em 31 de dezembro. Esse número descreve o estoque nessa data, não o total de contratos celebrados durante o ano. Antes de calcular uma taxa, defina se o denominador é estoque médio, saldo final, clientes únicos ou operações realizadas.']
]],
[/^População, amostra/i,[
['1. População e amostra','População é conjunto de unidades de interesse; amostra é subconjunto observado. Censo tenta observar toda a população; amostragem coleta parte dela para inferência.'],
['2. Amostragem aleatória simples','Cada unidade tem probabilidade conhecida e igual de seleção em desenho equiprovável. Exige cadastro adequado da população; sorteio de conveniência não é aleatório simples.'],
['3. Estratificada e por conglomerados','Estratificada divide a população em estratos e seleciona unidades em cada estrato, buscando representação/precisão. Conglomerados seleciona grupos naturais e observa unidades dentro deles; pode reduzir custo, mas aumentar variância.'],
['4. Sistemática e conveniência','Sistemática seleciona unidades a intervalos regulares após início aleatório; periodicidade da lista pode introduzir viés. Conveniência escolhe unidades acessíveis e não sustenta inferência probabilística sem fortes ressalvas.'],
['5. Erro amostral e não amostral','Erro amostral decorre de observar amostra em vez do censo. Erros não amostrais incluem cobertura, resposta, medição e processamento e podem ocorrer até em censos.'],
['6. Exemplo: estratos e conglomerados','Para pesquisar clientes de 20 agências, selecionar aleatoriamente clientes de cada agência caracteriza amostragem estratificada se as agências forem os estratos e houver seleção dentro de todas elas. Sortear cinco agências e pesquisar seus clientes caracteriza amostragem por conglomerados. O nome do desenho depende de como as unidades são selecionadas, não apenas de existirem grupos.']
]],
[/^Organização, representação/i,[
['1. Tabela de frequências','Frequência absoluta conta ocorrências; relativa divide pela quantidade total; acumulada soma até determinada classe/categoria. Frequências relativas devem somar 1 ou 100%, salvo arredondamento.'],
['2. Classes e intervalos','Em dados contínuos agrupados, classes devem ser mutuamente exclusivas e cobrir os dados. Declare limites e convenção de inclusão para evitar dupla contagem em fronteiras.'],
['3. Gráficos adequados','Barras comparam categorias; setores mostram composição de um todo; histograma representa distribuição quantitativa contínua por classes; linha mostra evolução temporal. Não confunda histograma com gráfico de barras.'],
['4. Eixos e escalas','Observe origem, intervalos, unidade, escala linear/logarítmica e recorte dos eixos. Eixo truncado pode exagerar diferenças; áreas e volumes em gráficos podem distorcer percepção.'],
['5. Leitura crítica','Verifique fonte, período, população, denominador, unidade e se o gráfico apresenta valores absolutos ou relativos. Correlação visual não demonstra causalidade.'],
['6. Exemplo: frequência relativa','Em uma amostra de 40 atendimentos, 10 foram presenciais, 18 por aplicativo e 12 por telefone. As frequências relativas são 25%, 45% e 30%, respectivamente; somam 100%. Se o gráfico mostrar 18 atendimentos por aplicativo, isso corresponde a 45% da amostra, não a 18%.']
]],
[/^Medidas de tendência central/i,[
['1. Média aritmética','Média simples x̄=Σxᵢ/n. É sensível a valores extremos e usa todas as observações. Se os dados forem agrupados, usa-se aproximação por pontos médios das classes.'],
['2. Média ponderada','Média ponderada = Σ(wᵢxᵢ)/Σwᵢ. Pesos representam importância, frequência ou participação. Não divida pela quantidade de observações se a soma dos pesos for outra.'],
['3. Mediana','Ordene os dados. Para n ímpar, é o termo central; para n par, média dos dois centrais. É resistente a extremos e adequada para distribuições assimétricas.'],
['4. Moda','Moda é valor ou categoria mais frequente. Pode haver uma moda, várias modas ou nenhuma moda única. Em dados agrupados, classe modal é a de maior frequência.'],
['5. Escolha da medida','Média é útil para equilíbrio aritmético; mediana para centro robusto; moda para valor/categoria mais comum. Não existe medida universalmente melhor: depende da escala e distribuição.'],['6. Exemplo resolvido','Nos dados 2, 4, 4 e 10, a média é 5, a mediana é 4 e a moda é 4. O valor extremo 10 eleva a média, enquanto mediana e moda permanecem no centro mais representativo desse conjunto.'],
['7. Exemplo de média ponderada','Uma avaliação tem prova com peso 2 e trabalho com peso 3. Com notas 7 e 9, a média ponderada é (7×2+9×3)/(2+3)=41/5=8,2. Dividir por 2, em vez da soma dos pesos, produziria resultado incorreto.']
]],
[/^Medidas de dispersão/i,[
['1. Amplitude','Amplitude total = máximo−mínimo. É simples, mas depende apenas dos extremos e é sensível a valores atípicos.'],
['2. Variância populacional','Para população: σ²=Σ(xᵢ−μ)²/N. Usa N e mede dispersão quadrática em unidades ao quadrado. Desvio padrão populacional é raiz quadrada da variância.'],
['3. Variância amostral','Para amostra: s²=Σ(xᵢ−x̄)²/(n−1), no estimador usual não viesado da variância populacional sob amostragem aleatória. O divisor n−1 é a correção de Bessel; não confundir com variância descritiva da amostra dividida por n.'],
['4. Desvio padrão e coeficiente de variação','Desvio padrão tem a mesma unidade dos dados. CV=s/x̄×100% (ou σ/μ para população) compara dispersão relativa e é interpretável sobretudo com média positiva e escala de razão; próximo de zero torna CV instável.'],
['5. Interpretação','Maior variância/desvio padrão indica maior dispersão absoluta em relação à média. Compare CV quando escalas/médias diferem e condições permitem. Dispersão zero significa observações iguais.'],['6. Exemplo resolvido','Considere a população {2, 4, 6}: μ=4 e σ²=[(2−4)²+(4−4)²+(6−4)²]/3=8/3. Se os mesmos valores forem tratados como amostra, s²=8/(3−1)=4. O conjunto é o mesmo; muda o objetivo e o divisor.'],
['7. Exemplo de coeficiente de variação','Duas carteiras têm retornos médios positivos: A tem média 10 e desvio padrão 2; B tem média 20 e desvio padrão 3. Os CVs são 20% e 15%, respectivamente. B apresenta menor dispersão relativa, embora seu desvio padrão absoluto seja maior.']
]],
[/^Probabilidade: conceitos/i,[
['1. Experimento e espaço amostral','Experimento aleatório tem resultado incerto; espaço amostral Ω reúne resultados possíveis; evento é subconjunto de Ω. Evento certo é Ω e impossível é conjunto vazio.'],
['2. Probabilidade clássica','Quando resultados elementares são equiprováveis, P(A)=n(A)/n(Ω). Não use contagem simples quando resultados não têm a mesma probabilidade.'],
['3. Axiomas e complemento','0≤P(A)≤1; P(Ω)=1; para eventos disjuntos P(A∪B)=P(A)+P(B). Complemento: P(Aᶜ)=1−P(A).'],
['4. União e interseção','P(A∪B)=P(A)+P(B)−P(A∩B). Se A e B são mutuamente exclusivos, interseção é vazia. Se independentes, P(A∩B)=P(A)P(B); exclusão mútua não é sinônimo de independência.'],
['5. Contagem aplicada','Princípio multiplicativo conta escolhas em etapas; princípio aditivo soma casos disjuntos. Permutação considera ordem; combinação não considera ordem. Defina o espaço amostral antes de aplicar fórmula.'],
['6. Exemplo com dois dados','Ao lançar dois dados honestos, há 36 pares ordenados equiprováveis. A soma 7 ocorre em seis pares: (1,6), (2,5), (3,4), (4,3), (5,2) e (6,1); logo P(soma 7)=6/36=1/6. Para “ao menos um 6”, use o complemento: 1−(5/6)²=11/36.']
]],
[/^Probabilidade condicional/i,[
['1. Definição','P(A|B)=P(A∩B)/P(B), para P(B)>0. A informação de que B ocorreu altera o espaço de referência; o denominador é P(B), não P(A).'],
['2. Regra do produto','P(A∩B)=P(A|B)P(B)=P(B|A)P(A). É útil para árvores de probabilidade e eventos em sequência.'],
['3. Independência','A e B são independentes quando P(A|B)=P(A), equivalentemente P(A∩B)=P(A)P(B), se probabilidades condicionais estiverem definidas. Independência é relação probabilística, não ausência de relação causal.'],
['4. Teorema da probabilidade total','Se B₁,...,Bₙ formam partição, P(A)=ΣP(A|Bᵢ)P(Bᵢ). A partição deve ser exaustiva e mutuamente exclusiva.'],
['5. Bayes','P(Bⱼ|A)=P(A|Bⱼ)P(Bⱼ)/ΣP(A|Bᵢ)P(Bᵢ). Atualiza probabilidade a priori após observar evidência. Atenção à taxa-base e à diferença entre falso positivo e probabilidade de doença/condição após teste.'],['6. Exemplo com taxa-base','Em 1.000 operações, suponha 1% realmente fraudulenta; um alerta detecta 90% das fraudes e gera falso positivo em 5% das operações legítimas. Esperam-se 9 alertas verdadeiros e cerca de 49,5 falsos positivos. Entre os alertas, a proporção de fraudes é 9/(9+49,5)≈15,4%, não 90%.']
]],
[/^Distribuições de frequência/i,[
['1. Distribuição discreta e contínua','Variável discreta assume valores contáveis; contínua pode assumir qualquer valor em intervalo. Em variável contínua, probabilidade de valor pontual é zero em modelos contínuos; calculam-se intervalos.'],
['2. Distribuição normal','Normal é contínua, simétrica e unimodal, definida por média μ e desvio padrão σ. Média, mediana e moda coincidem; área total sob a curva é 1.'],
['3. Padronização','Escore z=(x−μ)/σ transforma observação em número de desvios padrão em relação à média. Use tabela/função acumulada conforme a questão; P(X≤x) é área à esquerda.'],
['4. Regra empírica','Na normal, aproximadamente 68% dos valores ficam em μ±1σ, 95% em μ±2σ e 99,7% em μ±3σ. São aproximações, não percentuais exatos universais.'],
['5. Frequência e normalidade','Histograma pode sugerir simetria e forma, mas não prova normalidade. Avalie assimetria, valores extremos, tamanho da amostra e contexto antes de aplicar modelo normal.'],
['6. Exemplo: escore padronizado','Se X tem distribuição normal com média 100 e desvio padrão 15, para x=130 o escore é z=(130−100)/15=2. Assim, P(X≤130)≈0,9772 e P(X>130)≈0,0228. A tabela normal acumulada informa a área à esquerda; para a cauda direita, subtraia de 1.']
]],
[/^Análise e interpretação de indicadores/i,[
['1. Indicador e denominador','Leia definição, numerador, denominador, população, período e unidade. Taxas e índices podem mudar drasticamente conforme a base; compare conceitos idênticos.'],
['2. Variação absoluta e relativa','Variação absoluta é diferença entre valores; relativa divide a diferença pelo valor inicial. Em séries temporais, distinga variação mensal, acumulada no ano e em 12 meses.'],
['3. Índices e números-índice','Índice compara grandeza com período-base, frequentemente igual a 100. Mudança da base não altera variações econômicas se reencadeamento correto for feito, mas altera níveis apresentados.'],
['4. Correlação e causalidade','Correlação mede associação, não prova que uma variável causa outra. Confundimento, causalidade reversa e tendências comuns podem explicar associação.'],
['5. Comunicação responsável','Não omita incerteza, revisão, sazonalidade ou limitações metodológicas. Gráficos e indicadores devem apoiar, não substituir, análise do contexto.'],
['6. Exemplo de variação e base','Um indicador passa de 80 para 100: a variação absoluta é +20 e a relativa é 20/80=25%. Se depois recua de 100 para 80, cai 20%, não 25%, porque a base agora é 100. A sequência retorna ao valor inicial, mas os percentuais não se anulam.']
]],
[/^Aplicações em contextos financeiros/i,[
['1. Indicadores bancários','Índices de inadimplência, custo de crédito, liquidez e rentabilidade dependem de definições e bases específicas. Não compare indicadores de instituições sem conferir metodologia.'],
['2. Risco e probabilidade','Probabilidade de inadimplência é estimativa condicionada a dados e modelo, não certeza sobre um cliente. Taxa-base e qualidade dos dados influenciam resultados.'],
['3. Séries e inflação','Valores nominais não são diretamente comparáveis em períodos longos sem considerar inflação. Use valores reais quando a questão exigir poder de compra constante.'],
['4. Amostragem e pesquisa','Pesquisas com clientes precisam de amostra e questionário adequados. Amostra autoselecionada pode super-representar clientes mais engajados ou insatisfeitos.'],
['5. Decisão e limites','Indicadores resumem fenômenos e podem esconder heterogeneidade. Combine medidas centrais, dispersão, distribuição e contexto; não tire conclusão causal de correlação isolada.'],
['6. Exemplo de perda esperada','Uma carteira tem exposição de R$ 100.000, probabilidade estimada de inadimplência de 2% e perda em caso de inadimplência de 40% da exposição. Pela simplificação EL=PD×LGD×EAD, a perda esperada é 0,02×0,40×100.000=R$ 800. É uma estimativa agregada, não previsão certa de qual cliente deixará de pagar.']
]]
];
const m06Specific = /matemática financeira/i.test(subject) ? (m06TopicDeepening.find(entry => entry && entry[0] instanceof RegExp && entry[0].test(title))?.[1] || null) : null;
const m07Specific = /probabilidade e estatística/i.test(subject) ? (m07TopicDeepening.find(entry => entry && entry[0] instanceof RegExp && entry[0].test(title))?.[1] || null) : null;
return { specificDeepening: m07Specific };
}
