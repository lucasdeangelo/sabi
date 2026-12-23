import type { Metadata } from "next";

import { Abertas } from "@/components/abertas";
import { FormImportar } from "@/components/criar-cliente";
import { Cabecalho, Tela } from "@/components/ui";
import { geracoesAbertas } from "@/lib/dados/geracao";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Importar trilha" };

export default async function Importar() {
  return (
    <Tela>
      <Cabecalho voltar="/explorar" titulo="Importar trilha" />
      <Abertas itens={await geracoesAbertas("importada")} base="/importar" />
      <h1 className="titulo mt-3 text-[26px] leading-tight">Trouxe uma trilha de outro chatbot?</h1><p className="mt-1.5 text-[15px] leading-snug text-texto">Funciona com trilhas feitas no ChatGPT, Gemini, Claude ou qualquer outro. O app confere os links e organiza tudo no formato do Saber Fácil.</p>
      <FormImportar pdf={iaLigada()} />
    </Tela>
  );
}
