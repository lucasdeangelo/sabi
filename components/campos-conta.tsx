"use client";

import clsx from "clsx";
import { useState } from "react";

import { Senha } from "@/components/cliente";
import { forcaDaSenha } from "@/lib/domain/senha";

export function CampoNascimento() {
  const [v, setV] = useState("");
  return (
    <input className="campo" name="nascimento" inputMode="numeric" autoComplete="bday" placeholder="dd/mm/aaaa" required maxLength={10} value={v}
      onChange={(e) => {
        const d = e.target.value.replace(/\D/g, "").slice(0, 8);
        setV([d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/"));
      }} />
  );
}

export function SenhaComForca() {
  const [v, setV] = useState("");
  const f = forcaDaSenha(v);
  const cor = ["", "bg-coral", "bg-sol", "bg-verde-vivo"][f.nivel];
  return (
    <>
      <Senha autoComplete="new-password" placeholder="Mínimo de 8 caracteres" onChange={setV} />
      <span className="flex min-h-5 items-center gap-2.5" aria-live="polite">
        <span aria-hidden className="flex flex-1 gap-1">{[1, 2, 3].map((n) => <span key={n} className={clsx("h-1.5 flex-1 rounded-full", n <= f.nivel ? cor : "bg-trilho")} />)}</span>
        {f.texto && <span className="text-[13px] font-semibold text-texto">{f.texto}</span>}
      </span>
    </>
  );
}
