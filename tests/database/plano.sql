-- Gravar, refazer e reordenar o plano de uma trilha.
insert into auth.users (id) values ('ffffffff-0000-4000-8000-000000000006'), ('99999999-0000-4000-8000-000000000007');
select public.garantir_perfil('ffffffff-0000-4000-8000-000000000006', 'Fê'), public.garantir_perfil('99999999-0000-4000-8000-000000000007', 'Gui');
do $$
declare f uuid := 'ffffffff-0000-4000-8000-000000000006'; g uuid := '99999999-0000-4000-8000-000000000007'; r jsonb; t uuid; bloqueou boolean := false;
  plano jsonb := '{"titulo":"Bio","objetivo":"ENEM","nivel":"iniciante","publico":"vestibular","area":"Biologia","raciocinio":"r","semanas":4,"horas":3,"modulos":[{"titulo":"M1","area":"","porque":"p","topicos":[{"titulo":"T1","descricao":"","minutos":30,"perguntas":["a?"],"dicas":["d"],"termos":["t1"],"excluir":["x"]},{"titulo":"T2","descricao":"","minutos":40,"perguntas":[],"dicas":[],"termos":[],"excluir":[]}]}]}';
begin
  r := public.salvar_plano(f, null, plano, 'ia');
  t := (r->>'trilha')::uuid;
  if jsonb_array_length(r->'topicos') <> 2 then raise exception 'tópicos: %', r; end if;
  if (select situacao || publica from public.trilha where id = t) <> 'rascunhofalse' then raise exception 'trilha nova deve ser rascunho privado'; end if;
  perform public.mover_topico(f, (r->'topicos'->>1)::uuid, -1);
  if (select string_agg(titulo, ',' order by ordem) from public.topico where modulo_id = (select id from public.modulo where trilha_id = t)) <> 'T2,T1' then raise exception 'não reordenou'; end if;
  begin perform public.salvar_plano(g, t, plano, 'ia'); exception when others then bloqueou := true; end;
  if not bloqueou then raise exception 'outro aluno refez o plano'; end if;
  perform public.salvar_plano(f, t, plano, 'ia');
  if (select count(*) from public.modulo where trilha_id = t) <> 1 then raise exception 'refazer duplicou módulos'; end if;
  update public.trilha set situacao = 'pronta' where id = t;
  bloqueou := false;
  begin perform public.salvar_plano(f, t, plano, 'ia'); exception when others then bloqueou := true; end;
  if not bloqueou then raise exception 'refez trilha já salva'; end if;
end $$;
