import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Aviso, Cabecalho, LinkBotao, Selo, Tela, TONS } from "@/components/ui";
import { BotaoAcao } from "@/components/cliente";
import { comecarTrilha } from "@/lib/acoes/estudo";
import { requireAluno } from "@/lib/auth/session";
import { categoria } from "@/lib/dados/temas";
import { plural } from "@/lib/dados/revisoes";
import { carregarTrilha } from "@/lib/dados/trilha";
import { duracao } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Tema" };

export default async function Tema({ params }: PageProps<"/temas/[id]">) {
  const t = await carregarTrilha((await params).id);
  if (t.trilha.situacao !== "pronta") notFound();
  const { db } = await requireAluno();
  const { data: ct } = await db.from("conteudo_topico").select("conteudo(tipo, fonte(nome))").in("topico_id", t.topicos.map((x) => x.id)).limit(1000);
  const tipos = (ct ?? []).map((c) => c.conteudo?.tipo);
  const videos = tipos.filter((x) => x === "video").length;
  const fontes = [...new Set((ct ?? []).flatMap((c) => c.conteudo?.fonte?.nome ?? []))];
  const c = categoria(t.trilha.publico);
  const itens = [
    [t.modulos.length, "Módulos", "coral"], [t.topicos.length, "Tópicos", "roxo"], [videos, "Vídeos", "agua"],
    [tipos.length - videos, "Leituras", "cinza"], [t.questoes, "Questões", "sol"], [duracao(t.topicos.reduce((n, x) => n + x.minutos, 0)), "de estudo", "verde"],
  ] as const;
  return (
    <Tela className="bg-white" rodape={<div className="-mb-6 flex flex-col bg-white pb-6">{t.inscricao ? <LinkBotao href={`/trilhas/${t.trilha.id}`}>Abrir a trilha</LinkBotao> : <BotaoAcao passagem="tela" acao={comecarTrilha.bind(null, t.trilha.id)}>Acessar o tema</BotaoAcao>}</div>}>
      <Cabecalho voltar="/explorar" fechar />
      <div className={`relative mt-3 h-[108px] shrink-0 overflow-hidden rounded-2xl ${c.fundo}`}>
        <span aria-hidden className={`absolute top-[18px] right-9 size-16 rotate-14 rounded-[14px] ${c.forma}`} /><span aria-hidden className="absolute top-[54px] right-[108px] size-[34px] rounded-full bg-sol" />
        <span className="absolute top-3.5 left-3.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">{c.nome}</span>
      </div>
      <h1 className="titulo mt-3.5 text-[28px] leading-tight">{t.trilha.titulo}</h1>
      <div className="mt-2 flex flex-wrap gap-2">{t.trilha.area && <Selo>{t.trilha.area}</Selo>}{t.trilha.nivel && <Selo tom="cinza">{{ iniciante: "Iniciante", intermediario: "Intermediário", avancado: "Avançado" }[t.trilha.nivel]}</Selo>}</div>
      <h2 className="mt-5 font-titulo text-lg font-semibold">O que tem nesse tema</h2>
      <dl className="mt-2.5 grid grid-cols-3 gap-2">{itens.map(([v, n, tom]) => <div key={n} className={`flex h-[58px] flex-col-reverse justify-center rounded-[14px] px-2.5 ${TONS[tom]}`}><dt className="text-xs font-semibold text-texto">{n}</dt><dd className="font-titulo text-lg leading-tight font-semibold">{v}</dd></div>)}</dl>
      {t.trilha.objetivo && <><h2 className="mt-5 font-titulo text-lg font-semibold">O que você vai aprender</h2><p className="mt-1.5 text-[15px] leading-[1.45] text-texto">{t.trilha.objetivo}</p></>}
      <h2 className="mt-5 font-titulo text-lg font-semibold">Módulos</h2>
      <ol className="mt-2 mb-4 flex flex-col gap-2">{t.modulos.map((m) => <li key={m.id} className="rounded-[14px] border border-linha px-3.5 py-2.5"><span className="font-semibold">{m.ordem}. {m.titulo}</span><span className="block text-[13px] text-suave">{plural(m.topicos.length, "tópico", "tópicos")}</span></li>)}</ol>
      {fontes.length > 0 && <Aviso tom="sol">Conteúdos de {fontes.join(", ")}. Cada link abre na fonte original.</Aviso>}
    </Tela>
  );
}
