import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Enviar, Folha, Formulario, Interruptor } from "@/components/cliente";
import { Icone, type NomeIcone } from "@/components/icone";
import { Quadro, Voltar, type Tom } from "@/components/ui";
import { apagarConta, mudarDescanso, mudarPreferencia } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";
import { diaExtenso, hoje } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Ajustes" };

function Linha({ href, titulo, icone, tom, valor }: { href: string; titulo: string; icone: NomeIcone; tom: Tom; valor?: string }) {
  return <Link href={href} className="flex min-h-[58px] items-center gap-3 py-2"><Quadro icone={icone} tom={tom} tam={38} /><span className="flex-1 text-[15px] font-semibold">{titulo}</span>{valor && <span className="text-sm font-semibold text-agua">{valor}</span>}<Icone nome="avancar" tam={16} className="text-suave" /></Link>;
}
const Grupo = ({ titulo, children }: { titulo: string; children: ReactNode }) => <section className="mt-5"><h2 className="mb-2 font-titulo text-[17px] font-bold">{titulo}</h2><div className="cartao divide-y divide-linha px-3.5">{children}</div></section>;

export default async function Ajustes() {
  const { perfil, aluno } = await requireAluno();
  const descansando = Boolean(perfil.descanso_ate && perfil.descanso_ate >= hoje());
  return (
    <>
      <header className="flex h-14 items-center gap-3.5"><Voltar href="/perfil" /><h1 className="titulo text-[26px]">Ajustes</h1></header>
      <Grupo titulo="Estudos">
        <Linha href="/meta" titulo="Meta diária" icone="bandeira" tom="sol" valor={`${perfil.meta_xp} XP`} />
        <Linha href="/objetivo" titulo="Objetivo" icone="formatura" tom="agua" />
        <Interruptor nome="descanso" titulo="Modo descanso" desc={descansando ? `Sua sequência está guardada até ${diaExtenso(perfil.descanso_ate!)}` : "Pausa de até 14 dias sem perder a sequência"} inicial={descansando} icone="sol" salvar={mudarDescanso} />
      </Grupo>
      <Grupo titulo="Avisos no app">
        <Interruptor nome="lembrete" titulo="Lembretes no Início" desc="Mostra os lembretes de hoje da sua agenda" inicial={perfil.lembrete} icone="sino" tom="sol" salvar={mudarPreferencia.bind(null, "lembrete")} />
        <Interruptor nome="avisos_campeonato" titulo="Avisos de campeonatos" desc="Mostra o resultado quando um campeonato termina" inicial={perfil.avisos_campeonato} icone="trofeu" tom="roxo" salvar={mudarPreferencia.bind(null, "avisos_campeonato")} />
      </Grupo>
      <Grupo titulo="Conta">
        <Linha href="/perfil/editar" titulo="Editar perfil" icone="perfil" tom="agua" />
        <Linha href="/esqueci-senha" titulo="Trocar senha" icone="cadeado" tom="cinza" />
        <Linha href="/privacidade" titulo="Privacidade" icone="escudo" tom="verde" />
        <form action="/auth/sair" method="post"><button type="submit" className="flex min-h-[58px] w-full items-center gap-3 py-2 text-left"><Quadro icone="sair" tom="erro" tam={38} /><span className="text-[15px] font-semibold text-erro">Sair da conta</span></button></form>
      </Grupo>
      {aluno.email && <p className="mt-4 text-center text-[13px] break-all text-suave">Conectado como {aluno.email}</p>}
      <div className="mt-2 flex justify-center"><Folha titulo="Apagar conta" gatilho="Apagar minha conta" classe="h-11 px-3 text-sm font-semibold text-erro underline">
        <Formulario acao={apagarConta} className="mt-3 flex flex-col gap-3"><p className="text-[15px] leading-snug text-texto">Isto apaga para sempre seu perfil, progresso, notas, cartões e as trilhas que você criou, inclusive para quem entrou nelas por convite. Não dá para desfazer.</p><label className="flex flex-col gap-1.5 text-sm font-semibold">Digite APAGAR para confirmar<input name="confirmar" className="campo" required autoComplete="off" /></label><Enviar variante="perigo" ocupado="Apagando…">Apagar para sempre</Enviar></Formulario>
      </Folha></div>
    </>
  );
}
