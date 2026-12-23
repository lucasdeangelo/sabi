import type { Metadata } from "next";
import Link from "next/link";

import { Enviar, Formulario, Senha } from "@/components/cliente";
import { Aviso, Voltar } from "@/components/ui";
import { entrar } from "@/lib/acoes/conta";
import { safeRelativePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Entrar" };

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { next, erro } = await searchParams;
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-4 pb-8">
      <Voltar href="/" />
      <h1 className="titulo mt-9 text-[32px]">Entrar</h1>
      <p className="mt-1 text-base text-texto">Continue de onde você parou.</p>
      {erro === "link" && <div className="mt-4"><Aviso tom="erro">Esse link venceu ou já foi usado. Entre com sua senha ou peça um link novo.</Aviso></div>}
      <Formulario acao={entrar} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="next" value={safeRelativePath(next, "/inicio")} />
        <label className="flex flex-col gap-1.5 text-sm font-semibold">E-mail<input className="campo" type="email" name="email" autoComplete="email" placeholder="seuemail@exemplo.com" required /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Senha<Senha autoComplete="current-password" placeholder="Sua senha" /></label>
        <div className="flex items-center justify-between">
          <label className="flex min-h-11 items-center gap-2 text-[15px]"><input type="checkbox" name="manter" defaultChecked className="size-5 accent-agua" />Manter conectado</label>
          <Link href="/esqueci-senha" className="py-2 text-[15px] font-semibold text-agua">Esqueci a senha</Link>
        </div>
        <Enviar ocupado="Entrando…">Entrar</Enviar>
      </Formulario>
      <p className="mt-auto pt-8 text-center text-[15px] text-texto">Ainda não tem conta? <Link href="/criar-conta" className="inline-block py-2 font-semibold text-agua">Criar conta</Link></p>
    </main>
  );
}
