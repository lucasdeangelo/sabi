import { Cheio, Icone } from "@/components/icone";
import { Barra, LinkBotao, Selo } from "@/components/ui";

const flutua = "absolute rounded-[14px] bg-white shadow-[0_6px_16px_rgb(16_42_46/0.08)]";

export default function BoasVindas() {
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-6 pb-8">
      <p className="titulo text-[22px]">saber <span className="text-agua">fácil</span></p>
      <div aria-hidden className="relative mt-5 h-[372px] overflow-hidden rounded-3xl bg-[#e4f5f5]">
        <span className="absolute -top-[110px] -right-[88px] size-[220px] rounded-full bg-[#d2efef]" /><span className="absolute -bottom-24 -left-24 size-48 rounded-full bg-[#d2efef]" />
        <div className={`${flutua} top-[30px] left-[22px] flex w-[196px] items-center gap-3 px-3.5 py-3`}>
          <svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="18" fill="none" stroke="#F1F4F3" strokeWidth="6" /><circle cx="23" cy="23" r="18" fill="none" stroke="#FFC23D" strokeWidth="6" strokeLinecap="round" strokeDasharray="79 114" transform="rotate(-90 23 23)" /></svg>
          <span className="flex flex-col"><span className="text-xs text-suave">Meta diária</span><span className="font-titulo font-bold">14 de 20 XP</span></span>
        </div>
        <span className="absolute top-[52px] right-[18px] flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-titulo text-sm font-bold text-coral-texto shadow-[0_6px_16px_rgb(16_42_46/0.08)] max-[380px]:hidden"><Cheio nome="chama" tam={15} className="text-coral" />12 dias</span>
        <div className={`${flutua} top-[124px] right-[22px] w-[232px] p-3.5`}>
          <Selo tom="sol">Vestibular</Selo>
          <p className="mt-1.5 font-titulo font-bold">ENEM Matemática</p><p className="text-xs text-suave">Funções · 3 de 12 tópicos</p>
          <Barra pct={30} rotulo="Exemplo de progresso" cor="bg-agua" className="mt-2.5 h-1.5" />
        </div>
        <div className={`${flutua} top-[248px] left-[22px] flex w-[214px] items-center gap-3 px-3.5 py-3`}>
          <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] bg-verde-claro text-verde"><Icone nome="certo" peso={2.8} /></span>
          <span className="flex flex-col"><span className="text-xs text-suave">Simulado de Matemática</span><span className="font-titulo font-bold">18 de 20 acertos</span></span>
        </div>
        <span className="absolute right-[30px] bottom-[26px] flex items-center gap-1.5 rounded-full bg-tinta px-3 py-1.5 font-titulo text-sm font-bold text-white"><Cheio nome="estrela" tam={14} className="text-sol" />+10 XP</span>
      </div>
      <h1 className="titulo mt-7 text-[32px] leading-[1.1]">Seja bem-vindo ao Saber Fácil!</h1>
      <p className="mt-2.5 text-[17px] leading-[1.4] text-texto">Você quer aprender de forma mais simples e organizada? Se sim, vamos lá!</p>
      <div className="mt-auto flex flex-col gap-3.5 pt-8">
        <LinkBotao href="/conhecer/1">Quero aprender agora</LinkBotao>
        <LinkBotao href="/entrar" variante="claro">Já tenho uma conta</LinkBotao>
      </div>
    </main>
  );
}
