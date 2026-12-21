"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FORMAS, PECAS, foto, reais } from "@/lib/catalogo";

const CenaFileira = dynamic(() => import("./CenaFileira"), { ssr: false });

/** Onde cada cartão está neste quadro, em pixels. A cena 3D lê daqui. */
export type Quadro = { x: number; y: number; l: number; a: number; giro: number; visivel: boolean; perto: boolean };
export const DESTAQUES = PECAS.slice(0, 10);
const LARGO = new Set([1, 4, 6, 9]);
export const proporcao = (i: number) => (LARGO.has(i) ? 1 : 0.8);
/** Altura da peça como fração da altura do cartão. */
export const altura = (i: number) => Math.min(0.86, (0.84 * proporcao(i)) / FORMAS[DESTAQUES[i].forma].razao);

const ESPACO = 16, LEGENDA = 48, VELOCIDADE = 30; // px por segundo
const N = DESTAQUES.length;
const limita = (v: number) => Math.min(1, Math.max(0, v));
const sobe = (t: number) => 1 - (1 - t) ** 4;
const abre = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const resto = (a: number, b: number) => ((a % b) + b) % b;

/**
 * Os cartões sobem empilhados em leque, abrem para os lados e viram uma esteira sem fim.
 * A esteira para com o mouse em cima, no foco do teclado e no botão de pausa, e aceita arrasto com inércia.
 */
export default function Fileira() {
  const lista = useRef<HTMLUListElement>(null);
  const itens = useRef<(HTMLLIElement | null)[]>([]);
  const quadros = useMemo<Quadro[]>(() => DESTAQUES.map(() => ({ x: 0, y: 0, l: 1, a: 1, giro: 0, visivel: false, perto: false })), []);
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
    let desloc = 0, vel = 0, antes = 0, t = calmo ? 9 : 0, quadro = 0, vista = true, foiAberta = false;
    let sobre = false, foco = false, arrasto: { id: number; x: number; t: number } | null = null, andou = 0;

    const medir = () => {
      larg = ul.clientWidth; alt = ul.clientHeight - LEGENDA;
      larguras = DESTAQUES.map((_, i) => alt * proporcao(i));
      let x = 0; base = larguras.map((l) => { const a = x; x += l + ESPACO; return a; }); total = x;
    };
    const passo = (agora: number) => {
      const dt = Math.min((agora - (antes || agora)) / 1000, foiAberta ? 0.05 : 0.12); antes = agora; t += dt;
      const abrindo = abre(limita((t - 1.2) / 0.95));
      if (abrindo === 1 && !foiAberta) { foiAberta = true; setAberta(true); }
      if (foiAberta && !arrasto) {
        const alvo = pausa.current || sobre || foco ? 0 : -VELOCIDADE;
        vel += (alvo - vel) * (1 - Math.exp(-(Math.abs(vel) > 60 ? 3 : 5) * dt));
        desloc += vel * dt;
      }
      const margem = Math.max(larguras[0], (total - larg) / 2), centro = larg / 2 - larguras[0] / 2;
      // O primeiro cartão começa no centro; os outros se espalham para os dois lados.
      const fim = base.map((b) => resto(b + centro + desloc + margem, total) - margem);
      const ordem = fim.map((x, i) => [x + larguras[i] / 2, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
      const meio = ordem.indexOf(0);
      ordem.forEach((i, lugar) => {
        const k = lugar - meio, m = Math.abs(k), li = itens.current[i], q = quadros[i];
        if (!li) return;
        let x = fim[i], y = 0, giro = 0;
        if (!foiAberta) {
          const p = sobe(limita((t - 0.35 - m * 0.075) / 0.85)), leque = Math.max(-3.4, Math.min(3.4, k));
          const xl = larg / 2 - larguras[i] / 2 + leque * alt * 0.13;
          x = xl + (fim[i] - xl) * abrindo;
          y = (1 - p) * (alt + LEGENDA + 60) + (m * m * alt * 0.008 + (m ? 6 : 0)) * (1 - abrindo);
          giro = leque * 4.2 * p * (1 - abrindo);
          li.style.zIndex = String(20 - m);
        }
        li.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${giro.toFixed(3)}deg)`;
        q.x = x; q.y = y; q.l = larguras[i]; q.a = alt; q.giro = giro; q.visivel = x > -larguras[i] - 40 && x < larg + 40;
      });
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
        {DESTAQUES.map((p, i) => (
          <li key={p.id} ref={(el) => { itens.current[i] = el; }} style={{ "--razao": proporcao(i) }}>
            <Link href={`/peca/${p.id}`} draggable={false}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") quadros[i].perto = true; }} onPointerLeave={() => { quadros[i].perto = false; }}>
              <span className="cartao" style={{ background: p.fundo }}>
                <Image src={foto(p)} alt="" width={Math.round(900 * FORMAS[p.forma].razao)} height={900} sizes="40vh" loading="eager" fetchPriority={i ? "auto" : "high"} draggable={false} style={{ height: `${altura(i) * 100}%` }} />
              </span>
              <span className="legenda"><span>{p.nome}</span><span>{reais(p.preco)}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      {aberta && <div className="esteira-3d" aria-hidden="true"><CenaFileira quadros={quadros} desenhar={desenhar} aoCarregar={aoCarregar} /></div>}
      <span className="borda" aria-hidden="true" /><span className="borda direita" aria-hidden="true" />
      <button type="button" className="pausa" data-visivel={aberta} aria-label={pausada ? "Retomar a esteira" : "Pausar a esteira"} onClick={() => setPausada((v) => !v)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{pausada ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}</svg>
      </button>
    </div>
  );
}
