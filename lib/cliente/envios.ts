import { useSyncExternalStore } from "react";

/**
 * Fila do que o aluno já viu acontecer e o servidor ainda vai gravar: respostas de prova e notas de cartões.
 * Um envio por vez, na ordem. Sem conexão, tenta de novo; se não der, espera o aluno ou a internet voltar.
 * Só entra aqui o que o servidor aceita repetido sem contar duas vezes.
 */
type Envio = () => Promise<unknown>;
export type EstadoEnvios = { pendentes: number; falhou: boolean; sujo: boolean; perdidos: number };

const ZERADO: EstadoEnvios = { pendentes: 0, falhou: false, sujo: false, perdidos: 0 };
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function criarFila(esperas = [0, 1000, 3000]) {
  let fila: Envio[] = [];
  let estado = ZERADO;
  let rodando = false;
  const ouvintes = new Set<() => void>();
  const mudar = (novo: Partial<EstadoEnvios>) => { estado = { ...estado, pendentes: fila.length, ...novo }; ouvintes.forEach((o) => o()); };

  async function tentar(e: Envio) {
    for (const ms of esperas) {
      if (ms) await dormir(ms);
      try {
        const r = await e() as { erro?: string; esgotado?: true } | undefined;
        if (r?.esgotado) mudar({ perdidos: estado.perdidos + 1 });
        if (!r?.erro) return true;
      } catch { /* sem conexão: tenta de novo */ }
    }
    return false;
  }
  async function rodar() {
    if (rodando) return;
    rodando = true;
    mudar({ falhou: false });
    while (fila.length) {
      const atual = fila[0];
      if (!(await tentar(atual))) { if (fila[0] === atual) { mudar({ falhou: true }); break; } continue; }
      if (fila[0] === atual) fila = fila.slice(1);
      mudar({ sujo: true });
    }
    rodando = false;
    mudar({});
  }
  return {
    enviar(e: Envio) { fila = [...fila, e]; mudar({}); void rodar(); },
    retomar() { if (fila.length) void rodar(); },
    descartar() { fila = []; mudar({ falhou: false }); },
    esquecerPerdidos() { mudar({ perdidos: 0 }); },
    /** Algo mudou no servidor sem passar pela fila: as telas guardadas precisam de dados novos. */
    sujar() { mudar({ sujo: true }); },
    limpar() { if (estado.sujo) mudar({ sujo: false }); },
    /** true quando tudo foi gravado; false se parou por falta de conexão. */
    esperar() {
      if (estado.falhou) void rodar();
      return new Promise<boolean>((ok) => {
        const ver = () => { if (!fila.length) { ouvintes.delete(ver); ok(true); } else if (estado.falhou) { ouvintes.delete(ver); ok(false); } };
        ouvintes.add(ver);
        ver();
      });
    },
    ouvir(o: () => void) { ouvintes.add(o); return () => { ouvintes.delete(o); }; },
    ler: () => estado,
  };
}

export const envios = criarFila();
export const useEnvios = () => useSyncExternalStore(envios.ouvir, envios.ler, () => ZERADO);
