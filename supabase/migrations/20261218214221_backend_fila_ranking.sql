-- Segredos internos (só service role e cron leem)
create table public.segredo_interno (
  nome  text primary key,
  valor text not null
);
alter table public.segredo_interno enable row level security;
revoke all on public.segredo_interno from anon, authenticated;

insert into public.segredo_interno (nome, valor) values
  ('cron', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')),
  ('url_funcoes', 'https://xbmpgbgschvwppokynod.supabase.co/functions/v1');

-- Reserva itens da fila com lease de 15 min (evita duas execuções pegarem o mesmo item)
create or replace function public.reservar_fila(p_qtd int default 10)
returns setof public.fila_busca
language sql
set search_path = ''
as $$
  update public.fila_busca f
     set tentativas = f.tentativas + 1,
         agendado_para = now() + interval '15 minutes'
   where f.id in (
     select id from public.fila_busca
      where status = 'pendente' and agendado_para <= now()
      order by prioridade, agendado_para
      limit p_qtd
      for update skip locked)
  returning f.*;
$$;
revoke execute on function public.reservar_fila(int) from public, anon, authenticated;

-- Ranking: score = 0,35 R + 0,20 C + 0,15 P + 0,20 A + 0,10 D
create or replace function public.recalcular_ranking(p_topico uuid default null)
returns int
language plpgsql
set search_path = public, extensions
as $$
declare n int;
begin
  with base as (
    select ct.conteudo_id, ct.topico_id, ct.papel, ct.aprovado,
           c.busca, c.status, c.duracao_seg, c.idioma, c.metricas,
           f.slug as fonte_slug, f.peso as fonte_peso,
           coalesce(a.peso, 1.0) as autor_peso,
           tr.nivel
      from public.conteudo_topico ct
      join public.conteudo c on c.id = ct.conteudo_id
      join public.fonte f on f.id = c.fonte_id
      left join public.autor_confiavel a on a.fonte_id = c.fonte_id and a.id_externo = c.autor_id
      join public.topico tp on tp.id = ct.topico_id
      join public.modulo m on m.id = tp.modulo_id
      join public.trilha tr on tr.id = m.trilha_id
     where p_topico is null or ct.topico_id = p_topico
  ),
  consultas as (
    select t.topico_id, public.consulta_do_topico(t.topico_id) as tq
      from (select distinct topico_id from base) t
  ),
  alunos as (
    select i.conteudo_id,
           sum(i.valor) filter (where i.tipo = 'nota')        as soma_notas,
           count(*)     filter (where i.tipo = 'nota')        as n_notas,
           count(*)     filter (where i.tipo = 'nao_ajudou')  as n_nao,
           count(*)                                           as n_total
      from public.interacao i
     where i.conteudo_id in (select conteudo_id from base)
     group by i.conteudo_id
  ),
  sinais as (
    select b.conteudo_id, b.topico_id, b.status,
           coalesce(case when q.tq is null then 0 else ts_rank_cd(b.busca, q.tq, 32) end, 0)::float8 as r,
           (case when b.aprovado then 1.0 else least(1.0, b.fonte_peso * b.autor_peso / 2.0) end)::float8 as c,
           (case b.fonte_slug
              when 'youtube'  then least(1.0, log(coalesce((b.metricas->>'views')::numeric, 0) + 1) / 7)
              when 'openalex' then least(1.0, log(coalesce((b.metricas->>'citacoes')::numeric, 0) + 1) / 4)
              else 0.5 end)::float8 as p,
           greatest(0.0,
             ((5 * 3.5 + coalesce(al.soma_notas, 0)) / (5 + coalesce(al.n_notas, 0)) - 1) / 4.0
             - coalesce(al.n_nao::numeric / nullif(al.n_total, 0), 0))::float8 as a,
           ((case when b.papel = 'explicacao' and b.duracao_seg is not null
                       and b.duracao_seg not between 300 and 1500 then 0.5 else 1.0 end)
            * (case when b.idioma = 'en' and b.nivel = 'iniciante' then 0.6 else 1.0 end))::float8 as d
      from base b
      left join consultas q on q.topico_id = b.topico_id
      left join alunos al on al.conteudo_id = b.conteudo_id
  )
  update public.conteudo_topico ct
     set pontuacao = case s.status
                       when 'quebrado' then 0
                       else (0.35 * s.r + 0.20 * s.c + 0.15 * s.p + 0.20 * s.a + 0.10 * s.d)
                            * case when s.status = 'suspeito' then 0.5 else 1 end
                     end
    from sinais s
   where ct.conteudo_id = s.conteudo_id and ct.topico_id = s.topico_id;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.recalcular_ranking(uuid) from public, anon, authenticated;

-- Chamado pelo app quando o aluno abre um tópico sem cobertura
create or replace function public.solicitar_busca(p_topico uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare v_publico text; v_visivel boolean; n int := 0;
begin
  select tr.publico, (tr.publica or tr.criada_por = auth.uid())
    into v_publico, v_visivel
    from public.topico tp
    join public.modulo m on m.id = tp.modulo_id
    join public.trilha tr on tr.id = m.trilha_id
   where tp.id = p_topico;

  if not coalesce(v_visivel, false) then
    raise exception 'Tópico não encontrado';
  end if;

  if public.topico_coberto(p_topico) then
    return 0;
  end if;

  insert into public.fila_busca (topico_id, fonte_id, prioridade)
  select p_topico, f.id, 1
    from public.fonte f
   where f.slug = any (case coalesce(v_publico, '')
                         when 'faculdade' then array['youtube', 'wikipedia', 'openalex', 'openlibrary']
                         else array['youtube', 'wikipedia'] end)
  on conflict (topico_id, fonte_id) where status = 'pendente' do nothing;
  get diagnostics n = row_count;

  if n > 0 then
    perform net.http_post(
      url     := (select valor from public.segredo_interno where nome = 'url_funcoes') || '/processar-fila',
      headers := jsonb_build_object(
                   'Content-Type', 'application/json',
                   'x-segredo-cron', (select valor from public.segredo_interno where nome = 'cron')),
      body    := '{}'::jsonb
    );
  end if;
  return n;
end $$;
revoke execute on function public.solicitar_busca(uuid) from public, anon;
grant  execute on function public.solicitar_busca(uuid) to authenticated;
