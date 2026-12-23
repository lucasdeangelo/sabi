import type { Metadata } from "next";

import { Abertas } from "@/components/abertas";
import { FormCriar } from "@/components/criar-cliente";
import { Cabecalho, LinkBotao, Tela, Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { geracoesAbertas } from "@/lib/dados/geracao";
import { hoje, somarDias } from "@/lib/domain/datas";
import { TRILHAS_IA_MES } from "@/lib/domain/limites";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Criar trilha" };

export default async function Criar() {
  const { db, perfil } = await requireAluno();
  const [abertas, { data: uso }] = await Promise.all([geracoesAbertas("ia"), db.from("uso_ia").select("usado").eq("recurso", "trilha").eq("periodo", hoje().slice(0, 7)).maybeSingle()]);
  return (
    <Tela>
      <Cabecalho voltar="/explorar" titulo="Nova trilha com o Sabi" />
      <Abertas itens={abertas} base="/criar" />
      {iaLigada() ? <FormCriar tipoInicial={perfil.objetivo ?? "vestibular"} amanha={somarDias(hoje(), 1)} restam={Math.max(0, TRILHAS_IA_MES - (uso?.usado ?? 0))} />
        : <Vazio titulo="O Sabi está sem IA agora" texto="Este servidor ainda não tem a chave da IA. Você pode usar um tema pronto ou importar uma trilha."><LinkBotao href="/explorar">Ver temas</LinkBotao><LinkBotao href="/importar" variante="roxoClaro">Importar uma trilha</LinkBotao></Vazio>}
    </Tela>
  );
}
