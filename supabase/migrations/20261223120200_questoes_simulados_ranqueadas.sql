-- Respostas, simulados, campeonatos, arenas e loja.

-- O gabarito não pode ir para o navegador antes da resposta: leitura só das colunas públicas
alter table public.questao add column passos text[] not null default '{}';
revoke select on public.questao from anon, authenticated;
grant select (id, topico_id, enunciado, alternativas, origem, conteudo_id, revisada, criado_em) on public.questao to anon, authenticated;

create table public.campeonato (
  id            uuid primary key default gen_random_uuid(),
  titulo        text not null,
  categoria     text not null,
  trilha_id     uuid not null references public.trilha on delete cascade,
  inicio        timestamptz not null default now(),
  fim           timestamptz not null,
  questoes      uuid[] not null,                        -- o aluno não lê: só vê ao começar a prova
  total_questoes int generated always as (cardinality(questoes)) stored,
  minutos       smallint not null default 30,
  premio_xp     int not null default 0,
  premio_moedas int not null default 0,
  premio_item   text,
  premiados     smallint not null default 3,
  encerrado     boolean not null default false,
  check (fim > inicio and cardinality(questoes) > 0)
);
create index campeonato_trilha_idx on public.campeonato (trilha_id);

create table public.simulado (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null references auth.users on delete cascade,
  tipo          text not null default 'simulado' check (tipo in ('simulado', 'licao', 'erros', 'campeonato')),
  titulo        text not null,
  topico_id     uuid references public.topico on delete set null,
  campeonato_id uuid references public.campeonato on delete cascade,
  questoes      uuid[] not null check (cardinality(questoes) between 1 and 90),
  gabarito_no_fim boolean not null default true,
  iniciado_em   timestamptz not null default now(),
  prazo_em      timestamptz,
  finalizado_em timestamptz,
  acertos       smallint,
  xp            int
);
create index simulado_usuario_idx on public.simulado (usuario_id, iniciado_em desc);
create index simulado_topico_idx on public.simulado (topico_id);
create index simulado_campeonato_idx on public.simulado (campeonato_id);

create table public.resposta (
  simulado_id uuid not null references public.simulado on delete cascade,
  questao_id  uuid not null references public.questao on delete cascade,
  usuario_id  uuid not null references auth.users on delete cascade,
  letra       text not null,
  correta     boolean not null,
  criado_em   timestamptz not null default now(),
  primary key (simulado_id, questao_id)
);
create index resposta_usuario_idx on public.resposta (usuario_id, questao_id, criado_em desc);
create index resposta_questao_idx on public.resposta (questao_id);

create table public.campeonato_inscricao (
  campeonato_id uuid not null references public.campeonato on delete cascade,
  usuario_id    uuid not null references auth.users on delete cascade,
  pontos        int not null default 0,
  segundos      int,
  posicao       int,
  inscrito_em   timestamptz not null default now(),
  primary key (campeonato_id, usuario_id)
);
create index campeonato_inscricao_usuario_idx on public.campeonato_inscricao (usuario_id);

create table public.loja_item (
  slug        text primary key,
  tipo        text not null check (tipo in ('icone', 'moldura', 'bilhete')),
  nome        text not null,
  preco       int not null check (preco >= 0),
  preco_cheio int,                                      -- preenchido = em promoção
  temporada   text,
  valor       text,                                     -- cor da moldura
  ativo       boolean not null default true,
  ordem       smallint not null default 0
);
insert into public.loja_item (slug, tipo, nome, preco, temporada, valor, ordem) values
  ('polvo',         'icone',   'Ícone Polvo Feliz',        150, 'Temporada 1', null, 1),
  ('robo',          'icone',   'Ícone Robô Lata Velha',    150, 'Temporada 1', null, 2),
  ('sapo',          'icone',   'Ícone Sapo Bravo',         150, 'Temporada 1', null, 3),
  ('macaco',        'icone',   'Ícone Macaco Montanhista', 150, 'Temporada 1', null, 4),
  ('moldura-lilas', 'moldura', 'Moldura Lilás',            100, 'Temporada 1', '#7C6CF2', 5),
  ('moldura-coral', 'moldura', 'Moldura Coral',            100, 'Temporada 1', '#FF6B4A', 6),
  ('ticket',        'bilhete', 'Ticket de campeonato',      50, null, null, 7);

create table public.inventario (
  usuario_id uuid not null references auth.users on delete cascade,
  item       text not null references public.loja_item on delete cascade,
  criado_em  timestamptz not null default now(),
  primary key (usuario_id, item)
);
create index inventario_item_idx on public.inventario (item);

do $$
declare t text;
begin
  foreach t in array array['campeonato','simulado','resposta','campeonato_inscricao','loja_item','inventario'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  foreach t in array array['simulado','campeonato_inscricao','inventario'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (usuario_id = (select auth.uid()))', t || '_ler', t);
  end loop;
end $$;
grant select on public.loja_item to authenticated;
grant select (id, titulo, categoria, trilha_id, inicio, fim, total_questoes, minutos, premio_xp, premio_moedas, premio_item, premiados, encerrado)
  on public.campeonato to authenticated;
create policy campeonato_ler on public.campeonato for select to authenticated using (true);
create policy loja_item_ler on public.loja_item for select to authenticated using (true);
-- Em simulado com gabarito no fim, a resposta gravada diz se acertou: só aparece depois de finalizar
grant select on public.resposta to authenticated;
create policy resposta_ler on public.resposta for select to authenticated
  using (usuario_id = (select auth.uid()) and exists (
    select 1 from public.simulado s where s.id = simulado_id and (s.finalizado_em is not null or not s.gabarito_no_fim)));

-- Responde uma questão do simulado. A primeira resposta vale.
create or replace function public.responder_questao(p_usuario uuid, p_simulado uuid, p_questao uuid, p_letra text)
returns jsonb
language plpgsql set search_path = ''
as $$
declare s public.simulado; q public.questao; v_certa boolean; v_premio jsonb := null;
begin
  select * into s from public.simulado where id = p_simulado and usuario_id = p_usuario for update;
  if not found then raise exception 'simulado inexistente'; end if;
  if s.finalizado_em is not null or not (p_questao = any (s.questoes)) then raise exception 'questão fora do simulado'; end if;
  if s.prazo_em is not null and now() > s.prazo_em + interval '20 seconds' then return jsonb_build_object('esgotado', true); end if;
  select * into q from public.questao where id = p_questao;
  v_certa := q.gabarito = p_letra;

  insert into public.resposta (simulado_id, questao_id, usuario_id, letra, correta)
  values (p_simulado, p_questao, p_usuario, p_letra, v_certa) on conflict do nothing;
  if not found then
    select r.correta, r.letra into v_certa, p_letra from public.resposta r where r.simulado_id = p_simulado and r.questao_id = p_questao;
  else
    perform public.registrar_estudo(p_usuario, 0, 1, v_certa::int, 0);
    if v_certa and not s.gabarito_no_fim then
      v_premio := public.recompensar(p_usuario, 'questao:' || p_questao, 5, 0, q.topico_id);
    end if;
  end if;

  if s.gabarito_no_fim then return jsonb_build_object('gravada', true); end if;
  return jsonb_build_object('correta', v_certa, 'letra', p_letra, 'gabarito', q.gabarito, 'explicacao', q.explicacao,
                            'passos', to_jsonb(q.passos), 'xp', coalesce((v_premio->>'xp')::int, 0));
end $$;

create or replace function public.finalizar_simulado(p_usuario uuid, p_simulado uuid)
returns jsonb
language plpgsql set search_path = ''
as $$
declare s public.simulado; r record; v_acertos int := 0; v_xp int := 0; v_seg int; v_moedas int := 0; v_premio jsonb;
begin
  select * into s from public.simulado where id = p_simulado and usuario_id = p_usuario for update;
  if not found then raise exception 'simulado inexistente'; end if;
  if s.finalizado_em is not null then return jsonb_build_object('acertos', s.acertos, 'xp', s.xp); end if;

  for r in select re.questao_id, q.topico_id from public.resposta re join public.questao q on q.id = re.questao_id
            where re.simulado_id = p_simulado and re.correta loop
    v_acertos := v_acertos + 1;
    if s.gabarito_no_fim then
      v_premio := public.recompensar(p_usuario, 'questao:' || r.questao_id, 5, 0, r.topico_id);
      v_xp := v_xp + (v_premio->>'xp')::int;
    else
      v_xp := v_xp + coalesce((select x.xp from public.recompensa x where x.usuario_id = p_usuario
                                and x.chave = 'questao:' || r.questao_id and x.criado_em >= s.iniciado_em), 0);
    end if;
  end loop;

  v_seg := extract(epoch from least(now(), coalesce(s.prazo_em, now())) - s.iniciado_em)::int;
  if (select count(*) from public.resposta where simulado_id = p_simulado) > 0 then
    -- Moedas de simulado uma vez por dia: repetir questões já sabidas não vira fonte de moedas
    if s.tipo = 'simulado' and v_acertos * 2 >= cardinality(s.questoes) and not exists (
      select 1 from public.recompensa x where x.usuario_id = p_usuario and x.chave like 'simulado:%' and x.moedas > 0
         and (x.criado_em at time zone 'America/Sao_Paulo')::date = public.hoje()) then v_moedas := 5; end if;
    v_premio := public.recompensar(p_usuario, 'simulado:' || p_simulado, 0, v_moedas, s.topico_id);
    perform public.registrar_estudo(p_usuario, least(v_seg / 60, 180));
  end if;
  update public.simulado set finalizado_em = now(), acertos = v_acertos, xp = v_xp where id = p_simulado;
  if s.campeonato_id is not null then
    update public.campeonato_inscricao set pontos = v_acertos * 10, segundos = v_seg
     where campeonato_id = s.campeonato_id and usuario_id = p_usuario
       and exists (select 1 from public.campeonato c where c.id = s.campeonato_id and not c.encerrado);
  end if;
  return jsonb_build_object('acertos', v_acertos, 'xp', v_xp);
end $$;

create or replace function public.comprar_item(p_usuario uuid, p_item text)
returns text
language plpgsql set search_path = ''
as $$
declare i public.loja_item; v_saldo int;
begin
  select * into i from public.loja_item where slug = p_item and ativo;
  if not found then return 'indisponivel'; end if;
  select moedas into v_saldo from public.perfil where usuario_id = p_usuario for update;
  if v_saldo is null or v_saldo < i.preco then return 'sem_saldo'; end if;
  if i.tipo = 'bilhete' then
    update public.perfil set moedas = moedas - i.preco, tickets = tickets + 1 where usuario_id = p_usuario;
  else
    insert into public.inventario (usuario_id, item) values (p_usuario, p_item) on conflict do nothing;
    if not found then return 'ja_tem'; end if;
    update public.perfil set moedas = moedas - i.preco where usuario_id = p_usuario;
  end if;
  insert into public.recompensa (usuario_id, chave, moedas, tickets)
  values (p_usuario, 'compra:' || p_item || ':' || gen_random_uuid(), -i.preco, (i.tipo = 'bilhete')::int);
  return 'ok';
end $$;

create or replace function public.inscrever_campeonato(p_usuario uuid, p_campeonato uuid)
returns text
language plpgsql set search_path = ''
as $$
declare v_tickets int;
begin
  if not exists (select 1 from public.campeonato where id = p_campeonato and not encerrado and now() between inicio and fim) then
    return 'fechado';
  end if;
  select tickets into v_tickets from public.perfil where usuario_id = p_usuario for update;
  if exists (select 1 from public.campeonato_inscricao where campeonato_id = p_campeonato and usuario_id = p_usuario) then return 'ja_inscrito'; end if;
  if coalesce(v_tickets, 0) < 1 then return 'sem_ticket'; end if;
  update public.perfil set tickets = tickets - 1 where usuario_id = p_usuario;
  insert into public.campeonato_inscricao (campeonato_id, usuario_id) values (p_campeonato, p_usuario);
  return 'ok';
end $$;

-- Ranking da semana na mesma arena. Devolve só o primeiro nome e o visual, nunca e-mail, idade ou id.
create or replace function public.ranking_semana(p_usuario uuid)
returns table (posicao bigint, nome text, icone text, moldura text, xp bigint, voce boolean)
language sql stable set search_path = ''
as $$
  with eu as (select arena from public.perfil where usuario_id = p_usuario),
  semana as (
    select p.usuario_id, split_part(p.nome, ' ', 1) as nome, p.icone, p.moldura, coalesce(sum(d.xp), 0) as xp
      from public.perfil p join eu on eu.arena = p.arena
      left join public.dia_estudo d on d.usuario_id = p.usuario_id and d.dia >= date_trunc('week', public.hoje())::date
     group by p.usuario_id
  ),
  pos as (select row_number() over (order by s.xp desc, s.usuario_id) as posicao, s.* from semana s where s.xp > 0 or s.usuario_id = p_usuario)
  select pos.posicao, pos.nome, pos.icone, pos.moldura, pos.xp, pos.usuario_id = p_usuario
    from pos where pos.posicao <= 50 or pos.usuario_id = p_usuario order by pos.posicao;
$$;

create or replace function public.placar_campeonato(p_usuario uuid, p_campeonato uuid)
returns table (posicao bigint, nome text, icone text, moldura text, pontos int, voce boolean)
language sql stable set search_path = ''
as $$
  with pos as (
    select row_number() over (order by i.pontos desc, i.segundos nulls last, i.inscrito_em) as posicao,
           split_part(p.nome, ' ', 1) as nome, p.icone, p.moldura, i.pontos, i.usuario_id
      from public.campeonato_inscricao i join public.perfil p on p.usuario_id = i.usuario_id
     where i.campeonato_id = p_campeonato
  )
  select pos.posicao, pos.nome, pos.icone, pos.moldura, pos.pontos, pos.usuario_id = p_usuario
    from pos where pos.posicao <= 20 or pos.usuario_id = p_usuario order by pos.posicao;
$$;

create or replace function public.participantes_campeonato()
returns table (campeonato_id uuid, total bigint)
language sql stable security definer set search_path = ''
as $$ select campeonato_id, count(*) from public.campeonato_inscricao group by campeonato_id $$;

-- Fecha a semana anterior: os 3 primeiros de cada arena sobem. Rodar de novo na mesma semana não muda nada.
create table public.semana_fechada (semana date primary key, fechada_em timestamptz not null default now());
alter table public.semana_fechada enable row level security;
alter table public.semana_fechada force row level security;
revoke all on public.semana_fechada from anon, authenticated;
grant all on public.semana_fechada to service_role;

create or replace function public.fechar_semana() returns int
language plpgsql set search_path = ''
as $$
declare v_semana date := date_trunc('week', public.hoje())::date - 7; n int;
begin
  insert into public.semana_fechada (semana) values (v_semana) on conflict do nothing;
  if not found then return 0; end if;
  with total as (
    select p.usuario_id, p.arena, sum(d.xp) as xp
      from public.perfil p join public.dia_estudo d on d.usuario_id = p.usuario_id
     where d.dia >= v_semana and d.dia < v_semana + 7
     group by p.usuario_id having sum(d.xp) > 0
  ), pos as (select usuario_id, row_number() over (partition by arena order by xp desc, usuario_id) as n from total)
  update public.perfil p set arena = least(p.arena + 1, 15) from pos where pos.usuario_id = p.usuario_id and pos.n <= 3;
  get diagnostics n = row_count;
  -- 1 ticket para quem bateu a meta em 4 ou mais dias da semana
  insert into public.recompensa (usuario_id, chave, tickets)
  select usuario_id, 'ticket:' || v_semana, 1 from public.dia_estudo
   where dia >= v_semana and dia < v_semana + 7 and meta_batida group by usuario_id having count(*) >= 4
  on conflict do nothing;
  update public.perfil p set tickets = tickets + 1
   where exists (select 1 from public.recompensa r where r.usuario_id = p.usuario_id and r.chave = 'ticket:' || v_semana);
  return n;
end $$;

-- Questões que o aluno pode praticar: das trilhas que ele vê, sem as de campeonato aberto (a prática mostra o gabarito).
create or replace function public.questoes_livres(p_usuario uuid)
returns table (id uuid, area text)
language sql stable set search_path = ''
as $$
  select q.id, coalesce(m.area, t.area) from public.questao q join public.topico tp on tp.id = q.topico_id
    join public.modulo m on m.id = tp.modulo_id join public.trilha t on t.id = m.trilha_id
   where coalesce(m.area, t.area) is not null
     and (t.publica or t.criada_por = p_usuario
          or exists (select 1 from public.trilha_aluno ta where ta.trilha_id = t.id and ta.usuario_id = p_usuario))
     and not exists (select 1 from public.campeonato c where not c.encerrado and c.fim > now() and q.id = any (c.questoes));
$$;
create or replace function public.areas_de_questoes(p_usuario uuid)
returns table (area text, total bigint)
language sql stable set search_path = ''
as $$ select l.area, count(*) from public.questoes_livres(p_usuario) l group by 1 order by 1 $$;
-- Sorteia primeiro as que o aluno nunca acertou
create or replace function public.sortear_questoes(p_usuario uuid, p_areas text[], p_qtd int)
returns setof uuid
language sql volatile set search_path = ''
as $$
  select l.id from public.questoes_livres(p_usuario) l where l.area = any (p_areas)
   order by exists (select 1 from public.resposta r where r.questao_id = l.id and r.usuario_id = p_usuario and r.correta), random()
   limit least(p_qtd, 90);
$$;

revoke execute on function public.responder_questao(uuid, uuid, uuid, text), public.finalizar_simulado(uuid, uuid),
  public.comprar_item(uuid, text), public.inscrever_campeonato(uuid, uuid), public.ranking_semana(uuid),
  public.placar_campeonato(uuid, uuid), public.fechar_semana(), public.sortear_questoes(uuid, text[], int), public.areas_de_questoes(uuid), public.questoes_livres(uuid),
  public.participantes_campeonato()
  from public, anon, authenticated;
grant execute on function public.responder_questao(uuid, uuid, uuid, text), public.finalizar_simulado(uuid, uuid),
  public.comprar_item(uuid, text), public.inscrever_campeonato(uuid, uuid), public.ranking_semana(uuid),
  public.placar_campeonato(uuid, uuid), public.fechar_semana(), public.sortear_questoes(uuid, text[], int), public.areas_de_questoes(uuid), public.questoes_livres(uuid) to service_role;
grant execute on function public.participantes_campeonato()
  to authenticated, service_role;

-- Uma prova por aluno em cada campeonato, mesmo com toque duplo
create unique index simulado_campeonato_unico on public.simulado (usuario_id, campeonato_id) where campeonato_id is not null;
