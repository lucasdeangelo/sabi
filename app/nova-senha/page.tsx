import type { Metadata } from "next";

import { SenhaComForca } from "@/components/campos-conta";
import { Enviar, Formulario } from "@/components/cliente";
import { Quadro, Voltar } from "@/components/ui";
import { trocarSenha } from "@/lib/acoes/conta";
import { requireAluno } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Nova senha" };

export default async function NovaSenha() {
  await requireAluno();
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-4 pb-8">
      <Voltar href="/inicio" />
      <div className="mt-9"><Quadro icone="cadeado" tam={64} /></div>
      <h1 className="titulo mt-5 text-[28px]">Crie uma senha nova</h1>
      <p className="mt-2 leading-[1.45] text-texto">Use pelo menos 8 caracteres.</p>
      <Formulario acao={trocarSenha} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Senha nova<SenhaComForca /></label>
        <Enviar ocupado="Salvando…">Salvar senha</Enviar>
      </Formulario>
    </main>
  );
}
