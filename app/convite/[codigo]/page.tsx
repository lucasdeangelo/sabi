import type { Metadata } from "next";

import { BotaoAcao } from "@/components/cliente";
import { Mascote } from "@/components/mascote";
import { Cabecalho, LinkBotao, Numeros, Tela, Vazio } from "@/components/ui";
import { entrarPorConvite } from "@/lib/acoes/trilhas";
import { requireAluno } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Convite", robots: { index: false } };

export default async function Convite({ params }: PageProps<"/convite/[codigo]">) {
  await requireAluno();
  const { codigo } = await params;
  const { data: t } = /^[a-z0-9]{8,40}$/.test(codigo) ? await createAdminClient().from("trilha").select("titulo, modulo(topico(count))").eq("codigo_convite", codigo).eq("situacao", "pronta").maybeSingle() : { data: null };
  if (!t) return <Tela><Cabecalho voltar="/inicio" titulo="Convite" /><Vazio titulo="Este convite não vale mais" texto="A trilha pode ter sido apagada. Peça um link novo a quem enviou."><LinkBotao href="/explorar">Ver temas</LinkBotao></Vazio></Tela>;
  return (
    <Tela rodape={<BotaoAcao passagem="tela" acao={entrarPorConvite.bind(null, codigo)}>Entrar na trilha</BotaoAcao>}>
      <Cabecalho voltar="/inicio" fechar titulo="Convite" />
      <div className="flex flex-1 flex-col items-center justify-center text-center"><Mascote tam={130} decorativo /><p className="mt-5 text-[15px] text-texto">Você recebeu uma trilha:</p><h1 className="titulo mt-1 text-[26px] leading-tight break-words">{t.titulo}</h1><div className="mt-5 w-full"><Numeros itens={[{ valor: t.modulo.length, rotulo: "módulos" }, { valor: t.modulo.reduce((n, m) => n + (m.topico[0]?.count ?? 0), 0), rotulo: "tópicos" }]} /></div><p className="mt-4 text-sm leading-snug text-suave">Feita por outro aluno. Seu progresso e suas notas ficam só com você.</p></div>
    </Tela>
  );
}
