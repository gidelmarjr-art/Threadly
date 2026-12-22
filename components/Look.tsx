"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { FORMAS, PECAS, completo, foto, reais } from "@/lib/catalogo";
import { useQuadros } from "@/lib/rolagem";
import { Flecha, Mais } from "./Icones";

const acha = (arte: string) => PECAS.find((p) => p.arte === arte)!;
/** Foto do look e, para cada peça, o ponto dela em % da foto. */
const LOOKS = [
  { foto: "rua-look1", alt: "Casal na rua, os dois de jaqueta jeans larga", pontos: [{ peca: acha("jaqueta-indigo"), x: 80, y: 42 }, { peca: acha("calca-asfalto"), x: 77, y: 87 }] },
  { foto: "rua-look2", alt: "Homem de jaqueta e calça jeans em uma rua coberta de folhas", pontos: [{ peca: acha("jaqueta-indigo"), x: 58, y: 38 }, { peca: acha("calca-anil"), x: 50, y: 72 }] },
];

/** Dois looks fotografados na rua. Cada ponto abre a peça da loja mais parecida com a da foto. */
export default function Look() {
  const secao = useRef<HTMLElement>(null), fotos = useRef<(HTMLDivElement | null)[]>([]);
  const [aberto, setAberto] = useState<string | null>("0-0");
  useQuadros(secao, ({ calmo }) => {
    const r = secao.current!.getBoundingClientRect(), v = calmo ? 0 : (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    fotos.current.forEach((el, i) => { if (el) el.style.transform = `translate3d(0,${(Math.max(-1, Math.min(1, v)) * (i ? -3.8 : 3.8)).toFixed(2)}%,0) scale(1.08)`; });
  });
  return (
    <section ref={secao} className="look" aria-labelledby="look-titulo" onKeyDown={(e) => { if (e.key === "Escape") setAberto(null); }}>
      <div className="look-topo"><h2 id="look-titulo" className="forte">Jeans na rua</h2><p>Toque nos pontos para ver a peça parecida da loja.</p></div>
      <div className="look-fotos">
        {LOOKS.map((l, i) => (
          <div key={l.foto} className="look-quadro">
            <div ref={(el) => { fotos.current[i] = el; }} className="look-foto">
              <Image src={`/campanha/${l.foto}.webp`} alt={l.alt} fill sizes="(max-width: 860px) 100vw, 50vw" />
              {l.pontos.map(({ peca: p, x, y }, k) => {
                const id = `${i}-${k}`, on = aberto === id;
                return (
                  <div key={p.id} className={`ponto${x > 55 ? " direita" : ""}${y > 80 ? " acima" : ""}`} style={{ left: `${x}%`, top: `${y}%` }} data-aberto={on ? "" : undefined}>
                    <button type="button" aria-expanded={on} aria-label={`Ver peça parecida: ${completo(p)}`} onClick={() => setAberto(on ? null : id)}><Mais /></button>
                    {on && (
                      <Link href={`/peca/${p.id}`} className="ponto-cartao">
                        <Image src={foto(p)} alt="" width={Math.round(1000 * FORMAS[p.forma].razao)} height={1000} sizes="80px" />
                        <span><strong>{p.nome}</strong>{p.tom}<b>{reais(p.preco)}</b></span><Flecha />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
