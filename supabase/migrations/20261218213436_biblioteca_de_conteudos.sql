create type public.tipo_conteudo as enum ('video', 'artigo', 'exercicio', 'curso', 'livro', 'paper', 'prova');
create type public.status_link   as enum ('ok', 'suspeito', 'quebrado');

create table public.fonte (
  id    smallint primary key,
  slug  text unique not null,
  nome  text not null,
  peso  real not null default 1.0 check (peso between 0 and 2)
);

insert into public.fonte (id, slug, nome) values
  (1, 'youtube',     'YouTube'),
  (2, 'openalex',    'OpenAlex'),
  (3, 'arxiv',       'arXiv'),
  (4, 'openlibrary', 'Open Library'),
  (5, 'wikipedia',   'Wikipedia'),
  (6, 'inep',        'INEP'),
  (7, 'manual',      'Curadoria manual');

-- Canais/autores com peso próprio (0 = bloqueado, 1.5 = muito confiável)
create table public.autor_confiavel (
  fonte_id   smallint references public.fonte,
  id_externo text,
  nome       text,
  peso       real not null default 1.0,
  primary key (fonte_id, id_externo)
);

create table public.conteudo (
  id            uuid primary key default gen_random_uuid(),
  fonte_id      smallint not null references public.fonte,
  id_externo    text,
  url           text not null,
  url_canonica  text not null unique,
  titulo        text not null,
  descricao     text,
  resumo        text,
  tipo          public.tipo_conteudo not null,
  idioma        text,
  duracao_seg   int,
  gratuito      boolean not null default true,
  autor_id      text,
  autor_nome    text,
  publicado_em  date,
  metricas      jsonb not null default '{}',
  metricas_em   timestamptz,
  status        public.status_link not null default 'ok',
  verificado_em timestamptz,
  falhas        smallint not null default 0,
  oculto        boolean not null default false,
  criado_em     timestamptz not null default now(),
  busca tsvector generated always as (
    setweight(to_tsvector('public.pt', coalesce(titulo, '')), 'A') ||
    setweight(to_tsvector('public.pt', coalesce(resumo, '')), 'B') ||
    setweight(to_tsvector('public.pt', coalesce(descricao, '')), 'C')
  ) stored,
  unique (fonte_id, id_externo)
);

create index conteudo_busca_idx   on public.conteudo using gin (busca);
create index conteudo_titulo_trgm on public.conteudo using gin (titulo extensions.gin_trgm_ops);
create index conteudo_status_idx  on public.conteudo (status, verificado_em);

-- Vínculo N:N: o mesmo link serve a vários tópicos
create table public.conteudo_topico (
  conteudo_id uuid references public.conteudo on delete cascade,
  topico_id   uuid references public.topico on delete cascade,
  papel       text not null default 'explicacao' check (papel in ('explicacao', 'pratica', 'extra')),
  origem      text not null default 'auto' check (origem in ('auto', 'manual')),
  aprovado    boolean not null default false,
  pontuacao   real,
  ordem       int,
  primary key (conteudo_id, topico_id)
);
create index conteudo_topico_topico_idx on public.conteudo_topico (topico_id, pontuacao desc);
