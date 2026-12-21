"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { FORMAS, foto, type Peca } from "@/lib/catalogo";

const CenaPalco = dynamic(() => import("./CenaPalco"), { ssr: false });
export type Controle = { rolagem: number; giro: number; vel: number; ativo: boolean };

/** Três telas presas à rolagem: a peça inteira, o bordado da frente e as costas. Dá para girar em qualquer uma. */
export default function Palco({ peca, children }: { peca: Peca; children: ReactNode }) {
  const caixa = useRef<HTMLElement>(null);
  const ctl = useRef<Controle>({ rolagem: 0, giro: 0, vel: 0, ativo: false });
  const x = useRef(0);
  const [tela, setTela] = useState(0), [vista, setVista] = useState(true), [pronta, setPronta] = useState(false);
  const aoCarregar = useCallback(() => setPronta(true), []);
  const f = FORMAS[peca.forma];

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const rolar = () => {
      const r = el.getBoundingClientRect(), v = Math.min(2, Math.max(0, (-r.top / Math.max(r.height - innerHeight, 1)) * 2));
      if (Math.abs(v - ctl.current.rolagem) > 0.002 && !ctl.current.ativo) { ctl.current.giro = Math.round(ctl.current.giro / (Math.PI * 2)) * Math.PI * 2; ctl.current.vel = 0; }
      ctl.current.rolagem = v; setTela(Math.round(v));
    };
    const io = new IntersectionObserver(([e]) => { setVista(e.isIntersecting); document.documentElement.toggleAttribute("data-palco", e.isIntersecting); }); io.observe(el);
    rolar(); addEventListener("scroll", rolar, { passive: true }); addEventListener("resize", rolar);
    return () => { io.disconnect(); document.documentElement.removeAttribute("data-palco"); removeEventListener("scroll", rolar); removeEventListener("resize", rolar); };
  }, []);

  const desce = (e: PointerEvent<HTMLDivElement>) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); ctl.current.ativo = true; ctl.current.vel = 0; x.current = e.clientX; };
  const move = (e: PointerEvent) => { const c = ctl.current; if (!c.ativo) return; const d = (e.clientX - x.current) * 0.011; x.current = e.clientX; c.giro += d; c.vel = c.vel * 0.5 + d * 0.5; };
  const solta = () => { ctl.current.ativo = false; };
  const virar = (s = 1) => { ctl.current.vel = 0; ctl.current.giro = (Math.round(ctl.current.giro / Math.PI) + s) * Math.PI; };
  const teclas = (e: KeyboardEvent) => { if (e.key === "ArrowLeft") virar(-1); else if (e.key === "ArrowRight") virar(1); else return; e.preventDefault(); };

  return (
    <section ref={caixa} className="palco" style={{ background: peca.fundo }}>
      <div className="palco-preso" data-tela={tela}>
        <p className="palavra" aria-hidden="true" style={{ "--letras": peca.apelido.length }}>{[...peca.apelido].map((l, k) => <span key={k}><span style={{ "--i": k }}>{l}</span></span>)}</p>
        <div className="palco-cena" role="img" tabIndex={0} aria-label={`${peca.nome} em 3D. Use as setas para virar.`} onKeyDown={teclas} onPointerDown={desce} onPointerMove={move} onPointerUp={solta} onPointerCancel={solta}>
          <Image className="reserva" data-some={pronta} src={foto(peca)} alt="" width={Math.round(900 * f.razao)} height={900} sizes="70vh" loading="eager" fetchPriority="high" draggable={false} />
          <CenaPalco peca={peca} ctl={ctl} visivel={vista} aoCarregar={aoCarregar} />
        </div>
        <div className="palco-inicio" inert={tela !== 0}>{children}</div>
        <div className="capitulo" data-ativo={tela === 1}><h2>{peca.forma === "calca" ? "Lavagem na medida" : peca.forma === "jaqueta" ? "Frente limpa" : "Bordado no peito"}</h2><p>{f.frente}</p></div>
        <div className="capitulo direita" data-ativo={tela === 2}><h2>{peca.forma === "calca" ? "Flor no bolso" : "Costas bordadas"}</h2><p>{f.costas}</p></div>
        <button type="button" className="virar" onClick={() => virar()}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5" /></svg>Virar a peça
        </button>
      </div>
    </section>
  );
}
