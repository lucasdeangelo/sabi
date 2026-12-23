import type { Metadata } from "next";
import Link from "next/link";

import { CampoNascimento, SenhaComForca } from "@/components/campos-conta";
import { Enviar, Formulario } from "@/components/cliente";
import { Voltar } from "@/components/ui";
import { criarConta } from "@/lib/acoes/conta";

export const metadata: Metadata = { title: "Criar conta" };

export default function CriarConta() {
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-4 pb-8">
      <Voltar href="/conhecer/3" />
      <h1 className="titulo mt-6 text-[32px]">Criar conta</h1>
      <p className="mt-1 text-base text-texto">Informe seus dados para começar a estudar.</p>
      <Formulario acao={criarConta} className="mt-5 flex flex-col gap-3.5">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Nome<input className="campo" name="nome" autoComplete="nickname" placeholder="Como quer ser chamado?" maxLength={60} required /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">E-mail<input className="campo" type="email" name="email" autoComplete="email" placeholder="seuemail@exemplo.com" required /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Data de nascimento<CampoNascimento /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Senha<SenhaComForca /></label>
        <label className="flex min-h-11 items-center gap-2 text-[15px]"><input type="checkbox" name="manter" defaultChecked className="size-5 accent-agua" />Manter conectado</label>
        <Enviar ocupado="Criando sua conta…">Criar conta</Enviar>
        <p className="text-center text-[13px] leading-snug text-suave">Ao criar a conta, você concorda com o uso dos dados descrito em <Link href="/privacidade" className="font-semibold text-agua underline">Privacidade</Link>.</p>
      </Formulario>
      <p className="mt-auto pt-6 text-center text-[15px] text-texto">Já tem conta? <Link href="/entrar" className="inline-block py-2 font-semibold text-agua">Entrar</Link></p>
    </main>
  );
}
