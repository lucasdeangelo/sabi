-- Horários em UTC (Brasília + 3h)
select cron.schedule('processar-fila', '*/10 * * * *', $$
  select net.http_post(
    url     := (select valor from public.segredo_interno where nome = 'url_funcoes') || '/processar-fila',
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'x-segredo-cron', (select valor from public.segredo_interno where nome = 'cron')),
    body    := '{}'::jsonb
  )
  where exists (select 1 from public.fila_busca where status = 'pendente' and agendado_para <= now());
$$);

-- 4h em Brasília
select cron.schedule('recalcular-ranking', '0 7 * * *', $$ select public.recalcular_ranking(null); $$);

-- 4h30 em Brasília
select cron.schedule('limpar-cache', '30 7 * * *', $$
  delete from public.consulta_cache where expira_em < now();
  delete from public.fila_busca where status in ('feito', 'erro') and agendado_para < now() - interval '30 days';
  delete from net._http_response where created < now() - interval '7 days';
$$);
