import { z } from "zod";

import { requireAluno, getAluno } from "@/lib/auth/session";
import { contextoDoTutor, lerAlvo } from "@/lib/dados/tutor";
import { LIMITES_IA } from "@/lib/domain/limites";
import { conversar, iaLigada, mensagemDoErro, type MensagemTutor } from "@/lib/server/ia";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 120;
const recusar = (erro: string, status: number) => Response.json({ erro }, { status });

export async function POST(request: Request) {
  // JSON obrigatório: um formulário de outro site não consegue enviar este tipo sem permissão.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return recusar("Pedido inválido.", 415);
  if (!(await getAluno())) return recusar("Entre na sua conta para conversar com o Sabi.", 401);
  const { aluno, db } = await requireAluno();
  if (!iaLigada()) return recusar("O Sabi está sem IA neste servidor.", 503);
  const corpo = await request.json().catch(() => null);
  const lido = z.object({ texto: z.string().trim().min(1).max(2000) }).safeParse(corpo);
  if (!lido.success) return recusar("Escreva uma mensagem de até 2.000 letras.", 400);
  const c = await contextoDoTutor(lerAlvo(corpo as Record<string, unknown>));
  if (c.bloqueado) return recusar("Durante esta prova o Sabi não ajuda. Termine e volte para rever com ele.", 403);

  const admin = createAdminClient();
  const { data: pode, error: e1 } = await admin.rpc("consumir_ia", { p_usuario: aluno.id, p_recurso: "tutor", p_limite: LIMITES_IA.tutor });
  if (e1) return recusar("Não deu para enviar agora. Tente de novo.", 500);
  if (!pode) return recusar(`Você usou as ${LIMITES_IA.tutor} mensagens de hoje. Amanhã tem mais.`, 429);

  let busca = db.from("tutor_mensagem").select("papel, texto").gte("criado_em", new Date(Date.now() - 24 * 3600_000).toISOString()).order("id", { ascending: false }).limit(12);
  busca = c.topico ? busca.eq("topico_id", c.topico) : busca.is("topico_id", null);
  const { data: antes } = await busca;
  const historico = [...((antes ?? []).reverse() as MensagemTutor[]), { papel: "aluno" as const, texto: lido.data.texto }];
  while (historico[0].papel === "sabi") historico.shift();
  const { error: e2 } = await admin.from("tutor_mensagem").insert({ usuario_id: aluno.id, topico_id: c.topico, papel: "aluno", texto: lido.data.texto });
  if (e2) return recusar("Não deu para enviar agora. Tente de novo.", 500);

  const enc = new TextEncoder();
  const corte = new AbortController();
  let tudo = "";
  const guardar = async () => { if (tudo.trim()) await admin.from("tutor_mensagem").insert({ usuario_id: aluno.id, topico_id: c.topico, papel: "sabi", texto: tudo.slice(0, 12000) }); };
  return new Response(new ReadableStream({
    async start(saida) {
      try {
        for await (const parte of conversar(historico, c.texto, corte.signal)) { tudo += parte; saida.enqueue(enc.encode(parte)); }
      } catch (e) {
        if (!corte.signal.aborted) { console.error("tutor", (e as Error).message); saida.enqueue(enc.encode(`${tudo ? "\n\n" : ""}${mensagemDoErro(e)}`)); }
      }
      await guardar();
      if (!corte.signal.aborted) saida.close();
    },
    cancel() { corte.abort(); },
  }), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
