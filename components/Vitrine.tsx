"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FAVORITOS, FORMAS, FRETE_GRATIS, PARCELAS, PECAS, completo, costas, foto, reais, type Peca } from "@/lib/catalogo";
import { useEntrada } from "@/lib/rolagem";
import { Flecha, Mais } from "./Icones";
import { useSacola } from "./Sacola";

const ABAS: { nome: string; pecas: Peca[]; ver: string }[] = [
  { nome: "Favoritos da casa", pecas: FAVORITOS, ver: "/loja" },
  { nome: "Até R$ 200", pecas: PECAS.filter((p) => p.preco <= 200), ver: "/loja?preco=ate-200" },
  { nome: "Com frete grátis", pecas: PECAS.filter((p) => p.preco >= FRETE_GRATIS), ver: "/loja?preco=mais-350" },
  { nome: "Só jeans", pecas: PECAS.filter((p) => p.marca === "levis"), ver: "/loja?marca=levis" },
];

function Cartao({ p, i }: { p: Peca; i: number }) {
  const { por } = useSacola();
  const [aberto, setAberto] = useState(false);
  const f = FORMAS[p.forma], l = Math.round(1000 * f.razao);
  return (
    <li className="venda" style={{ "--i": Math.min(i, 5), "--cor": p.fundo }} data-aberto={aberto ? "" : undefined} onKeyDown={(e) => { if (e.key === "Escape") setAberto(false); }}>
      <div className="venda-foto">
        <Link href={`/peca/${p.id}`} aria-label={`${completo(p)}, ${reais(p.preco)}`} draggable={false}>
          <Image src={foto(p)} alt="" width={l} height={1000} sizes="(max-width: 700px) 62vw, 24vw" draggable={false} />
          <Image className="venda-costas" src={costas(p)} alt="" width={l} height={1000} sizes="(max-width: 700px) 62vw, 24vw" draggable={false} />
        </Link>
        <div className="venda-tamanhos" role="group" aria-label={`Colocar ${completo(p)} na sacola`}>
          {f.tamanhos.map((t) => <button key={t} type="button" disabled={p.esgotados.includes(t)} aria-label={p.esgotados.includes(t) ? `Tamanho ${t}, esgotado` : `Colocar o tamanho ${t} na sacola`} onClick={() => { por(p.id, t); setAberto(false); }}>{t}</button>)}
        </div>
        <button type="button" className="venda-mais" aria-expanded={aberto} aria-label={`${aberto ? "Fechar" : "Escolher"} tamanho de ${completo(p)}`} onClick={() => setAberto((v) => !v)}><Mais /></button>
      </div>
      <h3>{p.nome}</h3>
      <p>{p.tom}</p>
      <p className="venda-preco">{reais(p.preco)} <span>ou {PARCELAS}x de {reais(p.preco / PARCELAS)}</span></p>
    </li>
  );
}

/** Vitrine com abas. A foto vira para as costas no hover e o tamanho vai direto para a sacola. */
export default function Vitrine() {
  const secao = useRef<HTMLElement>(null), lista = useRef<HTMLUListElement>(null), barra = useRef<HTMLSpanElement>(null);
  const [aba, setAba] = useState(0), [ponta, setPonta] = useState<"inicio" | "meio" | "fim">("inicio");
  useEntrada(secao);

  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    el.scrollLeft = 0;
    const medir = () => {
      const sobra = el.scrollWidth - el.clientWidth, parte = Math.min(1, el.clientWidth / el.scrollWidth), v = sobra > 1 ? el.scrollLeft / sobra : 0;
      if (barra.current) { barra.current.style.width = `${parte * 100}%`; barra.current.style.transform = `translateX(${v * (1 / parte - 1) * 100}%)`; }
      setPonta(v < 0.01 ? "inicio" : v > 0.99 ? "fim" : "meio");
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true }); addEventListener("resize", medir);
    return () => { el.removeEventListener("scroll", medir); removeEventListener("resize", medir); };
  }, [aba]);
  const rolar = (s: number) => lista.current?.scrollBy({ left: s * lista.current.clientWidth * 0.75, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <section ref={secao} id="favoritos" className="prateleira" aria-labelledby="prateleira-titulo">
      <div className="prateleira-topo">
        <h2 id="prateleira-titulo" className="forte">Escolha a sua</h2>
        <div className="setas">
          <button type="button" className="redondo cinza" aria-label="Voltar peças" disabled={ponta === "inicio"} onClick={() => rolar(-1)}><Flecha volta /></button>
          <button type="button" className="redondo cinza" aria-label="Avançar peças" disabled={ponta === "fim"} onClick={() => rolar(1)}><Flecha /></button>
        </div>
      </div>
      <div className="prateleira-abas" role="group" aria-label="Filtrar a vitrine">
        {ABAS.map((a, i) => <button key={a.nome} type="button" aria-pressed={i === aba} onClick={() => setAba(i)}>{a.nome}</button>)}
        <Link className="sublinhado" href={ABAS[aba].ver}>Ver tudo na loja</Link>
      </div>
      <ul ref={lista} key={aba}>{ABAS[aba].pecas.map((p, i) => <Cartao key={p.id} p={p} i={i} />)}</ul>
      <div className="prateleira-barra" aria-hidden="true"><span ref={barra} /></div>
    </section>
  );
}
