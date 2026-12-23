import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { Concluida } from "@/components/concluida";
import { BotaoAcao } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { Barra, LinkBotao, Selo, Tela, Cabecalho } from "@/components/ui";
import { revisarErros } from "@/lib/acoes/questoes";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";
import { exigirId } from "@/lib/dados/trilha";
import { duracao } from "@/lib/domain/datas";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Resultado" };

export default async function ResultadoProva({ params }: PageProps<"/simulado/[id]/resultado">) {
  const { db } = await requireAluno();
  const id = exigirId((await params).id);
  const { data: s } = await db.from("simulado").select("*").eq("id", id).maybeSingle();
  if (!s) notFound();
  if (!s.finalizado_em) redirect(`/simulado/${id}`);
  const [{ data: rs }, { data: qs }] = await Promise.all([
    db.from("resposta").select("questao_id, letra, correta").eq("simulado_id", id),
    createAdminClient().from("questao").select("id, enunciado, alternativas, gabarito, explicacao, passos, topico!inner(titulo, modulo!inner(area, trilha!inner(area)))").in("id", s.questoes),
  ]);
  const total = s.questoes.length, acertos = s.acertos ?? 0, pct = Math.round((acertos / total) * 100);
  const min = Math.max(1, Math.round((Math.min(Date.parse(s.finalizado_em), s.prazo_em ? Date.parse(s.prazo_em) : Infinity) - Date.parse(s.iniciado_em)) / 60_000));
  const resposta = new Map((rs ?? []).map((r) => [r.questao_id, r]));
  const lista = s.questoes.flatMap((q, i) => { const x = (qs ?? []).find((y) => y.id === q); return x ? [{ ...x, n: i + 1, r: resposta.get(q), alternativas: x.alternativas as { letra: string; texto: string }[], area: x.topico.modulo.area ?? x.topico.modulo.trilha.area ?? "Geral" }] : []; });
  const erros = lista.filter((q) => !q.r?.correta);

  if (s.tipo === "licao" || s.tipo === "erros") return (
    <Concluida titulo={s.tipo === "licao" ? "Lição concluída!" : "Revisão concluída!"} sobre={s.titulo} numeros={[{ valor: `+${s.xp ?? 0}`, rotulo: "XP ganho", cor: "text-sol-texto" }, { valor: `${pct}%`, rotulo: "Acertos", cor: "text-verde" }, { valor: duracao(min), rotulo: "Tempo" }]}>
      <LinkBotao href={s.topico_id ? `/topicos/${s.topico_id}` : "/inicio"}>Continuar</LinkBotao>{erros.length > 0 && <BotaoAcao passagem="questao" acao={revisarErros} variante="claro">Revisar o que errei</BotaoAcao>}
    </Concluida>
  );
  const areas = [...new Set(lista.map((q) => q.area))].map((a) => { const qa = lista.filter((q) => q.area === a); return { a, n: qa.length, ok: qa.filter((q) => q.r?.correta).length }; });
  return (
    <Tela rodape={<>{erros.length > 0 && <BotaoAcao passagem="questao" acao={revisarErros}>Refazer as que errei</BotaoAcao>}<LinkBotao href={s.campeonato_id ? `/ranqueadas/${s.campeonato_id}` : "/simulado"} variante="claro">{s.campeonato_id ? "Ver placar" : "Novo simulado"}</LinkBotao></>}>
      <Cabecalho voltar={s.campeonato_id ? "/ranqueadas" : "/inicio"} fechar titulo="Resultado" sobre={s.titulo} />
      <section className="cartao mt-3 flex items-center gap-4 p-4">
        <span className="relative size-[104px] shrink-0"><svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={`${acertos} de ${total} acertos`}><circle cx="52" cy="52" r="44" fill="none" stroke="#F1F4F3" strokeWidth="10" /><circle cx="52" cy="52" r="44" fill="none" stroke="#0B7F84" strokeWidth="10" strokeDasharray={`${(276.5 * pct) / 100} 277`} transform="rotate(-90 52 52)" /></svg><span aria-hidden className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-titulo text-2xl font-extrabold">{acertos}/{total}</span><span className="text-xs font-semibold text-suave">acertos</span></span></span>
        <span className="flex flex-col gap-1"><span className="font-titulo text-[22px] font-bold">{pct >= 70 ? "Muito bom!" : pct >= 40 ? "Bom caminho!" : "Vamos revisar?"}</span><span className="text-sm leading-snug text-texto">Você acertou {pct}% das questões.</span><span className="mt-1 flex gap-1.5"><Selo tom="cinza">{duracao(min)}</Selo><Selo tom="sol">+{s.xp ?? 0} XP</Selo></span></span>
      </section>
      <h2 className="mt-5 font-titulo text-lg font-bold">Por área</h2>
      <ul className="cartao mt-2.5 px-4 py-1">{areas.map((x) => <li key={x.a} className="border-b border-linha py-3 last:border-0"><span className="flex justify-between text-[15px] font-semibold"><span>{x.a}</span><span className="text-agua">{x.ok} de {x.n}</span></span><Barra pct={(x.ok / x.n) * 100} rotulo={`Acertos em ${x.a}`} cor={x.ok / x.n >= 0.7 ? "bg-agua" : "bg-sol"} fundo="bg-cinza" className="mt-2 h-2" /></li>)}</ul>
      {erros.length > 0 && <><h2 className="mt-5 font-titulo text-lg font-bold">Para revisar</h2><p className="text-[13px] text-suave">{plural(erros.length, "questão", "questões")}. Toque para ver a resolução.</p>
        <ul className="mt-2.5 flex flex-col gap-2">{erros.map((q) => <li key={q.id}><details className="cartao px-3.5 py-3"><summary className="flex list-none items-center gap-3"><span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-coral-claro text-coral-texto"><Icone nome={q.r ? "fechar" : "menos"} tam={14} peso={2.8} /></span><span className="flex flex-1 flex-col"><span className="text-[15px] font-semibold">Questão {q.n} · {q.topico.titulo}</span><span className="text-[13px] text-suave">{q.r ? `Você marcou ${q.r.letra}` : "Sem resposta"}</span></span><Icone nome="baixo" tam={16} /></summary>
          <div className="mt-3 flex flex-col gap-2 border-t border-linha pt-3 text-[15px] leading-normal"><p className="whitespace-pre-wrap">{q.enunciado}</p><p className="rounded-xl bg-verde-claro px-3 py-2 text-[#1e4632]"><b>{q.gabarito})</b> {q.alternativas.find((a) => a.letra === q.gabarito)?.texto}</p>{q.explicacao && <p className="text-texto">{q.explicacao}</p>}{q.passos.length > 0 && <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-texto">{q.passos.map((p) => <li key={p}>{p}</li>)}</ol>}</div></details></li>)}</ul></>}
    </Tela>
  );
}
