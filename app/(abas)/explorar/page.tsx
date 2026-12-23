import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";

import { Busca } from "@/components/busca";
import { BuscasRecentes, GuardarBusca } from "@/components/buscas-recentes";
import { TIPOS } from "@/components/conteudos";
import { Cheio, Icone } from "@/components/icone";
import { Topo } from "@/components/topo";
import { LinkBotao, Quadro, Secao, Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";
import { categoria, CATEGORIAS, temas } from "@/lib/dados/temas";
import { dominioDe } from "@/lib/domain/urls";

export const metadata: Metadata = { title: "Explorar" };
const FILTROS = [["tudo", "Tudo"], ["temas", "Temas"], ["videos", "Vídeos"], ["leituras", "Leituras"]] as const;
const simples = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default async function Explorar({ searchParams }: PageProps<"/explorar">) {
  const { db } = await requireAluno();
  const p = await searchParams;
  const q = (typeof p.q === "string" ? p.q : "").trim().slice(0, 100);
  const f = FILTROS.find(([s]) => s === p.f)?.[0] ?? "tudo";
  const cat = CATEGORIAS.find((c) => c.slug === p.categoria);
  const todos = await temas();
  const achados = todos.filter((t) => (!cat || categoria(t.publico).slug === cat.slug) && (!q || simples(`${t.titulo} ${t.area ?? ""} ${t.objetivo ?? ""}`).includes(simples(q))));
  const conteudos = q && f !== "temas" ? ((await db.rpc("buscar_conteudo", { q, p_limite: 30, ...(f === "videos" ? { p_tipo: "video" as const } : {}) })).data ?? []).filter((c) => f !== "leituras" || c.tipo !== "video") : [];
  const link = (novo: string) => `/explorar?${new URLSearchParams({ ...(q && { q }), ...(cat && { categoria: cat.slug }), ...(novo !== "tudo" && { f: novo }) })}`;
  const mostrarTemas = (q || cat) && (f === "tudo" || f === "temas");
  return (
    <>
      <Topo />
      <h1 className="titulo mt-1 text-[28px]">Explorar</h1>
      <Busca rota="/explorar" q={q} extras={{ ...(cat && { categoria: cat.slug }), ...(f !== "tudo" && { f }) }} rotulo="Buscar" placeholder="Procure um tema, vídeo ou leitura" botao>
      {(q || cat) && <nav aria-label="Filtros" className="deslizar -mx-5 mt-3.5 gap-2 px-5">{FILTROS.map(([s, n]) => <Link key={s} href={link(s)} aria-current={f === s ? "true" : undefined} className={clsx("flex h-9 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold", f === s ? "border-agua bg-agua text-white" : "border-trilho bg-white")}>{n}</Link>)}{cat && <Link href="/explorar" className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-cinza px-3.5 text-sm font-semibold">{cat.nome}<Icone nome="fechar" tam={12} /></Link>}</nav>}
      <Link href="/criar" className="mt-4 flex min-h-[68px] items-center gap-3 rounded-2xl bg-roxo px-3.5 py-3 text-white shadow-botao-roxo"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#7466e8]"><Cheio nome="brilho" tam={20} /></span><span className="flex flex-1 flex-col"><span className="font-titulo font-bold">Criar trilha com o Sabi</span><span className="text-[13px]">Para sua prova, concurso ou matéria</span></span><Icone nome="avancar" tam={16} /></Link>
      <GuardarBusca />
      {q || cat ? (<>
        {mostrarTemas && achados.length > 0 && <><Secao titulo="Temas" /><ul className="mt-2.5 flex flex-col gap-2">{achados.map((t) => { const c = categoria(t.publico); return <li key={t.id}><Link href={`/temas/${t.id}`} className="cartao flex items-center gap-3 px-3.5 py-3"><Quadro icone={c.icone} tom={c.tom} tam={44} /><span className="flex flex-1 flex-col"><span className="font-titulo font-semibold">{t.titulo}</span><span className="text-[13px] text-suave">{c.nome} · {plural(t.topicos, "tópico", "tópicos")}</span></span><Icone nome="avancar" tam={16} className="text-suave" /></Link></li>; })}</ul></>}
        {conteudos.length > 0 && <><Secao titulo="Conteúdos" /><ul className="mt-2.5 flex flex-col gap-2">{conteudos.map((c) => <li key={c.id}><a href={c.url} target="_blank" rel="noopener noreferrer" className="cartao flex items-center gap-3 px-3.5 py-3"><Quadro icone={TIPOS[c.tipo].icone} tom={TIPOS[c.tipo].tom} tam={44} /><span className="flex min-w-0 flex-1 flex-col"><span className="line-clamp-2 text-[15px] leading-snug font-semibold">{c.titulo}</span><span className="text-xs text-suave">{TIPOS[c.tipo].nome} · {dominioDe(c.url)}</span></span><Icone nome="externo" tam={14} className="shrink-0 text-suave" /></a></li>)}</ul></>}
        {!(mostrarTemas && achados.length) && !conteudos.length && <Vazio titulo="Nada por aqui ainda" texto={q ? `Não achamos “${q}”. Tente outra palavra ou peça uma trilha ao Sabi.` : "Ainda não há temas prontos nesta categoria."}><LinkBotao href="/criar" variante="roxo">Criar com o Sabi</LinkBotao><LinkBotao href="/importar" variante="texto">Importar uma trilha</LinkBotao></Vazio>}
      </>) : (<>
        <BuscasRecentes />
        <Secao titulo="Categorias" />
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">{CATEGORIAS.map((c) => <Link key={c.slug} href={`/explorar?categoria=${c.slug}`} className={`relative flex h-[92px] items-end overflow-hidden rounded-2xl border p-3.5 shadow-cartao ${c.fundo}`}><span className="relative font-titulo text-[17px] leading-tight font-semibold">{c.nome}</span><span aria-hidden className={`absolute -top-2.5 -right-2.5 flex size-16 rotate-18 items-center justify-center rounded-2xl text-white ${c.forma}`}><Icone nome={c.icone} tam={28} className="-rotate-18" /></span></Link>)}</div>
        {todos.length > 0 && <><Secao titulo="Em alta agora" /><ol className="mt-2">{todos.slice(0, 10).map((t, i) => <li key={t.id}><Link href={`/temas/${t.id}`} className="flex min-h-[54px] items-center gap-3.5 border-b-[1.5px] border-trilho py-2"><span className="w-[22px] font-titulo text-xl font-bold text-agua">{i + 1}</span><span className="flex-1 font-titulo font-semibold">{t.titulo}</span><span className="text-[13px] text-suave">{categoria(t.publico).nome}</span></Link></li>)}</ol></>}
      </>)}
      </Busca>
    </>
  );
}
