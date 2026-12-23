import { LinkBotao, Tela, Vazio } from "@/components/ui";

export default function NaoEncontrada() {
  return <Tela className="justify-center"><Vazio titulo="Não achamos esta página" texto="Ela pode ter sido apagada, ou o link está incompleto."><LinkBotao href="/inicio">Ir para o início</LinkBotao></Vazio></Tela>;
}
