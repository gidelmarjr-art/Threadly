"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Giro } from "./CenaHero";
import { PECAS } from "./pecas";
import Topo from "./Topo";

const CenaHero = dynamic(() => import("./CenaHero"), { ssr: false });
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Hero() {
  const secao = useRef<HTMLElement>(null);
  const fileira = useRef<HTMLDivElement>(null);
  const cartoes = useRef<(HTMLButtonElement | null)[]>([]);
  const giros = useMemo<Giro[]>(() => PECAS.map(() => ({ ang: 0, alvo: 0, ativo: false, perto: false, x: 0, andou: 0 })), []);
  const [visivel, setVisivel] = useState(true);
  const [pronto, setPronto] = useState(false);
  const aprontar = useCallback(() => setPronto(true), []);

  // A fileira é mais larga que a tela e começa centrada no moletom preto.
  useLayout(() => {
    const f = fileira.current;
    if (!f) return;
    const centrar = () => { f.scrollLeft = (f.scrollWidth - f.clientWidth) / 2; };
    centrar();
    let largura = f.clientWidth;
    const ro = new ResizeObserver(() => { if (f.clientWidth !== largura) { largura = f.clientWidth; centrar(); } });
    ro.observe(f);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting));
    if (secao.current) io.observe(secao.current);
    return () => io.disconnect();
  }, []);

  const eventos = (g: Giro) => ({
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === "mouse") g.perto = true; },
    onPointerLeave: () => { g.perto = false; },
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      g.andou = 0;
      if (e.pointerType !== "mouse") return; // no toque, arrastar rola a fileira
      e.currentTarget.setPointerCapture(e.pointerId);
      g.ativo = true; g.x = e.clientX;
    },
    onPointerMove: (e: PointerEvent) => {
      if (!g.ativo) return;
      const dx = e.clientX - g.x;
      g.x = e.clientX; g.andou += Math.abs(dx); g.alvo += dx * 0.012;
    },
    // Ao soltar, a peça termina de frente ou de costas.
    onPointerUp: () => { if (g.ativo) { g.ativo = false; g.alvo = Math.round(g.alvo / Math.PI) * Math.PI; } },
    onPointerCancel: () => { g.ativo = false; g.alvo = Math.round(g.alvo / Math.PI) * Math.PI; },
    // Um clique, toque ou Enter dá meia-volta.
    onClick: () => { if (g.andou < 6) g.alvo = (Math.round(g.alvo / Math.PI) + 1) * Math.PI; g.andou = 0; },
  });

  return (
    <section className="hero" ref={secao} data-pronto={pronto}>
      <Topo />
      <div className="hero-texto">
        <p className="etiqueta"><strong>Drop 01</strong> Streetwear para ver em 3D</p>
        <h1>
          Da linha à rua, <br />
          <span className="bordado">
            bordado
            <svg viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength={1} d="M3 10C48 3 96 2 134 5s58 5 83 1" />
            </svg>
          </span>{" "}
          ponto a ponto.
        </h1>
        <p className="apoio">Moletons, camisetas, calças e jaquetas. Gire cada peça e veja a frente e as costas.</p>
        <a className="botao" href="#colecao">Ver a coleção</a>
      </div>
      <div className="vitrine">
        <div className="fileira" ref={fileira} role="group" aria-label="Peças do drop 01">
          {PECAS.map((p, i) => (
            <button key={p.id} type="button" className={`cartao ${p.porte}`} style={{ backgroundColor: p.fundo, animationDelay: `${450 + Math.abs(i - 2) * 90}ms` }}
              ref={(el) => { cartoes.current[i] = el; }} aria-label={`Girar: ${p.nome}`} {...eventos(giros[i])} />
          ))}
        </div>
        <div className="hero-cena" aria-hidden="true">
          <CenaHero cartoes={cartoes} giros={giros} visivel={visivel} aoCarregar={aprontar} />
        </div>
      </div>
    </section>
  );
}
