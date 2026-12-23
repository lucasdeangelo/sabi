import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BotaoAcao } from "@/components/cliente";
import { Cheio, Icone } from "@/components/icone";
import { Cabecalho, LinkBotao, Secao } from "@/components/ui";
import { marcarConteudo } from "@/lib/acoes/estudo";
import { plural } from "@/lib/dados/revisoes";
import { carregarTopico } from "@/lib/dados/trilha";
import { XP } from "@/lib/domain/progresso";
import { idYoutube } from "@/lib/domain/urls";

export const metadata: Metadata = { title: "Vídeos" };
const tempo = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "");

export default async function Videos({ params, searchParams }: PageProps<"/topicos/[id]/videos">) {
  const t = await carregarTopico((await params).id);
  const { v } = await searchParams;
  const videos = t.conteudos.filter((c) => c.tipo === "video");
  if (!videos.length) redirect(`/topicos/${t.topico.id}`);
  const atual = videos.find((x) => x.id === v) ?? videos.find((x) => !x.feito) ?? videos[0];
  const yt = idYoutube(atual.url);
  return (
    <>
      <Cabecalho voltar={`/topicos/${t.topico.id}`} titulo="Vídeos" sobre={`${t.topico.titulo} · ${plural(videos.length, "vídeo", "vídeos")}`} />
      {yt ? <iframe key={yt} title={atual.titulo} src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" loading="lazy" className="mt-3 aspect-video w-full rounded-2xl border-0 bg-tinta" />
        : <a href={atual.url} target="_blank" rel="noopener noreferrer" className="mt-3 flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl bg-tinta font-semibold text-white"><Cheio nome="play" tam={36} />Abrir na fonte original</a>}
      <h2 className="mt-3.5 font-titulo text-xl leading-tight font-semibold">{atual.titulo}</h2>
      <p className="mt-1 text-sm text-suave">{[atual.autor_nome, tempo(atual.duracao_seg)].filter(Boolean).join(" · ")}</p>
      <div className="mt-3 flex gap-2">
        {atual.feito ? <span className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-verde-claro text-sm font-semibold text-verde"><Icone nome="certo" tam={16} peso={3} />Concluído</span> : <BotaoAcao className="h-11 flex-1 text-[15px]" classeOtimista="h-11 flex-1 text-[15px] !bg-verde-claro !text-verde !shadow-none !opacity-100" otimista={<><Icone nome="certo" tam={16} peso={3} />Concluído</>} acao={marcarConteudo.bind(null, t.topico.id, atual.id)}>Concluir · +{XP.video} XP</BotaoAcao>}
        <LinkBotao href={`/notas/nova?trilha=${t.trilha.id}&titulo=${encodeURIComponent(atual.titulo.slice(0, 100))}`} variante="claro" className="h-11 text-[15px]"><Icone nome="mais" tam={16} />Anotar</LinkBotao>
      </div>
      {videos.length > 1 && <><Secao titulo="Mais vídeos" /><ul className="mt-2.5 flex flex-col gap-3">{videos.filter((x) => x !== atual).map((x) => <li key={x.id}><Link href={`/topicos/${t.topico.id}/videos?v=${x.id}`} className="flex items-center gap-3"><span className="relative flex h-16 w-[104px] shrink-0 items-center justify-center rounded-[14px] bg-agua-clara text-agua"><Cheio nome="play" tam={20} />{x.duracao_seg && <span className="absolute right-1.5 bottom-1.5 rounded-md bg-tinta/80 px-1.5 text-[11px] font-semibold text-white">{tempo(x.duracao_seg)}</span>}</span><span className="flex min-w-0 flex-col"><span className="line-clamp-2 font-titulo leading-snug font-semibold">{x.titulo}</span><span className="truncate text-[13px] text-suave">{x.feito ? "Concluído" : x.autor_nome}</span></span></Link></li>)}</ul></>}
    </>
  );
}
