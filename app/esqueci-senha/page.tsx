import type { Metadata } from "next";
import Link from "next/link";

import { Enviar, Formulario } from "@/components/cliente";
import { Quadro, Voltar } from "@/components/ui";
import { pedirNovaSenha } from "@/lib/acoes/conta";

export const metadata: Metadata = { title: "Esqueci a senha" };

export default function EsqueciSenha() {
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-4 pb-8">
      <Voltar href="/entrar" />
      <div className="mt-9"><Quadro icone="cadeado" tam={64} /></div>
      <h1 className="titulo mt-5 text-[28px]">Esqueceu a senha?</h1>
      <p className="mt-2 leading-[1.45] text-texto">Digite o e-mail da sua conta. Vamos enviar um link para você criar uma senha nova.</p>
      <Formulario acao={pedirNovaSenha} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">E-mail<input className="campo" type="email" name="email" autoComplete="email" placeholder="seuemail@exemplo.com" required /></label>
        <Enviar ocupado="Enviando…">Enviar link</Enviar>
      </Formulario>
      <p className="mt-4 text-sm leading-[1.45] text-suave">Não chegou? Confira a caixa de spam ou aguarde alguns minutos para pedir de novo.</p>
      <p className="mt-auto pt-8 text-center text-[15px] text-texto">Lembrou? <Link href="/entrar" className="inline-block py-2 font-semibold text-agua">Voltar para o login</Link></p>
    </main>
  );
}
