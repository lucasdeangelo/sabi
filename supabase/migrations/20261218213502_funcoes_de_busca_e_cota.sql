-- Monta a tsquery de um tópico a partir dos termos cadastrados
create or replace function public.consulta_do_topico(p_topico uuid)
returns tsquery
language plpgsql stable
set search_path = public, extensions
as $$
declare q tsquery; ex tsquery; r record;
begin
  for r in select termo, tipo from public.topico_termo where topico_id = p_topico loop
    if r.tipo = 'excluir' then
      ex := coalesce(ex || websearch_to_tsquery('public.pt', r.termo),
                     websearch_to_tsquery('public.pt', r.termo));
    else
      q := coalesce(q || websearch_to_tsquery('public.pt', r.termo),
                    websearch_to_tsquery('public.pt', r.termo));
    end if;
  end loop;
  if q is not null and ex is not null then
    q := q && !! ex;
  end if;
  return q;
end $$;

-- Busca livre do aluno: full-text em português + trigramas para erros de digitação
create or replace function public.buscar_conteudo(
  q text,
  p_tipo public.tipo_conteudo default null,
  p_idioma text default null,
  p_limite int default 20
) returns table (id uuid, titulo text, url text, tipo public.tipo_conteudo, relevancia real)
language sql stable
set search_path = public, extensions
as $$
  with consulta as (select websearch_to_tsquery('public.pt', q) as tq),
  texto as (
    select c.id, c.titulo, c.url, c.tipo, ts_rank_cd(c.busca, consulta.tq, 32) as relevancia
    from public.conteudo c, consulta
    where c.busca @@ consulta.tq
      and not c.oculto and c.status <> 'quebrado'
      and (p_tipo is null or c.tipo = p_tipo)
      and (p_idioma is null or c.idioma = p_idioma)
  ),
  aproximada as (
    select c.id, c.titulo, c.url, c.tipo, (similarity(c.titulo, q) * 0.5)::real as relevancia
    from public.conteudo c
    where (select count(*) from texto) < 5
      and c.titulo % q
      and not c.oculto and c.status <> 'quebrado'
      and (p_tipo is null or c.tipo = p_tipo)
      and (p_idioma is null or c.idioma = p_idioma)
  )
  select u.id, u.titulo, u.url, u.tipo, u.relevancia from (
    select distinct on (t.id) t.* from (select * from texto union all select * from aproximada) t
    order by t.id, t.relevancia desc
  ) u
  order by u.relevancia desc
  limit p_limite;
$$;

-- Um tópico está coberto com 2+ explicações e 1+ prática ok e score >= 0,4
create or replace function public.topico_coberto(p_topico uuid) returns boolean
language sql stable
set search_path = public
as $$
  select count(*) filter (where ct.papel = 'explicacao') >= 2
     and count(*) filter (where ct.papel = 'pratica') >= 1
  from public.conteudo_topico ct join public.conteudo c on c.id = ct.conteudo_id
  where ct.topico_id = p_topico and c.status = 'ok' and not c.oculto
    and coalesce(ct.pontuacao, 0) >= 0.4;
$$;

-- Guarda de cota: só as Edge Functions (service role) chamam
create or replace function public.consumir_cota(
  p_fonte smallint, p_balde text, p_qtd numeric, p_limite numeric, p_fuso text default 'UTC'
) returns boolean
language plpgsql
set search_path = public
as $$
declare v_dia date := (now() at time zone p_fuso)::date;
begin
  insert into public.cota_uso (fonte_id, balde, dia, limite)
  values (p_fonte, p_balde, v_dia, p_limite)
  on conflict do nothing;

  update public.cota_uso set usado = usado + p_qtd
   where fonte_id = p_fonte and balde = p_balde and dia = v_dia
     and usado + p_qtd <= limite;
  return found;
end $$;

revoke execute on function public.consumir_cota(smallint, text, numeric, numeric, text) from public, anon, authenticated;
