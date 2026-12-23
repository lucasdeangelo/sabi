import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CampoNascimento } from "@/components/campos-conta";
import { Enviar, Formulario } from "@/components/cliente";
import { Quadro } from "@/components/ui";
import { informarNascimento } from "@/lib/acoes/conta";
import { getAluno } from "@/lib/auth/session";
import { hoje, idade, IDADE_MINIMA } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Data de nascimento" };

/** Só aparece para conta criada sem data de nascimento ou abaixo da idade mínima (ver requireAluno). */
export default async function Idade() {
  const aluno = await getAluno();
  if (!aluno) redirect("/entrar");
  const menor = aluno.nascimento !== null && idade(aluno.nascimento, hoje()) < IDADE_MINIMA;
  if (aluno.nascimento && !menor) redirect("/inicio");
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-4 pb-8">
      <div className="mt-14"><Quadro icone="perfil" tam={64} /></div>
      <h1 className="titulo mt-5 text-[28px]">{menor ? "Ainda não dá para usar" : "Quando você nasceu?"}</h1>
      <p className="mt-2 leading-[1.45] text-texto">O Saber Fácil é para quem tem {IDADE_MINIMA} anos ou mais.</p>
      {!menor && (
        <Formulario acao={informarNascimento} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Data de nascimento<CampoNascimento /></label>
          <Enviar ocupado="Salvando…">Continuar</Enviar>
        </Formulario>
      )}
      <form action="/auth/sair" method="post" className="mt-6 text-center"><button type="submit" className="h-11 px-3 font-semibold text-agua">Sair da conta</button></form>
    </main>
  );
}
