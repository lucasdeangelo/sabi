-- Perfil do aluno, XP, moedas e ofensiva.
-- O aluno edita só as próprias preferências (grant por coluna); saldo, XP e ofensiva mudam
-- apenas pelas funções abaixo, chamadas pelo servidor com service_role.

create or replace function public.hoje() returns date
language sql stable set search_path = ''
as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

create table public.perfil (
  usuario_id        uuid primary key references auth.users on delete cascade,
  nome              text not null check (char_length(nome) between 1 and 60),
  nascimento        date,
  objetivo          text check (objetivo in ('vestibular', 'concurso', 'faculdade', 'livre')),
  prova             text check (char_length(prova) <= 60),
  meta_xp           smallint not null default 20 check (meta_xp in (10, 20, 40, 80)),
  lembrete          boolean not null default true,
  avisos_campeonato boolean not null default true,
  descanso_de       date,                              -- modo descanso: a ofensiva não quebra entre as duas datas
  descanso_ate      date,
  icone             text not null default 'inicial-sol',
  moldura           text not null default 'moldura-ouro',
  xp                int not null default 0 check (xp >= 0),
  moedas            int not null default 0 check (moedas >= 0),
  tickets           int not null default 1 check (tickets >= 0),
  arena             smallint not null default 0 check (arena between 0 and 15),
  ofensiva          int not null default 0,
  maior_ofensiva    int not null default 0,
  ultimo_estudo     date,
  folga_em          date,                              -- última folga automática (1 por semana)
  criado_em         timestamptz not null default now()
);
create index perfil_arena_idx on public.perfil (arena);

create table public.dia_estudo (
  usuario_id uuid not null references auth.users on delete cascade,
  dia        date not null,
  xp         int not null default 0,
  minutos    int not null default 0,
  questoes   int not null default 0,
  acertos    int not null default 0,
  revisoes   int not null default 0,
  meta_batida boolean not null default false,
  primary key (usuario_id, dia)
);
create index dia_estudo_dia_idx on public.dia_estudo (dia);

-- Extrato: a chave impede pagar duas vezes pela mesma conquista de estudo
create table public.recompensa (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users on delete cascade,
  chave      text not null,
  xp         int not null default 0,
  moedas     int not null default 0,
  tickets    int not null default 0,
  topico_id  uuid references public.topico on delete set null,
  criado_em  timestamptz not null default now(),
  unique (usuario_id, chave)
);
create index recompensa_topico_idx on public.recompensa (topico_id);

create table public.conquista (
  usuario_id uuid not null references auth.users on delete cascade,
  slug       text not null,
  criado_em  timestamptz not null default now(),
  primary key (usuario_id, slug)
);

-- Teto diário de XP: a recompensa vem do aprendizado e não incentiva uso compulsivo
create or replace function public.teto_xp_dia() returns int
language sql immutable set search_path = '' as $$ select 200 $$;

-- A sequência continua de pé hoje? Igual a ofensivaAtual em lib/domain/progresso.ts
create or replace function public.ofensiva_vale(p public.perfil) returns boolean
language sql stable set search_path = ''
as $$
  select p.ultimo_estudo is not null and (
    p.ultimo_estudo >= public.hoje() - 1
    or coalesce(p.descanso_ate >= public.hoje() - 1, false)
    or (p.ultimo_estudo = public.hoje() - 2 and (p.folga_em is null or p.folga_em < public.hoje() - 7)));
$$;

create or replace function public.recompensar(
  p_usuario uuid, p_chave text, p_xp int, p_moedas int default 0, p_topico uuid default null
) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  v_hoje date := public.hoje();
  p public.perfil; d public.dia_estudo;
  v_xp int; v_moedas int := greatest(p_moedas, 0); v_meta boolean := false; v_ofensiva int;
begin
  select * into p from public.perfil where usuario_id = p_usuario for update;
  if not found then raise exception 'perfil inexistente'; end if;

  insert into public.dia_estudo (usuario_id, dia) values (p_usuario, v_hoje) on conflict do nothing;
  select * into d from public.dia_estudo where usuario_id = p_usuario and dia = v_hoje;

  v_xp := least(greatest(p_xp, 0), greatest(0, public.teto_xp_dia() - d.xp));
  insert into public.recompensa (usuario_id, chave, xp, moedas, topico_id)
  values (p_usuario, p_chave, v_xp, v_moedas, p_topico) on conflict (usuario_id, chave) do nothing;
  if not found then
    return jsonb_build_object('novo', false, 'xp', 0, 'moedas', 0, 'ofensiva', p.ofensiva, 'xp_dia', d.xp, 'meta_batida', false);
  end if;

  if not d.meta_batida and d.xp + v_xp >= p.meta_xp then
    v_meta := true;
    v_moedas := v_moedas + 10;
    insert into public.recompensa (usuario_id, chave, moedas) values (p_usuario, 'meta:' || v_hoje, 10) on conflict do nothing;
  end if;
  update public.dia_estudo set xp = xp + v_xp, meta_batida = meta_batida or v_meta
   where usuario_id = p_usuario and dia = v_hoje;

  v_ofensiva := case when p.ultimo_estudo = v_hoje then p.ofensiva when public.ofensiva_vale(p) then p.ofensiva + 1 else 1 end;

  update public.perfil
     set xp = xp + v_xp, moedas = moedas + v_moedas,
         ofensiva = v_ofensiva, maior_ofensiva = greatest(maior_ofensiva, v_ofensiva),
         folga_em = case when p.ultimo_estudo = v_hoje - 2 and v_ofensiva > 1 and coalesce(p.descanso_ate < v_hoje - 1, true) then v_hoje - 1 else folga_em end,
         ultimo_estudo = v_hoje
   where usuario_id = p_usuario;

  return jsonb_build_object('novo', true, 'xp', v_xp, 'moedas', v_moedas, 'ofensiva', v_ofensiva,
                            'xp_dia', d.xp + v_xp, 'meta_batida', v_meta);
end $$;

create or replace function public.registrar_estudo(
  p_usuario uuid, p_minutos int default 0, p_questoes int default 0, p_acertos int default 0, p_revisoes int default 0
) returns void
language sql set search_path = ''
as $$
  insert into public.dia_estudo as d (usuario_id, dia, minutos, questoes, acertos, revisoes)
  values (p_usuario, public.hoje(), greatest(p_minutos, 0), p_questoes, p_acertos, p_revisoes)
  on conflict (usuario_id, dia) do update
     set minutos = least(d.minutos + excluded.minutos, 1440), questoes = d.questoes + excluded.questoes,
         acertos = d.acertos + excluded.acertos, revisoes = d.revisoes + excluded.revisoes;
$$;

create or replace function public.garantir_perfil(p_usuario uuid, p_nome text, p_nascimento date default null)
returns void
language plpgsql set search_path = ''
as $$
begin
  if p_nascimento > public.hoje() - interval '13 years' then raise exception 'idade mínima: 13 anos'; end if;
  insert into public.perfil (usuario_id, nome, nascimento)
  values (p_usuario, coalesce(nullif(left(trim(p_nome), 60), ''), 'Estudante'), p_nascimento)
  on conflict (usuario_id) do nothing;
end $$;

-- Descanso de até 14 dias. Não ressuscita sequência perdida e só recomeça a contar depois de um dia de estudo.
create or replace function public.mudar_descanso(p_usuario uuid, p_ligar boolean) returns text
language plpgsql set search_path = ''
as $$
declare p public.perfil; v_de date := public.hoje(); v_vale boolean;
begin
  select * into p from public.perfil where usuario_id = p_usuario for update;
  if not found then raise exception 'perfil inexistente'; end if;
  if not p_ligar then
    -- Os dias já descansados continuam valendo: o aluno tem hoje para voltar a estudar.
    update public.perfil set descanso_ate = public.hoje() - 1 where usuario_id = p_usuario and descanso_ate >= public.hoje();
    return 'ok';
  end if;
  if p.descanso_ate >= public.hoje() then return 'ok'; end if;
  v_vale := public.ofensiva_vale(p);
  if v_vale and p.descanso_de is not null and p.ultimo_estudo <= p.descanso_de then
    v_de := p.descanso_de;
    if v_de + 14 < public.hoje() then return 'estude'; end if;
  end if;
  update public.perfil set descanso_de = v_de, descanso_ate = v_de + 14, ofensiva = case when v_vale then ofensiva else 0 end
   where usuario_id = p_usuario;
  return 'ok';
end $$;

do $$
declare t text;
begin
  foreach t in array array['perfil','dia_estudo','recompensa','conquista'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (usuario_id = (select auth.uid()))', t || '_ler', t);
  end loop;
end $$;
grant update (nome, objetivo, prova, meta_xp, lembrete, avisos_campeonato)
  on public.perfil to authenticated;
create policy perfil_editar on public.perfil for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));

revoke execute on function public.recompensar(uuid, text, int, int, uuid), public.registrar_estudo(uuid, int, int, int, int),
  public.garantir_perfil(uuid, text, date), public.mudar_descanso(uuid, boolean), public.ofensiva_vale(public.perfil) from public, anon, authenticated;
grant execute on function public.recompensar(uuid, text, int, int, uuid), public.registrar_estudo(uuid, int, int, int, int),
  public.garantir_perfil(uuid, text, date), public.mudar_descanso(uuid, boolean), public.ofensiva_vale(public.perfil) to service_role;
grant execute on function public.hoje(), public.teto_xp_dia() to anon, authenticated, service_role;
