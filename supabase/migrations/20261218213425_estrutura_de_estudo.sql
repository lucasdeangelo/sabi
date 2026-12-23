create type public.nivel as enum ('iniciante', 'intermediario', 'avancado');

create table public.trilha (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  titulo          text not null,
  objetivo        text,
  nivel           public.nivel,
  horas_estimadas int,
  publico         text,                                -- 'vestibular' | 'concurso' | 'faculdade'
  origem          text not null default 'manual' check (origem in ('manual', 'ia', 'importada')),
  criada_por      uuid references auth.users on delete set null,
  publica         boolean not null default false,
  criado_em       timestamptz not null default now()
);
create index trilha_criada_por_idx on public.trilha (criada_por);

create table public.modulo (
  id        uuid primary key default gen_random_uuid(),
  trilha_id uuid not null references public.trilha on delete cascade,
  titulo    text not null,
  ordem     int not null,
  unique (trilha_id, ordem)
);

create table public.topico (
  id                uuid primary key default gen_random_uuid(),
  modulo_id         uuid not null references public.modulo on delete cascade,
  titulo            text not null,
  descricao         text,
  ordem             int not null,
  minutos_estimados int,
  unique (modulo_id, ordem)
);

-- Pré-requisitos entre tópicos (pode cruzar trilhas)
create table public.topico_prerequisito (
  topico_id    uuid references public.topico on delete cascade,
  requisito_id uuid references public.topico on delete cascade,
  primary key (topico_id, requisito_id),
  check (topico_id <> requisito_id)
);
create index topico_prerequisito_requisito_idx on public.topico_prerequisito (requisito_id);

-- Palavras-chave e sinônimos que alimentam a busca
create table public.topico_termo (
  topico_id uuid references public.topico on delete cascade,
  termo     text not null,
  tipo      text not null default 'principal' check (tipo in ('principal', 'sinonimo', 'excluir')),
  idioma    text not null default 'pt',
  primary key (topico_id, termo)
);
