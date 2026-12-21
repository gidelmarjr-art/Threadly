"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FAVORITOS, FORMAS, foto, reais } from "@/lib/catalogo";

const CenaFavoritos = dynamic(() => import("./CenaFavoritos"), { ssr: false });
const N = FAVORITOS.length;
export type Trilho = { pos: number; alvo: number; arrastando: boolean };

export default function Favoritos() {
  const secao = useRef<HTMLElement>(null);
  const trilho = useRef<Trilho>({ pos: 0, alvo: 0, arrastando: false });
  const toque = useRef<{ x: number; y: number; de: number; id: number; t: number } | null>(null);
  const [volta, setVolta] = useState(0); // cresce sem parar; o resto da divisão é a peça
  const [perto, setPerto] = useState(false), [vista, setVista] = useState(false), [pronta, setPronta] = useState(false);
  const aoCarregar = useCallback(() => setPronta(true), []);
  const i = ((volta % N) + N) % N, p = FAVORITOS[i];

  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const chega = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPerto(true); chega.disconnect(); } }, { rootMargin: "700px" });
    const ve = new IntersectionObserver(([e]) => setVista(e.isIntersecting));
    chega.observe(el); ve.observe(el);
    return () => { chega.disconnect(); ve.disconnect(); };
  }, []);

  const ir = useCallback((v: number) => { trilho.current.alvo = v; setVolta(v); }, []);
  const teclas = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") ir(volta + 1); else if (e.key === "ArrowLeft") ir(volta - 1); else return;
    e.preventDefault();
  };
  const desce = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    toque.current = { x: e.clientX, y: e.clientY, de: trilho.current.alvo, id: e.pointerId, t: e.timeStamp };
    trilho.current.arrastando = true;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const t = toque.current;
    if (t) trilho.current.alvo = t.de - ((e.clientX - t.x) / Math.min(e.currentTarget.clientWidth, 900)) * 1.6;
  };
  const solta = (e: PointerEvent<HTMLDivElement>) => {
    const t = toque.current;
    if (!t) return;
    toque.current = null; trilho.current.arrastando = false;
    const dx = e.clientX - t.x, vel = Math.abs(dx) / Math.max(e.timeStamp - t.t, 1);
    if (e.type === "pointercancel") return ir(t.de);
    if (Math.abs(dx) < 6) { // toque nas peças do lado
      const r = e.currentTarget.getBoundingClientRect(), lugar = (e.clientX - r.left) / r.width;
      return ir(t.de + (lugar > 0.72 ? 1 : lugar < 0.28 ? -1 : 0));
    }
    const v = Math.round(trilho.current.alvo);
    ir(v === t.de && vel > 0.35 ? t.de - Math.sign(dx) : v);
  };

  return (
    <section id="favoritos" ref={secao} className="favoritos" style={{ background: p.fundo }} aria-roledescription="carrossel" aria-labelledby="favoritos-titulo" onKeyDown={teclas}>
      <h2 id="favoritos-titulo">Os favoritos da casa</h2>
      <p className="palavra" key={p.id} aria-hidden="true" style={{ "--letras": p.apelido.length }}>
        {[...p.apelido].map((l, k) => <span key={k}><span style={{ "--i": k }}>{l}</span></span>)}
      </p>
      <div className="favoritos-cena" onPointerDown={desce} onPointerMove={move} onPointerUp={solta} onPointerCancel={solta}>
        <Image className="reserva" data-some={pronta} src={foto(p)} alt="" width={Math.round(900 * FORMAS[p.forma].razao)} height={900} sizes="50vh" draggable={false} />
        {perto && <CenaFavoritos trilho={trilho} visivel={vista} aoCarregar={aoCarregar} />}
      </div>
      <div className="favoritos-pe">
        <button type="button" className="seta-botao" aria-label="Peça anterior" onClick={() => ir(volta - 1)}><Flecha volta /></button>
        <div className="favoritos-info" aria-live="polite">
          <h3 key={p.id}>{p.nome}</h3>
          <p>{p.tom}, {reais(p.preco)}</p>
          <Link className="botao" href={`/peca/${p.id}`}>Ver de perto</Link>
        </div>
        <button type="button" className="seta-botao" aria-label="Próxima peça" onClick={() => ir(volta + 1)}><Flecha /></button>
      </div>
      <span className="passo" aria-hidden="true"><span style={{ width: `${100 / N}%`, transform: `translateX(${i * 100}%)` }} /></span>
    </section>
  );
}

export const Flecha = ({ volta }: { volta?: boolean }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={volta ? { transform: "scaleX(-1)" } : undefined}><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
);
