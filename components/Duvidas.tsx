"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { DUVIDAS, EMAIL } from "@/lib/catalogo";
import { useEntrada } from "@/lib/rolagem";
import { Mais } from "./Icones";

const ASSUNTOS = [...new Set(DUVIDAS.map(([a]) => a))];

/** Perguntas por assunto, em duas colunas. Cada coluna entra pelo seu lado, e abas e cartões se preenchem de baixo para cima. */
export default function Duvidas() {
  const secao = useRef<HTMLElement>(null), abas = useRef<(HTMLButtonElement | null)[]>([]);
  const [aba, setAba] = useState(0);
  useEntrada(secao);

  const tecla = (e: KeyboardEvent) => {
    const n = ASSUNTOS.length, vai = { ArrowRight: (aba + 1) % n, ArrowLeft: (aba + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (vai === undefined) return;
    e.preventDefault();
    setAba(vai);
    abas.current[vai]?.focus();
  };
  return (
    <section ref={secao} id="duvidas" className="duvidas" aria-labelledby="duvidas-titulo">
      <h2 id="duvidas-titulo" className="forte"><span className="corte"><span>Precisa de ajuda?</span></span></h2>
      <div className="duvidas-abas" role="tablist" aria-labelledby="duvidas-titulo" onKeyDown={tecla}>
        {ASSUNTOS.map((a, i) => (
          <button key={a} ref={(el) => { abas.current[i] = el; }} type="button" role="tab" id={`aba-${i}`} aria-controls={`painel-${i}`} aria-selected={i === aba} tabIndex={i === aba ? 0 : -1} onClick={() => setAba(i)}><span>{a}</span></button>
        ))}
      </div>
      {ASSUNTOS.map((a, i) => {
        const l = DUVIDAS.filter(([x]) => x === a), meio = Math.ceil(l.length / 2);
        return (
          <div key={a} className="duvidas-painel" role="tabpanel" id={`painel-${i}`} aria-labelledby={`aba-${i}`} hidden={i !== aba}>
            {[l.slice(0, meio), l.slice(meio)].map((coluna, lado) => (
              <div key={lado}>
                {coluna.map(([, p, r], k) => (
                  <details key={p} style={{ "--i": k }} open={!lado && !k}><summary><span>{p}</span><Mais /></summary><p>{r}</p></details>
                ))}
              </div>
            ))}
          </div>
        );
      })}
      <p className="duvidas-contato">Não achou a sua? Escreva para <a href={`mailto:${EMAIL}?subject=D%C3%BAvida%20sobre%20a%20Threadly`}>{EMAIL}</a></p>
    </section>
  );
}
