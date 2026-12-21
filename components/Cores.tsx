"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FORMAS, PARCELAS, PIX, completo, foto, irmas, reais } from "@/lib/catalogo";
import Comprar from "./Comprar";

const CORES = irmas("moletom");

export default function Cores() {
  const [i, setI] = useState(2);
  const p = CORES[i];
  return (
    <section className="painel cores" style={{ background: p.fundo }}>
      <div className="cores-palco">
        <h2>Oito moletons, <br />uma escolha</h2>
        <Image key={p.id} className="cores-foto" src={foto(p)} alt={completo(p)} width={Math.round(900 * FORMAS.moletom.razao)} height={900} sizes="(max-width: 860px) 80vw, 45vw" />
        <fieldset className="amostras">
          <legend className="so-leitor">Moletom</legend>
          {CORES.map((c, k) => (
            <label key={c.id} title={completo(c)}><input type="radio" name="cor-moletom" checked={k === i} onChange={() => setI(k)} aria-label={completo(c)} /><Image src={foto(c)} alt="" width={56} height={60} /></label>
          ))}
        </fieldset>
      </div>
      <div className="cores-dados">
        <h3>{p.nome}</h3>
        <p>{p.tom}. {FORMAS.moletom.frase}</p>
        <p className="preco">{reais(p.preco)}</p>
        <p>{PARCELAS}x de {reais(p.preco / PARCELAS)} sem juros, ou <strong>{reais(p.preco * (1 - PIX))} no Pix</strong></p>
        <Comprar key={p.id} peca={p} />
        <Link className="sublinhado" href={`/peca/${p.id}`}>Girar em 3D</Link>
      </div>
    </section>
  );
}
