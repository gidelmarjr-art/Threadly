"use client";

import { useRef } from "react";
import type { Peca } from "@/lib/catalogo";
import CartaoPeca from "./CartaoPeca";
import { Flecha } from "./Favoritos";

export default function Trilho({ titulo, pecas }: { titulo: string; pecas: Peca[] }) {
  const lista = useRef<HTMLUListElement>(null);
  const rolar = (s: number) => lista.current?.scrollBy({ left: s * lista.current.clientWidth * 0.7, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section className="secao trilho">
      <div className="titulo-lado">
        <h2>{titulo}</h2>
        <div className="setas">
          <button type="button" className="seta-botao" aria-label="Voltar peças" onClick={() => rolar(-1)}><Flecha volta /></button>
          <button type="button" className="seta-botao" aria-label="Avançar peças" onClick={() => rolar(1)}><Flecha /></button>
        </div>
      </div>
      <ul ref={lista}>{pecas.map((p) => <li key={p.id}><CartaoPeca peca={p} /></li>)}</ul>
    </section>
  );
}
