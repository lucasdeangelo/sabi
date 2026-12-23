-- XP, moedas, loja e cota de IA: nada conta duas vezes nem passa do teto.
insert into auth.users (id) values ('cccccccc-0000-4000-8000-000000000003');
select public.garantir_perfil('cccccccc-0000-4000-8000-000000000003', 'Caio');
do $$
declare u uuid := 'cccccccc-0000-4000-8000-000000000003'; r jsonb; p public.perfil; antes int; i public.loja_item;
begin
  r := public.recompensar(u, 'teste:1', 10, 3);
  if not (r->>'novo')::boolean then raise exception 'primeira recompensa não valeu'; end if;
  select moedas into antes from public.perfil where usuario_id = u;
  r := public.recompensar(u, 'teste:1', 10, 3);
  select * into p from public.perfil where usuario_id = u;
  if (r->>'novo')::boolean or p.xp <> 10 or p.moedas <> antes then raise exception 'recompensa repetida contou'; end if;
  perform public.recompensar(u, 'teste:' || n, 50) from generate_series(2, 8) n;
  select * into p from public.perfil where usuario_id = u;
  if p.xp <> public.teto_xp_dia() then raise exception 'teto diário furado: %', p.xp; end if;
  if (select count(*) from public.recompensa where usuario_id = u and chave like 'meta:%') <> 1 then raise exception 'meta paga mais de uma vez'; end if;
  if p.ofensiva <> 1 then raise exception 'ofensiva do primeiro dia: %', p.ofensiva; end if;

  update public.perfil set ultimo_estudo = public.hoje() - 1, ofensiva = 4 where usuario_id = u;
  perform public.recompensar(u, 'dia:seguinte', 1);
  if (select ofensiva from public.perfil where usuario_id = u) <> 5 then raise exception 'ofensiva não seguiu'; end if;
  update public.perfil set ultimo_estudo = public.hoje() - 5, ofensiva = 9, descanso_ate = null where usuario_id = u;
  perform public.recompensar(u, 'dia:depois', 1);
  if (select ofensiva from public.perfil where usuario_id = u) <> 1 then raise exception 'ofensiva não zerou'; end if;

  select * into i from public.loja_item where ativo and tipo <> 'bilhete' and preco > 0 order by preco limit 1;
  update public.perfil set moedas = i.preco - 1 where usuario_id = u;
  if public.comprar_item(u, i.slug) <> 'sem_saldo' then raise exception 'comprou sem saldo'; end if;
  update public.perfil set moedas = i.preco * 2 where usuario_id = u;
  if public.comprar_item(u, i.slug) <> 'ok' or public.comprar_item(u, i.slug) <> 'ja_tem' then raise exception 'compra repetida'; end if;
  if (select moedas from public.perfil where usuario_id = u) <> i.preco then raise exception 'cobrou errado'; end if;

  if not public.consumir_ia(u, 'tutor', 2) or not public.consumir_ia(u, 'tutor', 2) or public.consumir_ia(u, 'tutor', 2) then raise exception 'cota de IA furada'; end if;
end $$;
