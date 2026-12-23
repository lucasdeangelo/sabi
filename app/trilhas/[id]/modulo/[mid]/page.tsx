import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BotaoAcao, Removivel } from "@/components/cliente";
import { TIPOS } from "@/components/conteudos";
import { Icone } from "@/components/icone";
import { Cabecalho, LinkBotao, Quadro, Selo, Tela } from "@/components/ui";
import { apagarTopico, maisQuestoes, moverTopico, tirarConteudo } from "@/lib/acoes/trilhas";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";
import { carregarTrilha } from "@/lib/dados/trilha";
import { dominioDe } from "@/lib/domain/urls";
import { iaLigada } from "@/lib/server/ia";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Módulo" };
const botao = "flex size-11 items-center justify-center rounded-xl text-texto disabled:opacity-40";

export default async function Modulo({ params, searchParams }: PageProps<"/trilhas/[id]/modulo/[mid]">) {
  const { id, mid } = await params;
  const { db } = await requireAluno();
  const t = await carregarTrilha(id);
  const m = t.modulos.find((x) => x.id === mid);
  if (!m || !t.minha) notFound();
  const de = (await searchParams).de;
  const previa = t.trilha.situacao === "rascunho";
  const voltar = previa && typeof de === "string" && /^[0-9a-f-]{36}$/.test(de) ? `/criar/${de}/previa` : previa ? "/criar" : `/trilhas/${id}`;
  const ids = m.topicos.map((x) => x.id);
  const [{ data: ligados }, { data: exemplo }] = await Promise.all([
    db.from("conteudo_topico").select("topico_id, conteudo!inner(id, titulo, url, tipo, status)").in("topico_id", ids).order("ordem", { nullsFirst: false }).order("pontuacao", { ascending: false, nullsFirst: false }),
    // Dono da trilha vendo a própria questão: o gabarito só sai pelo servidor.
    createAdminClient().from("questao").select("enunciado, gabarito, alternativas, explicacao, passos").in("topico_id", ids).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const i = t.modulos.indexOf(m), outros = [t.modulos[i - 1], t.modulos[i + 1]];
  const sufixo = typeof de === "string" ? `?de=${encodeURIComponent(de)}` : "";
  const questoes = m.topicos.reduce((n, x) => n + x.questoes, 0);
  const paraQuestoes = [...m.topicos].sort((a, b) => a.questoes - b.questoes)[0];
  return (
    <Tela rodape={<div className="flex gap-2">{outros[0] && <LinkBotao href={`/trilhas/${id}/modulo/${outros[0].id}${sufixo}`} variante="claro" className="flex-1">Anterior</LinkBotao>}{outros[1] ? <LinkBotao href={`/trilhas/${id}/modulo/${outros[1].id}${sufixo}`} className="flex-1">Próximo módulo</LinkBotao> : <LinkBotao href={voltar} className="flex-1">Concluir</LinkBotao>}</div>}>
      <Cabecalho voltar={voltar} sobre={[`Módulo ${m.ordem} de ${t.modulos.length}`, m.area].filter(Boolean).join(" · ")} titulo={m.titulo} />
      {m.porque && <section className="mt-3 rounded-2xl bg-roxo-claro p-4"><h2 className="font-titulo font-bold">{m.ordem === 1 ? "Por que começar aqui" : "Por que nesta ordem"}</h2><p className="mt-1 text-[15px] leading-relaxed text-[#3b2e9e]">{m.porque}</p></section>}
      <ol aria-label="Tópicos em ordem" className="mt-4 flex flex-col gap-3">{m.topicos.map((x, n) => { const cs = (ligados ?? []).filter((l) => l.topico_id === x.id && l.conteudo.status !== "quebrado"); return (
        <Removivel key={x.id} className="cartao p-3.5"><div className="flex items-start gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-agua font-titulo text-sm font-bold text-white">{n + 1}</span><span className="flex min-w-0 flex-1 flex-col"><h3 className="leading-snug font-semibold">{x.titulo}</h3><span className="text-[13px] text-suave">~{x.minutos} min · {plural(cs.length, "conteúdo", "conteúdos")} · {plural(x.questoes, "questão", "questões")}</span></span></div>
          {x.descricao && <p className="mt-2 text-sm leading-snug text-texto">{x.descricao}</p>}
          <details className="mt-1"><summary className="py-2 text-sm font-semibold text-agua">Conteúdos e ordem</summary>
            <ul className="flex flex-col">{cs.slice(0, 12).map(({ conteudo: c }) => <Removivel key={c.id} className="flex items-center gap-2.5 border-t border-linha py-1.5"><Quadro icone={TIPOS[c.tipo].icone} tom={TIPOS[c.tipo].tom} tam={34} /><a href={c.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 flex-col"><span className="truncate text-sm font-semibold">{c.titulo}</span><span className="text-xs text-suave">{TIPOS[c.tipo].nome} · {dominioDe(c.url)}</span></a><BotaoAcao some acao={tirarConteudo.bind(null, x.id, c.id)} variante="nenhuma" rotulo={`Tirar ${c.titulo}`} className={botao}><Icone nome="fechar" tam={16} /></BotaoAcao></Removivel>)}</ul>
            <div className="flex items-center justify-between border-t border-linha pt-1.5"><span className="flex">{n > 0 && <BotaoAcao acao={moverTopico.bind(null, x.id, -1)} variante="nenhuma" rotulo={`Subir ${x.titulo}`} className={botao}><Icone nome="cima" tam={18} /></BotaoAcao>}{n < m.topicos.length - 1 && <BotaoAcao acao={moverTopico.bind(null, x.id, 1)} variante="nenhuma" rotulo={`Descer ${x.titulo}`} className={botao}><Icone nome="baixo" tam={18} /></BotaoAcao>}</span>{m.topicos.length > 1 && <BotaoAcao some acao={apagarTopico.bind(null, x.id)} variante="nenhuma" confirmar={`Apagar o tópico ${x.titulo}? O progresso nele também sai.`} className="h-11 px-3 text-sm font-semibold text-erro">Apagar tópico</BotaoAcao>}</div>
          </details></Removivel>); })}</ol>
      <section className="cartao mt-3 p-3.5"><h2 className="font-semibold">Questões do módulo</h2><p className="text-[13px] text-suave">{plural(questoes, "questão", "questões")} até agora</p>
        {exemplo && <div className="mt-3 rounded-xl bg-roxo-sel p-3.5"><Selo tom="roxo">Exemplo</Selo><p className="mt-2 text-[15px] leading-snug whitespace-pre-wrap">{exemplo.enunciado}</p><details className="mt-1 text-sm"><summary className="py-1.5 font-semibold text-roxo">Ver resolução</summary><p><b>{exemplo.gabarito})</b> {(exemplo.alternativas as { letra: string; texto: string }[]).find((a) => a.letra === exemplo.gabarito)?.texto}</p>{exemplo.explicacao && <p className="mt-1 text-texto">{exemplo.explicacao}</p>}<ol className="mt-1 flex list-decimal flex-col gap-1 pl-5 text-texto">{exemplo.passos.map((s) => <li key={s}>{s}</li>)}</ol></details></div>}
        {iaLigada() && paraQuestoes && <div className="mt-3 flex flex-col"><BotaoAcao ocupado="Criando questões…" acao={maisQuestoes.bind(null, paraQuestoes.id)} variante="roxoClaro" className="h-11 text-[15px]">Criar mais 5 questões</BotaoAcao></div>}
      </section>
      {previa && <p className="mt-3 text-center text-[13px] text-suave">Quando terminar, volte à prévia e toque em Salvar trilha. <Link href={voltar} className="font-semibold text-agua">Ir para a prévia</Link></p>}
    </Tela>
  );
}
