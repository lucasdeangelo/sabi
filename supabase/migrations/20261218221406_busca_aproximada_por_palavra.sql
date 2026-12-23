-- A busca tolerante a erro comparava o título inteiro com a consulta (similarity): em títulos longos,
-- "funçao afin" não achava "Funções Afins: introdução" (0,28 < 0,3). Agora compara a consulta com o
-- trecho mais parecido do título (word_similarity, limiar 0,6), os dois já normalizados
-- (sem acento e com o plural unido), com índice próprio.
drop index if exists public.conteudo_titulo_trgm;
create index conteudo_titulo_norm_trgm on public.conteudo using gin (public.normalizar_pt(titulo) extensions.gin_trgm_ops);

create or replace function public.buscar_conteudo(
  q text,
  p_tipo public.tipo_conteudo default null,
  p_idioma text default null,
  p_limite int default 20
) returns table (id uuid, titulo text, url text, tipo public.tipo_conteudo, relevancia real)
language sql stable
set search_path = public, extensions
as $$
  with consulta as (select websearch_to_tsquery('public.pt', public.normalizar_pt(q)) as tq, public.normalizar_pt(q) as qn),
  texto as (
    select c.id, c.titulo, c.url, c.tipo, ts_rank_cd(c.busca, consulta.tq, 32) as relevancia
    from public.conteudo c, consulta
    where c.busca @@ consulta.tq
      and not c.oculto and c.status <> 'quebrado'
      and (p_tipo is null or c.tipo = p_tipo)
      and (p_idioma is null or c.idioma = p_idioma)
  ),
  aproximada as (
    select c.id, c.titulo, c.url, c.tipo, (word_similarity(consulta.qn, public.normalizar_pt(c.titulo)) * 0.5)::real as relevancia
    from public.conteudo c, consulta
    where (select count(*) from texto) < 5
      and consulta.qn <% public.normalizar_pt(c.titulo)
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

grant execute on function public.buscar_conteudo(text, public.tipo_conteudo, text, int) to anon, authenticated, service_role;
