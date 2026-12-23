import clsx from "clsx";

import { Icone } from "@/components/icone";
import { Mascote } from "@/components/mascote";

const INICIAIS: Record<string, string> = { "inicial-sol": "#FFD873", "inicial-agua": "#7FDDE0", "inicial-lilas": "#C7BFFF", "inicial-coral": "#FFB4A2" };
const FUNDOS: Record<string, string> = { polvo: "#DDF5F5", robo: "#ECE9FF", sapo: "#E3F9EE", macaco: "#FFE3DC" };
export const MOLDURAS: Record<string, string> = { "moldura-ouro": "#FFC23D", "moldura-agua": "#2CC3C8", "moldura-lilas": "#7C6CF2", "moldura-coral": "#FF6B4A" };
export const ICONES_GRATIS = Object.keys(INICIAIS);
export const MOLDURAS_GRATIS = ["moldura-ouro", "moldura-agua"];

function Desenho({ slug, tam }: { slug: string; tam: number }) {
  if (slug === "polvo") return <Mascote tam={tam} decorativo />;
  const p = { width: tam, height: tam, "aria-hidden": true as const };
  if (slug === "robo") return (
    <svg {...p} viewBox="0 0 72 72"><path d="M36 6v10" stroke="#8FA3A6" strokeWidth="3" /><circle cx="36" cy="6" r="4" fill="#FF6B4A" /><rect x="12" y="16" width="48" height="40" rx="12" fill="#B8C4C6" /><rect x="6" y="30" width="6" height="14" rx="3" fill="#8FA3A6" /><rect x="60" y="30" width="6" height="14" rx="3" fill="#8FA3A6" /><rect x="18" y="22" width="36" height="22" rx="8" fill="#102A2E" /><circle cx="28" cy="33" r="4.5" fill="#2CC3C8" /><circle cx="44" cy="33" r="4.5" fill="#2CC3C8" /><rect x="26" y="48" width="20" height="4" rx="2" fill="#8FA3A6" /></svg>
  );
  if (slug === "sapo") return (
    <svg {...p} viewBox="0 0 76 64"><ellipse cx="38" cy="40" rx="34" ry="22" fill="#6CCB5F" /><circle cx="22" cy="18" r="13" fill="#6CCB5F" /><circle cx="54" cy="18" r="13" fill="#6CCB5F" /><circle cx="22" cy="18" r="8" fill="#fff" /><circle cx="54" cy="18" r="8" fill="#fff" /><circle cx="23" cy="20" r="4" fill="#102A2E" /><circle cx="53" cy="20" r="4" fill="#102A2E" /><path d="M12 8l16 6 M64 8l-16 6 M24 46q14-8 28 0" stroke="#2F6B28" strokeWidth="3.5" fill="none" strokeLinecap="round" /></svg>
  );
  return (
    <svg {...p} viewBox="0 0 76 72"><circle cx="12" cy="40" r="10" fill="#B07A4F" /><circle cx="64" cy="40" r="10" fill="#B07A4F" /><circle cx="38" cy="40" r="28" fill="#B07A4F" /><ellipse cx="38" cy="46" rx="20" ry="18" fill="#F2CDA0" /><circle cx="30" cy="40" r="4" fill="#102A2E" /><circle cx="46" cy="40" r="4" fill="#102A2E" /><path d="M30 52q8 7 16 0" stroke="#102A2E" strokeWidth="3" fill="none" /><path d="M16 22a22 14 0 0 1 44 0z" fill="#FF6B4A" /><rect x="14" y="19" width="48" height="6" rx="3" fill="#C2410C" /><circle cx="38" cy="6" r="5" fill="#fff" /></svg>
  );
}

export function IconeLoja({ slug, nome = "A", tam = 48 }: { slug: string; nome?: string; tam?: number }) {
  const cor = INICIAIS[slug];
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center overflow-hidden rounded-full font-titulo font-bold text-tinta" style={{ width: tam, height: tam, background: cor ?? FUNDOS[slug] ?? "#FFD873", fontSize: tam * 0.44 }}>
      {cor || !FUNDOS[slug] ? (nome.trim()[0] ?? "A").toUpperCase() : <Desenho slug={slug} tam={tam * 0.8} />}
    </span>
  );
}

export function Avatar({ nome, icone, moldura, tam = 40, className }: { nome: string; icone: string; moldura: string; tam?: number; className?: string }) {
  const anel = tam > 60 ? 5 : 2.5;
  return (
    <span className={clsx("inline-flex shrink-0 rounded-full", className)} style={{ boxShadow: `0 0 0 ${anel}px #fff, 0 0 0 ${anel * 1.8}px ${MOLDURAS[moldura] ?? "#FFC23D"}`, margin: anel * 1.8 }}>
      <IconeLoja slug={icone} nome={nome} tam={tam} />
    </span>
  );
}

export function DesenhoLoja({ slug, tipo, tam }: { slug: string; tipo: string; tam: number }) {
  if (tipo === "icone") return <IconeLoja slug={slug} tam={tam} />;
  if (tipo === "moldura") return <span aria-hidden className="rounded-full" style={{ width: tam, height: tam, border: `${tam * 0.12}px solid ${MOLDURAS[slug] ?? "#C9D6D5"}` }} />;
  return <span className="flex items-center justify-center rounded-full bg-coral-claro text-coral-texto" style={{ width: tam, height: tam }}><Icone nome="ticket" tam={tam * 0.5} /></span>;
}
