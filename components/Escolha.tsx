"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FORMAS, LISTA_MARCAS, MARCAS, PECAS, completo, foto, type Marca } from "@/lib/catalogo";

export default function Escolha() {
  const [m, setM] = useState<Marca>("nike");
  const todas = PECAS.filter((p) => p.marca === m), pecas = todas.slice(0, 4);
  return (
    <section className="painel escolha" style={{ background: MARCAS[m].fundo }}>
      <div>
        <h2>Escolha pela marca</h2>
        <fieldset>
          <legend className="so-leitor">Marca</legend>
          {LISTA_MARCAS.map((x) => <label key={x}><input type="radio" name="marca" checked={m === x} onChange={() => setM(x)} />{MARCAS[x].nome}</label>)}
        </fieldset>
        <Link className="botao" href={`/loja?marca=${m}`}>Ver {todas.length} peças {MARCAS[m].nome}</Link>
      </div>
      <ul key={m} data-quantas={pecas.length}>
        {pecas.map((p, i) => <li key={p.id} style={{ "--i": i }}><Link href={`/peca/${p.id}`} aria-label={completo(p)}><Image src={foto(p)} alt="" width={Math.round(900 * FORMAS[p.forma].razao)} height={900} sizes="(max-width: 860px) 45vw, 25vw" /></Link></li>)}
      </ul>
    </section>
  );
}
