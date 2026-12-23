import { NextResponse } from "next/server";

import { emLotes, testarLink } from "@/lib/server/baixar";
import { processarFila, recalcularRanking } from "@/lib/server/fila";
import { PARADA_MS } from "@/lib/server/geracao";
import { recusarSemSegredo } from "@/lib/server/segredo";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const chamar = async (fn: "fechar_semana" | "encerrar_campeonatos" | "limpar_operacao") => {
  const { data, error } = await createAdminClient().rpc(fn);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data;
};

/** Reconfere os links há mais tempo sem conferência. Só some do app quem falhar em duas conferências seguidas. */
async function conferirLinks() {
  const db = createAdminClient();
  const { data, error } = await db.from("conteudo").select("id, url_canonica, falhas").neq("status", "quebrado").order("verificado_em", { ascending: true, nullsFirst: true }).limit(80);
  if (error) throw new Error(error.message);
  const conta = { ok: 0, suspeito: 0, quebrado: 0 };
  await emLotes(data, 5, async (c) => {
    const estado = await testarLink(c.url_canonica);
    conta[estado]++;
    const falhas = estado === "quebrado" ? c.falhas + 1 : estado === "ok" ? 0 : c.falhas;
    // "suspeito" é site que bloqueia robô ou caiu por um momento: não muda o que o aluno vê.
    const { error: e } = await db.from("conteudo").update({ verificado_em: new Date().toISOString(), falhas, ...(estado === "ok" && { status: "ok" as const }), ...(falhas >= 2 && { status: "quebrado" as const }) }).eq("id", c.id);
    if (e) throw new Error(e.message);
  });
  return conta;
}

async function limpar() {
  const { data, error } = await createAdminClient().from("geracao").update({ status: "erro", erro: "O trabalho parou no meio. Tente de novo." })
    .eq("status", "trabalhando").lt("atualizado_em", new Date(Date.now() - PARADA_MS).toISOString()).select("id");
  if (error) throw new Error(error.message);
  return { operacao: await chamar("limpar_operacao"), geracoes_paradas: data.length };
}

const TAREFAS: Record<string, () => Promise<unknown>> = {
  fila: async () => ({ processados: (await processarFila(10)).length }),
  ranking: async () => ({ itens: await recalcularRanking() }),
  links: conferirLinks,
  limpeza: limpar,
  semana: () => chamar("fechar_semana"),
  campeonatos: () => chamar("encerrar_campeonatos"),
};

export async function GET(request: Request, { params }: RouteContext<"/api/cron/[tarefa]">) {
  const recusa = recusarSemSegredo(request);
  if (recusa) return recusa;
  const { tarefa } = await params;
  if (!Object.hasOwn(TAREFAS, tarefa)) return NextResponse.json({ erro: "Tarefa desconhecida" }, { status: 404 });
  try {
    return NextResponse.json({ ok: true, resultado: await TAREFAS[tarefa]() });
  } catch (e) {
    console.error(`cron ${tarefa}`, (e as Error).message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
