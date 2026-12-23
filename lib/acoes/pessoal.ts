"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { Resultado } from "@/components/cliente";
import { ICONES_GRATIS, MOLDURAS_GRATIS } from "@/components/avatar";
import { requireAluno } from "@/lib/auth/session";
import { exigirId } from "@/lib/dados/trilha";
import { mudou } from "@/lib/server/mudou";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const FALHA = { erro: "Não deu para salvar. Confira a conexão e tente de novo." };
const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

const CORES = ["sol", "agua", "lilas", "coral", "menta"] as const;

export async function salvarNota(id: string | null, _: Resultado, f: FormData): Promise<Resultado> {
  const { db } = await requireAluno();
  const corpo = String(f.get("texto") ?? "").slice(0, 20000);
  const titulo = (texto(f, "titulo") || corpo.trim().split("\n")[0]).slice(0, 120);
  if (!titulo) return { erro: "Escreva alguma coisa antes de salvar." };
  const trilha = texto(f, "trilha");
  const nota = { titulo, texto: corpo, cor: z.enum(CORES).catch("sol").parse(f.get("cor")), trilha_id: z.uuid().safeParse(trilha).success ? trilha : null, atualizado_em: new Date().toISOString() };
  const r = id ? await db.from("nota").update(nota).eq("id", exigirId(id)).select("id").single() : await db.from("nota").insert(nota).select("id").single();
  if (r.error) return FALHA;
  mudou();
  redirect(`/notas/${r.data.id}`);
}

export async function fixarNota(id: string, fixada: boolean): Promise<Resultado> {
  const { db } = await requireAluno();
  const { error } = await db.from("nota").update({ fixada }).eq("id", exigirId(id));
  if (error) return FALHA;
  mudou();
}
export async function apagarNota(id: string): Promise<Resultado> {
  const { db } = await requireAluno();
  const { error } = await db.from("nota").delete().eq("id", exigirId(id));
  if (error) return FALHA;
  mudou();
  redirect("/notas");
}

export async function criarLembrete(_: Resultado, f: FormData): Promise<Resultado> {
  const { db } = await requireAluno();
  const lido = z.object({ titulo: z.string().min(1).max(120), dia: z.iso.date(), hora: z.string().regex(/^\d{2}:\d{2}$/) }).safeParse({ titulo: texto(f, "titulo"), dia: texto(f, "dia"), hora: texto(f, "hora") || "19:00" });
  if (!lido.success) return { erro: "Preencha o que lembrar, o dia e a hora." };
  const quando = new Date(`${lido.data.dia}T${lido.data.hora}:00-03:00`);
  if (Number.isNaN(quando.getTime())) return { erro: "Confira a data e a hora." };
  const { error } = await db.from("lembrete").insert({ titulo: lido.data.titulo, quando: quando.toISOString() });
  if (error) return FALHA;
  mudou();
  return { ok: "Lembrete salvo na agenda." };
}
export async function apagarLembrete(id: string): Promise<Resultado> {
  const { db } = await requireAluno();
  const { error } = await db.from("lembrete").delete().eq("id", exigirId(id));
  if (error) return FALHA;
  mudou();
}
export async function lerAviso(id: number): Promise<Resultado> {
  const { db } = await requireAluno();
  const { error } = await db.from("aviso").update({ lido: true }).eq("id", z.number().int().parse(id));
  if (error) return FALHA;
  mudou();
}

export async function mudarPreferencia(campo: "lembrete" | "avisos_campeonato", v: boolean): Promise<Resultado> {
  const { db, aluno } = await requireAluno();
  const c = z.enum(["lembrete", "avisos_campeonato"]).parse(campo);
  const { error } = await db.from("perfil").update({ [c]: Boolean(v) } as Partial<Record<typeof c, boolean>>).eq("usuario_id", aluno.id);
  if (error) return FALHA;
  mudou();
}

/** Descanso: até 14 dias sem perder a sequência. */
export async function mudarDescanso(ligar: boolean): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { data, error } = await createAdminClient().rpc("mudar_descanso", { p_usuario: aluno.id, p_ligar: Boolean(ligar) });
  if (error) return FALHA;
  if (data === "estude") return { erro: "Você já usou os 14 dias. Estude um pouco para poder descansar de novo." };
  mudou();
}

export async function salvarPerfil(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const nome = texto(f, "nome"), icone = texto(f, "icone"), moldura = texto(f, "moldura");
  if (!nome || nome.length > 60) return { erro: "Use um nome com até 60 letras." };
  const { data: tenho } = await db.from("inventario").select("item");
  const meus = new Set((tenho ?? []).map((i) => i.item));
  const { data: itens } = await db.from("loja_item").select("slug, tipo");
  const pode = (slug: string, tipo: string, gratis: string[]) => gratis.includes(slug) || (meus.has(slug) && itens?.some((i) => i.slug === slug && i.tipo === tipo));
  if (!pode(icone, "icone", ICONES_GRATIS) || !pode(moldura, "moldura", MOLDURAS_GRATIS)) return { erro: "Você ainda não tem esse ícone ou essa moldura." };
  const { error } = await createAdminClient().from("perfil").update({ nome, icone, moldura }).eq("usuario_id", aluno.id);
  if (error) return FALHA;
  mudou();
  redirect("/perfil");
}

export async function comprar(slug: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { data, error } = await createAdminClient().rpc("comprar_item", { p_usuario: aluno.id, p_item: z.string().max(60).parse(slug) });
  if (error) return FALHA;
  if (data === "sem_saldo") return { erro: "Suas moedas não dão para este item ainda." };
  if (data === "ja_tem") return { erro: "Você já tem este item." };
  if (data !== "ok") return { erro: "Este item não está à venda agora." };
  mudou();
  return { ok: "Comprado" };
}

export async function entrarNoCampeonato(id: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { data, error } = await createAdminClient().rpc("inscrever_campeonato", { p_usuario: aluno.id, p_campeonato: exigirId(id) });
  if (error) return FALHA;
  if (data === "sem_ticket") return { erro: "Você está sem ticket. Troque moedas por um na loja." };
  if (data === "fechado") return { erro: "Este campeonato não está aberto." };
  mudou();
  redirect(`/ranqueadas/${id}/inscrito`);
}

export async function apagarConta(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  if (texto(f, "confirmar").toUpperCase() !== "APAGAR") return { erro: "Digite APAGAR para confirmar." };
  // Trilhas próprias saem antes: a referência ao dono não apaga em cascata no esquema original.
  const t = await db.from("trilha").delete().eq("criada_por", aluno.id);
  if (t.error) return FALHA;
  const { error } = await createAdminClient().auth.admin.deleteUser(aluno.id);
  if (error) { console.error("apagar conta", error.message); return FALHA; }
  await (await createServerSupabaseClient()).auth.signOut({ scope: "local" });
  mudou();
  redirect("/");
}

export async function apagarConversas(): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const { error } = await db.from("tutor_mensagem").delete().eq("usuario_id", aluno.id);
  if (error) return FALHA;
  mudou();
  redirect("/inicio");
}

export async function guardarResumo(topicoId: string): Promise<Resultado> {
  const { db } = await requireAluno();
  const { data: t } = await db.from("topico").select("titulo, modulo(trilha_id), resumo_topico(texto)").eq("id", exigirId(topicoId)).maybeSingle();
  const resumo = t && (Array.isArray(t.resumo_topico) ? t.resumo_topico[0] : t.resumo_topico)?.texto;
  if (!t || !resumo) return FALHA;
  const { data, error } = await db.from("nota").insert({ titulo: `Resumo: ${t.titulo}`.slice(0, 120), texto: resumo, cor: "lilas", trilha_id: t.modulo?.trilha_id ?? null }).select("id").single();
  if (error) return FALHA;
  mudou();
  redirect(`/notas/${data.id}`);
}
