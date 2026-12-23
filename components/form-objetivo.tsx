"use client";

import { useState } from "react";

import { Enviar, Escolha, Fichas, Formulario, type Opcao } from "@/components/cliente";
import { salvarObjetivo } from "@/lib/acoes/conta";

const OPCOES: Opcao[] = [
  { valor: "vestibular", titulo: "Vestibular e ENEM", desc: "Entrar na faculdade", icone: "lapis", tom: "sol" },
  { valor: "concurso", titulo: "Concursos públicos", desc: "Passar em uma prova de concurso", icone: "predio", tom: "roxo" },
  { valor: "faculdade", titulo: "Graduação", desc: "Ir bem nas matérias da faculdade", icone: "formatura", tom: "agua" },
  { valor: "livre", titulo: "Aprender algo novo", desc: "Estudar no meu ritmo, sem prova", icone: "sol", tom: "coral" },
];
const PROVAS = ["ENEM", "Fuvest", "Unicamp", "Outra"];

export function FormObjetivo({ objetivo, prova }: { objetivo: string | null; prova: string | null }) {
  const [obj, setObj] = useState(objetivo ?? "vestibular");
  const conhecida = PROVAS.includes(prova ?? "ENEM");
  const [escolhida, setEscolhida] = useState(conhecida ? (prova ?? "ENEM") : "Outra");
  return (
    <Formulario passagem="tela" acao={salvarObjetivo} className="mt-5 flex flex-1 flex-col gap-4">
      <Escolha nome="objetivo" rotulo="Objetivo" opcoes={OPCOES} inicial={obj} onChange={setObj} />
      {obj === "vestibular" && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-texto">Qual prova você vai fazer?</h2>
          <Fichas nome="prova" rotulo="Prova" opcoes={PROVAS.map((p) => ({ valor: p, titulo: p }))} inicial={[escolhida]} onChange={(v) => setEscolhida(v[0])} />
          {escolhida === "Outra" && <input className="campo" name="outraProva" aria-label="Nome da prova" placeholder="Nome da prova" maxLength={60} defaultValue={conhecida ? "" : (prova ?? "")} />}
        </div>
      )}
      <div className="mt-auto flex flex-col pt-4"><Enviar>Continuar</Enviar></div>
    </Formulario>
  );
}
