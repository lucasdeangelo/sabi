import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { dataExiste, hoje, idade, IDADE_MINIMA } from "@/lib/domain/datas";
import { ofensivaAtual } from "@/lib/domain/progresso";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Aluno = { id: string; email: string | null; nome: string | null; nascimento: string | null };

/** Aluno verificado neste pedido (confere a assinatura do token), ou null. */
export const getAluno = cache(async (): Promise<Aluno | null> => {
  const db = await createServerSupabaseClient();
  const { data, error } = await db.auth.getClaims();
  const c = data?.claims;
  if (error || !c?.sub) return null;
  const meta = (c.user_metadata ?? {}) as Record<string, unknown>;
  const texto = (v: unknown) => (typeof v === "string" ? v : null);
  const nascimento = texto(meta.nascimento);
  return {
    id: c.sub,
    email: texto(c.email),
    nome: texto(meta.nome),
    nascimento: nascimento && dataExiste(nascimento),
  };
});

/** Páginas e ações privadas: aluno verificado, cliente com RLS e perfil. */
export const requireAluno = cache(async () => {
  const aluno = await getAluno();
  if (!aluno) redirect("/entrar");
  const db = await createServerSupabaseClient();
  const ler = () => db.from("perfil").select("*").eq("usuario_id", aluno.id).maybeSingle();
  let { data: perfil, error } = await ler();
  if (!perfil && !error) {
    // Conta criada sem passar pela nossa tela (direto na API do Supabase): falta conferir a idade.
    if (!aluno.nascimento || idade(aluno.nascimento, hoje()) < IDADE_MINIMA) redirect("/idade");
    const r = await createAdminClient().rpc("garantir_perfil", {
      p_usuario: aluno.id, p_nome: aluno.nome ?? "", p_nascimento: aluno.nascimento,
    });
    // O token vale até 1 hora depois de a conta ser apagada em outro aparelho.
    if (r.error?.code === "23503") redirect("/auth/encerrada");
    if (r.error) throw new Error(`Falha ao preparar o perfil: ${r.error.message}`);
    ({ data: perfil, error } = await ler());
  }
  if (error || !perfil) throw new Error(`Falha ao ler o perfil: ${error?.message ?? "não encontrado"}`);
  return { aluno, db, perfil: { ...perfil, ofensiva: ofensivaAtual(perfil, hoje()) } };
});

export type Sessao = Awaited<ReturnType<typeof requireAluno>>;
