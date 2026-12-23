import type { Metadata } from "next";

import { Enviar, Escolha, Formulario } from "@/components/cliente";
import { Passos, Tela, Voltar } from "@/components/ui";
import { salvarMeta } from "@/lib/acoes/conta";
import { requireAluno } from "@/lib/auth/session";
import { METAS } from "@/lib/domain/progresso";

export const metadata: Metadata = { title: "Meta diária" };

export default async function Meta() {
  const { perfil } = await requireAluno();
  return (
    <Tela>
      <div className="flex h-14 items-center gap-3.5"><Voltar href="/objetivo" /><Passos atual={2} total={2} /></div>
      <h1 className="titulo mt-5 text-[28px] leading-[1.15]">Quanto tempo por dia?</h1>
      <p className="mt-2 leading-[1.45] text-texto">Constância vale mais que maratona. Dá para mudar depois em Ajustes.</p>
      <Formulario passagem="abas" acao={salvarMeta} className="mt-5 flex flex-1 flex-col gap-4">
        <Escolha nome="meta" rotulo="Meta diária" inicial={String(perfil.meta_xp)} opcoes={METAS.map((m) => ({
          valor: String(m.xp), titulo: m.nome, desc: m.tempo, selo: m.xp === 20 ? "Recomendado" : undefined,
          extra: <span className="font-titulo text-sm font-bold text-sol-texto">{m.xp} XP</span>,
        }))} />
        <p className="text-sm leading-snug text-suave">Você tem um dia de folga por semana sem perder a sequência, e o modo descanso em Ajustes para férias ou dias difíceis.</p>
        <div className="mt-auto flex flex-col pt-4"><Enviar>Começar a estudar</Enviar></div>
      </Formulario>
    </Tela>
  );
}
