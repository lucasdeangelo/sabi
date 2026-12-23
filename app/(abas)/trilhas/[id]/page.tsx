import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BotaoAcao, Copiar, Enviar, Folha, Formulario } from "@/components/cliente";
import { Cheio, Icone } from "@/components/icone";
import { Aviso, Barra, BotaoSabi, LinkBotao, Voltar } from "@/components/ui";
import { abrirBau, comecarTrilha, sairDaTrilha } from "@/lib/acoes/estudo";
import { apagarTrilha, renomearTrilha } from "@/lib/acoes/trilhas";
import { plural } from "@/lib/dados/revisoes";
import { carregarTrilha, rotaEtapa, type TrilhaCarregada } from "@/lib/dados/trilha";
import { getServerEnv } from "@/lib/env.server";
import { BAU } from "@/lib/domain/progresso";

export const metadata: Metadata = { title: "Trilha" };
type Topico = TrilhaCarregada["topicos"][number];

function No({ t, direita }: { t: Topico; direita: boolean }) {
  const feito = t.situacao === "feito", atual = t.situacao === "atual";
  const href = atual ? rotaEtapa(t.id, t.etapa) : `/topicos/${t.id}`;
  return (
    <li className={clsx("relative flex items-center gap-4", direita && "flex-row-reverse text-right")}>
      <Link href={href} aria-label={`${t.titulo}: ${feito ? "concluído" : atual ? (t.etapa ? "continuar" : "começar") : "ver conteúdos"}`}
        className={clsx("flex size-[72px] shrink-0 items-center justify-center rounded-full", direita ? "mr-6" : "ml-6",
          atual ? "bg-agua text-white shadow-[0_4px_0_#075c60] ring-6 ring-[#c6eeee] ring-offset-4 ring-offset-fundo" : feito ? "bg-sol text-white shadow-[0_4px_0_#c98a0e]" : "bg-trilho text-apagado shadow-[0_4px_0_#c9d6d5]")}>
        {atual ? <Cheio nome="estrela" tam={30} /> : <Icone nome={feito ? "certo" : "cadeado"} tam={28} peso={3} />}
      </Link>
      {atual ? (
        <div className="flex min-w-0 flex-1 flex-col rounded-2xl border-[1.5px] border-agua-borda bg-white px-3 pt-2.5 pb-3 text-left shadow-cartao">
          <span className="font-titulo leading-tight font-semibold">{t.titulo}</span>
          <span className="text-[13px] text-suave">{plural(t.conteudos, "conteúdo", "conteúdos")} · 5 etapas</span>
          <LinkBotao href={href} className="mt-2 h-10 rounded-[10px] text-[15px]">{t.etapa ? "Continuar" : "Começar"}</LinkBotao>
          <Link href={`/topicos/${t.id}`} className="mt-1 py-1.5 text-center text-[13px] font-semibold text-agua">Ver conteúdos</Link>
        </div>
      ) : (
        <Link href={href} className="flex min-w-0 flex-1 flex-col"><span className={clsx("font-titulo leading-tight font-semibold", !feito && "text-texto")}>{t.titulo}</span><span className="text-[13px] text-suave">{feito ? "Concluído" : plural(t.conteudos, "conteúdo", "conteúdos")}</span></Link>
      )}
    </li>
  );
}

function Bau({ aberto }: { aberto: boolean }) {
  return (
    <svg width="76" height="66" viewBox="0 0 76 66" aria-hidden className={aberto ? "opacity-50" : undefined}><rect x="4" y="26" width="68" height="36" rx="6" fill="#E6A21A" /><path d="M4 30a20 20 0 0 1 20-20h28a20 20 0 0 1 20 20v4H4z" fill="#FFC23D" /><rect x="4" y="32" width="68" height="6" fill="#B87A0B" /><rect x="31" y="28" width="14" height="16" rx="3" fill="#7C6CF2" /><circle cx="38" cy="36" r="2.5" fill="#fff" /></svg>
  );
}

export default async function Trilha({ params }: PageProps<"/trilhas/[id]">) {
  const t = await carregarTrilha((await params).id);
  if (t.trilha.situacao === "rascunho") redirect(`/criar`);
  let n = 0;
  return (
    <>
      <header className="flex h-14 items-center gap-3.5">
        <Voltar href="/inicio" />
        <div className="min-w-0 flex-1"><h1 className="truncate font-titulo text-lg font-semibold">{t.trilha.titulo}</h1><span className="flex items-center gap-2"><Barra pct={t.pct} rotulo="Progresso na trilha" /><span className="text-xs font-semibold text-suave">{t.pct}%</span></span></div>
        <Folha titulo="Opções da trilha" rotulo="Opções da trilha" classe="flex size-11 items-center justify-center rounded-full border border-linha bg-white" gatilho={<Icone nome="opcoes" peso={3.2} />}>
          <div className="mt-3 flex flex-col gap-2.5">
            {t.minha && t.trilha.codigo_convite && <Copiar texto={`${getServerEnv().APP_URL ?? ""}/convite/${t.trilha.codigo_convite}`} className="flex h-[54px] items-center justify-center gap-2 rounded-xl border border-linha font-titulo font-semibold text-agua">Copiar link para compartilhar</Copiar>}
            {t.minha && t.modulos[0] && <LinkBotao href={`/trilhas/${t.trilha.id}/modulo/${t.modulos[0].id}`} variante="claro">Editar módulos e tópicos</LinkBotao>}
            {t.minha && <Formulario acao={renomearTrilha.bind(null, t.trilha.id)} className="flex flex-col gap-2"><label className="flex flex-col gap-1.5 text-sm font-semibold">Nome da trilha<input name="titulo" className="campo" defaultValue={t.trilha.titulo} required maxLength={120} /></label><Enviar variante="claro">Salvar nome</Enviar></Formulario>}
            {t.minha && <BotaoAcao acao={apagarTrilha.bind(null, t.trilha.id)} variante="perigo" passagem="abas" confirmar="Apagar esta trilha para sempre? Quem entrou por convite também perde o acesso.">Apagar trilha</BotaoAcao>}
            {t.inscricao && !t.minha && <BotaoAcao acao={sairDaTrilha.bind(null, t.trilha.id)} variante="perigo" passagem="abas" confirmar="Tirar esta trilha da sua lista? Seu progresso fica guardado.">Sair desta trilha</BotaoAcao>}
          </div>
        </Folha>
      </header>
      {!t.inscricao && <div className="mt-3 flex flex-col gap-2"><Aviso>Você está vendo esta trilha. Entre nela para ela aparecer no seu início e no seu plano.</Aviso><BotaoAcao ocupado="Entrando…" acao={comecarTrilha.bind(null, t.trilha.id)}>Entrar na trilha</BotaoAcao></div>}
      {t.modulos.map((m) => (
        <section key={m.id} aria-label={`Unidade ${m.ordem}: ${m.titulo}`} className="mt-4">
          <div className={clsx("flex min-h-[76px] items-center justify-between gap-3 rounded-2xl px-[18px] py-3", m.topicos.some((x) => x.situacao !== "depois") ? "bg-agua text-white shadow-botao" : "border-[1.5px] border-roxo-borda bg-roxo-claro")}>
            <span className="flex flex-col"><span className="text-[13px] font-semibold">Unidade {m.ordem}</span><span className="font-titulo text-xl leading-tight font-bold">{m.titulo}</span></span>
            {m.porque && <Folha titulo={m.titulo} rotulo={`Sobre a unidade ${m.ordem}`} classe="flex size-[46px] shrink-0 items-center justify-center rounded-[14px] border-[1.5px] border-current/30 bg-white/15" gatilho={<Icone nome="livro" tam={22} />}><p className="mt-3 leading-relaxed text-texto">{m.porque}</p></Folha>}
          </div>
          <ol className="flex flex-col gap-7 py-7">
            {m.topicos.map((x) => <No key={x.id} t={x} direita={n++ % 2 === 1} />)}
            {t.trilha.publica && (
              <li className="flex items-center justify-end gap-4 text-right">
                <span className="flex flex-col"><span className="font-titulo font-semibold text-texto">Baú da unidade</span><span className="text-[13px] text-suave">{m.bauAberto ? "Já aberto" : m.completo ? `${BAU.moedas} moedas esperando` : `${BAU.moedas} moedas ao concluir a unidade`}</span></span>
                {m.completo && !m.bauAberto ? <BotaoAcao variante="nenhuma" className="mr-6" otimista={<Bau aberto />} rotulo={`Abrir baú e ganhar ${BAU.moedas} moedas`} acao={abrirBau.bind(null, t.trilha.id, m.id)}><Bau aberto={false} /></BotaoAcao> : <span className="mr-6"><Bau aberto={m.bauAberto} /></span>}
              </li>
            )}
          </ol>
        </section>
      ))}
      <BotaoSabi href={t.atual ? `/tutor?topico=${t.atual.id}` : "/tutor"} />
    </>
  );
}
