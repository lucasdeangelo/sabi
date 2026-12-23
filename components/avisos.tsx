import Link from "next/link";

import { BotaoAcao, Removivel } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { lerAviso } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";
import { hoje, horaLocal, somarDias } from "@/lib/domain/datas";

/** Avisos não lidos e lembretes de hoje. */
export async function Avisos() {
  const { db, perfil } = await requireAluno();
  const dia = hoje();
  const [{ data: avisos }, { data: lembretes }] = await Promise.all([
    db.from("aviso").select("id, titulo, href").eq("lido", false).order("criado_em", { ascending: false }).limit(3),
    perfil.lembrete ? db.from("lembrete").select("id, titulo, quando").gte("quando", `${dia}T03:00:00Z`).lt("quando", `${somarDias(dia, 1)}T03:00:00Z`).order("quando").limit(3) : { data: [] },
  ]);
  if (!avisos?.length && !lembretes?.length) return null;
  return (
    <ul aria-label="Avisos" className="mt-4 flex flex-col gap-2">
      {avisos?.map((a) => <Removivel key={a.id} className="flex min-h-13 items-center rounded-2xl bg-roxo-claro pl-4"><Link href={a.href} className="flex-1 py-2.5 text-[15px] leading-snug font-semibold text-roxo">{a.titulo}</Link><BotaoAcao some acao={lerAviso.bind(null, a.id)} variante="nenhuma" rotulo="Dispensar aviso" className="flex size-11 shrink-0 items-center justify-center text-roxo"><Icone nome="fechar" tam={15} /></BotaoAcao></Removivel>)}
      {lembretes?.map((l) => <li key={l.id}><Link href="/agenda" className="flex min-h-12 items-center gap-2.5 rounded-2xl bg-sol-claro px-4 py-2 text-[15px] font-semibold text-[#5c3d00]"><Icone nome="sino" tam={17} className="shrink-0" /><span className="min-w-0 flex-1 break-words">{l.titulo}</span><span className="text-[13px]">{horaLocal(l.quando)}</span></Link></li>)}
    </ul>
  );
}
