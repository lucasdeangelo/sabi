import type { Metadata } from "next";
import Link from "next/link";

import { FormSimulado } from "@/components/form-simulado";
import { BotaoAcao } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { LinkBotao, Tela, Vazio, Voltar } from "@/components/ui";
import { revisarErros } from "@/lib/acoes/questoes";
import { requireAluno } from "@/lib/auth/session";
import { diaCurto, hoje } from "@/lib/domain/datas";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Simulado" };

export default async function MontarSimulado({ searchParams }: PageProps<"/simulado">) {
  const { db, aluno } = await requireAluno();
  const { area } = await searchParams;
  const [{ data: areas }, { data: feitos }] = await Promise.all([
    createAdminClient().rpc("areas_de_questoes", { p_usuario: aluno.id }),
    db.from("simulado").select("id, titulo, acertos, questoes, finalizado_em, iniciado_em").eq("tipo", "simulado").order("iniciado_em", { ascending: false }).limit(5),
  ]);
  const aberto = feitos?.find((s) => !s.finalizado_em);
  return (
    <Tela>
      <div className="flex h-14 items-center gap-3.5"><Voltar href="/inicio" /><h1 className="titulo text-2xl">Montar simulado</h1></div>
      {aberto && <Link href={`/simulado/${aberto.id}`} className="mt-2 flex items-center gap-3 rounded-2xl bg-sol-claro px-4 py-3.5 text-[#5c3d00]"><span className="flex-1"><b>Você tem um simulado aberto.</b> Continuar de onde parou?</span><Icone nome="avancar" tam={18} /></Link>}
      {areas?.length ? <FormSimulado areas={areas.map((a) => ({ area: a.area, total: Number(a.total) }))} inicial={areas.find((a) => a.area === area)?.area} /> : <Vazio titulo="Ainda sem questões" texto="Assim que houver questões nas suas trilhas, você monta simulados aqui."><LinkBotao href="/explorar">Ver temas</LinkBotao></Vazio>}
      {(feitos ?? []).some((s) => s.finalizado_em) && (
        <section className="mt-7"><h2 className="font-titulo text-lg font-bold">Últimos simulados</h2>
          <ul className="mt-2 mb-3 flex flex-col gap-2">{feitos!.filter((s) => s.finalizado_em).map((s) => <li key={s.id}><Link href={`/simulado/${s.id}/resultado`} className="cartao flex min-h-14 items-center gap-3 px-3.5 py-2"><span className="flex flex-1 flex-col"><span className="font-semibold">{s.titulo}</span><span className="text-[13px] text-suave">{diaCurto(hoje(new Date(s.finalizado_em!)))}</span></span><span className="font-titulo font-bold text-agua">{s.acertos}/{s.questoes.length}</span></Link></li>)}</ul>
          <div className="flex flex-col gap-1"><BotaoAcao passagem="questao" acao={revisarErros} variante="claro">Revisar meus erros</BotaoAcao></div>
        </section>
      )}
    </Tela>
  );
}
