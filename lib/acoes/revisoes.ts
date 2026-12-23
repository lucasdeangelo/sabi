"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { Resultado } from "@/components/cliente";
import { requireAluno } from "@/lib/auth/session";
import { revisoesDeHoje } from "@/lib/dados/revisoes";
import { exigirId } from "@/lib/dados/trilha";
import { hoje } from "@/lib/domain/datas";
import { XP } from "@/lib/domain/progresso";
import { avaliarCartao, avaliarTopico, type Dominio, type NotaRevisao } from "@/lib/domain/revisao";
import { mudou } from "@/lib/server/mudou";
import { createAdminClient } from "@/lib/supabase/admin";

const FALHA = { erro: "Não deu para salvar a revisão. Tente de novo." };
const nota = z.enum(["esqueci", "esforco", "lembrei", "facil"]);

export async function revisarTopico(topicoId: string, n: NotaRevisao, texto: string): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const id = exigirId(topicoId);
  const { data: r } = await db.from("revisao_topico").select("*").eq("topico_id", id).maybeSingle();
  if (!r) return { erro: "Este tópico não está nas suas revisões." };
  const novo = avaliarTopico({ degrau: r.degrau, seguidas: r.seguidas, dominio: r.dominio as Dominio }, nota.parse(n));
  const admin = createAdminClient();
  const { data: gravou, error } = await admin.rpc("gravar_revisao_topico", {
    p_usuario: aluno.id, p_topico: id, p_nota: n, p_texto: texto.trim().slice(0, 20000), p_degrau: novo.degrau, p_dias: novo.dias, p_seguidas: novo.seguidas, p_dominio: novo.dominio,
  });
  if (error) return FALHA;
  if (gravou) {
    const [a, b] = await Promise.all([
      admin.rpc("recompensar", { p_usuario: aluno.id, p_chave: `revisao:${id}:${hoje()}`, p_xp: XP.revisao, p_topico: id }),
      admin.rpc("registrar_estudo", { p_usuario: aluno.id, p_minutos: 5, p_revisoes: 1 }),
    ]);
    if (a.error || b.error) console.error("recompensa da revisão", (a.error ?? b.error)!.message);
  }
  const fila = await revisoesDeHoje();
  const proximo = fila.topicos.find((t) => t.topico_id !== id);
  mudou();
  redirect(proximo ? `/revisoes/topico/${proximo.topico_id}` : fila.cartoes ? "/revisoes/cartoes" : "/revisoes?feito=1");
}

// As três ações de cartão rodam na fila do navegador (components/envios.tsx): não chamam mudou(), e um cartão que
// não existe mais conta como feito, para a fila não ficar presa nele.

export async function revisarCartao(cartaoId: string, n: NotaRevisao): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const id = exigirId(cartaoId);
  const { data: c, error: e } = await db.from("cartao").select("intervalo").eq("id", id).maybeSingle();
  if (e) return FALHA;
  if (!c) return;
  const admin = createAdminClient();
  const { data: gravou, error } = await admin.rpc("gravar_revisao_cartao", { p_usuario: aluno.id, p_cartao: id, p_nota: nota.parse(n), p_dias: avaliarCartao(c.intervalo, n) });
  if (error) return FALHA;
  if (gravou) {
    const [a, b] = await Promise.all([
      admin.rpc("recompensar", { p_usuario: aluno.id, p_chave: `cartao:${id}:${hoje()}`, p_xp: XP.cartao }),
      admin.rpc("registrar_estudo", { p_usuario: aluno.id, p_minutos: 0, p_revisoes: 1 }),
    ]);
    if (a.error || b.error) console.error("recompensa do cartão", (a.error ?? b.error)!.message);
  }
}

export async function editarCartao(id: string, frente: string, verso: string): Promise<Resultado> {
  const { db } = await requireAluno();
  const c = z.object({ frente: z.string().trim().min(1).max(500), verso: z.string().trim().min(1).max(1000) }).safeParse({ frente, verso });
  if (!c.success) return { erro: "Preencha a frente e o verso." };
  const { error } = await db.from("cartao").update(c.data).eq("id", exigirId(id));
  return error ? FALHA : { ok: "Cartão salvo" };
}

export async function apagarCartao(id: string): Promise<Resultado> {
  const { db } = await requireAluno();
  const { error } = await db.from("cartao").delete().eq("id", exigirId(id));
  return error ? FALHA : undefined;
}
