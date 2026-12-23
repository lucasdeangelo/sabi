-- Prova com gabarito no fim não vaza a correção; resposta vale uma vez; campeonato premia uma vez.
insert into auth.users (id) values ('dddddddd-0000-4000-8000-000000000004'), ('eeeeeeee-0000-4000-8000-000000000005');
select public.garantir_perfil('dddddddd-0000-4000-8000-000000000004', 'Davi'), public.garantir_perfil('eeeeeeee-0000-4000-8000-000000000005', 'Eva');
insert into public.trilha (id, slug, titulo, publica, situacao) values ('d2000000-0000-4000-8000-000000000001', 'prova-teste', 'P', true, 'pronta');
insert into public.modulo (id, trilha_id, titulo, ordem) values ('d3000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000001', 'M', 1);
insert into public.topico (id, modulo_id, titulo, ordem) values ('d4000000-0000-4000-8000-000000000001', 'd3000000-0000-4000-8000-000000000001', 'T', 1);
insert into public.questao (id, topico_id, enunciado, alternativas, gabarito, origem) values
  ('d5000000-0000-4000-8000-000000000001', 'd4000000-0000-4000-8000-000000000001', '1?', '[{"letra":"A","texto":"a"},{"letra":"B","texto":"b"}]', 'A', 'manual'),
  ('d5000000-0000-4000-8000-000000000002', 'd4000000-0000-4000-8000-000000000001', '2?', '[{"letra":"A","texto":"a"},{"letra":"B","texto":"b"}]', 'B', 'manual');
insert into public.campeonato (id, titulo, categoria, trilha_id, inicio, fim, questoes, premio_xp, premio_moedas, premiados) values
  ('d6000000-0000-4000-8000-000000000001', 'Copa', 'vestibular', 'd2000000-0000-4000-8000-000000000001', now() - interval '1 day', now() + interval '1 day', '{d5000000-0000-4000-8000-000000000001,d5000000-0000-4000-8000-000000000002}', 50, 40, 1);
do $$
declare d uuid := 'dddddddd-0000-4000-8000-000000000004'; e uuid := 'eeeeeeee-0000-4000-8000-000000000005'; c uuid := 'd6000000-0000-4000-8000-000000000001';
  q1 uuid := 'd5000000-0000-4000-8000-000000000001'; q2 uuid := 'd5000000-0000-4000-8000-000000000002'; s uuid; r jsonb; bloqueou boolean := false; m int;
begin
  update public.perfil set tickets = 1 where usuario_id in (d, e);
  if public.inscrever_campeonato(d, c) <> 'ok' or public.inscrever_campeonato(d, c) <> 'ja_inscrito' then raise exception 'inscrição repetida'; end if;
  if (select tickets from public.perfil where usuario_id = d) <> 0 then raise exception 'ticket cobrado errado'; end if;
  perform public.inscrever_campeonato(e, c);
  insert into public.simulado (usuario_id, tipo, titulo, campeonato_id, questoes, gabarito_no_fim) values (d, 'campeonato', 'Copa', c, array[q1, q2], true) returning id into s;
  r := public.responder_questao(d, s, q1, 'A');
  if r ? 'correta' or r ? 'gabarito' then raise exception 'correção vazou: %', r; end if;
  perform public.responder_questao(d, s, q1, 'B');
  if (select letra from public.resposta where simulado_id = s and questao_id = q1) <> 'A' then raise exception 'trocou a resposta'; end if;
  begin perform public.responder_questao(e, s, q2, 'B'); exception when others then bloqueou := true; end;
  if not bloqueou then raise exception 'respondeu prova alheia'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub', d, 'role', 'authenticated')::text, true);
  set local role authenticated;
  if (select count(*) from public.resposta) <> 0 then raise exception 'aluno leu a correção antes do fim'; end if;
  reset role;

  perform public.finalizar_simulado(d, s);
  r := public.finalizar_simulado(d, s);
  if (r->>'acertos')::int <> 1 then raise exception 'acertos: %', r; end if;
  if (select pontos from public.campeonato_inscricao where campeonato_id = c and usuario_id = d) <> 10 then raise exception 'pontos errados'; end if;
  update public.campeonato set fim = now() - interval '1 minute' where id = c;
  select moedas into m from public.perfil where usuario_id = d;
  perform public.encerrar_campeonatos();
  perform public.encerrar_campeonatos();
  if (select moedas from public.perfil where usuario_id = d) <> m + 40 then raise exception 'prêmio errado'; end if;
  if (select count(*) from public.recompensa where usuario_id = e and chave like 'campeonato:%') <> 0 then raise exception 'premiou quem não pontuou'; end if;
  if (select count(*) from public.aviso where usuario_id in (d, e)) <> 2 then raise exception 'avisos do campeonato'; end if;
end $$;
