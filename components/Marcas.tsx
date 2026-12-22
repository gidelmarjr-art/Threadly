"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { FORMAS, LISTA_MARCAS, MARCAS, PECAS, foto } from "@/lib/catalogo";
import { useQuadros } from "@/lib/rolagem";

const VEZES = [0, 1, 2, 3];

/** Cinco letreiros que correm com a rolagem: quanto mais rápido a página anda, mais rápido eles passam. */
export default function Marcas() {
  const secao = useRef<HTMLElement>(null), fitas = useRef<(HTMLSpanElement | null)[]>([]);
  const y = useRef<number | null>(null), vel = useRef(0), pos = useRef(LISTA_MARCAS.map((_, i) => i * -90));
  useQuadros(secao, ({ dt, calmo }) => {
    if (calmo || !dt) return;
    const andou = scrollY - (y.current ?? scrollY);
    y.current = scrollY;
    vel.current += (Math.max(-2600, Math.min(2600, andou / dt)) - vel.current) * Math.min(1, dt * 6);
    fitas.current.forEach((el, i) => {
      const passo = (el?.firstElementChild as HTMLElement | null)?.offsetWidth;
      if (!el || !passo || el.parentElement!.matches(":hover, :focus-visible")) return;
      pos.current[i] = (pos.current[i] - (i % 2 ? -1 : 1) * (46 + Math.abs(vel.current) * 0.42) * dt) % passo;
      el.style.transform = `translate3d(${(pos.current[i] > 0 ? pos.current[i] - passo : pos.current[i]).toFixed(1)}px,0,0)`;
    });
  });
  return (
    <section ref={secao} className="marcas" aria-labelledby="marcas-titulo">
      <h2 id="marcas-titulo" className="so-leitor">Compre por marca</h2>
      {LISTA_MARCAS.map((m, i) => {
        const l = PECAS.filter((p) => p.marca === m);
        return (
          <Link key={m} href={`/loja?marca=${m}`} aria-label={`${MARCAS[m].nome}, ${l.length} peças`}>
            <span ref={(el) => { fitas.current[i] = el; }} className="marcas-fita" aria-hidden="true">
              {VEZES.map((v) => (
                <span key={v}>
                  {[0, 1].map((k) => { const p = l[k % l.length]; return <span key={k} className="marcas-item"><b className="forte">{MARCAS[m].nome}</b><Image src={foto(p)} alt="" width={Math.round(1000 * FORMAS[p.forma].razao)} height={1000} sizes="200px" /></span>; })}
                </span>
              ))}
            </span>
          </Link>
        );
      })}
    </section>
  );
}
