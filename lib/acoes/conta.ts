"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import type { Resultado } from "@/components/cliente";
import { getAluno, requireAluno } from "@/lib/auth/session";
import { hoje, idade, IDADE_MINIMA, lerDataBr } from "@/lib/domain/datas";
import { getServerEnv } from "@/lib/env.server";
import { safeRelativePath } from "@/lib/safe-path";
import { mudou } from "@/lib/server/mudou";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const email = z.email("Digite um e-mail válido.").max(254);
const senhaNova = z.string().min(8, "A senha precisa de pelo menos 8 caracteres.").max(72, "A senha pode ter até 72 caracteres.");
const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
/** Data de nascimento de quem pode usar o app, ou o motivo da recusa. */
function lerNascimento(f: FormData): { data: string } | { erro: string } {
  const data = lerDataBr(texto(f, "nascimento"));
  if (!data || data > hoje() || idade(data, hoje()) > 120) return { erro: "Digite a data de nascimento como dd/mm/aaaa." };
  return idade(data, hoje()) < IDADE_MINIMA ? { erro: `O Saber Fácil é para quem tem ${IDADE_MINIMA} anos ou mais.` } : { data };
}
const primeiroErro = (e: z.ZodError) => e.issues[0]?.message ?? "Confira os dados.";

async function origem(): Promise<string> {
  const fixa = getServerEnv().APP_URL;
  if (fixa) return fixa.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

/** Guarda a escolha de "Manter conectado" para o proxy usar nas renovações. */
async function lembrarSessao(manter: boolean) {
  const c = await cookies();
  if (manter) c.delete("sf-sessao");
  // Pela rede local o app chega por HTTP, e o navegador recusaria um cookie "secure".
  else c.set("sf-sessao", "curta", { httpOnly: true, sameSite: "lax", secure: (await headers()).get("x-forwarded-proto") === "https", path: "/" });
}

function traduzir(codigo: string | undefined): string {
  switch (codigo) {
    case "invalid_credentials": return "E-mail ou senha incorretos.";
    case "email_not_confirmed": return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
    case "over_email_send_rate_limit": case "over_request_rate_limit": return "Muitas tentativas. Espere alguns minutos e tente de novo.";
    case "weak_password": return "Escolha uma senha mais forte: misture letras, números e símbolos.";
    case "same_password": return "A nova senha precisa ser diferente da atual.";
    default: return "Não deu certo agora. Tente de novo em instantes.";
  }
}

export async function entrar(_: Resultado, f: FormData): Promise<Resultado> {
  const lido = z.object({ email, senha: z.string().min(1, "Digite sua senha.") }).safeParse({ email: texto(f, "email"), senha: String(f.get("senha") ?? "") });
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const manter = f.get("manter") === "on";
  const db = await createServerSupabaseClient({ sessaoCurta: !manter, login: true });
  const { error } = await db.auth.signInWithPassword({ email: lido.data.email, password: lido.data.senha });
  if (error) return { erro: traduzir(error.code) };
  await lembrarSessao(manter);
  redirect(safeRelativePath(texto(f, "next"), "/inicio"));
}

export async function criarConta(_: Resultado, f: FormData): Promise<Resultado> {
  const lido = z.object({ nome: z.string().min(1, "Diga como quer ser chamado.").max(60, "Use um nome com até 60 letras."), email, senha: senhaNova })
    .safeParse({ nome: texto(f, "nome"), email: texto(f, "email"), senha: String(f.get("senha") ?? "") });
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const nascimento = lerNascimento(f);
  if ("erro" in nascimento) return nascimento;

  const manter = f.get("manter") === "on";
  const db = await createServerSupabaseClient({ sessaoCurta: !manter, login: true });
  const { data, error } = await db.auth.signUp({
    email: lido.data.email, password: lido.data.senha,
    options: { data: { nome: lido.data.nome, nascimento: nascimento.data }, emailRedirectTo: `${await origem()}/auth/confirm?next=/objetivo` },
  });
  if (error) return { erro: traduzir(error.code) };
  await lembrarSessao(manter);
  if (data.session) redirect("/objetivo");
  // Mesma resposta para e-mail novo ou já cadastrado: não revela quem tem conta.
  return { ok: "Enviamos um link para o seu e-mail. Abra para confirmar a conta e começar." };
}

/** Para contas criadas sem data de nascimento (ver requireAluno). */
export async function informarNascimento(_: Resultado, f: FormData): Promise<Resultado> {
  const aluno = await getAluno();
  if (!aluno) redirect("/entrar");
  const nascimento = aluno.nascimento ? { erro: "A data de nascimento desta conta já foi informada." } : lerNascimento(f);
  if ("erro" in nascimento) return nascimento;
  const { error } = await createAdminClient().rpc("garantir_perfil", { p_usuario: aluno.id, p_nome: aluno.nome ?? "", p_nascimento: nascimento.data });
  if (error) return { erro: "Não deu para salvar. Tente de novo." };
  redirect("/objetivo");
}

export async function pedirNovaSenha(_: Resultado, f: FormData): Promise<Resultado> {
  const lido = email.safeParse(texto(f, "email"));
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const db = await createServerSupabaseClient({ login: true });
  const { error } = await db.auth.resetPasswordForEmail(lido.data, { redirectTo: `${await origem()}/auth/confirm?next=/nova-senha` });
  if (error?.code === "over_email_send_rate_limit") return { erro: traduzir(error.code) };
  return { ok: "Se esse e-mail tiver uma conta, o link chega em alguns minutos." };
}

export async function trocarSenha(_: Resultado, f: FormData): Promise<Resultado> {
  const lido = senhaNova.safeParse(String(f.get("senha") ?? ""));
  if (!lido.success) return { erro: primeiroErro(lido.error) };
  const { db } = await requireAluno();
  const { error } = await db.auth.updateUser({ password: lido.data });
  if (error) return { erro: traduzir(error.code) };
  redirect("/inicio");
}

export async function salvarObjetivo(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const objetivo = z.enum(["vestibular", "concurso", "faculdade", "livre"]).safeParse(f.get("objetivo"));
  if (!objetivo.success) return { erro: "Escolha um objetivo." };
  const prova = texto(f, "prova") === "Outra" ? texto(f, "outraProva") : texto(f, "prova");
  const { error } = await db.from("perfil").update({ objetivo: objetivo.data, prova: prova.slice(0, 60) || null }).eq("usuario_id", aluno.id);
  if (error) return { erro: "Não deu para salvar. Tente de novo." };
  mudou();
  redirect("/meta");
}

export async function salvarMeta(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const meta = z.coerce.number().pipe(z.union([z.literal(10), z.literal(20), z.literal(40), z.literal(80)])).safeParse(f.get("meta"));
  if (!meta.success) return { erro: "Escolha uma meta." };
  const { error } = await db.from("perfil").update({ meta_xp: meta.data }).eq("usuario_id", aluno.id);
  if (error) return { erro: "Não deu para salvar. Tente de novo." };
  mudou();
  redirect("/inicio");
}
