"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FORMAS, PARCELAS, PECAS, PIX, foto, reais } from "@/lib/catalogo";
import { useQuadros } from "@/lib/rolagem";
import Comprar from "./Comprar";

const CenaLancamento = dynamic(() => import("./CenaLancamento"), { ssr: false });
const PECA = PECAS.find((p) => p.arte === "moletom-asfalto")!, F = FORMAS.moletom;

/** Uma peça só, no escuro, em 3D. A rolagem controla a luz, o giro e a hora de comprar. */
export default function Lancamento() {
  const secao = useRef<HTMLElement>(null), avanco = useRef(0);
  const [tela, setTela] = useState(0), [perto, setPerto] = useState(false), [vista, setVista] = useState(false), [pronta, setPronta] = useState(false);
  const aoCarregar = useCallback(() => setPronta(true), []);
  useQuadros(secao, ({ dt, preso, calmo }) => {
    avanco.current = calmo ? 1 : preso + (avanco.current - preso) * Math.exp(-9 * dt);
    setTela(preso < 0.16 ? 0 : preso < 0.42 ? 1 : preso < 0.72 ? 2 : 3);
  });
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { setVista(e.isIntersecting); if (e.isIntersecting) setPerto(true); }, { rootMargin: "60% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={secao} className="lancamento" aria-labelledby="lancamento-titulo">
      <div className="lancamento-palco" data-tela={tela}>
        <h2 id="lancamento-titulo" className="forte"><span>Preto</span> <span>total</span></h2>
        <div className="lancamento-cena" aria-hidden="true">
          <Image data-some={pronta ? "" : undefined} src={foto(PECA)} alt="" width={1018} height={1000} sizes="60vh" />
          {perto && <CenaLancamento peca={PECA} avanco={avanco} visivel={vista} aoCarregar={aoCarregar} />}
        </div>
        <div className="lancamento-fato" data-ativo={tela === 1 ? "" : undefined}><h3 className="forte">Pesado por fora</h3><p>{F.materia} {F.frente}</p></div>
        <div className="lancamento-fato direita" data-ativo={tela === 2 ? "" : undefined}><h3 className="forte">Firme nas costas</h3><p>{F.costas} {F.detalhe}</p></div>
        <div className="lancamento-compra" inert={tela !== 3} data-ativo={tela === 3 ? "" : undefined}>
          <h3>{PECA.nome}, {PECA.tom.toLowerCase()}</h3>
          <p className="preco">{reais(PECA.preco)}</p>
          <p>{PARCELAS}x de {reais(PECA.preco / PARCELAS)} sem juros, ou {reais(PECA.preco * (1 - PIX))} no Pix</p>
          <Comprar peca={PECA} />
          <Link className="sublinhado" href={`/peca/${PECA.id}`}>Girar a peça em 3D</Link>
        </div>
      </div>
    </section>
  );
}
