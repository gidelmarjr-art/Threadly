"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type KeyboardEvent } from "react";
import { FORMAS, PARCELAS, PIX, completo, foto, irmas, reais } from "@/lib/catalogo";
import { useQuadros, useRoda } from "@/lib/rolagem";
import Comprar from "./Comprar";
import { Flecha } from "./Icones";

const MOLETONS = irmas("moletom"), N = MOLETONS.length, PASSO = 15;

/** Os oito moletons em uma parede curva, vista por dentro. O do centro é o que está à venda logo abaixo. */
export default function Curva() {
  const secao = useRef<HTMLElement>(null), faixa = useRef<HTMLDivElement>(null);
  const itens = useRef<(HTMLButtonElement | null)[]>([]);
  const { sel, mover, ir, distancia, passo, eventos, largura, arrastou } = useRoda(N, 1);
  const p = MOLETONS[sel];

  useQuadros(secao, (dt, _, calmo) => {
    const el = faixa.current;
    if (!el) return;
    const cw = itens.current[0]?.offsetWidth ?? 200, raio = cw * 4.1;
    largura.current = cw * 1.07;
    passo(dt, calmo);
    // Entra girando com a rolagem e assenta quando chega ao meio da tela.
    const r = el.getBoundingClientRect(), entrada = calmo ? 0 : Math.max(0, (r.top + r.height / 2 - innerHeight * 0.55) / innerHeight) * 2.2;
    itens.current.forEach((b, i) => {
      if (!b) return;
      let o = distancia(i) + entrada;
      if (o >= N / 2) o -= N;
      const g = (o * PASSO * Math.PI) / 180;
      b.style.transform = `translate3d(${(Math.sin(g) * raio).toFixed(1)}px,0,${(raio - Math.cos(g) * raio).toFixed(1)}px) rotateY(${(-o * PASSO).toFixed(2)}deg)`;
      b.style.opacity = String(Math.min(1, (N / 2 - Math.abs(o)) * 3));
    });
  });
  const teclas = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); mover(d); itens.current[(sel + d + N) % N]?.focus({ preventScroll: true }); }
  };

  return (
    <section ref={secao} className="curva" aria-labelledby="curva-titulo">
      <h2 id="curva-titulo" className="titulo">Oito moletons, <em>uma escolha.</em></h2>
      <div ref={faixa} className="curva-faixa" role="group" aria-label="Escolha o moletom" onKeyDown={teclas} {...eventos}>
        {MOLETONS.map((x, i) => (
          <button key={x.id} ref={(el) => { itens.current[i] = el; }} type="button" tabIndex={i === sel ? 0 : -1} aria-pressed={i === sel} aria-label={completo(x)} style={{ background: x.fundo }} onClick={() => { if (!arrastou.current) ir(i); }}>
            <Image src={foto(x)} alt="" width={Math.round(900 * FORMAS.moletom.razao)} height={900} sizes="(max-width: 860px) 60vw, 26vw" draggable={false} />
          </button>
        ))}
      </div>
      <div className="curva-compra">
        <div className="curva-nome">
          <button type="button" className="redondo cinza" aria-label="Moletom anterior" onClick={() => mover(-1)}><Flecha volta /></button>
          <button type="button" className="redondo cinza" aria-label="Próximo moletom" onClick={() => mover(1)}><Flecha /></button>
          <div key={p.id} aria-live="polite"><h3>{p.nome}</h3><p>{p.tom}</p></div>
        </div>
        <div>
          <p className="preco">{reais(p.preco)}</p>
          <p>{PARCELAS}x de {reais(p.preco / PARCELAS)} sem juros, ou <strong>{reais(p.preco * (1 - PIX))} no Pix</strong></p>
          <Link className="sublinhado" href={`/peca/${p.id}`}>Girar em 3D</Link>
        </div>
        <Comprar key={p.id} peca={p} />
      </div>
    </section>
  );
}
