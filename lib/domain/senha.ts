export function forcaDaSenha(s: string): { nivel: 0 | 1 | 2 | 3; texto: string } {
  if (!s) return { nivel: 0, texto: "" };
  if (s.length < 8) return { nivel: 1, texto: "Senha curta" };
  const tipos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(s)).length;
  if (s.length >= 12 && tipos >= 2) return { nivel: 3, texto: "Senha forte" };
  if (tipos >= 3) return { nivel: 3, texto: "Senha forte" };
  return tipos >= 2 || s.length >= 12 ? { nivel: 2, texto: "Senha média" } : { nivel: 1, texto: "Senha fraca" };
}
