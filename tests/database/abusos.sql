-- Tentativas de burlar as regras: descanso, moedas repetidas, votos em série, cola em campeonato, idade e excesso de dados.
insert into auth.users (id) values ('f1000000-0000-4000-8000-000000000001'), ('f1000000-0000-4000-8000-000000000002');
select public.garantir_perfil('f1000000-0000-4000-8000-000000000001', 'Fabi'), public.garantir_perfil('f1000000-0000-4000-8000-000000000002', 'Gil');
insert into public.trilha (id, slug, titulo, publica, situacao, area) values ('f2000000-0000-4000-8000-000000000001', 'abuso-teste', 'P', true, 'pronta', 'Área de teste');
insert into public.modulo (id, trilha_id, titulo, ordem) values ('f3000000-0000-4000-8000-000000000001', 'f2000000-0000-4000-8000-000000000001', 'M', 1);
insert into public.topico (id, modulo_id, titulo, ordem) values ('f4000000-0000-4000-8000-000000000001', 'f3000000-0000-4000-8000-000000000001', 'T', 1);
insert into public.questao (id, topico_id, enunciado, alternativas, gabarito, origem)
select ('f5000000-0000-4000-8000-00000000000' || n)::uuid, 'f4000000-0000-4000-8000-000000000001', n || '?', '[{"letra":"A","texto":"a"},{"letra":"B","texto":"b"}]', 'A', 'manual' from generate_series(1, 6) n;

do $$
declare u uuid := 'f1000000-0000-4000-8000-000000000001'; g uuid := 'f1000000-0000-4000-8000-000000000002'; h date := public.hoje();
  qs uuid[] := (select array_agg(id order by id) from public.questao where topico_id = 'f4000000-0000-4000-8000-000000000001');
  p public.perfil; s uuid; q uuid; m int; c uuid; ct uuid; r record; bloqueou boolean; t text;
begin
  -- Descanso não ressuscita sequência perdida.
  update public.perfil set ofensiva = 40, ultimo_estudo = h - 60 where usuario_id = u;
  perform public.mudar_descanso(u, true);
  perform public.recompensar(u, 'a:1', 1);
  if (select ofensiva from public.perfil where usuario_id = u) <> 1 then raise exception 'descanso ressuscitou a sequência'; end if;
  -- Descanso ligado a tempo protege, e desligar não apaga os dias já descansados.
  update public.perfil set ofensiva = 7, ultimo_estudo = h - 6, descanso_de = h - 5, descanso_ate = h + 9 where usuario_id = u;
  perform public.mudar_descanso(u, false);
  select * into p from public.perfil where usuario_id = u;
  if p.descanso_ate <> h - 1 or not public.ofensiva_vale(p) then raise exception 'desligar o descanso quebrou a sequência'; end if;
  -- Religar sem estudar continua a mesma pausa, e depois de 14 dias é recusado.
  perform public.mudar_descanso(u, true);
  if (select descanso_ate from public.perfil where usuario_id = u) <> h + 9 then raise exception 'religar esticou o descanso'; end if;
  update public.perfil set ultimo_estudo = h - 16, descanso_de = h - 15, descanso_ate = h - 1 where usuario_id = u;
  if public.mudar_descanso(u, true) <> 'estude' then raise exception 'descanso sem fim'; end if;
  -- Quem nunca ligou o descanso não ganha proteção ao desligar.
  update public.perfil set descanso_de = null, descanso_ate = null where usuario_id = u;
  perform public.mudar_descanso(u, false);
  if (select descanso_ate from public.perfil where usuario_id = u) is not null then raise exception 'desligar criou descanso'; end if;
  if has_column_privilege('authenticated', 'public.perfil', 'descanso_ate', 'update') then raise exception 'descanso editável pela API'; end if;

  -- Moedas de simulado: uma vez por dia.
  perform public.recompensar(u, 'meta', 20);
  select moedas into m from public.perfil where usuario_id = u;
  for i in 1..5 loop
    insert into public.simulado (usuario_id, titulo, questoes) values (u, 's', qs) returning id into s;
    foreach q in array qs loop perform public.responder_questao(u, s, q, 'A'); end loop;
    perform public.finalizar_simulado(u, s);
  end loop;
  if (select moedas from public.perfil where usuario_id = u) <> m + 5 then raise exception 'moedas de simulado repetidas: %', (select moedas from public.perfil where usuario_id = u) - m; end if;

  -- Campeonato aberto: questões fora do sorteio e da leitura do aluno.
  insert into public.campeonato (titulo, categoria, trilha_id, inicio, fim, questoes) values ('C', 'x', 'f2000000-0000-4000-8000-000000000001', now() - interval '1 day', now() + interval '1 day', qs[1:3]) returning id into c;
  if has_column_privilege('authenticated', 'public.campeonato', 'questoes', 'select') then raise exception 'lista da prova exposta'; end if;
  if exists (select 1 from public.sortear_questoes(u, array['Área de teste'], 45) x where x = any (qs[1:3])) then raise exception 'questão de campeonato no simulado'; end if;
  if (select count(*) from public.sortear_questoes(u, array['Área de teste'], 45)) <> 3 then raise exception 'sorteio perdeu questões livres'; end if;
  if (select total from public.areas_de_questoes(u) where area = 'Área de teste') <> 3 then raise exception 'contagem por área errada'; end if;
  -- Prova esquecida aberta conta no fechamento, e o placar não muda depois.
  insert into public.campeonato_inscricao (campeonato_id, usuario_id) values (c, u), (c, g);
  insert into public.simulado (usuario_id, tipo, titulo, campeonato_id, questoes, prazo_em) values (u, 'campeonato', 'C', c, qs[1:3], now() + interval '10 minutes') returning id into s;
  perform public.responder_questao(u, s, qs[1], 'A');
  update public.campeonato set fim = now() - interval '10 seconds' where id = c;
  if public.encerrar_campeonatos() <> 0 then raise exception 'fechou antes da folga da última resposta'; end if;
  update public.campeonato set fim = now() - interval '1 minute' where id = c;
  perform public.encerrar_campeonatos();
  if (select pontos from public.campeonato_inscricao where campeonato_id = c and usuario_id = u) <> 10 then raise exception 'prova aberta foi ignorada'; end if;
  update public.simulado set finalizado_em = null where id = s;
  insert into public.resposta (simulado_id, questao_id, usuario_id, letra, correta) values (s, qs[2], u, 'A', true);
  perform public.finalizar_simulado(u, s);
  if (select pontos from public.campeonato_inscricao where campeonato_id = c and usuario_id = u) <> 10 then raise exception 'placar mudou depois de encerrado'; end if;

  -- Vários votos do mesmo aluno valem um.
  insert into public.conteudo (fonte_id, id_externo, url, url_canonica, titulo, tipo) select id, 'voto', 'https://voto.test', 'https://voto.test', 'V', 'artigo' from public.fonte limit 1 returning id into ct;
  insert into public.conteudo_topico (conteudo_id, topico_id, papel) values (ct, 'f4000000-0000-4000-8000-000000000001', 'explicacao');
  insert into public.interacao (usuario_id, conteudo_id, tipo, valor) select u, ct, 'nota', 5 from generate_series(1, 30);
  insert into public.interacao (usuario_id, conteudo_id, tipo, valor) values (g, ct, 'nota', 1);
  select * into r from public.sinais_ranking('f4000000-0000-4000-8000-000000000001');
  if r.n_notas <> 2 or r.soma_notas <> 6 or r.n_interacoes <> 2 then raise exception 'voto em série contou: %', r; end if;

  -- O mesmo link pode ter um registro por aluno, mas só um público.
  insert into public.conteudo (fonte_id, id_externo, url, url_canonica, titulo, tipo, privado) select id, 'aluno:' || n, 'https://voto.test', 'https://voto.test', 'De ' || n, 'artigo', true from (select id from public.fonte limit 1) f, generate_series(1, 2) n;
  bloqueou := false;
  begin insert into public.conteudo (fonte_id, id_externo, url, url_canonica, titulo, tipo) select id, 'voto2', 'https://voto.test', 'https://voto.test', 'X', 'artigo' from public.fonte limit 1;
  exception when unique_violation then bloqueou := true; end;
  if not bloqueou then raise exception 'link público repetido'; end if;
  -- Link sem dono some na limpeza.
  update public.conteudo set criado_em = now() - interval '2 hours' where id_externo like 'aluno:%' and url = 'https://voto.test';
  perform public.limpar_operacao();
  if exists (select 1 from public.conteudo where privado and url = 'https://voto.test') then raise exception 'link órfão ficou no banco'; end if;

  -- Idade mínima também no banco.
  bloqueou := false;
  begin perform public.garantir_perfil(gen_random_uuid(), 'Criança', h - 365 * 12); exception when raise_exception then bloqueou := true; end;
  if not bloqueou then raise exception 'perfil de menor de 13 anos'; end if;

  -- Gravação direta: só o necessário, e com teto.
  foreach t in array array['modulo', 'topico', 'progresso_topico'] loop
    if has_table_privilege('authenticated', 'public.' || t, 'insert') or has_any_column_privilege('authenticated', 'public.' || t, 'update') then raise exception '% gravável pela API', t; end if;
  end loop;
  bloqueou := false;
  begin insert into public.lembrete (usuario_id, titulo, quando) select u, 'x', now() from generate_series(1, 501); exception when check_violation then bloqueou := true; end;
  if not bloqueou then raise exception 'lembretes sem limite'; end if;
end $$;
