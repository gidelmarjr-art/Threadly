"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { PECAS } from "./pecas";

const CenaHero = dynamic(() => import("./CenaHero"), { ssr: false });
const PAUSA = 6500;

export default function Hero() {
  // ordem[0] é o lugar do centro; os demais são os lugares em volta do título.
  const [ordem, setOrdem] = useState(() => PECAS.map((_, i) => i));
  const [quieto, setQuieto] = useState(false);
  const [visivel, setVisivel] = useState(true);
  const [pronto, setPronto] = useState(false);
  const secao = useRef<HTMLElement>(null);

  const trazer = useCallback((peca: number) => {
    setOrdem((o) => {
      const lugar = o.indexOf(peca);
      if (lugar < 1) return o;
      const n = [...o];
      [n[0], n[lugar]] = [n[lugar], n[0]];
      return n;
    });
  }, []);
  const escolher = useCallback((peca: number) => { setQuieto(true); trazer(peca); }, [trazer]);
  const aquietar = useCallback(() => setQuieto(true), []);
  const aprontar = useCallback(() => setPronto(true), []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting));
    if (secao.current) io.observe(secao.current);
    return () => io.disconnect();
  }, []);

  // Troca sozinha até a pessoa mexer em alguma peça.
  useEffect(() => {
    if (!pronto || quieto || !visivel || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => trazer((ordem[0] + 1) % PECAS.length), PAUSA);
    return () => clearTimeout(t);
  }, [ordem, pronto, quieto, visivel, trazer]);

  return (
    <section className="hero" ref={secao} data-pronto={pronto}>
      <header className="topo">
        <a className="marca" href="/">Threadly</a>
      </header>
      <div className="hero-texto">
        <h1>Da linha <em>à rua.</em></h1>
        <p>Streetwear bordado, para girar em 3D antes de escolher.</p>
      </div>
      <div className="hero-cena" aria-hidden="true">
        <CenaHero ordem={ordem} visivel={visivel} aoEscolher={escolher} aoMexer={aquietar} aoCarregar={aprontar} />
      </div>
      <div className="escolha" role="group" aria-label="Peça em destaque">
        {PECAS.map((p, i) => (
          <button key={p.id} type="button" aria-pressed={ordem[0] === i} onClick={() => escolher(i)}>
            {p.nome}
          </button>
        ))}
      </div>
    </section>
  );
}
