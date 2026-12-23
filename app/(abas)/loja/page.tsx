import type { Metadata } from "next";
import Link from "next/link";

import { DesenhoLoja } from "@/components/avatar";
import { Icone, Moeda } from "@/components/icone";
import { Paineis } from "@/components/paineis";
import { Topo } from "@/components/topo";
import { Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";

export const metadata: Metadata = { title: "Loja" };
const FILTROS = [["", "Tudo"], ["icone", "Ícones"], ["moldura", "Molduras"], ["bilhete", "Tickets"]] as const;

export default async function Loja() {
  const { db, perfil } = await requireAluno();
  const [{ data: itens, error }, { data: tenho }] = await Promise.all([db.from("loja_item").select("*").eq("ativo", true).order("ordem"), db.from("inventario").select("item")]);
  if (error) throw new Error(`Falha ao ler a loja: ${error.message}`);
  const meus = new Set((tenho ?? []).map((i) => i.item));
  const vitrine = (lista: typeof itens) => lista.length ? <ul className="mt-4 grid grid-cols-2 gap-3">{lista.map((i) => <li key={i.slug}><Link href={`/loja/${i.slug}`} className="cartao flex h-[190px] flex-col items-center justify-center gap-2 p-3 text-center"><DesenhoLoja slug={i.slug} tipo={i.tipo} tam={84} /><span className="font-titulo text-[15px] leading-tight font-semibold">{i.nome}</span>{meus.has(i.slug) ? <span className="flex items-center gap-1 text-sm font-semibold text-verde"><Icone nome="certo" tam={14} peso={3} />Já é seu</span> : <span className="flex items-center gap-1.5 font-titulo font-bold text-sol-texto"><Moeda tam={16} />{i.preco}</span>}</Link></li>)}</ul> : <Vazio titulo="Nada aqui por enquanto" texto="Volte outro dia." />;
  return (
    <>
      <Topo />
      <h1 className="titulo mt-1 text-[28px]">Loja</h1>
      <p className="mt-1 text-sm leading-snug text-texto">Moedas vêm só do estudo: meta do dia e baús de módulo. Nada aqui custa dinheiro. Você tem {plural(perfil.tickets, "ticket", "tickets")} de campeonato.</p>
      <Paineis className="mt-3.5" rota="/loja" parametro="tipo" opcoes={FILTROS} paineis={Object.fromEntries(FILTROS.map(([f]) => [f, vitrine(itens.filter((i) => !f || i.tipo === f))]))} />
    </>
  );
}
