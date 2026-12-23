import type { Metadata } from "next";
import Link from "next/link";

import { Atualizar } from "@/components/cliente";
import { LinhaConteudo, TIPOS } from "@/components/conteudos";
import { Icone, type NomeIcone } from "@/components/icone";
import { Aviso, Cabecalho, LinkBotao, Quadro, Selo, Vazio, type Tom } from "@/components/ui";
import { buscando } from "@/lib/dados/busca";
import { plural } from "@/lib/dados/revisoes";
import { carregarTopico, rotaEtapa } from "@/lib/dados/trilha";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Conteúdos" };

export default async function Conteudos({ params }: PageProps<"/topicos/[id]">) {
  const t = await carregarTopico((await params).id);
  const id = t.topico.id;
  const videos = t.conteudos.filter((c) => c.tipo === "video").length;
  const noApp = [
    videos > 0 && { nome: "Vídeos", href: `/topicos/${id}/videos`, icone: "play", tom: "agua", n: videos },
    (t.questoes > 0 || iaLigada()) && { nome: "Questões", href: `/topicos/${id}/questoes`, icone: "interrogacao", tom: "sol", n: t.questoes },
    iaLigada() && { nome: "Resumo", href: `/topicos/${id}/ler`, icone: "livro", tom: "roxo", n: 0 },
    { nome: "Tutor", href: `/tutor?topico=${id}`, icone: "lampada", tom: "coral", n: 0 },
  ].filter(Boolean) as { nome: string; href: string; icone: NomeIcone; tom: Tom; n: number }[];
  const tipos = [...new Set(t.conteudos.map((c) => c.tipo))];
  const procurando = !t.conteudos.length && await buscando(id);
  return (
    <>
      <Cabecalho voltar={`/trilhas/${t.trilha.id}`} titulo={t.topico.titulo} sobre={`Unidade ${t.modulo.ordem} · ${plural(t.conteudos.length, "conteúdo", "conteúdos")}`} />
      {t.topico.descricao && <p className="mt-2 text-[15px] leading-snug text-texto">{t.topico.descricao}</p>}
      <LinkBotao href={rotaEtapa(id, t.ciclo?.etapa ?? 1, false)} className={`mt-4 w-full ${t.ciclo?.concluido_em ? "hidden" : ""}`}>{t.ciclo ? "Continuar o ciclo" : "Começar o ciclo"}</LinkBotao>
      {t.ciclo?.concluido_em && <div className="mt-3"><Aviso tom="verde">Você já concluiu este tópico. As revisões aparecem no dia certo.</Aviso></div>}
      <div className="mt-6 flex items-center gap-2"><h2 className="font-titulo text-[19px] font-semibold">No app</h2><Selo tom="verde">Livre</Selo></div>
      <div className="mt-3 grid grid-cols-4 gap-2.5">{noApp.map((a) => <Link key={a.nome} href={a.href} className="cartao flex h-[92px] flex-col items-center justify-center gap-1.5"><Quadro icone={a.icone} tom={a.tom} /><span className="text-xs font-semibold">{a.nome}{a.n ? ` (${a.n})` : ""}</span></Link>)}</div>
      <div className="mt-6 flex items-center gap-2"><h2 className="font-titulo text-[19px] font-semibold">Links externos</h2><Selo tom="roxo">Fonte original</Selo></div>
      <p className="mt-0.5 text-[13px] text-suave">Abrem no site de quem detém os direitos</p>
      {procurando && <><Vazio titulo="Procurando conteúdos" texto="O Sabi está buscando aulas e leituras sobre este tópico." /><Atualizar ms={5000} /></>}
      {!t.conteudos.length && !procurando && <Vazio titulo="Ainda sem conteúdos aqui" texto="Quando você começar o ciclo, o Sabi procura aulas e leituras para este tópico." />}
      {tipos.map((tipo) => <section key={tipo} className="mt-4"><h3 className="mb-2 font-semibold text-texto">{TIPOS[tipo].varios}</h3><ul className="flex flex-col gap-2">{t.conteudos.filter((c) => c.tipo === tipo).map((c) => <LinhaConteudo key={c.id} c={c} topico={id} />)}</ul></section>)}
      <p className="mt-5 flex items-center gap-3 rounded-2xl bg-sol-claro px-3.5 py-3 text-[13px] leading-snug text-[#5c3d00]"><Icone nome="info" tam={20} className="shrink-0" />Conteúdos com direitos autorais ficam como link e abrem na fonte original.</p>
    </>
  );
}
