"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FORMAS, LISTA_FORMAS, foto, irmas, type Forma } from "@/lib/catalogo";

const FUNDO: Record<Forma, string> = { moletom: "#e07a62", camiseta: "#8fb0d6", calca: "#e9b63b", jaqueta: "#9bb58a" };

export default function Escolha() {
  const [f, setF] = useState<Forma>("moletom");
  const pecas = irmas(f).slice(0, 4);
  return (
    <section className="painel escolha" style={{ background: FUNDO[f] }}>
      <div>
        <h2>Comece por uma peça</h2>
        <fieldset>
          <legend className="so-leitor">Tipo de peça</legend>
          {LISTA_FORMAS.map((x) => <label key={x}><input type="radio" name="forma" checked={f === x} onChange={() => setF(x)} />{FORMAS[x].plural}</label>)}
        </fieldset>
        <p>{FORMAS[f].frase}</p>
        <Link className="botao" href={`/loja?peca=${f}`}>Ver {FORMAS[f].plural.toLowerCase()}</Link>
      </div>
      <ul key={f} data-quantas={pecas.length}>
        {pecas.map((p, i) => <li key={p.id} style={{ "--i": i }}><Link href={`/peca/${p.id}`} aria-label={p.nome}><Image src={foto(p)} alt="" width={Math.round(900 * FORMAS[f].razao)} height={900} sizes="(max-width: 860px) 45vw, 25vw" /></Link></li>)}
      </ul>
    </section>
  );
}
