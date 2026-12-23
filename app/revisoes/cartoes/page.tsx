import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RevisarCartoes } from "@/components/revisao-cliente";
import { requireAluno } from "@/lib/auth/session";
import { diaCurto, hoje } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Cartões" };

export default async function Cartoes() {
  const { db } = await requireAluno();
  const { data, error } = await db.from("cartao").select("id, frente, verso, intervalo, criado_em, topico(titulo)").lte("proxima", hoje()).order("proxima").limit(50);
  if (error) throw new Error(error.message);
  if (!data.length) redirect("/revisoes");
  return <RevisarCartoes cartoes={data.map((c) => ({ id: c.id, frente: c.frente, verso: c.verso, intervalo: c.intervalo, topico: c.topico?.titulo ?? null, criado: diaCurto(hoje(new Date(c.criado_em))) }))} />;
}
