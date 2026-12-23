-- Notas, agenda, avisos, tutor com limite por aluno e criação/importação de trilhas.

create table public.nota (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null default auth.uid() references auth.users on delete cascade,
  trilha_id     uuid references public.trilha on delete set null,
  titulo        text not null default '' check (char_length(titulo) <= 120),
  texto         text not null default '' check (char_length(texto) <= 20000),
  cor           text not null default 'sol' check (cor in ('sol', 'agua', 'lilas', 'coral', 'menta')),
  fixada        boolean not null default false,
  atualizado_em timestamptz not null default now()
);
create index nota_usuario_idx on public.nota (usuario_id, fixada desc, atualizado_em desc);
create index nota_trilha_idx on public.nota (trilha_id);

create table public.lembrete (
  id         uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  trilha_id  uuid references public.trilha on delete set null,
  titulo     text not null check (char_length(titulo) between 1 and 120),
  quando     timestamptz not null
);
create index lembrete_usuario_idx on public.lembrete (usuario_id, quando);
create index lembrete_trilha_idx on public.lembrete (trilha_id);

create table public.aviso (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users on delete cascade,
  titulo     text not null,
  href       text not null,
  lido       boolean not null default false,
  criado_em  timestamptz not null default now()
);
create index aviso_usuario_idx on public.aviso (usuario_id) where not lido;

create table public.tutor_mensagem (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users on delete cascade,
  topico_id  uuid references public.topico on delete set null,
  papel      text not null check (papel in ('aluno', 'sabi')),
  texto      text not null,
  criado_em  timestamptz not null default now()
);
create index tutor_mensagem_usuario_idx on public.tutor_mensagem (usuario_id, criado_em desc);
create index tutor_mensagem_topico_idx on public.tutor_mensagem (topico_id);

create table public.uso_ia (
  usuario_id uuid not null references auth.users on delete cascade,
  periodo    text not null,                            -- '2026-12-23' ou '2026-12'
  recurso    text not null,
  usado      int not null default 0,
  primary key (usuario_id, recurso, periodo)
);

create table public.geracao (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null references auth.users on delete cascade,
  tipo          text not null check (tipo in ('ia', 'importada')),
  status        text not null default 'trabalhando' check (status in ('trabalhando', 'pronta', 'erro', 'salva')),
  etapa         smallint not null default 0,
  feito         int not null default 0,
  total         int not null default 0,
  pedido        jsonb not null default '{}',
  erro          text,
  trilha_id     uuid references public.trilha on delete set null,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index geracao_usuario_idx on public.geracao (usuario_id, criado_em desc);
create index geracao_trilha_idx on public.geracao (trilha_id);

do $$
declare t text;
begin
  foreach t in array array['nota','lembrete','aviso','tutor_mensagem','uso_ia','geracao'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (usuario_id = (select auth.uid()))', t || '_ler', t);
  end loop;
  foreach t in array array['nota','lembrete'] loop
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (usuario_id = (select auth.uid()))', t || '_criar', t);
    execute format('create policy %I on public.%I for update to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()))', t || '_editar', t);
    execute format('create policy %I on public.%I for delete to authenticated using (usuario_id = (select auth.uid()))', t || '_apagar', t);
  end loop;
end $$;
grant update (lido) on public.aviso to authenticated;
create policy aviso_editar on public.aviso for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
grant delete on public.tutor_mensagem to authenticated;
create policy tutor_mensagem_apagar on public.tutor_mensagem for delete to authenticated using (usuario_id = (select auth.uid()));

-- Limite de IA por aluno: soma e confere na mesma instrução
create or replace function public.consumir_ia(p_usuario uuid, p_recurso text, p_limite int, p_mensal boolean default false)
returns boolean
language plpgsql set search_path = ''
as $$
declare v_periodo text := to_char(public.hoje(), case when p_mensal then 'YYYY-MM' else 'YYYY-MM-DD' end);
begin
  insert into public.uso_ia (usuario_id, recurso, periodo) values (p_usuario, p_recurso, v_periodo) on conflict do nothing;
  update public.uso_ia set usado = usado + 1
   where usuario_id = p_usuario and recurso = p_recurso and periodo = v_periodo and usado < p_limite;
  return found;
end $$;

-- Grava uma trilha inteira (plano da IA ou importada) numa transação. Devolve os ids dos tópicos na ordem do plano.
create or replace function public.salvar_plano(p_usuario uuid, p_trilha uuid, p_plano jsonb, p_origem text)
returns jsonb
language plpgsql set search_path = ''
as $$
declare v_trilha uuid := p_trilha; m record; t record; v_modulo uuid; v_topico uuid; v_ids jsonb := '[]';
begin
  if v_trilha is null then
    insert into public.trilha (slug, titulo, origem, criada_por, situacao, codigo_convite)
    values ('t-' || replace(gen_random_uuid()::text, '-', ''), 'Nova trilha', p_origem, p_usuario, 'rascunho',
            substr(replace(gen_random_uuid()::text, '-', ''), 1, 20))
    returning id into v_trilha;
  else
    perform 1 from public.trilha where id = v_trilha and criada_por = p_usuario and situacao = 'rascunho' for update;
    if not found then raise exception 'rascunho inexistente'; end if;
    delete from public.modulo where trilha_id = v_trilha;
  end if;
  update public.trilha set
    titulo = left(p_plano->>'titulo', 120), objetivo = left(p_plano->>'objetivo', 500),
    nivel = nullif(p_plano->>'nivel', '')::public.nivel, publico = p_plano->>'publico', area = p_plano->>'area',
    raciocinio = p_plano->>'raciocinio', semanas = (p_plano->>'semanas')::smallint, horas_estimadas = (p_plano->>'horas')::int
   where id = v_trilha;

  for m in select value as v, ordinality as n from jsonb_array_elements(p_plano->'modulos') with ordinality loop
    insert into public.modulo (trilha_id, titulo, ordem, porque, area)
    values (v_trilha, left(m.v->>'titulo', 160), m.n, m.v->>'porque', m.v->>'area') returning id into v_modulo;
    for t in select value as v, ordinality as n from jsonb_array_elements(m.v->'topicos') with ordinality loop
      insert into public.topico (modulo_id, titulo, descricao, ordem, minutos_estimados, dicas)
      values (v_modulo, left(t.v->>'titulo', 160), t.v->>'descricao', t.n, coalesce((t.v->>'minutos')::int, 60),
              array(select jsonb_array_elements_text(coalesce(t.v->'dicas', '[]'))))
      returning id into v_topico;
      insert into public.pergunta_guia (topico_id, texto, ordem)
      select v_topico, left(value, 300), ordinality from jsonb_array_elements_text(coalesce(t.v->'perguntas', '[]')) with ordinality;
      insert into public.topico_termo (topico_id, termo, tipo)
      select v_topico, left(value, 120), case when ordinality = 1 then 'principal' else 'sinonimo' end
        from jsonb_array_elements_text(coalesce(t.v->'termos', '[]')) with ordinality on conflict do nothing;
      insert into public.topico_termo (topico_id, termo, tipo)
      select v_topico, left(value, 120), 'excluir' from jsonb_array_elements_text(coalesce(t.v->'excluir', '[]')) on conflict do nothing;
      v_ids := v_ids || to_jsonb(v_topico);
    end loop;
  end loop;
  return jsonb_build_object('trilha', v_trilha, 'topicos', v_ids);
end $$;

-- Troca a posição do tópico com o vizinho (unique (modulo_id, ordem) exige passar por um valor livre)
create or replace function public.mover_topico(p_usuario uuid, p_topico uuid, p_passo int)
returns void
language plpgsql set search_path = ''
as $$
declare a public.topico; b public.topico;
begin
  select tp.* into a from public.topico tp join public.modulo m on m.id = tp.modulo_id
    join public.trilha t on t.id = m.trilha_id where tp.id = p_topico and t.criada_por = p_usuario for update of tp;
  if not found then return; end if;
  if p_passo < 0 then select * into b from public.topico where modulo_id = a.modulo_id and ordem < a.ordem order by ordem desc limit 1;
  else select * into b from public.topico where modulo_id = a.modulo_id and ordem > a.ordem order by ordem limit 1; end if;
  if b.id is null then return; end if;
  update public.topico set ordem = -1 where id = a.id;
  update public.topico set ordem = a.ordem where id = b.id;
  update public.topico set ordem = b.ordem where id = a.id;
end $$;

revoke execute on function public.consumir_ia(uuid, text, int, boolean), public.salvar_plano(uuid, uuid, jsonb, text),
  public.mover_topico(uuid, uuid, int) from public, anon, authenticated;
grant execute on function public.consumir_ia(uuid, text, int, boolean), public.salvar_plano(uuid, uuid, jsonb, text),
  public.mover_topico(uuid, uuid, int) to service_role;

-- Fecha campeonatos vencidos: entrega as provas esquecidas abertas, premia e avisa quem quer receber.
-- A folga de 30 segundos cobre a última resposta (responder_questao aceita até 20 s de atraso).
create or replace function public.encerrar_campeonatos() returns int
language plpgsql set search_path = ''
as $$
declare c public.campeonato; n int := 0;
begin
  for c in select * from public.campeonato where not encerrado and fim < now() - interval '30 seconds' for update skip locked loop
    perform public.finalizar_simulado(s.usuario_id, s.id) from public.simulado s where s.campeonato_id = c.id and s.finalizado_em is null;
    with pos as (
      select usuario_id, row_number() over (order by pontos desc, segundos nulls last, inscrito_em) as posicao
        from public.campeonato_inscricao where campeonato_id = c.id
    )
    update public.campeonato_inscricao i set posicao = pos.posicao from pos
     where i.campeonato_id = c.id and i.usuario_id = pos.usuario_id;
    with premiados as (
      insert into public.recompensa (usuario_id, chave, xp, moedas)
      select usuario_id, 'campeonato:' || c.id, c.premio_xp, c.premio_moedas from public.campeonato_inscricao
       where campeonato_id = c.id and posicao <= c.premiados and pontos > 0
      on conflict do nothing returning usuario_id
    )
    update public.perfil p set xp = p.xp + c.premio_xp, moedas = p.moedas + c.premio_moedas
      from premiados where premiados.usuario_id = p.usuario_id;
    insert into public.conquista (usuario_id, slug)
    select usuario_id, 'campeonato-' || c.id from public.campeonato_inscricao
     where campeonato_id = c.id and posicao <= c.premiados and pontos > 0 on conflict do nothing;
    if c.premio_item is not null then
      insert into public.inventario (usuario_id, item)
      select usuario_id, c.premio_item from public.campeonato_inscricao
       where campeonato_id = c.id and posicao <= c.premiados and pontos > 0 on conflict do nothing;
    end if;
    insert into public.aviso (usuario_id, titulo, href)
    select i.usuario_id, left(c.titulo || ': você ficou em ' || i.posicao || 'º', 160), '/ranqueadas/' || c.id
      from public.campeonato_inscricao i join public.perfil p on p.usuario_id = i.usuario_id
     where i.campeonato_id = c.id and p.avisos_campeonato;
    update public.campeonato set encerrado = true where id = c.id;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.encerrar_campeonatos() from public, anon, authenticated;
grant execute on function public.encerrar_campeonatos() to service_role;

create trigger nota_limite after insert on public.nota referencing new table as novas for each statement execute function public.limitar_linhas(1000);
create trigger lembrete_limite after insert on public.lembrete referencing new table as novas for each statement execute function public.limitar_linhas(500);
