import { describe, expect, it } from "vitest";

import { baixar, emLotes, ipPublico, testarLink, urlPermitida } from "@/lib/server/baixar";

describe("endereços que o servidor aceita abrir", () => {
  it("recusa redes internas e reservadas", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "192.168.0.10", "172.20.0.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "2002:7f00:1::", "64:ff9b::7f00:1"]) expect(ipPublico(ip), ip).toBe(false);
    for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111"]) expect(ipPublico(ip), ip).toBe(true);
  });
  it("recusa outros protocolos, portas, credenciais e IPs disfarçados", () => {
    for (const u of ["ftp://a.com", "file:///etc/passwd", "http://a.com:8080", "http://u:s@a.com", "http://127.0.0.1", "http://2130706433", "http://0x7f.1", "http://[::1]", "nada"]) expect(urlPermitida(u), u).toBeNull();
    expect(urlPermitida("https://pt.wikipedia.org/wiki/Mitose")?.hostname).toBe("pt.wikipedia.org");
  });
  it("nome que aponta para a própria máquina é barrado na conexão", async () => {
    await expect(baixar("http://localhost/")).rejects.toThrow();
    expect(await testarLink("http://localhost/")).toBe("quebrado");
  });
});

it("emLotes respeita o limite e a ordem", async () => {
  let ativos = 0, pico = 0;
  const r = await emLotes([5, 1, 3, 2], 2, async (n) => { ativos++; pico = Math.max(pico, ativos); await new Promise((ok) => setTimeout(ok, n)); ativos--; return n * 2; });
  expect(r).toEqual([10, 2, 6, 4]);
  expect(pico).toBe(2);
});
