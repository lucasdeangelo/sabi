-- Um aluno não vê nem muda o que é de outro, e não escreve o que só o servidor grava.
insert into auth.users (id) values ('aaaaaaaa-0000-4000-8000-000000000001'), ('bbbbbbbb-0000-4000-8000-000000000002');
select public.garantir_perfil('aaaaaaaa-0000-4000-8000-000000000001', 'Ana'), public.garantir_perfil('bbbbbbbb-0000-4000-8000-000000000002', 'Bia');
insert into public.nota (id, usuario_id, titulo, texto) values ('a1000000-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'Segredo da Ana', 'x');
insert into public.trilha (id, slug, titulo, criada_por, origem, situacao, publica) values ('a2000000-0000-4000-8000-000000000001', 'da-ana', 'Trilha da Ana', 'aaaaaaaa-0000-4000-8000-000000000001', 'importada', 'pronta', false);
insert into public.modulo (id, trilha_id, titulo, ordem) values ('a3000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000001', 'M', 1);
insert into public.topico (id, modulo_id, titulo, ordem) values ('a4000000-0000-4000-8000-000000000001', 'a3000000-0000-4000-8000-000000000001', 'T', 1);
insert into public.tutor_mensagem (usuario_id, papel, texto) values ('aaaaaaaa-0000-4000-8000-000000000001', 'aluno', 'oi');

do $$
declare t text; f record;
begin
  -- Toda tabela pública com RLS ligada.
  select string_agg(relname, ', ') into t from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity;
  if t is not null then raise exception 'tabelas sem RLS: %', t; end if;
  -- Funções que recebem p_usuario só pelo servidor: o aluno poderia passar o id de outro.
  for f in select p.oid, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and 'p_usuario' = any (p.proargnames) loop
    if has_function_privilege('authenticated', f.oid, 'execute') or has_function_privilege('anon', f.oid, 'execute') then raise exception 'função aberta ao aluno: %', f.proname; end if;
  end loop;
  foreach t in array array['fechar_semana()', 'encerrar_campeonatos()', 'limpar_operacao(int)'] loop
    if has_function_privilege('authenticated', 'public.' || t, 'execute') then raise exception 'rotina aberta: %', t; end if;
  end loop;
  -- Gabarito fora do alcance da API do aluno.
  if has_column_privilege('authenticated', 'public.questao', 'gabarito', 'select') or has_column_privilege('anon', 'public.questao', 'gabarito', 'select') then raise exception 'gabarito exposto'; end if;
  foreach t in array array['xp', 'moedas', 'tickets', 'arena', 'ofensiva', 'icone', 'moldura'] loop
    if has_column_privilege('authenticated', 'public.perfil', t, 'update') then raise exception 'perfil.% editável pelo aluno', t; end if;
  end loop;
  foreach t in array array['recompensa', 'conquista', 'inventario', 'resposta', 'simulado', 'campeonato_inscricao', 'dia_estudo', 'trilha_aluno', 'uso_ia', 'geracao', 'conteudo', 'questao'] loop
    if has_table_privilege('authenticated', 'public.' || t, 'insert') or has_table_privilege('authenticated', 'public.' || t, 'delete') then raise exception '% gravável pelo aluno', t; end if;
  end loop;
end $$;

select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;
do $$
declare n int; bloqueou boolean;
begin
  select (select count(*) from public.nota) + (select count(*) from public.tutor_mensagem) + (select count(*) from public.trilha where slug = 'da-ana')
       + (select count(*) from public.topico where id = 'a4000000-0000-4000-8000-000000000001') into n;
  if n <> 0 then raise exception 'Bia viu dados da Ana'; end if;
  if (select count(*) from public.perfil) <> 1 then raise exception 'Bia viu outro perfil'; end if;
  update public.nota set titulo = 'invadida' where id = 'a1000000-0000-4000-8000-000000000001'; get diagnostics n = row_count;
  if n <> 0 then raise exception 'Bia editou nota da Ana'; end if;
  delete from public.trilha where slug = 'da-ana'; get diagnostics n = row_count;
  if n <> 0 then raise exception 'Bia apagou trilha da Ana'; end if;
  bloqueou := false;
  begin insert into public.topico (modulo_id, titulo, ordem) values ('a3000000-0000-4000-8000-000000000001', 'intruso', 9);
  exception when insufficient_privilege then bloqueou := true; end;
  if not bloqueou then raise exception 'Bia criou tópico na trilha da Ana'; end if;
  bloqueou := false;
  begin insert into public.nota (usuario_id, titulo, texto) values ('aaaaaaaa-0000-4000-8000-000000000001', 'forjada', '');
  exception when insufficient_privilege then bloqueou := true; end;
  if not bloqueou then raise exception 'Bia gravou nota em nome da Ana'; end if;
end $$;
reset role;

-- Convidada passa a ver a trilha, mas não a edita.
insert into public.trilha_aluno (usuario_id, trilha_id) values ('bbbbbbbb-0000-4000-8000-000000000002', 'a2000000-0000-4000-8000-000000000001');
set local role authenticated;
do $$
declare n int;
begin
  if (select count(*) from public.topico where id = 'a4000000-0000-4000-8000-000000000001') <> 1 then raise exception 'convidada não vê a trilha'; end if;
  update public.trilha set titulo = 'x' where slug = 'da-ana'; get diagnostics n = row_count;
  if n <> 0 then raise exception 'convidada editou a trilha'; end if;
end $$;
