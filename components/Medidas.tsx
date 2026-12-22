"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MEDIDAS, PECAS, foto, FORMAS } from "@/lib/catalogo";

type Parte = keyof typeof MEDIDAS;
const PASSOS: Record<Parte, string[]> = {
  cima: ["Passe a fita em volta do peito, na parte mais larga.", "Deixe a fita reta e justa, sem apertar.", "Se ficar entre dois tamanhos, escolha o maior."],
  baixo: ["Passe a fita na cintura, onde a calça costuma ficar.", "Solte o ar e deixe um dedo de folga.", "Se ficar entre dois tamanhos, escolha o maior."],
};

export default function Medidas() {
  const [parte, setParte] = useState<Parte>("cima");
  const [cm, setCm] = useState<Record<Parte, number>>({ cima: MEDIDAS.cima.inicio, baixo: MEDIDAS.baixo.inicio });
  const m = MEDIDAS[parte], v = cm[parte], lista: readonly { t: string; ate: number; peca: number; comp: number }[] = m.tamanhos;
  const k = lista.findIndex((x) => v <= x.ate), tam = lista[k];
  const quantas = PECAS.filter((p) => FORMAS[p.forma].tamanhos.includes(tam.t) && !p.esgotados.includes(tam.t)).length;
  const peca = PECAS.find((x) => x.arte === (parte === "cima" ? "moletom-noite" : "calca-anil"))!;
  return (
    <section id="medidas" className="medidas">
      <div>
        <h2 className="titulo">Descubra <em>o seu tamanho.</em></h2>
        <ol>{PASSOS[parte].map((x) => <li key={x}>{x}</li>)}</ol>
      </div>
      <div className="medidor">
        <fieldset className="alterna">
          <legend className="so-leitor">Tipo de peça</legend>
          {(Object.keys(MEDIDAS) as Parte[]).map((x) => <label key={x}><input type="radio" name="parte" checked={parte === x} onChange={() => setParte(x)} />{MEDIDAS[x].nome}</label>)}
        </fieldset>
        <div className="medidor-palco">
          <Image src={foto(peca)} alt="" width={Math.round(900 * FORMAS[peca.forma].razao)} height={900} sizes="300px" style={{ transform: `scale(${0.82 + (k / (lista.length - 1)) * 0.18})` }} />
          <p aria-live="polite"><span>Seu tamanho</span><strong key={tam.t}>{tam.t}</strong></p>
        </div>
        <label className="medidor-rotulo" htmlFor="medida"><span>{m.ponto}</span><output htmlFor="medida">{v} cm</output></label>
        <input id="medida" className="regua" type="range" min={m.min} max={m.max} value={v} onChange={(e) => setCm({ ...cm, [parte]: +e.target.value })} aria-valuetext={`${v} centímetros, tamanho ${tam.t}`} style={{ "--v": `${((v - m.min) / (m.max - m.min)) * 100}%` }} />
        <div className="medidor-pe">
          <p>No {tam.t}, a peça mede {tam.peca} cm de {m.ponto.toLowerCase()} e {tam.comp} cm de comprimento.</p>
          <Link className="botao" href={`/loja?tamanho=${tam.t}`}>Ver {quantas} {quantas === 1 ? "peça" : "peças"} no {tam.t}</Link>
        </div>
      </div>
    </section>
  );
}
