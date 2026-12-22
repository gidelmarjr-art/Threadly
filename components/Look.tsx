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
  { foto: "look1", alt: "Jaqueta jeans escura com calça jeans clara", pontos: [{ peca: acha("jaqueta-indigo"), x: 50, y: 33 }, { peca: acha("calca-anil"), x: 45, y: 71 }] },
  { foto: "look2", alt: "Jaqueta jeans areia com calça jeans preta", pontos: [{ peca: acha("jaqueta-areia"), x: 50, y: 33 }, { peca: acha("calca-asfalto"), x: 55, y: 71 }] },
];

/** Dois looks completos. Cada ponto da foto abre a peça que está ali. */
export default function Look() {
  const secao = useRef<HTMLElement>(null), fotos = useRef<(HTMLDivElement | null)[]>([]);
  const [aberto, setAberto] = useState<string | null>(LOOKS[0].pontos[0].peca.id);
  useQuadros(secao, ({ calmo }) => {
    const r = secao.current!.getBoundingClientRect(), v = calmo ? 0 : (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    fotos.current.forEach((el, i) => { if (el) el.style.transform = `translate3d(0,${(v * (i ? -7 : 7)).toFixed(2)}%,0) scale(1.16)`; });
  });
  return (
    <section ref={secao} className="look" aria-labelledby="look-titulo" onKeyDown={(e) => { if (e.key === "Escape") setAberto(null); }}>
      <div className="look-topo"><h2 id="look-titulo" className="forte">Jeans com jeans</h2><p>Toque nos pontos para ver cada peça do look.</p></div>
      <div className="look-fotos">
        {LOOKS.map((l, i) => (
          <div key={l.foto} className="look-quadro">
            <div ref={(el) => { fotos.current[i] = el; }} className="look-foto">
              <Image src={`/campanha/${l.foto}.webp`} alt={l.alt} fill sizes="(max-width: 860px) 100vw, 50vw" />
              {l.pontos.map(({ peca: p, x, y }) => {
                const on = aberto === p.id;
                return (
                  <div key={p.id} className="ponto" style={{ left: `${x}%`, top: `${y}%` }} data-aberto={on ? "" : undefined}>
                    <button type="button" aria-expanded={on} aria-label={`Ver ${completo(p)}`} onClick={() => setAberto(on ? null : p.id)}><Mais /></button>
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
