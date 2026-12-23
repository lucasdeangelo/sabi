import type { Metadata } from "next";
import Link from "next/link";

import { Busca } from "@/components/busca";
import { Icone } from "@/components/icone";
import { ListaNotas } from "@/components/lista-notas";
import { Topo } from "@/components/topo";
import { LinkBotao, Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { semMarcas } from "@/lib/domain/notas";

export const metadata: Metadata = { title: "Notas" };

export default async function Notas({ searchParams }: PageProps<"/notas">) {
  const { db } = await requireAluno();
  const p = await searchParams;
  const q = (typeof p.q === "string" ? p.q : "").trim().slice(0, 100);
  const { data, error } = await db.from("nota").select("id, titulo, texto, cor, fixada, trilha(id, titulo)").order("fixada", { ascending: false }).order("atualizado_em", { ascending: false }).limit(500);
  if (error) throw new Error(`Falha ao ler as notas: ${error.message}`);
  const achadas = data.filter((n) => !q || `${n.titulo} ${n.texto}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Topo />
      <h1 className="titulo mt-1 text-[28px]">Notas</h1>
      <Busca rota="/notas" q={q} rotulo="Buscar notas" placeholder="Buscar nas suas notas">
        {data.length ? <ListaNotas key={q} notas={achadas.map((n) => ({ id: n.id, titulo: n.titulo, trecho: semMarcas(n.texto.slice(0, 400)), cor: n.cor, fixada: n.fixada, trilha: n.trilha }))} />
          : <Vazio titulo="Sua primeira nota" texto="Anote com suas palavras o que aprendeu. Só você vê."><LinkBotao href="/notas/nova">Escrever nota</LinkBotao></Vazio>}
      </Busca>
      {data.length > 0 && <div className="pointer-events-none fixed bottom-[calc(100px+env(safe-area-inset-bottom))] left-1/2 z-10 flex w-full max-w-[430px] -translate-x-1/2 justify-end px-5"><Link href="/notas/nova" aria-label="Nova nota" className="pointer-events-auto flex size-[60px] items-center justify-center rounded-2xl bg-agua text-white shadow-botao"><Icone nome="mais" tam={26} peso={2.8} /></Link></div>}
    </>
  );
}
