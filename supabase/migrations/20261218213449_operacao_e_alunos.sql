-- Cada chamada externa fica registrada; a mesma consulta não se repete antes de expirar
create table public.consulta_cache (
  id           bigint generated always as identity primary key,
  fonte_id     smallint not null references public.fonte,
  chave        text not null,
  consulta     text not null,
  parametros   jsonb not null default '{}',
  conteudo_ids uuid[] not null default '{}',
  buscado_em   timestamptz not null default now(),
  expira_em    timestamptz not null,
  unique (fonte_id, chave)
);
create index consulta_cache_expira_idx on public.consulta_cache (expira_em);

-- Orçamento diário por fonte e balde de cota
create table public.cota_uso (
  fonte_id smallint references public.fonte,
  balde    text not null,
  dia      date not null,
  usado    numeric not null default 0,
  limite   numeric not null,
  primary key (fonte_id, balde, dia)
);

-- Fila de buscas externas pendentes
create table public.fila_busca (
  id            bigint generated always as identity primary key,
  topico_id     uuid not null references public.topico on delete cascade,
  fonte_id      smallint not null references public.fonte,
  prioridade    smallint not null default 5,
  status        text not null default 'pendente' check (status in ('pendente', 'feito', 'erro', 'sem_cota')),
  tentativas    smallint not null default 0,
  agendado_para timestamptz not null default now(),
  erro          text
);
create unique index fila_busca_pendente on public.fila_busca (topico_id, fonte_id) where status = 'pendente';
create index fila_busca_proximos_idx on public.fila_busca (status, prioridade, agendado_para);
create index fila_busca_fonte_idx on public.fila_busca (fonte_id);

create table public.interacao (
  id          bigint generated always as identity primary key,
  usuario_id  uuid not null default auth.uid() references auth.users on delete cascade,
  conteudo_id uuid not null references public.conteudo on delete cascade,
  topico_id   uuid references public.topico on delete set null,
  tipo        text not null check (tipo in ('clique', 'concluido', 'nota', 'link_quebrado', 'nao_ajudou')),
  valor       smallint check (valor between 1 and 5),
  criado_em   timestamptz not null default now()
);
create index interacao_usuario_idx  on public.interacao (usuario_id);
create index interacao_conteudo_idx on public.interacao (conteudo_id, tipo);
create index interacao_topico_idx   on public.interacao (topico_id);

create table public.progresso_topico (
  usuario_id    uuid default auth.uid() references auth.users on delete cascade,
  topico_id     uuid references public.topico on delete cascade,
  status        text not null default 'nao_iniciado' check (status in ('nao_iniciado', 'estudando', 'concluido', 'revisar')),
  atualizado_em timestamptz not null default now(),
  primary key (usuario_id, topico_id)
);
create index progresso_topico_topico_idx on public.progresso_topico (topico_id);

-- Questões oficiais (ENEM) ou geradas por IA, reaproveitadas por todos
create table public.questao (
  id           uuid primary key default gen_random_uuid(),
  topico_id    uuid not null references public.topico on delete cascade,
  enunciado    text not null,
  alternativas jsonb not null,
  gabarito     text not null,
  explicacao   text,
  origem       text not null check (origem in ('enem', 'ia', 'manual')),
  conteudo_id  uuid references public.conteudo on delete set null,
  modelo       text,
  revisada     boolean not null default false,
  criado_em    timestamptz not null default now()
);
create index questao_topico_idx   on public.questao (topico_id);
create index questao_conteudo_idx on public.questao (conteudo_id);

-- Sinônimos globais (siglas e apelidos de vestibular e concurso)
create table public.sinonimo (
  termo       text not null,
  equivalente text not null,
  primary key (termo, equivalente)
);
