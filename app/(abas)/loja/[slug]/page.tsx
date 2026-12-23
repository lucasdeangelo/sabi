import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DesenhoLoja } from "@/components/avatar";
import { BotaoAcao } from "@/components/cliente";
import { Moeda } from "@/components/icone";
import { Aviso, Cabecalho, LinkBotao } from "@/components/ui";
import { comprar } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Item da loja" };

export default async function ItemDaLoja({ params }: PageProps<"/loja/[slug]">) {
  const { db, perfil } = await requireAluno();
  const { slug } = await params;
  const [{ data: i }, { data: meu }] = await Promise.all([db.from("loja_item").select("*").eq("slug", slug).eq("ativo", true).maybeSingle(), db.from("inventario").select("item").eq("item", slug).maybeSingle()]);
  if (!i) notFound();
  const falta = i.preco - perfil.moedas;
  return (
    <>
      <Cabecalho voltar="/loja" fechar />
      <div className="mt-6 flex flex-col items-center text-center"><DesenhoLoja slug={i.slug} tipo={i.tipo} tam={150} />{i.temporada && <p className="mt-5 text-sm font-semibold text-suave">{i.temporada}</p>}<h1 className="titulo mt-1.5 text-[26px]">{i.nome}</h1>{i.tipo === "bilhete" && <p className="mt-1 text-[15px] text-texto">Vale uma entrada em um campeonato.</p>}</div>
      <dl className="cartao mt-6 px-4">{[["Preço", i.preco], ["Seu saldo", perfil.moedas]].map(([n, v]) => <div key={n} className="flex h-14 items-center justify-between border-b border-linha last:border-0"><dt className="font-semibold text-texto">{n}</dt><dd className="flex items-center gap-1.5 font-titulo text-lg font-bold"><Moeda />{v}</dd></div>)}</dl>
      <div className="mt-4 flex flex-col gap-2.5">
        {meu ? <><Aviso tom="verde">Este item já é seu.</Aviso><LinkBotao href="/perfil/editar">Usar no perfil</LinkBotao></>
          : falta > 0 ? <><Aviso tom="sol">Faltam {falta} moedas. Bater a meta do dia vale 10, e cada módulo concluído, 30.</Aviso><LinkBotao href="/inicio">Ganhar moedas estudando</LinkBotao></>
          : <BotaoAcao ocupado="Trocando…" acao={comprar.bind(null, i.slug)} confirmar={`Trocar ${i.preco} moedas por ${i.nome}?`} feito="Pronto!">Trocar por {i.preco} moedas</BotaoAcao>}
      </div>
    </>
  );
}
