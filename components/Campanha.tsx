"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { trecho, useQuadros } from "@/lib/rolagem";

type Props = { imagem: string; alt: string; linhas: string[]; texto: string; links: { nome: string; href: string }[]; foco?: string };

/** Foto de campanha: chega como um recorte no centro e abre até ocupar a tela inteira. */
export default function Campanha({ imagem, alt, linhas, texto, links, foco = "72% 50%" }: Props) {
  const secao = useRef<HTMLElement>(null), palco = useRef<HTMLDivElement>(null);
  useQuadros(secao, ({ preso, chegada }) => {
    const s = palco.current?.style;
    if (!s || !palco.current) return;
    const abre = trecho(chegada * 0.45 + preso * 0.55, 0.22, 0.78);
    s.setProperty("--y", `${((1 - abre) * 16).toFixed(2)}%`); s.setProperty("--x", `${((1 - abre) * 24).toFixed(2)}%`);
    s.setProperty("--zoom", (1.28 - abre * 0.28).toFixed(4));
    palco.current.toggleAttribute("data-fechada", abre < 0.93);
  });
  return (
    <section ref={secao} className="campanha" aria-label={linhas.join(" ")}>
      <div ref={palco} className="campanha-palco">
        <div className="campanha-foto"><Image src={imagem} alt={alt} fill sizes="(max-width: 860px) 230vw, 100vw" style={{ objectPosition: foco }} /></div>
        <div className="campanha-texto">
          <h2 className="forte">{linhas.map((l, i) => <span key={l} className="corte" style={{ "--i": i }}><span>{l}</span></span>)}</h2>
          <p>{texto}</p>
          <div>{links.map((l, i) => <Link key={l.href} className={i ? "botao vazado" : "botao claro"} href={l.href}>{l.nome}</Link>)}</div>
        </div>
      </div>
    </section>
  );
}
