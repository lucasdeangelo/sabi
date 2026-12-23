import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BotaoAcao } from "@/components/cliente";
import { Festa, LinkBotao, Selo, Tela } from "@/components/ui";
import { comecarCampeonato } from "@/lib/acoes/questoes";
import { requireAluno } from "@/lib/auth/session";
import { exigirId } from "@/lib/dados/trilha";

export const metadata: Metadata = { title: "Inscrição confirmada" };

export default async function Inscrito({ params }: PageProps<"/ranqueadas/[id]/inscrito">) {
  const { db, aluno, perfil } = await requireAluno();
  const id = exigirId((await params).id);
  const { data } = await db.from("campeonato_inscricao").select("campeonato(titulo, minutos, premio_xp)").eq("campeonato_id", id).eq("usuario_id", aluno.id).maybeSingle();
  if (!data?.campeonato) redirect(`/ranqueadas/${id}`);
  const c = data.campeonato;
  return (
    <Tela rodape={<><BotaoAcao passagem="questao" acao={comecarCampeonato.bind(null, id)}>Começar agora</BotaoAcao><LinkBotao href="/ranqueadas" variante="texto">Voltar às ranqueadas</LinkBotao></>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center"><Festa tam={200} /><h1 className="titulo mt-6 text-[28px]">Inscrição confirmada</h1><p className="mt-2 max-w-[300px] leading-relaxed text-texto">Você está no {c.titulo}. Boa prova, {perfil.nome.split(" ")[0]}! Ao começar, o relógio corre por {c.minutos} minutos sem pausa.</p><div className="mt-4 flex gap-2"><Selo tom="coral">−1 ticket</Selo><Selo tom="sol">Até {c.premio_xp} XP</Selo></div></div>
    </Tela>
  );
}
