"use client";

import { useState } from "react";
import { DUVIDAS, EMAIL } from "@/lib/catalogo";
import { Seta } from "./Icones";

const TEMAS = ["Todas", ...new Set(DUVIDAS.map((d) => d[0]))];

export default function Duvidas() {
  const [tema, setTema] = useState("Todas");
  return (
    <section id="duvidas" className="painel duvidas">
      <div>
        <h2>Suas dúvidas, <br />respondidas</h2>
        <p>Não achou a sua? Escreva para <a href={`mailto:${EMAIL}?subject=D%C3%BAvida%20sobre%20a%20Threadly`}>{EMAIL}</a>.</p>
      </div>
      <div>
        <div className="temas" role="group" aria-label="Filtrar por assunto">
          {TEMAS.map((t) => <button key={t} type="button" aria-pressed={tema === t} onClick={() => setTema(t)}>{t}</button>)}
        </div>
        {DUVIDAS.map(([t, p, r]) => <details key={p} hidden={tema !== "Todas" && tema !== t}><summary>{p}<Seta /></summary><p>{r}</p></details>)}
      </div>
    </section>
  );
}
