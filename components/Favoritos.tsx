"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FAVORITOS, FORMAS, completo, foto, reais } from "@/lib/catalogo";
import { Virar } from "./Icones";

const CenaArara = dynamic(() => import("./CenaArara"), { ssr: false });
const N = FAVORITOS.length;
/** x, giro e balanço de cada cabide neste quadro, em pixels e radianos. A cena 3D lê daqui. */
export type Cabide = { x: number; v: number; balanco: number; vb: number; frente: number; solta: number; costas: number };
export type Medida = { largura: number; altura: number; peca: number };
/** distância da barra ao topo da peça */
export const GANCHO = 46, BARRA = 26;

const amacia = (de: number, para: number, k: number, dt: number) => para + (de - para) * Math.exp(-k * dt);

export default function Favoritos() {
  const palco = useRef<HTMLDivElement>(null);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);
  const cabides = useMemo<Cabide[]>(() => FAVORITOS.map(() => ({ x: 0, v: 0, balanco: 0, vb: 0, frente: 0, solta: 0, costas: 0 })), []);
  const medida = useRef<Medida>({ largura: 1, altura: 1, peca: 1 });
  const desenhar = useRef<((t: number) => void) | null>(null);
  const [ativa, setAtiva] = useState(4), [solta, setSolta] = useState(false);
  const [perto, setPerto] = useState(false), [pronta, setPronta] = useState(false);
  const estado = useRef({ ativa: 4, solta: false, mexeu: false });
  estado.current.ativa = ativa; estado.current.solta = solta;
  const arrasto = useRef<{ i: number; id: number; x: number; y: number; dx: number; alvo: number; andou: number } | null>(null);
  const aoCarregar = useCallback(() => setPronta(true), []);
  const p = FAVORITOS[ativa];

  const escolher = useCallback((i: number) => { setAtiva(((i % N) + N) % N); setSolta(false); }, []);

  // A arara é uma simulação em uma dimensão: cada cabide tem mola, empurra o vizinho e balança com a freada.
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quadro = 0, antes = 0, vista = false, parada = 0, primeiro = true;
    const m = medida.current;
    const medir = () => {
      m.largura = el.clientWidth; m.altura = el.clientHeight;
      m.peca = Math.min(m.altura - BARRA - GANCHO - 40, m.largura * 0.86, 430);
    };
    const passo = (agora: number) => {
      const dt = Math.min((agora - (antes || agora)) / 1000, 1 / 30); antes = agora;
      const { ativa: a, solta: s } = estado.current, g = arrasto.current;
      if (!estado.current.mexeu && !calmo && !document.hidden) { parada += dt; if (parada > 3.4) { parada = 0; setAtiva((v) => (v + 1) % N); } }
      const lado = Math.min(Math.max((m.largura - m.peca * 1.75) / (N - 1), m.peca * 0.19), m.peca * 0.3);
      const meia = (i: number) => {
        const cheia = (m.peca * FORMAS[FAVORITOS[i].forma].razao) / 2 + lado * 0.12;
        return lado / 2 + (cheia - lado / 2) * cabides[i].frente + m.peca * 0.16 * cabides[i].solta;
      };
      const raios = cabides.map((_, i) => meia(i)), total = raios.reduce((x, r) => x + r * 2, 0);
      let x = -total / 2; const casa = raios.map((r) => { const c = x + r; x += r * 2; return c; });
      // Se a arara não cabe na tela, ela corre para manter a peça escolhida no meio.
      const sobra = Math.max(0, (total - m.largura) / 2 + 24), corre = Math.max(-sobra, Math.min(sobra, -casa[a]));
      cabides.forEach((c, i) => {
        const alvo = casa[i] + corre, xa = c.x;
        c.frente = calmo ? +(i === a) : amacia(c.frente, i === a ? 1 : 0, 9, dt);
        c.solta = calmo ? +(i === a && s) : amacia(c.solta, i === a && s ? 1 : 0, 7, dt);
        c.costas = calmo ? +(i === a && s) : amacia(c.costas, i === a && s ? 1 : 0, 5, dt);
        if (primeiro || calmo) { c.x = alvo; c.v = 0; return; }
        if (g?.i === i && g.andou > 6) c.x = amacia(c.x, g.alvo, 30, dt);
        else { c.v += ((alvo - c.x) * 120 - c.v * 17) * dt; c.x += c.v * dt; }
        if (dt) { const v = (c.x - xa) / dt; if (g?.i === i) c.v = v; }
      });
      if (g && g.andou > 6 && !calmo) { // quem é arrastado empurra os vizinhos
        for (let i = g.i + 1; i < N; i++) cabides[i].x = Math.max(cabides[i].x, cabides[i - 1].x + (raios[i] + raios[i - 1]) * 0.94);
        for (let i = g.i - 1; i >= 0; i--) cabides[i].x = Math.min(cabides[i].x, cabides[i + 1].x - (raios[i] + raios[i + 1]) * 0.94);
      }
      cabides.forEach((c, i) => {
        if (!primeiro && !calmo && dt) {
          c.vb += (-c.balanco * 70 - c.vb * 4.2 - Math.max(-1400, Math.min(1400, c.v)) * 0.012) * dt;
          c.balanco = Math.max(-0.3, Math.min(0.3, c.balanco + c.vb * dt));
        }
        const b = botoes.current[i], r = raios[i];
        if (b) {
          b.style.width = `${Math.max(r * 2, 44)}px`;
          b.style.transform = `translate3d(${(m.largura / 2 + c.x - Math.max(r, 22)).toFixed(1)}px,0,0)`;
          b.style.zIndex = i === a ? "2" : "1";
        }
      });
      primeiro = false;
      desenhar.current?.(agora);
      quadro = vista ? requestAnimationFrame(passo) : 0;
    };
    medir();
    const ro = new ResizeObserver(() => { medir(); primeiro = true; }); ro.observe(el);
    const chega = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPerto(true); chega.disconnect(); } }, { rootMargin: "700px" });
    const ve = new IntersectionObserver(([e]) => { vista = e.isIntersecting; if (vista && !quadro) { antes = 0; quadro = requestAnimationFrame(passo); } });
    chega.observe(el); ve.observe(el);
    return () => { cancelAnimationFrame(quadro); ro.disconnect(); chega.disconnect(); ve.disconnect(); };
  }, [cabides]);

  const desce = (i: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    estado.current.mexeu = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    arrasto.current = { i, id: e.pointerId, x: e.clientX, y: e.clientY, dx: cabides[i].x - e.clientX, alvo: cabides[i].x, andou: 0 };
  };
  const move = (e: PointerEvent) => {
    const g = arrasto.current;
    if (!g || g.id !== e.pointerId) return;
    g.andou = Math.max(g.andou, Math.abs(e.clientX - g.x)); g.alvo = e.clientX + g.dx;
  };
  const andou = useRef(0);
  const larga = (e: PointerEvent) => {
    const g = arrasto.current;
    if (!g) return;
    andou.current = g.andou; arrasto.current = null;
    // No toque, arrastar para o lado também passa de peça.
    if (e.type === "pointerup" && e.pointerType !== "mouse" && g.andou > 40) escolher(estado.current.ativa + (e.clientX < g.x ? 1 : -1));
  };
  const clica = (i: number) => () => {
    estado.current.mexeu = true;
    if (andou.current > 6) { andou.current = 0; return; }
    if (i === ativa) setSolta((v) => !v); else escolher(i);
  };
  const teclas = (e: KeyboardEvent) => {
    const vai = { ArrowRight: ativa + 1, ArrowLeft: ativa - 1, Home: 0, End: N - 1 }[e.key];
    if (e.key === "Escape") setSolta(false);
    if (vai === undefined) return;
    e.preventDefault(); estado.current.mexeu = true;
    const i = (vai + N) % N; escolher(i); botoes.current[i]?.focus({ preventScroll: true });
  };

  return (
    <section id="favoritos" className="favoritos" aria-labelledby="favoritos-titulo">
      <h2 id="favoritos-titulo" className="titulo">Os favoritos <em>da casa.</em></h2>
      <div ref={palco} className="arara" role="group" aria-label="Arara com dez peças" data-pronta={pronta} onKeyDown={teclas} onFocus={() => { estado.current.mexeu = true; }}>
        {FAVORITOS.map((x, i) => (
          <button key={x.id} ref={(el) => { botoes.current[i] = el; }} type="button" tabIndex={i === ativa ? 0 : -1} data-ativa={i === ativa} data-solta={i === ativa && solta}
            aria-label={`${completo(x)}, ${reais(x.preco)}. ${i === ativa ? (solta ? "Pendurar de novo" : "Ver as costas") : "Virar para a frente"}`} aria-pressed={i === ativa}
            onPointerEnter={(e) => { if (e.pointerType === "mouse" && !arrasto.current && !solta && i !== ativa) { estado.current.mexeu = true; escolher(i); } }}
            onPointerDown={desce(i)} onPointerMove={move} onPointerUp={larga} onPointerCancel={larga} onClick={clica(i)}>
            {!pronta && <Image src={foto(x)} alt="" width={Math.round(900 * FORMAS[x.forma].razao)} height={900} sizes="30vw" draggable={false} />}
            <span className="etiqueta">{reais(x.preco)}</span>
          </button>
        ))}
        {perto && <div className="arara-3d" aria-hidden="true"><CenaArara cabides={cabides} medida={medida} desenhar={desenhar} aoCarregar={aoCarregar} /></div>}
      </div>
      <div className="arara-pe">
        <div className="pontos" aria-hidden="true">{FAVORITOS.map((x, i) => <i key={x.id} data-ativa={i === ativa} />)}</div>
        <div key={p.id} className="arara-info" aria-live={estado.current.mexeu ? "polite" : "off"}><h3>{p.nome}</h3><p>{p.tom}. {FORMAS[p.forma].frase}</p></div>
        <div className="arara-acoes">
          <button type="button" className="botao claro" onClick={() => { estado.current.mexeu = true; setSolta((v) => !v); }}><Virar />{solta ? "Pendurar" : "Ver as costas"}</button>
          <Link className="botao" href={`/peca/${p.id}`}>Ver a peça</Link>
        </div>
      </div>
    </section>
  );
}
