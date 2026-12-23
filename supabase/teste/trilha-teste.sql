-- Só para o banco local: trilha curta para testar o app inteiro (ciclo, resumo, questões, simulado e revisões).
-- Roda sozinha no `npm run db:reset`. Pode rodar mais de uma vez: não duplica e não mexe no progresso de ninguém.
-- Fica fora de `dados/` de propósito, porque aqueles arquivos também vão para o banco online.

begin;

insert into public.trilha (id, slug, titulo, objetivo, nivel, horas_estimadas, publico, origem, publica, situacao, area, raciocinio) values
  ('7e57e000-0000-4000-8000-000000000001', 'teste-energia-nas-celulas', 'Teste: Energia nas células', 'Entender como os seres vivos captam e usam energia', 'iniciante', 1, 'vestibular', 'manual', true, 'pronta', 'Biologia',
   'Primeiro como a energia da luz vira alimento. Depois como a célula retira energia desse alimento. No fim, os dois processos lado a lado.')
on conflict do nothing;

insert into public.modulo (id, trilha_id, titulo, ordem, porque, area) values
  ('7e57e000-0000-4000-8000-000000000011', '7e57e000-0000-4000-8000-000000000001', 'Fotossíntese', 1, 'É por aqui que a energia entra em quase todas as cadeias alimentares.', 'Biologia'),
  ('7e57e000-0000-4000-8000-000000000012', '7e57e000-0000-4000-8000-000000000001', 'Respiração celular', 2, 'Usa a glicose que o módulo anterior mostrou como se forma.', 'Biologia')
on conflict do nothing;

insert into public.topico (id, modulo_id, titulo, descricao, ordem, minutos_estimados, dicas) values
  ('7e57e000-0000-4000-8000-000000000101', '7e57e000-0000-4000-8000-000000000011', 'O que é fotossíntese', 'O que entra, o que sai e onde acontece.', 1, 10,
   array['Pense no que uma planta precisa receber para crescer.', 'A organela verde da célula vegetal tem clorofila.', 'O gás que sai é o que nós respiramos.']),
  ('7e57e000-0000-4000-8000-000000000102', '7e57e000-0000-4000-8000-000000000011', 'Fase clara e ciclo de Calvin', 'As duas etapas da fotossíntese e o que uma entrega à outra.', 2, 15,
   array['Uma das etapas depende diretamente da luz.', 'Tilacoide e estroma são partes do cloroplasto.', 'ATP e NADPH são feitos em uma etapa e gastos na outra.']),
  ('7e57e000-0000-4000-8000-000000000103', '7e57e000-0000-4000-8000-000000000012', 'As três etapas da respiração', 'Glicólise, ciclo de Krebs e cadeia respiratória.', 1, 15,
   array['A primeira etapa acontece fora da mitocôndria.', 'O nome glicólise quer dizer quebra do açúcar.', 'O oxigênio só entra na última etapa.']),
  ('7e57e000-0000-4000-8000-000000000104', '7e57e000-0000-4000-8000-000000000012', 'Fotossíntese × respiração', 'O que os dois processos têm em comum e no que se opõem.', 2, 10,
   array['Compare o que entra em um com o que sai do outro.', 'Uma planta no escuro continua viva: como?', 'Qual dos dois acontece também nos animais?'])
on conflict do nothing;

insert into public.topico_termo (topico_id, termo, tipo) values
  ('7e57e000-0000-4000-8000-000000000101', 'fotossíntese', 'principal'),
  ('7e57e000-0000-4000-8000-000000000102', 'ciclo de Calvin', 'principal'),
  ('7e57e000-0000-4000-8000-000000000102', 'fase clara da fotossíntese', 'sinonimo'),
  ('7e57e000-0000-4000-8000-000000000103', 'respiração celular', 'principal'),
  ('7e57e000-0000-4000-8000-000000000104', 'fotossíntese e respiração', 'principal')
on conflict do nothing;

insert into public.pergunta_guia (topico_id, texto, ordem)
select v.topico::uuid, v.texto, v.ordem from (values
  ('7e57e000-0000-4000-8000-000000000101', 'O que a planta usa e o que ela produz na fotossíntese?', 1),
  ('7e57e000-0000-4000-8000-000000000101', 'Em que parte da célula a fotossíntese acontece?', 2),
  ('7e57e000-0000-4000-8000-000000000101', 'De onde vem o oxigênio liberado?', 3),
  ('7e57e000-0000-4000-8000-000000000102', 'O que a fase clara produz?', 1),
  ('7e57e000-0000-4000-8000-000000000102', 'Para que o ciclo de Calvin usa o gás carbônico?', 2),
  ('7e57e000-0000-4000-8000-000000000102', 'Por que uma etapa depende da outra?', 3),
  ('7e57e000-0000-4000-8000-000000000103', 'Quais são as três etapas e onde cada uma acontece?', 1),
  ('7e57e000-0000-4000-8000-000000000103', 'Qual é o papel do oxigênio?', 2),
  ('7e57e000-0000-4000-8000-000000000103', 'Em que etapa se forma mais ATP?', 3),
  ('7e57e000-0000-4000-8000-000000000104', 'Por que se diz que as duas equações são opostas?', 1),
  ('7e57e000-0000-4000-8000-000000000104', 'As plantas respiram? Quando?', 2),
  ('7e57e000-0000-4000-8000-000000000104', 'O que é o ponto de compensação luminoso?', 3)
) v(topico, texto, ordem)
where exists (select 1 from public.topico t where t.id = v.topico::uuid)
  and not exists (select 1 from public.pergunta_guia p where p.topico_id = v.topico::uuid and p.texto = v.texto);

insert into public.resumo_topico (topico_id, texto) values
  ('7e57e000-0000-4000-8000-000000000101', 'Fotossíntese é o processo que usa a **energia da luz** para montar glicose a partir de gás carbônico e água.

## Entra e sai
- Entram: gás carbônico, água e luz.
- Saem: glicose e oxigênio.

## Onde acontece
Nas plantas e algas, dentro dos **cloroplastos**, que têm clorofila.

## Cuidado
==O oxigênio liberado vem da água, não do gás carbônico.=='),
  ('7e57e000-0000-4000-8000-000000000102', 'A fotossíntese tem duas etapas que trabalham juntas dentro do cloroplasto.

## Fase clara
Acontece nos **tilacoides** e depende diretamente da luz. Quebra a água, libera oxigênio e produz ATP e NADPH.

## Ciclo de Calvin
Acontece no **estroma**. Usa o ATP e o NADPH para transformar gás carbônico em açúcar.

## Cuidado
==O ciclo de Calvin não precisa de luz direta, mas para quando falta o que a fase clara produz.=='),
  ('7e57e000-0000-4000-8000-000000000103', 'A respiração celular retira energia da glicose e a guarda em **ATP**.

## Etapas
- **Glicólise**, no citosol: a glicose vira dois piruvatos.
- **Ciclo de Krebs**, na matriz da mitocôndria: libera gás carbônico.
- **Cadeia respiratória**, na membrana interna da mitocôndria: forma a maior parte do ATP.

## Papel do oxigênio
==Ele recebe os elétrons no fim da cadeia respiratória e forma água.=='),
  ('7e57e000-0000-4000-8000-000000000104', 'Na equação geral, o que sai de um processo é o que entra no outro.

## Comparação
- **Fotossíntese**: usa gás carbônico e água, guarda energia na glicose. Só ocorre com luz.
- **Respiração**: usa glicose e oxigênio, libera energia. Ocorre dia e noite.

## Cuidado
==Plantas também respiram, o tempo todo.== No **ponto de compensação luminoso**, a fotossíntese e a respiração têm a mesma velocidade.')
on conflict (topico_id) do nothing;

insert into public.conteudo (fonte_id, id_externo, url, url_canonica, titulo, tipo, idioma) values
  (5, '10962', 'https://pt.wikipedia.org/wiki/Fotoss%C3%ADntese', 'https://pt.wikipedia.org/wiki/Fotoss%C3%ADntese', 'Fotossíntese', 'artigo', 'pt'),
  (5, '2882', 'https://pt.wikipedia.org/wiki/Cloroplasto', 'https://pt.wikipedia.org/wiki/Cloroplasto', 'Cloroplasto', 'artigo', 'pt'),
  (5, '63796', 'https://pt.wikipedia.org/wiki/Respira%C3%A7%C3%A3o_celular', 'https://pt.wikipedia.org/wiki/Respira%C3%A7%C3%A3o_celular', 'Respiração celular', 'artigo', 'pt'),
  (5, '5889', 'https://pt.wikipedia.org/wiki/Mitoc%C3%B4ndria', 'https://pt.wikipedia.org/wiki/Mitoc%C3%B4ndria', 'Mitocôndria', 'artigo', 'pt')
on conflict do nothing;

insert into public.conteudo_topico (conteudo_id, topico_id, papel, origem, aprovado, pontuacao)
select c.id, v.topico::uuid, 'explicacao', 'manual', true, v.nota from (values
  ('10962', '7e57e000-0000-4000-8000-000000000101', 0.9),
  ('2882', '7e57e000-0000-4000-8000-000000000101', 0.6),
  ('10962', '7e57e000-0000-4000-8000-000000000102', 0.9),
  ('2882', '7e57e000-0000-4000-8000-000000000102', 0.7),
  ('63796', '7e57e000-0000-4000-8000-000000000103', 0.9),
  ('5889', '7e57e000-0000-4000-8000-000000000103', 0.7),
  ('63796', '7e57e000-0000-4000-8000-000000000104', 0.8),
  ('10962', '7e57e000-0000-4000-8000-000000000104', 0.8)
) v(artigo, topico, nota) join public.conteudo c on c.fonte_id = 5 and c.id_externo = v.artigo
on conflict do nothing;

insert into public.questao (topico_id, enunciado, alternativas, gabarito, explicacao, passos, origem, revisada)
select v.topico::uuid, v.enunciado,
       (select jsonb_agg(jsonb_build_object('letra', chr(64 + n::int), 'texto', a) order by n) from unnest(v.alternativas) with ordinality x(a, n)),
       v.gabarito, v.explicacao, v.passos, 'manual', true from (values
  ('7e57e000-0000-4000-8000-000000000101', 'Quais substâncias a planta usa como matéria-prima na fotossíntese?',
   array['Glicose e oxigênio', 'Gás carbônico e água', 'Oxigênio e água', 'Glicose e gás carbônico', 'Nitrogênio e oxigênio'], 'B',
   'Gás carbônico e água entram. Com a energia da luz, formam glicose e oxigênio.', array['Separe o que entra do que sai.', 'Glicose e oxigênio são produtos.', 'Sobram gás carbônico e água.']),
  ('7e57e000-0000-4000-8000-000000000101', 'Nas células vegetais, a fotossíntese acontece',
   array['no núcleo', 'na mitocôndria', 'no ribossomo', 'no cloroplasto', 'na parede celular'], 'D',
   'O cloroplasto contém a clorofila, pigmento que absorve a luz.', array['O processo precisa absorver luz.', 'A clorofila fica no cloroplasto.']),
  ('7e57e000-0000-4000-8000-000000000101', 'O oxigênio liberado na fotossíntese vem',
   array['da água', 'do gás carbônico', 'da glicose', 'do ar que a planta absorve', 'da clorofila'], 'A',
   'A água é quebrada na fase clara, e o oxigênio dela é liberado como gás.', array['Lembre qual molécula é quebrada com a energia da luz.', 'É a água, na fotólise.']),
  ('7e57e000-0000-4000-8000-000000000102', 'Quais produtos da fase clara são usados no ciclo de Calvin?',
   array['Glicose e água', 'Oxigênio e glicose', 'ATP e NADPH', 'Gás carbônico e ATP', 'Piruvato e NADPH'], 'C',
   'A fase clara guarda a energia da luz em ATP e NADPH, que o ciclo de Calvin gasta para montar açúcar.', array['A fase clara capta energia.', 'Essa energia precisa ser carregada até o estroma.', 'Quem carrega são o ATP e o NADPH.']),
  ('7e57e000-0000-4000-8000-000000000102', 'O ciclo de Calvin acontece',
   array['na membrana dos tilacoides', 'no citosol', 'na matriz mitocondrial', 'no núcleo', 'no estroma do cloroplasto'], 'E',
   'A fase clara ocorre nos tilacoides. O ciclo de Calvin ocorre no estroma, o líquido em volta deles.', array['As duas etapas ficam no cloroplasto.', 'Tilacoide é da fase clara.', 'Resta o estroma.']),
  ('7e57e000-0000-4000-8000-000000000102', 'Uma planta iluminada é colocada no escuro total. Pouco depois, o ciclo de Calvin para porque',
   array['falta oxigênio', 'faltam ATP e NADPH', 'a clorofila é destruída', 'a planta deixa de respirar', 'sobra água nos tilacoides'], 'B',
   'Sem luz, a fase clara deixa de produzir ATP e NADPH, e o ciclo fica sem energia.', array['Sem luz, a fase clara para.', 'Ela fornecia ATP e NADPH.', 'Sem os dois, o ciclo de Calvin não continua.']),
  ('7e57e000-0000-4000-8000-000000000103', 'Qual etapa da respiração celular acontece no citosol, fora da mitocôndria?',
   array['Ciclo de Krebs', 'Cadeia respiratória', 'Fotólise da água', 'Glicólise', 'Ciclo de Calvin'], 'D',
   'A glicólise quebra a glicose em dois piruvatos no citosol. As outras etapas da respiração ocorrem na mitocôndria.', array['Descarte as etapas da fotossíntese.', 'Krebs e cadeia respiratória são da mitocôndria.', 'Resta a glicólise.']),
  ('7e57e000-0000-4000-8000-000000000103', 'Na respiração aeróbica, o oxigênio serve para',
   array['receber elétrons no fim da cadeia respiratória', 'quebrar a glicose no citosol', 'formar gás carbônico no ciclo de Krebs', 'transportar o ATP para fora da célula', 'ativar a clorofila'], 'A',
   'O oxigênio é o aceptor final de elétrons e forma água.', array['O oxigênio entra só na última etapa.', 'Ali ele recebe elétrons e íons H⁺.', 'O resultado é água.']),
  ('7e57e000-0000-4000-8000-000000000103', 'A maior parte do ATP da respiração aeróbica se forma',
   array['na glicólise', 'no ciclo de Krebs', 'na cadeia respiratória', 'na fermentação', 'na digestão'], 'C',
   'Glicólise e ciclo de Krebs formam pouco ATP direto. A maior parte vem da cadeia respiratória.', array['As primeiras etapas carregam elétrons para o NADH e o FADH₂.', 'Esses elétrons são usados na cadeia respiratória.', 'É ali que se forma mais ATP.']),
  ('7e57e000-0000-4000-8000-000000000104', 'Sobre as plantas, é correto afirmar que elas',
   array['respiram só à noite', 'não respiram, só fazem fotossíntese', 'respiram só pelas raízes', 'fazem fotossíntese dia e noite', 'respiram dia e noite'], 'E',
   'As células precisam de ATP o tempo todo, então a respiração não para. A fotossíntese é que depende da luz.', array['Toda célula viva gasta energia sem parar.', 'A respiração fornece essa energia.', 'Logo, ela ocorre dia e noite.']),
  ('7e57e000-0000-4000-8000-000000000104', 'No ponto de compensação luminoso, a planta',
   array['para de respirar', 'consome na respiração todo o oxigênio que produz na fotossíntese', 'faz só fotossíntese', 'libera o máximo de oxigênio', 'morre por falta de luz'], 'B',
   'Os dois processos têm a mesma velocidade: o que um produz, o outro consome.', array['Compensar é igualar.', 'Fotossíntese e respiração estão na mesma velocidade.', 'O oxigênio produzido é todo consumido.']),
  ('7e57e000-0000-4000-8000-000000000104', 'Qual processo acontece tanto em animais quanto em plantas?',
   array['Fotossíntese', 'Ciclo de Calvin', 'Respiração celular', 'Fotólise da água', 'Absorção de luz pela clorofila'], 'C',
   'Animais e plantas retiram energia da glicose pela respiração celular.', array['Descarte o que precisa de clorofila.', 'Resta a respiração celular.'])
) v(topico, enunciado, alternativas, gabarito, explicacao, passos)
where exists (select 1 from public.topico t where t.id = v.topico::uuid)
  and not exists (select 1 from public.questao q where q.topico_id = v.topico::uuid and q.enunciado = v.enunciado);

commit;
