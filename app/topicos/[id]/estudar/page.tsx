import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { TelaCiclo } from "@/components/ciclo";
import { Atualizar, BotaoAcao } from "@/components/cliente";
import { LinhaConteudo } from "@/components/conteudos";
import { Icone } from "@/components/icone";
import { Quadro, Vazio } from "@/components/ui";
import { terminarEstudo } from "@/lib/acoes/estudo";
import { buscando } from "@/lib/dados/busca";
import { plural } from "@/lib/dados/revisoes";
import { carregarTopico } from "@/lib/dados/trilha";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Estudar" };

export default async function Estudar({ params }: PageProps<"/topicos/[id]/estudar">) {
  const t = await carregarTopico((await params).id);
  if (!t.ciclo) redirect(`/topicos/${t.topico.id}/ativar`);
  // Poucos conteúdos, os melhores: muita opção atrapalha quem está estudando.
  const lista = [...t.conteudos.filter((c) => c.papel === "explicacao").slice(0, 3), ...t.conteudos.filter((c) => c.papel === "pratica").slice(0, 2), ...t.conteudos.filter((c) => c.papel === "extra").slice(0, 1)];
  const feitos = lista.filter((c) => c.feito).length;
  const procurando = !lista.length && await buscando(t.topico.id);
  return (
    <TelaCiclo etapa={2} topico={t.topico.titulo} modulo={`Módulo ${t.modulo.ordem} · ${t.modulo.titulo}`} voltar={`/trilhas/${t.trilha.id}`} titulo="Estude pelos conteúdos da trilha" texto="Os links abrem na fonte original. Anote pouco: no próximo passo você vai escrever de memória.">
      {lista.length > 0 ? <ul className="flex flex-col gap-2.5">{lista.map((c) => <LinhaConteudo key={c.id} c={c} topico={t.topico.id} />)}</ul>
        : procurando ? <><Vazio titulo="Procurando conteúdos" texto="O Sabi está buscando aulas e leituras sobre este tópico. Leva menos de um minuto." /><Atualizar ms={4000} /></>
        : <Vazio titulo="Ainda sem conteúdos aqui" texto="Não achamos material confiável para este tópico. Use seu livro ou caderno e siga para o próximo passo." />}
      <Link href={`/topicos/${t.topico.id}`} className="self-center py-1.5 text-sm font-semibold text-agua">Ver todos os conteúdos</Link>
      {iaLigada() && <Link href={`/topicos/${t.topico.id}/ler`} className="cartao flex items-center gap-3 px-3.5 py-3"><Quadro icone="livro" tom="roxo" /><span className="flex flex-1 flex-col"><span className="font-semibold">Resumo do Sabi</span><span className="text-xs text-suave">Escrito por IA, para uma leitura rápida</span></span><Icone nome="avancar" tam={16} /></Link>}
      {t.perguntas.length > 0 && <p className="flex items-start gap-2.5 rounded-2xl border border-sol-borda bg-[#fffbef] px-4 py-3 text-[13px] leading-snug text-[#6b4a00]"><Icone nome="lampada" tam={18} className="shrink-0" />Tenha em mente {t.perguntas.length === 1 ? "a pergunta-guia" : `as ${t.perguntas.length} perguntas-guia`}. Você vai conferir cada uma depois de escrever.</p>}
      <div className="mt-auto flex flex-col gap-2">
        {lista.length > 0 && <p className="text-center text-[13px] font-semibold text-suave">{feitos} de {plural(lista.length, "conteúdo feito", "conteúdos feitos")} · ~{t.topico.minutos_estimados ?? 60} min no total</p>}
        <BotaoAcao passagem="ciclo" acao={terminarEstudo.bind(null, t.topico.id)}>Terminei, fechar o material</BotaoAcao>
      </div>
    </TelaCiclo>
  );
}
