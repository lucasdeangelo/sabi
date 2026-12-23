-- Só para o banco local: a trilha que já existe no projeto online (mesmos ids).

insert into public.trilha (id, slug, titulo, objetivo, nivel, horas_estimadas, publico, origem, publica) values
  ('873a6b9e-0fe2-4bc7-90d5-05b2962e1058', 'enem-matematica-funcoes', 'ENEM Matemática: Funções', 'Dominar funções para a prova de Matemática do ENEM', 'iniciante', 24, 'vestibular', 'manual', true);

insert into public.modulo (id, trilha_id, titulo, ordem) values
  ('8e7cb890-cf4a-4db6-9072-d3f500bc57d3', '873a6b9e-0fe2-4bc7-90d5-05b2962e1058', 'Fundamentos de funções', 1),
  ('f9811476-5628-4d1c-ac2b-a12b7fe70ec1', '873a6b9e-0fe2-4bc7-90d5-05b2962e1058', 'Funções polinomiais', 2),
  ('5a1b8e77-fab6-489e-8391-4801d9ad91fa', '873a6b9e-0fe2-4bc7-90d5-05b2962e1058', 'Exponencial e logaritmo', 3);

insert into public.topico (id, modulo_id, titulo, ordem, minutos_estimados) values
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', '8e7cb890-cf4a-4db6-9072-d3f500bc57d3', 'Conceito de função', 1, 90),
  ('31b3500f-e315-44cd-9dad-828fec46676c', '8e7cb890-cf4a-4db6-9072-d3f500bc57d3', 'Domínio, contradomínio e imagem', 2, 90),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', '8e7cb890-cf4a-4db6-9072-d3f500bc57d3', 'Leitura e interpretação de gráficos', 3, 120),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', '8e7cb890-cf4a-4db6-9072-d3f500bc57d3', 'Função composta e função inversa', 4, 120),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'f9811476-5628-4d1c-ac2b-a12b7fe70ec1', 'Função afim', 1, 120),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'f9811476-5628-4d1c-ac2b-a12b7fe70ec1', 'Função quadrática', 2, 150),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'f9811476-5628-4d1c-ac2b-a12b7fe70ec1', 'Inequações do 1º e do 2º grau', 3, 120),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'f9811476-5628-4d1c-ac2b-a12b7fe70ec1', 'Máximos e mínimos em problemas', 4, 120),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', '5a1b8e77-fab6-489e-8391-4801d9ad91fa', 'Função exponencial', 1, 120),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', '5a1b8e77-fab6-489e-8391-4801d9ad91fa', 'Logaritmos e propriedades', 2, 150),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', '5a1b8e77-fab6-489e-8391-4801d9ad91fa', 'Função logarítmica', 3, 120),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', '5a1b8e77-fab6-489e-8391-4801d9ad91fa', 'Juros compostos e crescimento', 4, 120);

insert into public.topico_termo (topico_id, termo, tipo) values
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'função matemática', 'principal'),
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'definição de função', 'sinonimo'),
  ('a952807c-7e51-4490-90d8-d3089a7e1c46', 'programação', 'excluir'),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'domínio e imagem de função', 'principal'),
  ('31b3500f-e315-44cd-9dad-828fec46676c', 'contradomínio', 'sinonimo'),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'gráfico de função', 'principal'),
  ('84e2ee67-9f4d-456e-81a1-5bd433d08283', 'interpretação de gráficos', 'sinonimo'),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'função composta', 'principal'),
  ('692410b2-a47a-48ad-9eda-c09fe391cf55', 'função inversa', 'sinonimo'),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'função afim', 'principal'),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'função do primeiro grau', 'sinonimo'),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'função linear', 'sinonimo'),
  ('3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'programação', 'excluir'),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'função quadrática', 'principal'),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'função do segundo grau', 'sinonimo'),
  ('a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'parábola', 'sinonimo'),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'inequação', 'principal'),
  ('b5c741d1-b866-4ce7-8c7f-1c18736ab201', 'inequação do segundo grau', 'sinonimo'),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'vértice da parábola', 'principal'),
  ('f3ae617d-4de5-415e-a755-195efad40da6', 'máximo e mínimo de função', 'sinonimo'),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'função exponencial', 'principal'),
  ('f0298491-fa5d-44fa-9f46-72b16636d3ae', 'crescimento exponencial', 'sinonimo'),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'logaritmo', 'principal'),
  ('1da79dd9-49e3-44df-97f5-787bcdad425a', 'propriedades dos logaritmos', 'sinonimo'),
  ('8bcab444-990a-4c5b-ac1c-d2e3dd8b3729', 'função logarítmica', 'principal'),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'juros compostos', 'principal'),
  ('7c4e1d1d-8011-41a4-a10c-3c97e250f11a', 'montante', 'sinonimo');

insert into public.conteudo (id, fonte_id, id_externo, url, url_canonica, titulo, tipo, idioma) values
  ('5121439c-2886-4a26-93aa-2c7b4e009b6c', 5, '43891', 'https://pt.wikipedia.org/wiki/Logaritmo', 'https://pt.wikipedia.org/wiki/Logaritmo', 'Logaritmo', 'artigo', 'pt'),
  ('ec6b37c1-7cf8-48dc-a749-85aba0477e16', 5, '75092', 'https://pt.wikipedia.org/wiki/Logaritmo_natural', 'https://pt.wikipedia.org/wiki/Logaritmo_natural', 'Logaritmo natural', 'artigo', 'pt'),
  ('aa92b83c-64c4-4b51-94d7-8ff3bcce0fb8', 5, '6420050', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_quadr%C3%A1tica', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_quadr%C3%A1tica', 'Função quadrática', 'artigo', 'pt'),
  ('3e3ec28d-9c8b-4ca0-ac10-dc1ed73501f6', 5, '19352', 'https://pt.wikipedia.org/wiki/Equa%C3%A7%C3%A3o_quadr%C3%A1tica', 'https://pt.wikipedia.org/wiki/Equa%C3%A7%C3%A3o_quadr%C3%A1tica', 'Equação quadrática', 'artigo', 'pt'),
  ('a9419084-b9e7-4939-8a71-2c9aa5dc74ec', 5, '584476', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_polinomial', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_polinomial', 'Função polinomial', 'artigo', 'pt'),
  ('096f32da-3a4b-4874-bb2b-060a0f016cad', 5, '393732', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_afim', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_afim', 'Função afim', 'artigo', 'pt'),
  ('cd55ab2b-5efb-42f9-9381-853d720cb163', 5, '72010', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_linear', 'https://pt.wikipedia.org/wiki/Fun%C3%A7%C3%A3o_linear', 'Função linear', 'artigo', 'pt'),
  ('963d323d-03b9-494a-83d1-d3fe03d6ea18', 5, '103769', 'https://pt.wikipedia.org/wiki/Transforma%C3%A7%C3%A3o_linear', 'https://pt.wikipedia.org/wiki/Transforma%C3%A7%C3%A3o_linear', 'Transformação linear', 'artigo', 'pt');

insert into public.conteudo_topico (conteudo_id, topico_id, papel, pontuacao) values
  ('5121439c-2886-4a26-93aa-2c7b4e009b6c', '1da79dd9-49e3-44df-97f5-787bcdad425a', 'explicacao', 0.604),
  ('ec6b37c1-7cf8-48dc-a749-85aba0477e16', '1da79dd9-49e3-44df-97f5-787bcdad425a', 'explicacao', 0.615),
  ('aa92b83c-64c4-4b51-94d7-8ff3bcce0fb8', 'a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'explicacao', 0.604),
  ('3e3ec28d-9c8b-4ca0-ac10-dc1ed73501f6', 'a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'explicacao', 0.5),
  ('a9419084-b9e7-4939-8a71-2c9aa5dc74ec', 'a2e7a274-06d1-42d1-ab2d-4dbd3ba569e5', 'explicacao', 0.468),
  ('096f32da-3a4b-4874-bb2b-060a0f016cad', '3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'explicacao', 0.616),
  ('cd55ab2b-5efb-42f9-9381-853d720cb163', '3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'explicacao', 0.609),
  ('963d323d-03b9-494a-83d1-d3fe03d6ea18', '3d26cde5-b1ea-4eb9-b016-5c796537ced9', 'explicacao', 0.51);

-- Conta de teste usada só no Supabase local (crie pela tela /criar-conta): aluno@teste.test / trilha-Local-2026
