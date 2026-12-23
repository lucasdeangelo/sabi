import type { Metadata } from "next";
import Link from "next/link";

import { Icone, type NomeIcone } from "@/components/icone";
import { Avisos } from "@/components/avisos";
import { Topo } from "@/components/topo";
import { Barra, BotaoSabi, LinkBotao, Quadro, Secao, Vazio, type Tom } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { minhasTrilhas, diaDeHoje } from "@/lib/dados/estudo";
import { plural, resumoRevisoes, revisoesDeHoje } from "@/lib/dados/revisoes";
import { categoria, temas } from "@/lib/dados/temas";
import { carregarTrilha, rotaEtapa } from "@/lib/dados/trilha";
import { saudacao } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Início" };

const ATALHOS: { nome: string; href: string; icone: NomeIcone; tom: Tom }[] = [
  { nome: "Simulado", href: "/simulado", icone: "prancheta", tom: "sol" }, { nome: "Revisões", href: "/revisoes", icone: "cartoes", tom: "roxo" },
  { nome: "Plano", href: "/plano", icone: "calendario", tom: "agua" }, { nome: "Domínio", href: "/dominio", icone: "escudo", tom: "verde" },
];
const ETAPA = ["começar o tópico", "ativar o que você já sabe", "estudar o material", "escrever de memória", "conferir as lacunas"];

export default async function Inicio() {
  const { perfil } = await requireAluno();
  const [trilhas, rev, dia, todos] = await Promise.all([minhasTrilhas(), revisoesDeHoje(), diaDeHoje(), temas()]);
  const t = trilhas[0] ? await carregarTrilha(trilhas[0].id) : null;
  const atual = t?.atual;
  return (
    <>
      <Topo />
      <h1 className="titulo mt-1 text-[26px]">{saudacao()}, {perfil.nome.split(" ")[0]}!</h1>
      <p className="mt-1 text-[15px] text-texto">{rev.total ? `Hoje: ${resumoRevisoes(rev.topicos.length, rev.cartoes)} para revisar.` : dia.meta_batida ? "Meta de hoje batida. Que tal descansar?" : "Nenhuma revisão para hoje. Bora avançar na trilha?"}</p>
      <div className="mt-3 flex items-center gap-3 text-[13px] font-semibold text-texto"><Barra pct={(dia.xp / perfil.meta_xp) * 100} rotulo="Meta de hoje" /><span className="shrink-0">{dia.xp} de {perfil.meta_xp} XP</span></div>

      <Avisos />
      {rev.total > 0 && (
        <section aria-label="Revisões de hoje" className="cartao mt-4 flex items-center gap-3.5 px-4 py-3.5">
          <span className="flex size-[52px] shrink-0 flex-col items-center justify-center rounded-2xl bg-sol-claro text-sol-texto"><span className="font-titulo text-xl leading-none font-bold">{rev.total}</span><span className="text-[10px] font-bold">{rev.total === 1 ? "item" : "itens"}</span></span>
          <span className="flex min-w-0 flex-1 flex-col"><span className="font-titulo text-[17px] font-semibold">Revisões de hoje</span><span className="text-[13px] text-suave">~{rev.minutos} min</span></span>
          <LinkBotao href="/revisoes" className="h-11 px-4 text-[15px]">Revisar</LinkBotao>
        </section>
      )}

      {t && atual ? (
        <Link href={rotaEtapa(atual.id, atual.etapa)} className="relative mt-4 flex min-h-[150px] flex-col overflow-hidden rounded-2xl bg-agua p-[18px] text-white shadow-botao">
          <span aria-hidden className="absolute -top-12 -right-10 size-[170px] rounded-full bg-agua-media" />
          <span className="relative text-[13px] font-semibold">{atual.etapa ? "Continue de onde parou" : "Próximo tópico"} · {t.trilha.titulo}</span>
          <span className="relative mt-0.5 font-titulo text-[22px] leading-tight font-bold">{atual.titulo}</span>
          <span aria-hidden className="relative mt-2 flex w-[190px] gap-1">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-2 flex-1 rounded ${n < atual.etapa ? "bg-sol" : n === atual.etapa ? "bg-white" : "bg-white/25"}`} />)}</span>
          <span className="relative mt-1 text-[13px]">Etapa {Math.max(1, atual.etapa)} de 5 · {ETAPA[atual.etapa]}</span>
          <span className="relative mt-3 flex h-[38px] items-center self-start rounded-xl bg-white px-[18px] font-titulo font-semibold text-agua shadow-botao">{atual.etapa ? "Continuar" : "Começar"}</span>
        </Link>
      ) : t ? (
        <Vazio titulo="Trilha concluída!" texto={`Você terminou ${t.trilha.titulo}. Continue nas revisões para não esquecer.`}><LinkBotao href="/explorar">Escolher outra trilha</LinkBotao></Vazio>
      ) : (
        <Vazio titulo="Escolha sua primeira trilha" texto="Comece por um tema pronto, monte uma trilha com o Sabi ou importe a que você já tem.">
          <LinkBotao href="/explorar">Ver temas</LinkBotao><LinkBotao href="/criar" variante="roxoClaro">Criar com o Sabi</LinkBotao><LinkBotao href="/importar" variante="texto">Importar uma trilha</LinkBotao>
        </Vazio>
      )}

      <Secao titulo="Estudar agora" acao="Ver plano" href="/plano" />
      <div className="mt-3 grid grid-cols-4 gap-2.5">
        {ATALHOS.map((a) => <Link key={a.href} href={a.href} className="cartao flex h-[92px] flex-col items-center justify-center gap-2"><Quadro icone={a.icone} tom={a.tom} /><span className="text-xs font-semibold">{a.nome}</span></Link>)}
      </div>

      {trilhas.length > 0 && (<>
        <Secao titulo="Minhas trilhas" />
        <ul className="mt-3 flex flex-col gap-2">
          {trilhas.map((x) => <li key={x.id}><Link href={x.situacao === "rascunho" ? `/criar` : `/trilhas/${x.id}`} className="cartao flex min-h-14 items-center gap-3 px-3.5 py-2"><Quadro icone="caminho" tom={categoria(x.publico).tom} tam={36} /><span className="flex-1 font-semibold">{x.titulo}</span><Icone nome="avancar" tam={16} className="text-suave" /></Link></li>)}
        </ul>
      </>)}

      {todos.length > 0 && (<>
        <Secao titulo="Temas em alta" acao="Ver tudo" href="/explorar" />
        <div className="deslizar -mx-5 mt-3 gap-3 px-5 pb-2">
          {todos.slice(0, 8).map((x) => {
            const c = categoria(x.publico);
            return (
              <Link key={x.id} href={`/temas/${x.id}`} className="cartao flex w-[200px] shrink-0 snap-start flex-col p-2">
                <span className={`relative h-16 overflow-hidden rounded-[14px] ${c.fundo}`}><span aria-hidden className={`absolute top-3 right-3.5 size-10 rotate-12 rounded-xl ${c.forma}`} /><span className="absolute top-2.5 left-2.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold">{c.nome}</span></span>
                <span className="mx-1 mt-2 font-titulo text-[17px] leading-tight font-semibold">{x.titulo}</span>
                <span className="mx-1 mt-0.5 mb-1 text-[13px] text-suave">{plural(x.topicos, "tópico", "tópicos")} · {plural(x.questoes, "questão", "questões")}</span>
              </Link>
            );
          })}
        </div>
      </>)}
      <BotaoSabi />
    </>
  );
}
