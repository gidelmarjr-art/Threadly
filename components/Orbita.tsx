"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { FORMAS, LISTA_MARCAS, MARCAS, PECAS, completo, foto, reais } from "@/lib/catalogo";
import { limita, macio, mistura, useQuadros, useRoda } from "@/lib/rolagem";
import { Flecha, Logo } from "./Icones";

const ARTES = ["moletom-noite", "camiseta-asfalto", "jaqueta-asfalto", "moletom-terra", "camiseta-giz", "calca-anil", "moletom-vinho", "jaqueta-indigo", "camiseta-noite", "moletom-giz", "calca-asfalto", "moletom-mato"];
const PECAS_ORBITA = ARTES.map((a) => PECAS.find((p) => p.arte === a)!);
const N = PECAS_ORBITA.length, ABERTURA = 13; // graus entre as cartas do leque
const RAIO = 440; // raio da fita no desenho
const TRACOS = Array.from({ length: 120 }, (_, i) => i);

/** As peças giram soltas dentro de uma fita métrica. Com a rolagem, a fita desce e vira o arco onde elas se alinham. */
export default function Orbita() {
  const secao = useRef<HTMLElement>(null), palco = useRef<HTMLDivElement>(null), fita = useRef<SVGSVGElement>(null);
  const cartas = useRef<(HTMLLIElement | null)[]>([]);
  const { pos, sel, mover, ir, distancia, passo, eventos, largura, arrastou } = useRoda(N, 0);
  const p = PECAS_ORBITA[sel];

  useQuadros(secao, (dt, rolado, calmo) => {
    const tela = palco.current;
    if (!tela) return;
    const l = tela.clientWidth, a = tela.clientHeight, cw = Math.min(236, a * 0.25, l * 0.46), ch = cw * 1.28;
    const raio = cw * 4.7, topo = a * (l < 700 ? 0.43 : 0.46), montado = macio(limita((rolado - 0.3) / 0.42));
    largura.current = cw * 1.06;
    passo(dt, calmo);
    tela.dataset.montada = rolado > 0.68 ? "sim" : "nao";
    tela.style.setProperty("--vista", limita((rolado - 0.5) / 0.16).toFixed(3));
    tela.style.setProperty("--cw", `${cw}px`);

    cartas.current.forEach((li, i) => {
      if (!li) return;
      const o = distancia(i), g = (o * ABERTURA * Math.PI) / 180, e = macio(limita((rolado - 0.28 - (i % 5) * 0.018) / 0.38));
      // Solta: cada carta tem a sua órbita, a sua profundidade e gira sobre si mesma.
      const volta = (i / N) * Math.PI * 2 + rolado * 3.6, r = Math.min(l, a * 1.25) * (0.2 + (i % 3) * 0.12);
      const x = mistura(Math.cos(volta) * r, Math.sin(g) * raio, e);
      const y = mistura(Math.sin(volta) * r * 0.8, topo - a / 2 + raio - Math.cos(g) * raio, e);
      const z = mistura(-520 + ((i * 7) % 5) * 170, 0, e);
      const ry = mistura(i * 74 + rolado * 620, 720, e), rz = mistura((i % 2 ? -1 : 1) * 16, o * ABERTURA, e);
      li.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(1)}deg) scale(${mistura(l < 700 ? 0.62 : 1, 1, e).toFixed(3)})`;
      li.style.opacity = String(mistura(1, limita(5 - Math.abs(o)), e));
      li.style.zIndex = String(Math.round(20 - Math.abs(o)));
    });
    // A mesma fita: começa como um círculo no centro e termina como o chão do leque.
    const solta = Math.min(l * 0.47, a * 0.4), chao = raio - ch / 2 - 34;
    const rFita = mistura(solta, chao, montado), cy = mistura(0, topo - a / 2 + raio, montado);
    if (fita.current) fita.current.style.transform = `translate(-50%,-50%) translateY(${cy.toFixed(1)}px) scale(${(rFita / RAIO).toFixed(4)}) rotate(${(-rolado * 150 - pos.current * ABERTURA).toFixed(2)}deg)`;
  });

  return (
    <section ref={secao} className="orbita" aria-labelledby="orbita-titulo">
      <div ref={palco} className="orbita-palco" {...eventos}>
        <svg ref={fita} className="orbita-fita" viewBox="-500 -500 1000 1000" aria-hidden="true">
          <circle r={RAIO} />
          {TRACOS.map((i) => <path key={i} d={`M0 ${-RAIO - 21}v${i % 10 ? (i % 5 ? 9 : 15) : 42}`} transform={`rotate(${i * 3})`} />)}
          {TRACOS.filter((i) => i % 10 === 0).map((i) => <text key={i} transform={`rotate(${i * 3 + 1.1})`} y={-RAIO + 16}>{i || 120}</text>)}
        </svg>
        <h2 id="orbita-titulo" className="titulo">Todas as <em>marcas.</em></h2>
        <ul className="orbita-cartas" aria-label="Peças de todas as marcas">
          {PECAS_ORBITA.map((x, i) => (
            <li key={x.id} ref={(el) => { cartas.current[i] = el; }}>
              <Link href={`/peca/${x.id}`} draggable={false} tabIndex={i === sel ? 0 : -1} aria-label={`${completo(x)}, ${reais(x.preco)}`} style={{ background: x.fundo }}
                onClick={(e) => { if (arrastou.current || (i !== sel && e.detail)) { e.preventDefault(); if (!arrastou.current) ir(i); } }}>
                <Image src={foto(x)} alt="" width={Math.round(900 * FORMAS[x.forma].razao)} height={900} sizes="240px" draggable={false} />
              </Link>
              <span className="verso" style={{ background: x.fundo }} aria-hidden="true"><Logo /></span>
            </li>
          ))}
        </ul>
        <div className="orbita-painel">
          <button type="button" className="redondo escuro" aria-label="Peça anterior" onClick={() => mover(-1)}><Flecha volta /></button>
          <div key={p.id} className="orbita-legenda" aria-live="polite">
            <p>{p.nome}</p>
            <p>{p.tom}, {reais(p.preco)}</p>
          </div>
          <button type="button" className="redondo" aria-label="Próxima peça" onClick={() => mover(1)}><Flecha /></button>
        </div>
        <nav className="orbita-marcas" aria-label="Ver por marca">{LISTA_MARCAS.map((m) => <Link key={m} href={`/loja?marca=${m}`}>{MARCAS[m].nome}</Link>)}</nav>
      </div>
    </section>
  );
}
