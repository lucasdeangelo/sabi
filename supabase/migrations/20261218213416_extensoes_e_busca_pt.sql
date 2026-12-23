create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Configuração 'pt': radical em português + sem acentos
create text search configuration public.pt (copy = pg_catalog.portuguese);
alter text search configuration public.pt
  alter mapping for hword, hword_part, word
  with extensions.unaccent, portuguese_stem;
