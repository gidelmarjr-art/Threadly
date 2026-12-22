"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { FORMAS, PECAS, foto, reais, type Peca } from "@/lib/catalogo";

const LINHAS = ["As marcas da rua,", "na mesma arara"];
type Figura = { id: number; letra: string; x: number; y: number; abaixo: boolean; peca: Peca; sai: boolean };
/** Pula de cinco em cinco para letras vizinhas nunca soltarem a mesma forma na mesma cor. */
const pecaDa = (linha: number, i: number) => PECAS[((linha * 17 + i) * 5 + 4) % PECAS.length];

/** Cada letra do título solta uma peça da loja ao passar o mouse ou tocar. */
export default function Titulo() {
  const caixa = useRef<HTMLHeadingElement>(null), conta = useRef(0), some = useRef(0), mexeu = useRef(false);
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
    mexeu.current = true; clearTimeout(some.current);
    soltar(el);
    if (e.pointerType !== "mouse") some.current = window.setTimeout(guardar, 1800);
  };
  const sai = (e: PointerEvent) => { if (e.pointerType === "mouse") guardar(); };

  // Uma vez, depois da entrada, duas letras se mostram sozinhas para contar que o título é vivo.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let passo = 0, relogio = 0;
    const roda = () => {
      if (mexeu.current) return; // quem já mexeu manda no título
      if (scrollY > 200) return guardar();
      if (document.documentElement.dataset.abertura) { relogio = window.setTimeout(roda, 300); return; }
      const letra = ["0-3", "0-13"][passo++], el = letra && caixa.current?.querySelector<HTMLElement>(`[data-letra="${letra}"]`);
      if (!el) return guardar();
      soltar(el);
      relogio = window.setTimeout(roda, 1300);
    };
    relogio = window.setTimeout(roda, 1500);
    return () => { clearTimeout(relogio); clearTimeout(some.current); };
  }, [guardar, soltar]);

  return (
    <h1 ref={caixa} onPointerOver={passa} onPointerLeave={sai}>
      <span className="so-leitor">{LINHAS.join(" ")}</span>
      {LINHAS.map((texto, linha) => (
        <span key={texto} className={linha ? "linha bloco" : "linha"} style={{ "--d": `${linha * 110}ms` }} aria-hidden="true">
          <span>{[...texto].map((l, i) => l === " " ? " " : <span key={i} data-letra={`${linha}-${i}`} data-ativa={ativa === `${linha}-${i}` ? "" : undefined}>{l}</span>)}</span>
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
