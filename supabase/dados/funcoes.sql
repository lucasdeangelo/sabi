-- Conteúdo inicial da trilha "ENEM Matemática: Funções": perguntas-guia, dicas, resumos, 36 questões e um campeonato.
-- Texto próprio do Saber Fácil (origem 'manual'). Pode rodar mais de uma vez: não duplica.
-- Local: roda sozinho no `npm run db:reset`. Online: rode uma vez no SQL Editor, depois das migrações.

begin;

update public.trilha set area = 'Matemática', raciocinio = 'Primeiro a linguagem das funções e a leitura de gráficos. Depois retas e parábolas, que são a base de quase todo problema. Exponencial e logaritmo fecham a trilha, porque usam tudo isso.' where id = '873a6b9e-0fe2-4bc7-90d5-05b2962e1058';
update public.modulo set porque = 'Tudo no resto da trilha usa domínio, imagem e leitura de gráfico. Vale firmar isso antes.' where id = '8e7cb890-cf4a-4db6-9072-d3f500bc57d3';
update public.modulo set porque = 'São as funções que mais aparecem em problemas do dia a dia: retas e parábolas.' where id = 'f9811476-5628-4d1c-ac2b-a12b7fe70ec1';
update public.modulo set porque = 'Crescimento, juros e escalas. Usa o que você já sabe sobre gráficos e função inversa.' where id = '5a1b8e77-fab6-489e-8391-4801d9ad91fa';

update public.topico set dicas = array['Pense numa máquina: entra um número, sai um só resultado.', 'Olhe para as setas de um diagrama: quantas saem de cada elemento?', 'A cada pessoa corresponde uma data de nascimento, mas várias pessoas podem dividir a mesma data.'] where id = 'a952807c-7e51-4490-90d8-d3089a7e1c46';
update public.topico set dicas = array['O contradomínio é o que poderia sair; a imagem é o que sai mesmo.', 'Existe raiz quadrada de número negativo nos reais? E divisão por zero?', 'Calcule f de cada elemento da lista e junte os resultados.'] where id = '31b3500f-e315-44cd-9dad-828fec46676c';
update public.topico set dicas = array['Leia o nome e a unidade dos eixos antes de olhar a curva.', 'Ande com o dedo da esquerda para a direita: a curva sobe ou desce?', 'Se y não muda enquanto x avança, a taxa de variação é zero.'] where id = '84e2ee67-9f4d-456e-81a1-5bd433d08283';
update public.topico set dicas = array['Resolva de dentro para fora, como parênteses.', 'Teste com dobrar e somar 1: a ordem muda o resultado?', 'A inversa desfaz: troque x por y e isole y.'] where id = '692410b2-a47a-48ad-9eda-c09fe391cf55';
update public.topico set dicas = array['Pense numa corrida de táxi: o que é fixo e o que muda a cada km?', 'Um dos coeficientes diz onde a reta corta o eixo y. O outro diz o quanto ela inclina.', 'Na raiz, o resultado da função é zero.'] where id = '3d26cde5-b1ea-4eb9-b016-5c796537ced9';
update public.topico set dicas = array['Sorriso ou boca triste: depende do sinal de a.', 'Δ fica dentro da raiz quadrada da fórmula de Bhaskara.', 'No eixo y, x vale zero. O que sobra da fórmula?'] where id = 'a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5';
update public.topico set dicas = array['Compare 2 < 5 com −2 e −5.', 'Marque as raízes e veja onde a curva fica acima ou abaixo do eixo x.', 'Monte uma função para cada plano e compare as duas.'] where id = 'b5c741d1-b866-4ce7-8c7f-1c18736ab201';
update public.topico set dicas = array['Olhe para o sinal de a.', 'Uma coordenada diz “quando” ou “quantos”; a outra diz “qual é o maior valor”.', 'Escreva um lado em função do outro usando o perímetro.'] where id = 'f3ae617d-4de5-415e-a755-195efad40da6';
update public.topico set dicas = array['Compare ganhar 2 por dia com dobrar por dia.', 'Veja se a base é maior que 1 ou está entre 0 e 1.', 'Tente escrever os dois lados com a mesma base.'] where id = 'f0298491-fa5d-44fa-9f46-72b16636d3ae';
update public.topico set dicas = array['log₂ 8: 2 elevado a quanto dá 8?', 'Multiplicar potências de mesma base soma os expoentes.', 'log de 100² é log de 100 · 100.'] where id = '1da79dd9-49e3-44df-97f5-787bcdad425a';
update public.topico set dicas = array['Uma desfaz a outra.', 'Dá para elevar 10 a algum número e obter zero ou negativo?', 'Pense em números que vão de 1 a 1 bilhão.'] where id = '8bcab444-990a-4c5b-ac1c-d2e3dd8b3729';
update public.topico set dicas = array['No composto, o juro do mês passado também rende.', 'Aumentar 5% é multiplicar por quanto?', 'Perder 20% é ficar com 80%.'] where id = '7c4e1d1d-8011-41a4-a10c-3c97e250f11a';

insert into public.pergunta_guia (topico_id, texto, ordem)
select v.topico::uuid, v.texto, v.ordem from (values
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'O que faz uma relação ser uma função?', 1),
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'O que quer dizer f(3) = 7?', 2),
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'Dois valores de x podem ter o mesmo resultado?', 3),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'Qual é a diferença entre contradomínio e imagem?', 1),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'Que contas limitam o domínio de uma função real?', 2),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'Como achar a imagem quando o domínio é uma lista de números?', 3),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'O que cada eixo do gráfico representa?', 1),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'Como ver no gráfico se a função cresce ou decresce?', 2),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'O que significa um trecho horizontal?', 3),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'Em f(g(x)), qual função é calculada primeiro?', 1),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'f(g(x)) é sempre igual a g(f(x))?', 2),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'Como encontrar a fórmula da inversa?', 3),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'O que torna uma função “afim”?', 1),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'O que os coeficientes a e b mudam no gráfico?', 2),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'Como achar a raiz de f(x) = 2x − 6?', 3),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'O que o sinal de a muda na parábola?', 1),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'O que o discriminante (Δ) conta sobre as raízes?', 2),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'Onde a parábola corta o eixo y?', 3),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'Quando o sinal da desigualdade precisa inverter?', 1),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'Como usar o gráfico da parábola para resolver uma inequação?', 2),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'Como escolher entre dois planos de preço?', 3),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'Quando a parábola tem máximo e quando tem mínimo?', 1),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'O que cada coordenada do vértice responde?', 2),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'Como transformar um problema de área em função?', 3),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'O que diferencia crescer somando de crescer multiplicando?', 1),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'Quando a exponencial cresce e quando decresce?', 2),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'Como resolver uma equação com x no expoente?', 3),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'Que pergunta o logaritmo responde?', 1),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'O que acontece com o log de um produto?', 2),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'E com o log de uma potência?', 3),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'Qual é a relação entre a função logarítmica e a exponencial?', 1),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'Qual é o domínio de f(x) = log x?', 2),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'Por que escalas como a do pH usam logaritmo?', 3),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'O que diferencia juros simples de compostos?', 1),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'O que é o fator de aumento?', 2),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'Como calcular uma queda percentual que se repete?', 3)
) v(topico, texto, ordem)
where not exists (select 1 from public.pergunta_guia p where p.topico_id = v.topico::uuid and p.texto = v.texto);

insert into public.resumo_topico (topico_id, texto) values
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'Uma função liga cada elemento de um conjunto de entrada a **um único** elemento do conjunto de saída.

## O que não pode
Um x sem resultado, ou um x com dois resultados. ==De cada x sai exatamente uma seta.==

## O que pode
Dois x diferentes com o mesmo resultado. Em f(x) = x², tanto 2 quanto −2 levam a 4.

## Como ler f(3) = 7
Quando a entrada é 3, a saída é 7. Para calcular, troque todo x da fórmula por 3.'),
  ('31b3500f-e315-44cd-9dad-828fec46676c', '**Domínio** é o conjunto das entradas permitidas. **Contradomínio** é onde as saídas podem estar. **Imagem** é o conjunto das saídas que acontecem de verdade.

## Restrições mais comuns
- Denominador não pode ser zero.
- Raiz quadrada pede número maior ou igual a zero.
- Logaritmo pede número maior que zero.

## Exemplo
Em f(x) = √(x − 2), é preciso x − 2 ≥ 0. ==O domínio é x ≥ 2.=='),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'Comece sempre pelos eixos: o que está sendo medido e em que unidade.

## Subida, descida e trecho reto
Da esquerda para a direita, se a curva sobe, a função cresce; se desce, decresce. ==Trecho horizontal quer dizer que nada mudou.==

## Taxa de variação
É quanto y muda para cada unidade de x. Se a água cai de 90 L para 60 L em 3 horas, a taxa é −10 L por hora.

## Armadilha comum
Eixo que não começa em zero exagera diferenças pequenas.'),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', '**Composta**: o resultado de uma função vira a entrada da outra. Em f(g(x)), calcule g primeiro.

## A ordem importa
Com f(x) = x + 1 e g(x) = 2x, f(g(3)) = 7 e g(f(3)) = 8.

## Inversa
A inversa desfaz o que a função fez. ==Troque x por y e isole y.== Para f(x) = 2x + 6: x = 2y + 6, então y = (x − 6)/2.

## No gráfico
A função e a inversa são espelhadas em relação à reta y = x.'),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'Função afim é f(x) = ax + b, com a diferente de zero. O gráfico é uma reta.

## O papel de a e b
**a** é a taxa de variação: com a > 0 a reta sobe, com a < 0 ela desce. **b** é onde a reta corta o eixo y.

## Raiz
==Faça f(x) = 0 e isole x.== Em 2x − 8 = 0, x = 4.

## Exemplo
Táxi com bandeirada de R$ 6 e R$ 3 por km: f(x) = 3x + 6.

## Cuidado
Se a = 0, a função é constante, e não afim.'),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'Função quadrática é f(x) = ax² + bx + c, com a diferente de zero. O gráfico é uma parábola.

## Concavidade
a > 0 abre para cima; a < 0 abre para baixo.

## Raízes
Δ = b² − 4ac. ==Δ > 0: duas raízes; Δ = 0: uma; Δ < 0: nenhuma real.== As raízes são x = (−b ± √Δ)/2a.

## Vértice
O ponto de virada é (−b/2a, −Δ/4a).

## Eixo y
Como f(0) = c, a parábola corta o eixo y em c.'),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'Inequação pergunta **para quais x** uma desigualdade é verdadeira. A resposta costuma ser um intervalo.

## 1º grau
Resolva como equação. ==Ao multiplicar ou dividir por número negativo, inverta o sinal.==

## 2º grau
- Ache as raízes.
- Esboce a parábola.
- Escolha a parte acima do eixo (> 0) ou abaixo (< 0).

## Exemplo
x² − 9 < 0: raízes −3 e 3, parábola para cima, parte de baixo no meio. Resposta: −3 < x < 3.'),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'O vértice da parábola é o ponto mais alto (a < 0) ou mais baixo (a > 0).

## As duas perguntas
- **x do vértice** = −b/2a: em que momento, ou para qual quantidade.
- **y do vértice** = −Δ/4a: qual é o maior ou menor valor.

==Leia o enunciado para saber qual das duas ele pede.==

## Dica
Depois de achar o x do vértice, é só calcular f nesse ponto para ter o y.'),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'Função exponencial é f(x) = aˣ, com a > 0 e a ≠ 1. O x fica no expoente.

## Cresce ou decresce
Base maior que 1: cresce. Base entre 0 e 1: decresce. ==O gráfico sempre passa por (0, 1) e nunca toca o eixo x.==

## Equações
Escreva os dois lados na mesma base e iguale os expoentes: 3ˣ = 81 = 3⁴, então x = 4.

## No dia a dia
População que dobra a cada período: N = N₀ · 2ⁿ, em que n é o número de períodos.'),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'log₂ 8 = 3 porque 2³ = 8. ==O logaritmo é o expoente.==

## Propriedades
- Produto vira soma: log(a·b) = log a + log b
- Divisão vira subtração: log(a/b) = log a − log b
- Potência desce: log(aⁿ) = n · log a

## Exemplo
Com log 2 ≈ 0,30: log 8 = log 2³ = 3 · 0,30 = 0,90.

## Erro comum
log(a + b) **não** é log a + log b.'),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'f(x) = logₐ x é a **inversa** da exponencial de base a.

## Domínio
==Só existe logaritmo de número positivo.== Em log(x − 2), é preciso x > 2.

## Gráfico
Passa por (1, 0). Com base maior que 1, cresce cada vez mais devagar.

## Escalas
pH, terremotos e decibéis usam log porque ele aproxima números de tamanhos muito diferentes: somar 1 na escala é multiplicar por 10 na grandeza.'),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'Nos juros compostos, cada período rende sobre o total anterior: M = C · (1 + i)ⁿ.

## Fator de aumento
==Aumentar 5% é multiplicar por 1,05. Cair 20% é multiplicar por 0,80.==

## Repetição
O mesmo fator em vários períodos vira potência: 3 meses a 2% dão 1,02³.

## Cuidado
Taxa e tempo precisam estar na mesma unidade: taxa ao mês com número de meses.')
on conflict (topico_id) do nothing;

insert into public.questao (topico_id, enunciado, alternativas, gabarito, explicacao, passos, origem, revisada)
select v.topico::uuid, v.enunciado, v.alternativas::jsonb, v.gabarito, v.explicacao, v.passos, 'manual', true from (values
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'Considere A = {1, 2, 3} e B = {4, 5, 6}. Qual relação é uma função de A em B?', '[{"letra": "A", "texto": "{(1, 4), (2, 4), (3, 5)}"}, {"letra": "B", "texto": "{(1, 4), (1, 5), (2, 6), (3, 4)}"}, {"letra": "C", "texto": "{(1, 4), (2, 5)}"}, {"letra": "D", "texto": "{(1, 4), (2, 5), (3, 6), (3, 4)}"}, {"letra": "E", "texto": "{(4, 1), (5, 2), (6, 3)}"}]', 'A', 'Cada elemento de A aparece exatamente uma vez como entrada. Repetir a saída 4 não é problema.', array['Confira se 1, 2 e 3 aparecem como primeiro número.', 'Confira se algum deles aparece duas vezes.', 'Só a alternativa A passa nos dois testes.']),
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'Seja f(x) = x² − 2x + 3. Qual é o valor de f(−2)?', '[{"letra": "A", "texto": "3"}, {"letra": "B", "texto": "7"}, {"letra": "C", "texto": "11"}, {"letra": "D", "texto": "5"}, {"letra": "E", "texto": "−5"}]', 'C', 'f(−2) = (−2)² − 2·(−2) + 3 = 4 + 4 + 3 = 11.', array['Troque x por −2.', '(−2)² = 4 e −2·(−2) = +4.', '4 + 4 + 3 = 11.']),
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'Qual das associações abaixo NÃO é uma função?', '[{"letra": "A", "texto": "A cada pessoa, sua data de nascimento"}, {"letra": "B", "texto": "A cada número real, o seu dobro"}, {"letra": "C", "texto": "A cada produto da loja, seu preço de etiqueta"}, {"letra": "D", "texto": "A cada aluno, todos os livros que ele já leu"}, {"letra": "E", "texto": "A cada cidade, sua altitude média"}]', 'D', 'Um aluno pode ter lido vários livros, então a mesma entrada teria várias saídas.', array['Função exige uma única saída por entrada.', 'Procure a situação em que uma entrada pode ter várias saídas.']),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'Qual é o domínio real da função f(x) = √(2x − 6)?', '[{"letra": "A", "texto": "x ≥ 3"}, {"letra": "B", "texto": "x > 3"}, {"letra": "C", "texto": "x ≤ 3"}, {"letra": "D", "texto": "x ≥ 6"}, {"letra": "E", "texto": "todos os reais"}]', 'A', 'A raiz quadrada só existe nos reais se 2x − 6 ≥ 0, ou seja, x ≥ 3.', array['Escreva 2x − 6 ≥ 0.', 'Some 6: 2x ≥ 6.', 'Divida por 2: x ≥ 3.']),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'A função f tem domínio {0, 1, 2, 3} e f(x) = 2x − 1. Qual é o conjunto imagem?', '[{"letra": "A", "texto": "{0, 1, 2, 3}"}, {"letra": "B", "texto": "{1, 3, 5, 7}"}, {"letra": "C", "texto": "{−1, 1, 3, 5}"}, {"letra": "D", "texto": "{−1, 0, 1, 2}"}, {"letra": "E", "texto": "{−1, 1, 2, 5}"}]', 'C', 'f(0) = −1, f(1) = 1, f(2) = 3 e f(3) = 5.', array['Calcule f para cada elemento do domínio.', 'Junte os resultados: −1, 1, 3 e 5.']),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'O domínio real de f(x) = 1/(x − 4) é formado por', '[{"letra": "A", "texto": "todos os reais"}, {"letra": "B", "texto": "os reais diferentes de 4"}, {"letra": "C", "texto": "os reais maiores que 4"}, {"letra": "D", "texto": "os reais diferentes de 0"}, {"letra": "E", "texto": "os reais diferentes de −4"}]', 'B', 'O denominador não pode ser zero, então x − 4 ≠ 0 e x ≠ 4.', array['Iguale o denominador a zero: x − 4 = 0.', 'Retire do domínio o valor encontrado: 4.']),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'Um gráfico mostra que uma caixa-d’água tinha 1 000 litros às 6 h e 400 litros às 12 h, com queda em linha reta. Se o ritmo continuar igual, a que horas ela ficará vazia?', '[{"letra": "A", "texto": "14 h"}, {"letra": "B", "texto": "15 h"}, {"letra": "C", "texto": "16 h"}, {"letra": "D", "texto": "18 h"}, {"letra": "E", "texto": "20 h"}]', 'C', 'A perda é de 600 litros em 6 horas, ou 100 litros por hora. Os 400 litros restantes duram 4 horas: 12 h + 4 h = 16 h.', array['Calcule a taxa: 600 ÷ 6 = 100 L/h.', 'Divida o que resta: 400 ÷ 100 = 4 h.', '12 h + 4 h = 16 h.']),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'Em um gráfico da distância até a casa em função do tempo, um trecho horizontal indica que a pessoa', '[{"letra": "A", "texto": "voltou para casa"}, {"letra": "B", "texto": "ficou parada"}, {"letra": "C", "texto": "andou em velocidade constante"}, {"letra": "D", "texto": "acelerou"}, {"letra": "E", "texto": "chegou em casa"}]', 'B', 'No trecho horizontal o tempo passa e a distância não muda, então a pessoa está parada.', array['Eixo horizontal: tempo. Eixo vertical: distância.', 'Distância constante significa que não houve deslocamento em relação à casa.']),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'Uma função contínua cresce no intervalo de 0 a 3 e decresce de 3 a 8. Sobre o intervalo de 0 a 8, é correto afirmar que', '[{"letra": "A", "texto": "o maior valor da função é f(8)"}, {"letra": "B", "texto": "o menor valor da função é f(3)"}, {"letra": "C", "texto": "o maior valor da função é f(3)"}, {"letra": "D", "texto": "a função não tem maior valor"}, {"letra": "E", "texto": "f(0) é igual a f(8)"}]', 'C', 'Se a função sobe até x = 3 e depois só desce, o ponto mais alto está em x = 3.', array['Imagine a curva subindo até 3 e descendo depois.', 'O topo fica na virada: x = 3.']),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'Se f(x) = 2x + 1 e g(x) = x², qual é o valor de f(g(3))?', '[{"letra": "A", "texto": "49"}, {"letra": "B", "texto": "19"}, {"letra": "C", "texto": "18"}, {"letra": "D", "texto": "13"}, {"letra": "E", "texto": "36"}]', 'B', 'g(3) = 9 e f(9) = 2·9 + 1 = 19.', array['Comece por dentro: g(3) = 9.', 'Depois f(9) = 18 + 1 = 19.']),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'A função inversa de f(x) = 3x − 6 é', '[{"letra": "A", "texto": "f⁻¹(x) = (x + 6)/3"}, {"letra": "B", "texto": "f⁻¹(x) = (x − 6)/3"}, {"letra": "C", "texto": "f⁻¹(x) = 3x + 6"}, {"letra": "D", "texto": "f⁻¹(x) = x/3 + 6"}, {"letra": "E", "texto": "f⁻¹(x) = 6 − 3x"}]', 'A', 'Trocando x por y: x = 3y − 6. Isolando y: y = (x + 6)/3.', array['Escreva x = 3y − 6.', 'Some 6: x + 6 = 3y.', 'Divida por 3.']),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'Uma loja dá 10% de desconto no valor da compra e depois soma R$ 20,00 de frete. Quanto paga quem compra R$ 150,00 em produtos?', '[{"letra": "A", "texto": "R$ 135,00"}, {"letra": "B", "texto": "R$ 153,00"}, {"letra": "C", "texto": "R$ 170,00"}, {"letra": "D", "texto": "R$ 155,00"}, {"letra": "E", "texto": "R$ 160,00"}]', 'D', 'Com o desconto, a compra fica em 0,9 × 150 = 135. Somando o frete, 135 + 20 = 155.', array['Aplique o desconto: 150 × 0,9 = 135.', 'Use esse resultado na segunda conta: 135 + 20 = 155.']),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'Uma corrida de táxi custa R$ 5,00 de bandeirada mais R$ 2,00 por quilômetro. Quantos quilômetros tem uma corrida de R$ 31,00?', '[{"letra": "A", "texto": "12"}, {"letra": "B", "texto": "13"}, {"letra": "C", "texto": "15"}, {"letra": "D", "texto": "18"}, {"letra": "E", "texto": "26"}]', 'B', '2x + 5 = 31, então 2x = 26 e x = 13.', array['Monte a função: f(x) = 2x + 5.', 'Iguale a 31 e subtraia 5: 2x = 26.', 'Divida por 2: x = 13.']),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'Qual é a raiz da função f(x) = 2x − 6?', '[{"letra": "A", "texto": "−3"}, {"letra": "B", "texto": "−6"}, {"letra": "C", "texto": "2"}, {"letra": "D", "texto": "3"}, {"letra": "E", "texto": "6"}]', 'D', 'Na raiz, f(x) = 0. De 2x − 6 = 0 vem x = 3.', array['Escreva 2x − 6 = 0.', '2x = 6, logo x = 3.']),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'O gráfico de uma função afim passa pelos pontos (0, 4) e (2, 10). A lei dessa função é', '[{"letra": "A", "texto": "f(x) = 2x + 4"}, {"letra": "B", "texto": "f(x) = 3x + 4"}, {"letra": "C", "texto": "f(x) = 5x"}, {"letra": "D", "texto": "f(x) = 4x + 3"}, {"letra": "E", "texto": "f(x) = 6x + 4"}]', 'B', 'b = 4, porque f(0) = 4. A taxa é (10 − 4)/(2 − 0) = 3.', array['O ponto (0, 4) dá b = 4.', 'Calcule a = (10 − 4) ÷ (2 − 0) = 3.', 'f(x) = 3x + 4.']),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'As raízes de f(x) = x² − 5x + 6 são', '[{"letra": "A", "texto": "−2 e −3"}, {"letra": "B", "texto": "1 e 6"}, {"letra": "C", "texto": "2 e 3"}, {"letra": "D", "texto": "−1 e 6"}, {"letra": "E", "texto": "5 e 6"}]', 'C', 'A soma das raízes é 5 e o produto é 6: os números são 2 e 3.', array['Procure dois números com soma 5 e produto 6.', '2 + 3 = 5 e 2 × 3 = 6.']),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'Sobre o gráfico de f(x) = −x² + 4x, é correto afirmar que a parábola', '[{"letra": "A", "texto": "abre para cima e corta o eixo x em 0 e 4"}, {"letra": "B", "texto": "abre para baixo e corta o eixo x em 0 e 4"}, {"letra": "C", "texto": "abre para baixo e corta o eixo x em −4 e 0"}, {"letra": "D", "texto": "abre para cima e não corta o eixo x"}, {"letra": "E", "texto": "abre para baixo e corta o eixo x só em 4"}]', 'B', 'a = −1 é negativo, então abre para baixo. De −x² + 4x = 0 vem x(4 − x) = 0, com x = 0 ou x = 4.', array['Veja o sinal de a: negativo.', 'Fatore: x(4 − x) = 0.', 'As raízes são 0 e 4.']),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'Quantas raízes reais tem a função f(x) = x² + 2x + 5?', '[{"letra": "A", "texto": "Nenhuma"}, {"letra": "B", "texto": "Uma"}, {"letra": "C", "texto": "Duas"}, {"letra": "D", "texto": "Três"}, {"letra": "E", "texto": "Infinitas"}]', 'A', 'Δ = 2² − 4·1·5 = 4 − 20 = −16. Com Δ negativo, não há raiz real.', array['Calcule Δ = b² − 4ac.', 'Δ = 4 − 20 = −16.', 'Δ < 0: nenhuma raiz real.']),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'A solução da inequação 3x − 7 < 8 é', '[{"letra": "A", "texto": "x < 5"}, {"letra": "B", "texto": "x > 5"}, {"letra": "C", "texto": "x < 1/3"}, {"letra": "D", "texto": "x < 15"}, {"letra": "E", "texto": "x ≤ 5"}]', 'A', '3x < 15, então x < 5.', array['Some 7: 3x < 15.', 'Divida por 3 (positivo, não inverte): x < 5.']),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'O conjunto solução de x² − 4x + 3 ≤ 0 é', '[{"letra": "A", "texto": "x ≤ 1 ou x ≥ 3"}, {"letra": "B", "texto": "1 < x < 3"}, {"letra": "C", "texto": "1 ≤ x ≤ 3"}, {"letra": "D", "texto": "x ≤ 3"}, {"letra": "E", "texto": "−3 ≤ x ≤ −1"}]', 'C', 'As raízes são 1 e 3 e a parábola abre para cima, então ela fica abaixo ou sobre o eixo entre as raízes.', array['Raízes: soma 4, produto 3, ou seja, 1 e 3.', 'a > 0: a parte de baixo fica entre as raízes.', 'O sinal ≤ inclui as pontas.']),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'No plano A, o cliente paga R$ 40,00 mais R$ 0,10 por minuto. No plano B, paga R$ 60,00 fixos. O plano A é mais barato para quem usa', '[{"letra": "A", "texto": "menos de 200 minutos"}, {"letra": "B", "texto": "mais de 200 minutos"}, {"letra": "C", "texto": "menos de 100 minutos"}, {"letra": "D", "texto": "exatamente 200 minutos"}, {"letra": "E", "texto": "menos de 600 minutos"}]', 'A', '40 + 0,10m < 60 leva a 0,10m < 20, ou m < 200.', array['Escreva 40 + 0,10m < 60.', 'Subtraia 40: 0,10m < 20.', 'Divida por 0,10: m < 200.']),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'A altura de uma bola, em metros, é dada por h(t) = −5t² + 20t, com t em segundos. A altura máxima é', '[{"letra": "A", "texto": "2 m"}, {"letra": "B", "texto": "10 m"}, {"letra": "C", "texto": "15 m"}, {"letra": "D", "texto": "20 m"}, {"letra": "E", "texto": "40 m"}]', 'D', 'O máximo ocorre em t = −20/(2·(−5)) = 2 s, e h(2) = −20 + 40 = 20 m.', array['t do vértice: −20 ÷ (−10) = 2.', 'h(2) = −5·4 + 20·2 = 20.']),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'Com 40 metros de cerca, deseja-se cercar um terreno retangular com a maior área possível. Essa área é', '[{"letra": "A", "texto": "80 m²"}, {"letra": "B", "texto": "100 m²"}, {"letra": "C", "texto": "120 m²"}, {"letra": "D", "texto": "160 m²"}, {"letra": "E", "texto": "400 m²"}]', 'B', 'Os lados somam 20 m. A área x(20 − x) é máxima em x = 10, valendo 10 × 10 = 100 m².', array['Lados: x e 20 − x.', 'Área: A(x) = −x² + 20x.', 'x do vértice = 10; área = 100.']),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'O lucro de uma loja, em reais, é L(x) = −2x² + 80x − 300, em que x é o número de peças vendidas. O lucro máximo é de', '[{"letra": "A", "texto": "R$ 20,00"}, {"letra": "B", "texto": "R$ 300,00"}, {"letra": "C", "texto": "R$ 500,00"}, {"letra": "D", "texto": "R$ 800,00"}, {"letra": "E", "texto": "R$ 1.100,00"}]', 'C', 'x do vértice = −80/(−4) = 20. L(20) = −800 + 1600 − 300 = 500.', array['Ache x: −80 ÷ (−4) = 20 peças.', 'Calcule L(20) = 500.', '20 é a quantidade; o lucro é 500.']),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'Qual é a solução da equação 2ˣ⁺¹ = 32?', '[{"letra": "A", "texto": "3"}, {"letra": "B", "texto": "4"}, {"letra": "C", "texto": "5"}, {"letra": "D", "texto": "6"}, {"letra": "E", "texto": "15"}]', 'B', '32 = 2⁵, então x + 1 = 5 e x = 4.', array['Escreva 32 como 2⁵.', 'Iguale os expoentes: x + 1 = 5.', 'x = 4.']),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'Uma cultura começa com 500 bactérias e dobra a cada 3 horas. Quantas bactérias haverá após 12 horas?', '[{"letra": "A", "texto": "2 000"}, {"letra": "B", "texto": "4 000"}, {"letra": "C", "texto": "6 000"}, {"letra": "D", "texto": "8 000"}, {"letra": "E", "texto": "16 000"}]', 'D', 'Em 12 horas há 4 períodos de 3 horas: 500 · 2⁴ = 500 · 16 = 8 000.', array['Períodos: 12 ÷ 3 = 4.', '2⁴ = 16.', '500 × 16 = 8 000.']),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'Sobre a função f(x) = (1/3)ˣ, é correto afirmar que ela é', '[{"letra": "A", "texto": "crescente e passa por (0, 1)"}, {"letra": "B", "texto": "decrescente e passa por (0, 1)"}, {"letra": "C", "texto": "decrescente e passa por (0, 0)"}, {"letra": "D", "texto": "crescente e passa por (1, 0)"}, {"letra": "E", "texto": "constante"}]', 'B', 'A base 1/3 está entre 0 e 1, então a função decresce. E (1/3)⁰ = 1.', array['Base entre 0 e 1: decrescente.', 'Para x = 0, qualquer base elevada a zero dá 1.']),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'O valor de log₂ 64 é', '[{"letra": "A", "texto": "5"}, {"letra": "B", "texto": "6"}, {"letra": "C", "texto": "8"}, {"letra": "D", "texto": "32"}, {"letra": "E", "texto": "128"}]', 'B', '2⁶ = 64, então log₂ 64 = 6.', array['Pergunte: 2 elevado a quanto dá 64?', '2⁶ = 64.']),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'Considerando log 2 = 0,30 e log 3 = 0,48, o valor de log 12 é', '[{"letra": "A", "texto": "0,78"}, {"letra": "B", "texto": "0,90"}, {"letra": "C", "texto": "1,08"}, {"letra": "D", "texto": "1,26"}, {"letra": "E", "texto": "1,44"}]', 'C', '12 = 2² · 3, então log 12 = 2 · 0,30 + 0,48 = 1,08.', array['Fatore: 12 = 2² · 3.', 'log 12 = 2·log 2 + log 3.', '0,60 + 0,48 = 1,08.']),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'Se log b = 3 e log c = 4, então log(b² · c) é igual a', '[{"letra": "A", "texto": "7"}, {"letra": "B", "texto": "9"}, {"letra": "C", "texto": "10"}, {"letra": "D", "texto": "13"}, {"letra": "E", "texto": "36"}]', 'C', 'log(b² · c) = 2·log b + log c = 6 + 4 = 10.', array['Separe o produto em soma.', 'Desça o expoente: 2 · 3 = 6.', '6 + 4 = 10.']),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'O domínio da função f(x) = log₂(x − 5) é', '[{"letra": "A", "texto": "x > 5"}, {"letra": "B", "texto": "x ≥ 5"}, {"letra": "C", "texto": "x > 0"}, {"letra": "D", "texto": "x < 5"}, {"letra": "E", "texto": "todos os reais"}]', 'A', 'O logaritmando precisa ser positivo: x − 5 > 0, então x > 5.', array['Escreva x − 5 > 0.', 'Isole: x > 5. O 5 não entra, pois log de 0 não existe.']),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'Se f(x) = log₃ x, o valor de f(81) − f(9) é', '[{"letra": "A", "texto": "1"}, {"letra": "B", "texto": "2"}, {"letra": "C", "texto": "3"}, {"letra": "D", "texto": "4"}, {"letra": "E", "texto": "72"}]', 'B', 'f(81) = 4 e f(9) = 2, então a diferença é 2.', array['3⁴ = 81, logo f(81) = 4.', '3² = 9, logo f(9) = 2.', '4 − 2 = 2.']),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'O pH de uma solução é dado por pH = −log[H⁺]. Se [H⁺] = 10⁻⁵ mol/L, o pH é', '[{"letra": "A", "texto": "−5"}, {"letra": "B", "texto": "0,5"}, {"letra": "C", "texto": "5"}, {"letra": "D", "texto": "9"}, {"letra": "E", "texto": "50"}]', 'C', 'log 10⁻⁵ = −5, então pH = −(−5) = 5.', array['log 10⁻⁵ = −5.', 'Troque o sinal: 5.']),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'Um capital de R$ 2.000,00 é aplicado a juros compostos de 10% ao ano. O montante após 2 anos é', '[{"letra": "A", "texto": "R$ 2.200,00"}, {"letra": "B", "texto": "R$ 2.400,00"}, {"letra": "C", "texto": "R$ 2.420,00"}, {"letra": "D", "texto": "R$ 2.440,00"}, {"letra": "E", "texto": "R$ 2.662,00"}]', 'C', '2000 · 1,1² = 2000 · 1,21 = 2420.', array['Fator: 1,10.', '1,10² = 1,21.', '2000 × 1,21 = 2420.']),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'Um preço sobe 5% ao mês durante 3 meses seguidos. O preço final é o inicial multiplicado por', '[{"letra": "A", "texto": "1,15"}, {"letra": "B", "texto": "1,05³"}, {"letra": "C", "texto": "3 · 1,05"}, {"letra": "D", "texto": "0,05³"}, {"letra": "E", "texto": "1,53"}]', 'B', 'Cada mês multiplica o preço por 1,05. Em três meses, 1,05 · 1,05 · 1,05 = 1,05³.', array['Subir 5% é multiplicar por 1,05.', 'Repita três vezes: 1,05³.']),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'Um carro de R$ 50.000,00 perde 20% do valor a cada ano. Após 2 anos, ele vale', '[{"letra": "A", "texto": "R$ 30.000,00"}, {"letra": "B", "texto": "R$ 32.000,00"}, {"letra": "C", "texto": "R$ 35.000,00"}, {"letra": "D", "texto": "R$ 40.000,00"}, {"letra": "E", "texto": "R$ 48.000,00"}]', 'B', '50000 · 0,8² = 50000 · 0,64 = 32000.', array['Perder 20% é ficar com 0,80.', '0,8² = 0,64.', '50 000 × 0,64 = 32 000.'])
) v(topico, enunciado, alternativas, gabarito, explicacao, passos)
where not exists (select 1 from public.questao q where q.topico_id = v.topico::uuid and q.enunciado = v.enunciado);

insert into public.campeonato (titulo, categoria, trilha_id, fim, questoes, minutos, premio_xp, premio_moedas, premio_item)
select 'Campeonato de Funções', 'Matemática', '873a6b9e-0fe2-4bc7-90d5-05b2962e1058', now() + interval '30 days',
       (select array_agg(id) from (select q.id from public.questao q join public.topico t on t.id = q.topico_id
         join public.modulo m on m.id = t.modulo_id where m.trilha_id = '873a6b9e-0fe2-4bc7-90d5-05b2962e1058' order by md5(q.id::text) limit 12) x),
       30, 1000, 150, 'moldura-coral'
 where not exists (select 1 from public.campeonato where titulo = 'Campeonato de Funções');

commit;
