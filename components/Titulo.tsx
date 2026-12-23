"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type PointerEvent } from "react";
import { FORMAS, PECAS, foto, reais, type Peca } from "@/lib/catalogo";

const LINHAS = ["As marcas da rua,", "na mesma arara"];
/** A palavra com o risco: a linha e a letra em que começa. */
const RISCO = [1, 9];
type Figura = { id: number; letra: string; x: number; y: number; abaixo: boolean; peca: Peca; sai: boolean };
/** Pula de cinco em cinco para letras vizinhas nunca soltarem a mesma forma na mesma cor. */
const pecaDa = (linha: number, i: number) => PECAS[((linha * 17 + i) * 5 + 4) % PECAS.length];

/** Cada letra do título solta uma peça da loja ao passar o mouse ou tocar. */
export default function Titulo() {
  const caixa = useRef<HTMLHeadingElement>(null), conta = useRef(0), some = useRef(0);
  const [figuras, setFiguras] = useState<Figura[]>([]);
  const ativa = figuras.find((f) => !f.sai)?.letra;

  const guardar = useCallback(() => {
    setFiguras((l) => l.map((f) => ({ ...f, sai: true })));
    const ate = conta.current;
    setTimeout(() => setFiguras((l) => l.filter((f) => !f.sai || f.id > ate)), 170);
  }, []);
  const soltar = useCallback((el: HTMLElement) => {
    const h1 = caixa.current;
    if (!h1) return;
    const [linha, i] = el.dataset.letra!.split("-").map(Number), r = el.getBoundingClientRect(), base = h1.getBoundingClientRect();
    const meia = 112, x = Math.max(meia, Math.min(document.documentElement.clientWidth - meia, r.left + r.width / 2));
    guardar();
    const nova: Figura = { id: ++conta.current, letra: el.dataset.letra!, x: x - base.left, y: r.top + r.height / 2 - base.top, abaixo: linha === 1, peca: pecaDa(linha, i), sai: false };
    setFiguras((l) => [...l, nova]);
  }, [guardar]);

  const passa = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-letra]");
    if (!el || el.dataset.letra === ativa) return;
    clearTimeout(some.current);
    soltar(el);
    if (e.pointerType !== "mouse") some.current = window.setTimeout(guardar, 1800);
  };
  const sai = (e: PointerEvent) => { if (e.pointerType === "mouse") guardar(); };

  const letras = (texto: string, linha: number, de: number, ate: number) => [...texto].slice(de, ate).map((l, k) => {
    const id = `${linha}-${de + k}`;
    return l === " " ? " " : <span key={id} data-letra={id} data-ativa={ativa === id ? "" : undefined}>{l}</span>;
  });

  return (
    <h1 ref={caixa} onPointerOver={passa} onPointerLeave={sai}>
      <span className="so-leitor">{LINHAS.join(" ")}</span>
      {LINHAS.map((texto, linha) => (
        <span key={texto} className="linha" style={{ "--d": `${linha * 110}ms` }} aria-hidden="true">
          <span>
            {letras(texto, linha, 0, linha === RISCO[0] ? RISCO[1] : texto.length)}
            {linha === RISCO[0] && <span className="risco">{letras(texto, linha, RISCO[1], texto.length)}<svg viewBox="0 0 220 14" preserveAspectRatio="none"><path pathLength={1} d="M3 11C48 4 104 2 217 5" /></svg></span>}
          </span>
        </span>
      ))}
      {figuras.map((f) => (
        <span key={f.id} className="figura" data-abaixo={f.abaixo ? "" : undefined} data-sai={f.sai ? "" : undefined} style={{ left: f.x, top: f.y, "--giro": `${(f.id % 2 ? -1 : 1) * 6}deg` }} aria-hidden="true">
          <Image src={foto(f.peca)} alt="" width={Math.round(900 * FORMAS[f.peca.forma].razao)} height={900} sizes="200px" loading="eager" />
          <span>{f.peca.nome} <b>{reais(f.peca.preco)}</b></span>
        </span>
      ))}
    </h1>
  );
}
