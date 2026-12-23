"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FORMAS, PECAS, completo, foto, reais, type Peca } from "@/lib/catalogo";

const CenaFileira = dynamic(() => import("./CenaFileira"), { ssr: false });

/** Onde cada cartão está neste quadro, em pixels. A cena 3D lê daqui. */
export type Quadro = { x: number; y: number; l: number; a: number; visivel: boolean; perto: boolean };
type Item = { peca: Peca } | { peca?: undefined; rua: string; nome: string; link: string };
const daPeca = (arte: string): Item => ({ peca: PECAS.find((p) => p.arte === arte)! });
const daRua = (rua: string, nome: string, link: string): Item => ({ rua, nome, link });
/** Foto de rua e peça em 3D se alternam: a foto é larga e alta, a peça é menor. O primeiro item começa no centro. */
export const ITENS: Item[] = [
  daRua("adidas", "adidas", "/loja?marca=adidas"), daPeca("moletom-asfalto"), daRua("vans", "Vans", "/loja?marca=vans"), daPeca("calca-giz"),
  daRua("levis", "Levi’s", "/loja?marca=levis"), daPeca("camiseta-giz"), daRua("nike", "Nike", "/loja?marca=nike"), daPeca("moletom-mato"),
  daRua("puma", "Puma", "/loja?marca=puma"), daPeca("calca-anil"), daRua("jaqueta", "Jaquetas", "/loja?peca=jaqueta"), daPeca("jaqueta-indigo"),
];
/** Largura do cartão dividida pela altura dele, e altura dele como fração da faixa. */
const proporcao = (i: number) => (ITENS[i].peca ? 0.92 : 1.25);
const escala = (i: number) => (ITENS[i].peca ? 0.74 : i % 4 ? 0.9 : 1);
/** Altura da peça como fração da altura do cartão. */
export const altura = (p: Peca) => Math.min(0.84, (0.84 * 0.92) / FORMAS[p.forma].razao);

const ESPACO = 20, VELOCIDADE = 30; // px por segundo
const limita = (v: number) => Math.min(1, Math.max(0, v));
const sobe = (t: number) => 1 - (1 - t) ** 4;
const abre = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const resto = (a: number, b: number) => ((a % b) + b) % b;

/**
 * Os cartões são revelados da esquerda para a direita e viram uma esteira sem fim.
 * A esteira para com o mouse em cima, no foco do teclado e no botão de pausa, e aceita arrasto com inércia.
 */
export default function Fileira() {
  const lista = useRef<HTMLUListElement>(null);
  const itens = useRef<(HTMLLIElement | null)[]>([]);
  const rotulo = useRef<HTMLSpanElement>(null);
  const [vendo, setVendo] = useState<number | null>(null);
  const quadros = useMemo<Quadro[]>(() => ITENS.map(() => ({ x: 0, y: 0, l: 1, a: 1, visivel: false, perto: false })), []);
  const desenhar = useRef<((t: number) => void) | null>(null);
  const [aberta, setAberta] = useState(false);
  const [tresD, setTresD] = useState(false);
  const [pausada, setPausada] = useState(false);
  const pausa = useRef(false);
  pausa.current = pausada;
  const aoCarregar = useCallback(() => setTresD(true), []);

  useEffect(() => {
    const ul = lista.current;
    if (!ul) return;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calmo) setPausada(true);
    let larg = 0, alt = 0, total = 0, base: number[] = [], larguras: number[] = [];
    let desloc = 0, vel = 0, antes = 0, t = calmo ? 9 : 0, quadro = 0, vista = true, foiAberta = false, pousando = false;
    let sobre = false, foco = false, arrasto: { id: number; x: number; t: number } | null = null, andou = 0;

    const medir = () => {
      larg = ul.clientWidth; alt = ul.clientHeight;
      larguras = ITENS.map((_, i) => alt * escala(i) * proporcao(i));
      let x = 0; base = larguras.map((l) => { const a = x; x += l + ESPACO; return a; }); total = x;
    };
    const passo = (agora: number) => {
      const dt = Math.min((agora - (antes || agora)) / 1000, foiAberta ? 0.05 : 0.12); antes = agora;
      // Com a abertura na tela, a esteira espera parada, já no lugar onde as peças vão pousar.
      const abertura = document.documentElement.dataset.abertura;
      if (abertura === "aberta" || abertura === "saindo") pousando = true; else t = pousando ? 9 : t + dt;
      if (t > 1.6 && !foiAberta) { foiAberta = true; setAberta(true); }
      if (foiAberta && !arrasto) {
        const alvo = pausa.current || sobre || foco ? 0 : -VELOCIDADE;
        vel += (alvo - vel) * (1 - Math.exp(-(Math.abs(vel) > 60 ? 3 : 5) * dt));
        desloc += vel * dt;
      }
      const margem = Math.max(larguras[0], (total - larg) / 2), centro = larg / 2 - larguras[0] / 2;
      // Na entrada, cada cartão é revelado da esquerda para a direita, na ordem em que aparece na tela.
      const fim = base.map((b) => resto(b + centro + desloc + margem, total) - margem);
      fim.forEach((x, i) => {
        const li = itens.current[i], q = quadros[i];
        if (!li) return;
        let y = 0;
        if (!foiAberta || pousando) {
          const e = pousando ? 9 : t, atraso = 0.1 + limita((x + larguras[i] / 2) / larg) * 0.6;
          y = (1 - sobe(limita((e - atraso) / 0.7))) * 70;
          li.style.setProperty("--corte", `${((1 - abre(limita((e - atraso - 0.12) / 0.75))) * 100).toFixed(2)}%`);
        }
        li.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
        q.x = x; q.y = y + alt * (1 - escala(i)); q.l = larguras[i]; q.a = alt * escala(i); q.visivel = x > -larguras[i] - 40 && x < larg + 40;
      });
      const r = rotulo.current, dono = r && quadros[Number(r.dataset.item)];
      if (r && dono) r.style.transform = `translate3d(${(dono.x + 12).toFixed(2)}px,0,0)`;
      ul.dataset.pronta = "";
      desenhar.current?.(agora);
      quadro = vista ? requestAnimationFrame(passo) : 0;
    };
    const ligar = () => { if (!quadro) { antes = 0; quadro = requestAnimationFrame(passo); } };

    const desce = (e: PointerEvent) => { if (e.button || !foiAberta) return; arrasto = { id: e.pointerId, x: e.clientX, t: e.timeStamp }; andou = 0; vel = 0; };
    const move = (e: PointerEvent) => {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      const dx = e.clientX - arrasto.x, dt = Math.max(e.timeStamp - arrasto.t, 1) / 1000;
      andou += Math.abs(dx); desloc += dx;
      vel = vel * 0.6 + Math.max(-2600, Math.min(2600, dx / dt)) * 0.4;
      arrasto.x = e.clientX; arrasto.t = e.timeStamp;
    };
    const solta = (e: PointerEvent) => { if (arrasto?.id === e.pointerId) { if (e.timeStamp - arrasto.t > 90) vel = 0; arrasto = null; } };
    const clique = (e: MouseEvent) => { if (andou > 6 && e.detail) { e.preventDefault(); e.stopPropagation(); } };
    const entra = (e: PointerEvent) => { if (e.pointerType === "mouse") sobre = true; };
    const sai = () => { sobre = false; };
    const focou = (e: FocusEvent) => {
      if (!(e.target as HTMLElement).matches(":focus-visible")) return;
      foco = true;
      const i = itens.current.findIndex((li) => li?.contains(e.target as Node));
      if (i >= 0) { desloc += larg / 2 - larguras[i] / 2 - quadros[i].x; vel = 0; }
    };
    const desfocou = () => { foco = false; };

    medir();
    const ro = new ResizeObserver(medir); ro.observe(ul);
    const io = new IntersectionObserver(([e]) => { vista = e.isIntersecting; if (vista) ligar(); }); io.observe(ul);
    ul.addEventListener("pointerdown", desce); addEventListener("pointermove", move); addEventListener("pointerup", solta); addEventListener("pointercancel", solta);
    ul.addEventListener("click", clique, true); ul.addEventListener("pointerenter", entra); ul.addEventListener("pointerleave", sai);
    ul.addEventListener("focusin", focou); ul.addEventListener("focusout", desfocou);
    ligar();
    return () => {
      cancelAnimationFrame(quadro); ro.disconnect(); io.disconnect();
      ul.removeEventListener("pointerdown", desce); removeEventListener("pointermove", move); removeEventListener("pointerup", solta); removeEventListener("pointercancel", solta);
      ul.removeEventListener("click", clique, true); ul.removeEventListener("pointerenter", entra); ul.removeEventListener("pointerleave", sai);
      ul.removeEventListener("focusin", focou); ul.removeEventListener("focusout", desfocou);
    };
  }, [quadros]);

  return (
    <div className="vitrine" data-3d={aberta && tresD ? "" : undefined}>
      <ul ref={lista} className="esteira" aria-label="Peças em destaque" data-aberta={aberta ? "" : undefined}>
        {ITENS.map((it, i) => {
          const p = it.peca;
          return (
            <li key={p ? p.id : it.rua} ref={(el) => { itens.current[i] = el; }} style={{ "--razao": proporcao(i), "--escala": escala(i) }}>
              <Link href={p ? `/peca/${p.id}` : it.link} aria-label={p ? `${completo(p)}, ${reais(p.preco)}` : `Ver ${it.nome}`} draggable={false}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") { quadros[i].perto = true; setVendo(i); } }} onPointerLeave={() => { quadros[i].perto = false; setVendo(null); }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setVendo(i); }} onBlur={() => setVendo(null)}>
                {p ? (
                  <span className="cartao" data-peca={p.id} style={{ background: p.fundo }}>
                    <Image src={foto(p)} alt="" width={Math.round(900 * FORMAS[p.forma].razao)} height={900} sizes="30vh" loading="eager" draggable={false} style={{ height: `${altura(p) * 100}%` }} />
                  </span>
                ) : (
                  <span className="cartao"><Image src={`/campanha/hero-${it.rua}.webp`} alt="" fill sizes="(max-width: 860px) 360px, 30vw" loading="eager" fetchPriority={i ? "auto" : "high"} draggable={false} /></span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      {aberta && <div className="esteira-3d" aria-hidden="true"><CenaFileira quadros={quadros} desenhar={desenhar} aoCarregar={aoCarregar} /></div>}
      {vendo !== null && (
        <span ref={rotulo} className="rotulo" data-item={vendo} style={{ transform: `translate3d(${quadros[vendo].x + 12}px,0,0)` }} aria-hidden="true">
          {ITENS[vendo].peca ? <>{ITENS[vendo].peca.nome} <b>{reais(ITENS[vendo].peca.preco)}</b></> : `Ver ${ITENS[vendo].nome}`}
        </span>
      )}
      <button type="button" className="pausa" data-visivel={aberta} aria-label={pausada ? "Retomar a esteira" : "Pausar a esteira"} onClick={() => setPausada((v) => !v)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{pausada ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}</svg>
      </button>
    </div>
  );
}
