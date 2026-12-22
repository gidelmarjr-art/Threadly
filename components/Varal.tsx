"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { FORMAS, PECAS, completo, foto } from "@/lib/catalogo";
import { useQuadros } from "@/lib/rolagem";
import { Flecha } from "./Icones";

/** Peça, lugar na corda (0 a 1) e tamanho. As duas últimas só cabem em tela larga. */
const ROUPAS = ([["jaqueta-areia", 0.16, 1], ["calca-giz", 0.385, 1.42], ["moletom-asfalto", 0.62, 1.04], ["camiseta-giz", 0.855, 0.98]] as const).map(([arte, lugar, k]) => ({ peca: PECAS.find((p) => p.arte === arte)!, lugar, k }));

/** Um varal ao vento. As roupas balançam sozinhas, com a rolagem e quando o mouse passa por elas. */
export default function Varal() {
  const secao = useRef<HTMLElement>(null), itens = useRef<(HTMLAnchorElement | null)[]>([]);
  const fisica = useRef(ROUPAS.map(() => ({ g: 0, v: 0 }))), tempo = useRef(0), y = useRef(0);

  useQuadros(secao, (dt, _, calmo) => {
    if (calmo) return;
    tempo.current += dt;
    const t = tempo.current, rolou = Math.max(-60, Math.min(60, scrollY - (y.current || scrollY)));
    y.current = scrollY;
    fisica.current.forEach((f, i) => {
      const rajada = Math.sin(t * 0.9 - i * 0.7) * 0.6 + Math.sin(t * 2.3 - i * 1.1) * 0.4;
      f.v += ((5 + rajada * 9) * 2.2 - f.g * 9 - f.v * 1.5) * dt + rolou * 0.05;
      f.g += f.v * dt;
      const el = itens.current[i];
      if (el) el.style.transform = `rotate(${(-f.g).toFixed(2)}deg) skewX(${(f.v * 0.22).toFixed(2)}deg)`;
    });
  });

  return (
    <section ref={secao} className="varal" aria-labelledby="varal-titulo">
      <svg className="varal-nuvens" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M900 150c8-34 44-52 78-40 18-34 74-40 98-6 34-10 66 10 70 46z" /><path d="M1200 262c5-20 28-32 50-24 14-20 46-22 60-2 22-6 42 8 44 26z" /><path d="M150 330c6-24 34-38 60-28 16-24 56-26 72-2 26-8 50 8 52 30z" />
      </svg>
      <svg className="varal-chao" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true"><path fill="#4c7a3d" d="M0 92C260 20 520 34 800 82s460 40 640-22v140H0Z" /><path fill="#3a6431" d="M0 150c300-60 640-50 900-18s380 20 540-14v82H0Z" /></svg>
      <div className="varal-texto">
        <h2 id="varal-titulo" className="titulo">Leve a sua <em>antes que seque.</em></h2>
        <Link className="botao claro" href="/loja">Ver as {PECAS.length} peças <Flecha /></Link>
      </div>
      <div className="varal-corda">
        <svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 100 100 0" /></svg>
        {ROUPAS.map(({ peca, lugar, k }, i) => (
          <Link key={peca.id} ref={(el) => { itens.current[i] = el; }} href={`/peca/${peca.id}`} aria-label={completo(peca)}
            style={{ left: `${lugar * 100}%`, top: `${2 * lugar * (1 - lugar) * 200}%`, "--k": k, "--razao": FORMAS[peca.forma].razao }}
            onPointerEnter={(e) => { fisica.current[i].v += e.movementX >= 0 ? -46 : 46; }}>
            <Image src={foto(peca)} alt="" width={Math.round(900 * FORMAS[peca.forma].razao)} height={900} sizes="(max-width: 860px) 40vw, 24vw" draggable={false} />
            <i /><i />
          </Link>
        ))}
      </div>
    </section>
  );
}
