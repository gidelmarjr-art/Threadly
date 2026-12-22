"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { FORMAS, LISTA_FORMAS, irmas, reais } from "@/lib/catalogo";
import { useEntrada } from "@/lib/rolagem";
import { Flecha } from "./Icones";

const FOCO = { moletom: "55% 42%", camiseta: "50% 42%", calca: "49% 88%", jaqueta: "50% 45%" };

/** Quatro fotos lado a lado. A que recebe o mouse ou o foco abre espaço entre as outras. */
export default function Categorias() {
  const secao = useRef<HTMLElement>(null), [ativa, setAtiva] = useState(0);
  useEntrada(secao);
  return (
    <section ref={secao} className="categorias" aria-labelledby="categorias-titulo">
      <h2 id="categorias-titulo" className="forte">Vista por partes</h2>
      <ul>
        {LISTA_FORMAS.map((f, i) => {
          const l = irmas(f), menor = Math.min(...l.map((p) => p.preco));
          return (
            <li key={f} data-ativa={i === ativa ? "" : undefined} style={{ "--i": i }} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAtiva(i); }}>
              <Link href={`/loja?peca=${f}`} onFocus={() => setAtiva(i)}>
                <Image src={`/campanha/rua-${f}.webp`} alt="" fill sizes="(max-width: 860px) 50vw, 46vw" style={{ objectPosition: FOCO[f] }} />
                <span className="categoria-nome"><strong className="forte">{FORMAS[f].plural}</strong><span>{l.length} peças a partir de {reais(menor)}</span></span>
                <span className="redondo"><Flecha /></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
