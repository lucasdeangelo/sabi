import type { Metadata } from "next";

import { FormObjetivo } from "@/components/form-objetivo";
import { Passos, Tela, Voltar } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Seu objetivo" };

export default async function Objetivo() {
  const { perfil } = await requireAluno();
  return (
    <Tela>
      <div className="flex h-14 items-center gap-3.5"><Voltar href="/inicio" fechar /><Passos atual={1} total={2} /></div>
      <h1 className="titulo mt-5 text-[28px] leading-[1.15]">Qual é o seu objetivo?</h1>
      <p className="mt-2 leading-[1.45] text-texto">Vamos montar seu plano de estudos a partir disso.</p>
      <FormObjetivo objetivo={perfil.objetivo} prova={perfil.prova} />
    </Tela>
  );
}
