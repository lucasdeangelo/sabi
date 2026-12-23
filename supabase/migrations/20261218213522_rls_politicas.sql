alter table public.trilha              enable row level security;
alter table public.modulo              enable row level security;
alter table public.topico              enable row level security;
alter table public.topico_prerequisito enable row level security;
alter table public.topico_termo        enable row level security;
alter table public.fonte               enable row level security;
alter table public.autor_confiavel     enable row level security;
alter table public.conteudo            enable row level security;
alter table public.conteudo_topico     enable row level security;
alter table public.consulta_cache      enable row level security;
alter table public.cota_uso            enable row level security;
alter table public.fila_busca          enable row level security;
alter table public.interacao           enable row level security;
alter table public.progresso_topico    enable row level security;
alter table public.questao             enable row level security;
alter table public.sinonimo            enable row level security;

-- Trilha: pública para todos; privada só para quem criou
create policy trilha_ler on public.trilha for select to anon, authenticated
  using (publica or criada_por = (select auth.uid()));
create policy trilha_criar on public.trilha for insert to authenticated
  with check (criada_por = (select auth.uid()));
create policy trilha_editar on public.trilha for update to authenticated
  using (criada_por = (select auth.uid())) with check (criada_por = (select auth.uid()));
create policy trilha_apagar on public.trilha for delete to authenticated
  using (criada_por = (select auth.uid()));

-- Módulo e tópico herdam a visibilidade da trilha
create policy modulo_ler on public.modulo for select to anon, authenticated
  using (exists (select 1 from public.trilha t where t.id = trilha_id));
create policy modulo_criar on public.modulo for insert to authenticated
  with check (exists (select 1 from public.trilha t where t.id = trilha_id and t.criada_por = (select auth.uid())));
create policy modulo_editar on public.modulo for update to authenticated
  using (exists (select 1 from public.trilha t where t.id = trilha_id and t.criada_por = (select auth.uid())));
create policy modulo_apagar on public.modulo for delete to authenticated
  using (exists (select 1 from public.trilha t where t.id = trilha_id and t.criada_por = (select auth.uid())));

create policy topico_ler on public.topico for select to anon, authenticated
  using (exists (select 1 from public.modulo m where m.id = modulo_id));
create policy topico_criar on public.topico for insert to authenticated
  with check (exists (select 1 from public.modulo m join public.trilha t on t.id = m.trilha_id
                      where m.id = modulo_id and t.criada_por = (select auth.uid())));
create policy topico_editar on public.topico for update to authenticated
  using (exists (select 1 from public.modulo m join public.trilha t on t.id = m.trilha_id
                 where m.id = modulo_id and t.criada_por = (select auth.uid())));
create policy topico_apagar on public.topico for delete to authenticated
  using (exists (select 1 from public.modulo m join public.trilha t on t.id = m.trilha_id
                 where m.id = modulo_id and t.criada_por = (select auth.uid())));

-- Leitura que segue o tópico visível; escrita só pelas Edge Functions
create policy topico_prerequisito_ler on public.topico_prerequisito for select to anon, authenticated
  using (exists (select 1 from public.topico tp where tp.id = topico_id));
create policy topico_termo_ler on public.topico_termo for select to anon, authenticated
  using (exists (select 1 from public.topico tp where tp.id = topico_id));
create policy questao_ler on public.questao for select to anon, authenticated
  using (exists (select 1 from public.topico tp where tp.id = topico_id));
create policy conteudo_topico_ler on public.conteudo_topico for select to anon, authenticated
  using (exists (select 1 from public.topico tp where tp.id = topico_id));

-- Catálogo público
create policy fonte_ler    on public.fonte    for select to anon, authenticated using (true);
create policy sinonimo_ler on public.sinonimo for select to anon, authenticated using (true);
create policy conteudo_ler on public.conteudo for select to anon, authenticated using (not oculto);

-- Dados do aluno: só o próprio
create policy interacao_ler on public.interacao for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy interacao_criar on public.interacao for insert to authenticated
  with check (usuario_id = (select auth.uid()));

create policy progresso_ler on public.progresso_topico for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy progresso_criar on public.progresso_topico for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy progresso_editar on public.progresso_topico for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy progresso_apagar on public.progresso_topico for delete to authenticated
  using (usuario_id = (select auth.uid()));

-- autor_confiavel, consulta_cache, cota_uso e fila_busca: sem políticas = só service role
