"use client";

import { useState } from "react";

const LINKS = [
  { nome: "Coleção", href: "#colecao" },
  { nome: "Medidas", href: "#medidas" },
  { nome: "Trocas", href: "#trocas" },
  { nome: "Dúvidas", href: "#duvidas" },
];

export default function Topo() {
  const [aberto, setAberto] = useState(false);
  return (
    <header className="topo" onKeyDown={(e) => e.key === "Escape" && setAberto(false)}>
      <a className="marca" href="/">Threadly</a>
      <nav id="menu" className="menu" data-aberto={aberto} aria-label="Principal">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setAberto(false)}>{l.nome}</a>
        ))}
      </nav>
      <div className="topo-acoes">
        <a className="botao pequeno" href="#sacola">Sacola</a>
        <button type="button" className="abre-menu" aria-expanded={aberto} aria-controls="menu"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"} onClick={() => setAberto((a) => !a)}>
          <span /><span />
        </button>
      </div>
    </header>
  );
}
