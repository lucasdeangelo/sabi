import { describe, expect, it, vi } from "vitest";

import { criarFila } from "@/lib/cliente/envios";

const rapida = () => criarFila([0, 1, 1]);
const cair = async () => { throw new TypeError("Failed to fetch"); };

describe("fila de envios", () => {
  it("grava um por vez, na ordem dos toques", async () => {
    const f = rapida();
    const ordem: string[] = [];
    let juntos = 0, pico = 0;
    for (const [n, ms] of [["a", 15], ["b", 1], ["c", 5]] as const) f.enviar(async () => { pico = Math.max(pico, ++juntos); await new Promise((r) => setTimeout(r, ms)); juntos--; ordem.push(n); });
    expect(f.ler().pendentes).toBe(3);
    expect(await f.esperar()).toBe(true);
    expect(ordem).toEqual(["a", "b", "c"]);
    expect(pico).toBe(1);
    expect(f.ler()).toMatchObject({ pendentes: 0, falhou: false, sujo: true });
  });

  it("tenta de novo sozinha quando a conexão falha uma vez", async () => {
    const f = rapida();
    const e = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce({ erro: "banco fora" }).mockResolvedValue(undefined);
    f.enviar(e);
    expect(await f.esperar()).toBe(true);
    expect(e).toHaveBeenCalledTimes(3);
  });

  it("sem internet guarda tudo e termina depois, sem pular nem inverter", async () => {
    const f = rapida();
    let no = false;
    const ordem: string[] = [];
    f.enviar(async () => { if (!no) return cair(); ordem.push("a"); });
    f.enviar(async () => { ordem.push("b"); });
    expect(await f.esperar()).toBe(false);
    expect(f.ler()).toMatchObject({ pendentes: 2, falhou: true });
    expect(ordem).toEqual([]);
    no = true;
    f.retomar();
    expect(await f.esperar()).toBe(true);
    expect(ordem).toEqual(["a", "b"]);
  });

  it("fechar a prova tenta de novo o que estava parado", async () => {
    const f = rapida();
    let no = false;
    f.enviar(async () => { if (!no) return cair(); });
    expect(await f.esperar()).toBe(false);
    no = true;
    expect(await f.esperar()).toBe(true);
  });

  it("descartar esvazia, e o que vier depois funciona", async () => {
    const f = rapida();
    f.enviar(cair);
    await f.esperar();
    f.descartar();
    expect(f.ler()).toMatchObject({ pendentes: 0, falhou: false });
    const e = vi.fn().mockResolvedValue(undefined);
    f.enviar(e);
    expect(await f.esperar()).toBe(true);
    expect(e).toHaveBeenCalledOnce();
  });

  it("resposta que chega com a prova fechada não trava a fila e é avisada", async () => {
    const f = rapida();
    f.enviar(async () => ({ esgotado: true }));
    f.enviar(async () => undefined);
    expect(await f.esperar()).toBe(true);
    expect(f.ler().perdidos).toBe(1);
    f.esquecerPerdidos();
    expect(f.ler().perdidos).toBe(0);
  });
});
