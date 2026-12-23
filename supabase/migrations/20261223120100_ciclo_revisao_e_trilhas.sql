-- Trilha do aluno, ciclo do tópico (Ativar, Estudar, Lembrar, Conferir, Revisar) e revisão espaçada.

alter table public.trilha
  add column situacao    text not null default 'pronta' check (situacao in ('rascunho', 'pronta')),
  add column area        text,
  add column raciocinio  text,
  add column codigo_convite text unique,
  add column semanas     smallint;
alter table public.modulo add column porque text, add column area text;
alter table public.topico add column dicas text[] not null default '{}';
-- Link trazido por um aluno: só aparece para quem enxerga um tópico ligado a ele
alter table public.conteudo add column privado boolean not null default false;

create table public.trilha_aluno (
  usuario_id    uuid not null references auth.users on delete cascade,
  trilha_id     uuid not null references public.trilha on delete cascade,
  minutos_dia   smallint not null default 30 check (minutos_dia between 5 and 600),
  data_prova    date,
  inscrito_em   timestamptz not null default now(),
  ultimo_acesso timestamptz not null default now(),
  primary key (usuario_id, trilha_id)
);
create index trilha_aluno_trilha_idx on public.trilha_aluno (trilha_id);

create table public.pergunta_guia (
  id        uuid primary key default gen_random_uuid(),
  topico_id uuid not null references public.topico on delete cascade,
  texto     text not null,
  ordem     int not null default 1
);
create index pergunta_guia_topico_idx on public.pergunta_guia (topico_id, ordem);

create table public.resumo_topico (
  topico_id uuid primary key references public.topico on delete cascade,
  texto     text not null,
  modelo    text,
  criado_em timestamptz not null default now()
);

create table public.ciclo (
  usuario_id   uuid not null references auth.users on delete cascade,
  topico_id    uuid not null references public.topico on delete cascade,
  etapa        smallint not null default 1 check (etapa between 1 and 5),
  ja_sei       text check (char_length(ja_sei) <= 8000),
  resumo       text check (char_length(resumo) <= 20000),
  conferencia  jsonb not null default '[]',
  confianca    smallint check (confianca between 1 and 4),
  etapa_em     timestamptz not null default now(),
  concluido_em timestamptz,
  primary key (usuario_id, topico_id)
);
create index ciclo_topico_idx on public.ciclo (topico_id);

-- degrau 0..3 = 1, 3, 7 e 21 dias
create table public.revisao_topico (
  usuario_id     uuid not null references auth.users on delete cascade,
  topico_id      uuid not null references public.topico on delete cascade,
  degrau         smallint not null default 0 check (degrau between 0 and 3),
  proxima        date not null,
  seguidas       smallint not null default 0,          -- lembranças boas em sequência
  esquecimentos  smallint not null default 0,
  dominio        text not null default 'visto' check (dominio in ('visto', 'praticado', 'consolidado')),
  atualizado_em  timestamptz not null default now(),
  primary key (usuario_id, topico_id)
);
create index revisao_topico_proxima_idx on public.revisao_topico (usuario_id, proxima);
create index revisao_topico_topico_idx on public.revisao_topico (topico_id);

create table public.cartao (
  id         uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  topico_id  uuid references public.topico on delete set null,
  frente     text not null check (char_length(frente) between 1 and 500),
  verso      text not null check (char_length(verso) between 1 and 1000),
  intervalo  smallint not null default 0,
  proxima    date not null default (public.hoje() + 1),
  criado_em  timestamptz not null default now()
);
create index cartao_proxima_idx on public.cartao (usuario_id, proxima);
create index cartao_topico_idx on public.cartao (topico_id);

create table public.revisao_feita (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users on delete cascade,
  topico_id  uuid references public.topico on delete cascade,
  cartao_id  uuid references public.cartao on delete cascade,
  nota       text not null check (nota in ('esqueci', 'esforco', 'lembrei', 'facil')),
  no_prazo   boolean not null,
  texto      text check (char_length(texto) <= 20000),
  criado_em  timestamptz not null default now(),
  check ((topico_id is null) <> (cartao_id is null))
);
create index revisao_feita_usuario_idx on public.revisao_feita (usuario_id, criado_em);
create index revisao_feita_topico_idx on public.revisao_feita (topico_id);
create index revisao_feita_cartao_idx on public.revisao_feita (cartao_id);

do $$
declare t text;
begin
  foreach t in array array['trilha_aluno','pergunta_guia','resumo_topico','ciclo','revisao_topico','cartao','revisao_feita'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
  foreach t in array array['trilha_aluno','ciclo','revisao_topico','cartao','revisao_feita'] loop
    execute format('create policy %I on public.%I for select to authenticated using (usuario_id = (select auth.uid()))', t || '_ler', t);
  end loop;
end $$;
create policy pergunta_guia_ler on public.pergunta_guia for select to authenticated
  using (exists (select 1 from public.topico tp where tp.id = topico_id));
create policy resumo_topico_ler on public.resumo_topico for select to authenticated
  using (exists (select 1 from public.topico tp where tp.id = topico_id));

-- Cartões são texto do próprio aluno; o agendamento só muda pelo servidor
grant insert (topico_id, frente, verso), update (frente, verso), delete on public.cartao to authenticated;
create policy cartao_criar on public.cartao for insert to authenticated with check (usuario_id = (select auth.uid()));
create policy cartao_editar on public.cartao for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy cartao_apagar on public.cartao for delete to authenticated using (usuario_id = (select auth.uid()));

-- Trilha privada também é visível para quem entrou por convite (trilha_aluno só é escrita pelo servidor)
drop policy trilha_ler on public.trilha;
create policy trilha_ler on public.trilha for select to anon, authenticated
  using (publica or criada_por = (select auth.uid())
         or exists (select 1 from public.trilha_aluno ta where ta.trilha_id = id and ta.usuario_id = (select auth.uid())));
-- o papel anon avalia a política acima: precisa poder consultar a tabela (o RLS dela não devolve nada a ele)
grant select on public.trilha_aluno to anon;

drop policy conteudo_ler on public.conteudo;
create policy conteudo_ler on public.conteudo for select to anon, authenticated
  using (not oculto and (not privado or exists (select 1 from public.conteudo_topico ct where ct.conteudo_id = id)));

-- Publicar no catálogo é decisão da equipe: o aluno não liga "publica" nem mexe na origem
revoke insert, update on public.trilha from authenticated;
grant update (titulo) on public.trilha to authenticated;
alter table public.trilha add constraint trilha_titulo_tamanho check (char_length(titulo) <= 200) not valid;
-- Módulos, tópicos e progresso só mudam pelo servidor, que confere o dono
revoke insert, update, delete on public.modulo, public.topico, public.progresso_topico from authenticated;

-- Link de aluno tem um registro por aluno: o título que um deu não aparece para o outro.
alter table public.conteudo drop constraint conteudo_url_canonica_key;
create unique index conteudo_url_publica on public.conteudo (url_canonica) where not privado;

-- Avaliação: cada aluno pesa uma vez por conteúdo, mesmo que envie várias
revoke insert on public.interacao from authenticated;
grant insert (conteudo_id, topico_id, tipo, valor) on public.interacao to authenticated;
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
  por_aluno as (
    select i.conteudo_id as acid, i.usuario_id,
           avg(i.valor) filter (where i.tipo = 'nota') as nota, bool_or(i.tipo = 'nao_ajudou') as nao
      from public.interacao i
     where i.conteudo_id in (select b.cid from base b)
     group by i.conteudo_id, i.usuario_id
  ),
  alunos as (
    select pa.acid, coalesce(round(sum(pa.nota)), 0)::bigint as soma, count(pa.nota) as notas,
           count(*) filter (where pa.nao) as nao, count(*) as total
      from por_aluno pa group by pa.acid
  )
  select b.cid, b.tid, b.papel_, b.aprovado_, b.status_, b.duracao_, b.idioma_, b.metricas_,
         b.fonte_, b.fonte_peso_, b.autor_peso_, b.nivel_,
         coalesce(case when q.tq is null then 0 else ts_rank_cd(b.busca_, q.tq, 32) end, 0)::real,
         coalesce(al.soma, 0), coalesce(al.notas, 0), coalesce(al.nao, 0), coalesce(al.total, 0)
    from base b
    left join consultas q on q.qtid = b.tid
    left join alunos al on al.acid = b.cid;
$$;

create or replace function public.limpar_operacao(p_dias_fila int default 30)
returns jsonb
language plpgsql set search_path = ''
as $$
declare v_cache int; v_fila int; v_links int;
begin
  delete from public.consulta_cache where expira_em < now();
  get diagnostics v_cache = row_count;
  delete from public.fila_busca
   where status in ('feito', 'erro') and agendado_para < now() - make_interval(days => p_dias_fila);
  get diagnostics v_fila = row_count;
  -- links de trilhas apagadas (a folga de 1 hora protege a importação que ainda está gravando)
  delete from public.conteudo c where c.privado and c.criado_em < now() - interval '1 hour'
     and not exists (select 1 from public.conteudo_topico ct where ct.conteudo_id = c.id);
  get diagnostics v_links = row_count;
  return jsonb_build_object('cache', v_cache, 'fila', v_fila, 'links', v_links);
end $$;

-- Teto de linhas por aluno: a API aceita gravação direta e ninguém pode encher o banco sozinho
create or replace function public.limitar_linhas() returns trigger
language plpgsql set search_path = ''
as $$
declare u uuid; n int;
begin
  for u in select distinct usuario_id from novas loop
    execute format('select count(*) from public.%I where usuario_id = $1', tg_table_name) into n using u;
    if n > tg_argv[0]::int then raise exception 'limite de % registros em %', tg_argv[0], tg_table_name using errcode = 'check_violation'; end if;
  end loop;
  return null;
end $$;
create trigger cartao_limite after insert on public.cartao referencing new table as novas for each statement execute function public.limitar_linhas(5000);
create trigger interacao_limite after insert on public.interacao referencing new table as novas for each statement execute function public.limitar_linhas(20000);

-- Conclui a revisão e grava o próximo passo calculado no app (lib/domain/revisao.ts)
create or replace function public.gravar_revisao_topico(
  p_usuario uuid, p_topico uuid, p_nota text, p_texto text, p_degrau int, p_dias int, p_seguidas int, p_dominio text
) returns boolean
language plpgsql set search_path = ''
as $$
declare v_prevista date;
begin
  select proxima into v_prevista from public.revisao_topico
   where usuario_id = p_usuario and topico_id = p_topico for update;
  -- já revisado hoje (duplo toque) ou ainda não venceu
  if not found or v_prevista > public.hoje() then return false; end if;
  insert into public.revisao_feita (usuario_id, topico_id, nota, no_prazo, texto)
  values (p_usuario, p_topico, p_nota, v_prevista >= public.hoje() - 1, nullif(p_texto, ''));
  update public.revisao_topico
     set degrau = p_degrau, proxima = public.hoje() + p_dias, seguidas = p_seguidas, dominio = p_dominio,
         esquecimentos = esquecimentos + (p_nota = 'esqueci')::int, atualizado_em = now()
   where usuario_id = p_usuario and topico_id = p_topico;
  return true;
end $$;

create or replace function public.gravar_revisao_cartao(p_usuario uuid, p_cartao uuid, p_nota text, p_dias int)
returns boolean
language plpgsql set search_path = ''
as $$
declare v_prevista date;
begin
  select proxima into v_prevista from public.cartao where id = p_cartao and usuario_id = p_usuario for update;
  if not found or v_prevista > public.hoje() then return false; end if;
  insert into public.revisao_feita (usuario_id, cartao_id, nota, no_prazo)
  values (p_usuario, p_cartao, p_nota, v_prevista >= public.hoje() - 1);
  update public.cartao set intervalo = p_dias, proxima = public.hoje() + p_dias where id = p_cartao;
  return true;
end $$;

revoke execute on function public.gravar_revisao_topico(uuid, uuid, text, text, int, int, int, text),
  public.gravar_revisao_cartao(uuid, uuid, text, int) from public, anon, authenticated;
grant execute on function public.gravar_revisao_topico(uuid, uuid, text, text, int, int, int, text),
  public.gravar_revisao_cartao(uuid, uuid, text, int) to service_role;
