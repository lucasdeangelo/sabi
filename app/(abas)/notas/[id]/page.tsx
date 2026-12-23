import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BotaoAcao, Folha } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { Mascote } from "@/components/mascote";
import { Texto } from "@/components/texto";
import { Voltar } from "@/components/ui";
import { apagarNota, fixarNota } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";
import { exigirId } from "@/lib/dados/trilha";
import { diaCurto, hoje } from "@/lib/domain/datas";
import { corNota } from "@/lib/domain/notas";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Nota" };
const redondo = "flex size-11 items-center justify-center rounded-full border border-linha bg-white";

export default async function Nota({ params }: PageProps<"/notas/[id]">) {
  const { db } = await requireAluno();
  const id = exigirId((await params).id);
  const { data: n } = await db.from("nota").select("*, trilha(id, titulo)").eq("id", id).maybeSingle();
  if (!n) notFound();
  return (
    <>
      <header className="flex h-14 items-center gap-2.5"><Voltar href="/notas" /><span className="flex-1" />
        <BotaoAcao classeOtimista={clsx(redondo, !n.fixada && "!border-agua !bg-agua-clara text-agua")} acao={fixarNota.bind(null, id, !n.fixada)} variante="nenhuma" rotulo={n.fixada ? "Desafixar nota" : "Fixar nota"} className={clsx(redondo, n.fixada && "!border-agua !bg-agua-clara text-agua")}><Icone nome="fixar" tam={18} /></BotaoAcao>
        <Link href={`/notas/${id}/editar`} aria-label="Editar nota" className={redondo}><Icone nome="lapis" tam={18} /></Link>
        <Folha titulo="Opções da nota" rotulo="Mais opções" classe={redondo} gatilho={<Icone nome="opcoes" tam={18} peso={3.4} />}><div className="mt-3 flex flex-col gap-2"><BotaoAcao passagem="abas" acao={apagarNota.bind(null, id)} variante="perigo" confirmar="Apagar esta nota? Não dá para desfazer.">Apagar nota</BotaoAcao></div></Folha>
      </header>
      <article className={clsx("mt-3 min-h-[380px] rounded-2xl border-[1.5px] p-5", corNota(n.cor).fundo)}>
        {n.trilha && <Link href={`/trilhas/${n.trilha.id}`} className={clsx("inline-block max-w-full truncate rounded-full bg-white px-2.5 py-1 text-xs font-semibold", corNota(n.cor).tag)}>{n.trilha.titulo}</Link>}
        <h1 className="titulo mt-2 text-[26px] leading-tight break-words">{n.titulo}</h1><p className="mt-0.5 mb-4 text-[13px] text-texto">Editada em {diaCurto(hoje(new Date(n.atualizado_em)))}</p>
        <Texto>{n.texto}</Texto>
      </article>
      {iaLigada() && n.texto.trim().length > 40 && <section className="mt-3.5 flex items-center gap-3 rounded-2xl border-[1.5px] border-roxo-borda bg-roxo-claro p-3.5"><Mascote tam={48} decorativo /><p className="flex-1 text-sm leading-snug text-[#3b2e9e]">Quer que o Sabi faça um quiz rápido com esta nota?</p><Link href={`/tutor?nota=${id}`} className="flex h-11 shrink-0 items-center rounded-xl bg-roxo px-3.5 font-titulo text-[15px] font-semibold text-white shadow-botao-roxo">Criar quiz</Link></section>}
    </>
  );
}
