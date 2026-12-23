import clsx from "clsx";

/** "abas" e "interna" ficam dentro do layout com a barra de baixo, que já tem as margens. */
export type TipoEsqueleto = "abas" | "interna" | "tela" | "ciclo" | "questao";

const Bloco = ({ className }: { className: string }) => <span className={clsx("block rounded-xl bg-trilho", className)} />;
const Cartoes = ({ n, className = "h-[68px]" }: { n: number; className?: string }) => <>{Array.from({ length: n }, (_, i) => <Bloco key={i} className={clsx("rounded-2xl", className)} />)}</>;

/** Contorno da tela que está chegando: aparece no toque, antes de o servidor responder. */
export function Esqueleto({ tipo = "tela" }: { tipo?: TipoEsqueleto }) {
  return (
    <div role="status" className={clsx("esqueleto flex flex-col gap-3", tipo !== "abas" && tipo !== "interna" && "min-h-dvh px-5 pt-3 pb-8")}>
      <span className="sr-only">Abrindo…</span>
      {tipo === "abas" ? <>
        <div className="flex h-[60px] items-center gap-2"><Bloco className="size-10 rounded-full" /><Bloco className="h-4 w-24" /><Bloco className="ml-auto h-9 w-28 rounded-full" /></div>
        <Bloco className="h-8 w-44" /><Bloco className="h-4 w-60" /><Cartoes n={1} className="mt-2 h-[132px]" /><Cartoes n={4} />
      </> : <>
        <div className="flex h-14 items-center gap-3.5"><Bloco className="size-11 rounded-full" /><Bloco className="h-4 w-40" /></div>
        {tipo === "ciclo" && <div className="grid grid-cols-5 gap-1">{[1, 2, 3, 4, 5].map((i) => <Bloco key={i} className="h-1.5" />)}</div>}
        <Bloco className="mt-2 h-7 w-3/4" /><Bloco className="h-4 w-full" /><Bloco className="h-4 w-2/3" />
        {tipo === "questao" ? <><Cartoes n={1} className="mt-1 h-28" /><Cartoes n={5} className="h-[52px]" /></> : <><Cartoes n={1} className="mt-2 h-36" /><Cartoes n={3} /></>}
        <Bloco className="mt-auto h-[54px]" />
      </>}
    </div>
  );
}

/** Cobre a tela atual enquanto uma ação leva à próxima. Se der erro, sai e o que foi digitado continua lá. */
export function Passagem({ tipo }: { tipo: TipoEsqueleto }) {
  return <div className="fixed inset-0 z-40 mx-auto w-full max-w-[430px] overflow-hidden bg-fundo">{tipo === "abas" ? <div className="px-5 pt-3"><Esqueleto tipo="abas" /></div> : <Esqueleto tipo={tipo} />}</div>;
}
