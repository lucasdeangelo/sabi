-- Tira acentos e junta plurais que o radical em português não une:
-- funções -> funcao, equações -> equacao, afins -> afim, jardins -> jardim
create or replace function public.normalizar_pt(t text) returns text
language sql immutable parallel safe
set search_path = ''
as $$
  select regexp_replace(
           regexp_replace(
             extensions.unaccent('extensions.unaccent'::regdictionary, lower(coalesce(t, ''))),
             'oes\M', 'ao', 'g'),
           'ns\M', 'm', 'g');
$$;

alter table public.conteudo drop column busca;
alter table public.conteudo add column busca tsvector generated always as (
  setweight(to_tsvector('public.pt', public.normalizar_pt(titulo)), 'A') ||
  setweight(to_tsvector('public.pt', public.normalizar_pt(resumo)), 'B') ||
  setweight(to_tsvector('public.pt', public.normalizar_pt(descricao)), 'C')
) stored;
create index conteudo_busca_idx on public.conteudo using gin (busca);

create or replace function public.consulta_do_topico(p_topico uuid)
returns tsquery
language plpgsql stable
set search_path = public, extensions
as $$
declare q tsquery; ex tsquery; r record; tq tsquery;
begin
  for r in select termo, tipo from public.topico_termo where topico_id = p_topico loop
    tq := websearch_to_tsquery('public.pt', public.normalizar_pt(r.termo));
    if r.tipo = 'excluir' then
      ex := coalesce(ex || tq, tq);
    else
      q := coalesce(q || tq, tq);
    end if;
  end loop;
  if q is not null and ex is not null then
    q := q && !! ex;
  end if;
  return q;
end $$;

create or replace function public.buscar_conteudo(
  q text,
  p_tipo public.tipo_conteudo default null,
  p_idioma text default null,
  p_limite int default 20
) returns table (id uuid, titulo text, url text, tipo public.tipo_conteudo, relevancia real)
language sql stable
set search_path = public, extensions
as $$
  with consulta as (select websearch_to_tsquery('public.pt', public.normalizar_pt(q)) as tq),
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
