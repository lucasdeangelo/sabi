-- O back-end passa a rodar no servidor de casa, como no Prumo: o app Next.js faz a busca externa,
-- calcula o ranking (lib/domain/ranking.ts) e o container "tasks" chama /api/cron/*.
-- O Supabase fica só com banco, login e as operações que precisam ser atômicas.

-- 1. Jobs e chamadas HTTP saem do banco
select cron.unschedule(jobname)
  from cron.job
 where jobname in ('processar-fila', 'recalcular-ranking', 'limpar-cache');

drop function if exists public.solicitar_busca(uuid);
drop function if exists public.recalcular_ranking(uuid);
drop function if exists public.topico_coberto(uuid);   -- regra em lib/domain/cobertura.ts
drop table if exists public.segredo_interno;           -- o segredo do cron vira CRON_SECRET no .env

-- 2. Sinais brutos para o ranking calculado no app.
-- A relevância (ts_rank_cd) só existe no banco; o resto da fórmula é TypeScript testável.
create or replace function public.sinais_ranking(p_topico uuid default null)
returns table (
  conteudo_id   uuid,
  topico_id     uuid,
  papel         text,
  aprovado      boolean,
  status        public.status_link,
  duracao_seg   int,
  idioma        text,
  metricas      jsonb,
  fonte         text,
  fonte_peso    real,
  autor_peso    real,
  nivel         public.nivel,
  relevancia    real,
  soma_notas    bigint,
  n_notas       bigint,
  n_nao_ajudou  bigint,
  n_interacoes  bigint
)
language sql stable
set search_path = public, extensions
as $$
  with base as (
    select ct.conteudo_id as cid, ct.topico_id as tid, ct.papel as papel_, ct.aprovado as aprovado_,
           c.busca as busca_, c.status as status_, c.duracao_seg as duracao_, c.idioma as idioma_,
           c.metricas as metricas_, f.slug as fonte_, f.peso as fonte_peso_,
           coalesce(a.peso, 1)::real as autor_peso_, tr.nivel as nivel_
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
    select t.tid as qtid, public.consulta_do_topico(t.tid) as tq
      from (select distinct b.tid from base b) t
  ),
  alunos as (
    select i.conteudo_id as acid,
           coalesce(sum(i.valor) filter (where i.tipo = 'nota'), 0)::bigint as soma,
           count(*) filter (where i.tipo = 'nota')                          as notas,
           count(*) filter (where i.tipo = 'nao_ajudou')                    as nao,
           count(*)                                                         as total
      from public.interacao i
     where i.conteudo_id in (select b.cid from base b)
     group by i.conteudo_id
  )
  select b.cid, b.tid, b.papel_, b.aprovado_, b.status_, b.duracao_, b.idioma_, b.metricas_,
         b.fonte_, b.fonte_peso_, b.autor_peso_, b.nivel_,
         coalesce(case when q.tq is null then 0 else ts_rank_cd(b.busca_, q.tq, 32) end, 0)::real,
         coalesce(al.soma, 0), coalesce(al.notas, 0), coalesce(al.nao, 0), coalesce(al.total, 0)
    from base b
    left join consultas q on q.qtid = b.tid
    left join alunos al on al.acid = b.cid;
$$;

-- Grava as pontuações calculadas no app numa única instrução
create or replace function public.gravar_pontuacoes(p_itens jsonb)
returns int
language plpgsql
set search_path = ''
as $$
declare n int;
begin
  update public.conteudo_topico ct
     set pontuacao = x.pontuacao
    from jsonb_to_recordset(p_itens) as x(conteudo_id uuid, topico_id uuid, pontuacao real)
   where ct.conteudo_id = x.conteudo_id and ct.topico_id = x.topico_id;
  get diagnostics n = row_count;
  return n;
end $$;

-- Limpeza diária (chamada por /api/cron/limpeza)
create or replace function public.limpar_operacao(p_dias_fila int default 30)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare v_cache int; v_fila int;
begin
  delete from public.consulta_cache where expira_em < now();
  get diagnostics v_cache = row_count;
  delete from public.fila_busca
   where status in ('feito', 'erro') and agendado_para < now() - make_interval(days => p_dias_fila);
  get diagnostics v_fila = row_count;
  return jsonb_build_object('cache', v_cache, 'fila', v_fila);
end $$;

-- 3. Permissões explícitas, como no Prumo: RLS ligado e forçado, e cada papel só com o que usa
do $$
declare t text;
begin
  foreach t in array array['trilha','modulo','topico','topico_prerequisito','topico_termo','fonte',
    'autor_confiavel','conteudo','conteudo_topico','consulta_cache','cota_uso','fila_busca',
    'interacao','progresso_topico','questao','sinonimo'] loop
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

grant select on public.trilha, public.modulo, public.topico, public.topico_prerequisito, public.topico_termo,
  public.fonte, public.conteudo, public.conteudo_topico, public.questao, public.sinonimo
  to anon, authenticated;
grant insert, update, delete on public.trilha, public.modulo, public.topico to authenticated;
grant select, insert on public.interacao to authenticated;
grant select, insert, update, delete on public.progresso_topico to authenticated;

revoke execute on function public.reservar_fila(int) from public, anon, authenticated;
revoke execute on function public.consumir_cota(smallint, text, numeric, numeric, text) from public, anon, authenticated;
revoke execute on function public.sinais_ranking(uuid) from public, anon, authenticated;
revoke execute on function public.gravar_pontuacoes(jsonb) from public, anon, authenticated;
revoke execute on function public.limpar_operacao(int) from public, anon, authenticated;
grant execute on function public.reservar_fila(int), public.consumir_cota(smallint, text, numeric, numeric, text),
  public.sinais_ranking(uuid), public.gravar_pontuacoes(jsonb), public.limpar_operacao(int)
  to service_role;
grant execute on function public.buscar_conteudo(text, public.tipo_conteudo, text, int),
  public.consulta_do_topico(uuid), public.normalizar_pt(text)
  to anon, authenticated, service_role;
