import Link from "next/link";

import { Avatar } from "@/components/avatar";
import { Cheio, Moeda } from "@/components/icone";
import { requireAluno } from "@/lib/auth/session";
import { nivel } from "@/lib/domain/progresso";

const pilula = "flex h-9 items-center gap-1.5 rounded-full border border-linha bg-white px-3 font-titulo font-semibold shadow-cartao";

export async function Topo() {
  const { perfil } = await requireAluno();
  return (
    <header className="flex h-[60px] items-center justify-between gap-2">
      <Link href="/perfil" className="flex min-w-0 items-center gap-2">
        <Avatar nome={perfil.nome} icone={perfil.icone} moldura={perfil.moldura} />
        <span className="flex min-w-0 flex-col leading-tight"><span className="truncate font-titulo font-semibold">{perfil.nome.split(" ")[0]}</span><span className="text-xs text-suave">Nível {nivel(perfil.xp).nivel}</span></span>
      </Link>
      <div className="flex shrink-0 gap-2">
        <Link href="/agenda" aria-label={`Sequência de ${perfil.ofensiva} ${perfil.ofensiva === 1 ? "dia" : "dias"}, abrir agenda`} className={`${pilula} text-coral-texto`}><Cheio nome="chama" tam={16} className={perfil.ofensiva ? "text-coral" : "text-borda"} />{perfil.ofensiva}</Link>
        <Link href="/loja" aria-label={`${perfil.moedas} moedas, abrir loja`} className={`${pilula} text-sol-texto`}><Moeda />{perfil.moedas}</Link>
      </div>
    </header>
  );
}
