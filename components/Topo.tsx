"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FORMAS, LISTA_FORMAS } from "@/lib/catalogo";
import { Xis, useSacola } from "./Sacola";

const LINKS = [["Loja", "/loja"], ["Favoritos", "/#favoritos"], ["Medidas", "/#medidas"], ["Dúvidas", "/#duvidas"]] as const;

export default function Topo() {
  const { quantas, abrir } = useSacola();
  const caminho = usePathname(), rota = useRouter();
  const [aberto, setAberto] = useState(false);
  const [longe, setLonge] = useState(false);
  const lista = useRef<HTMLDetailsElement>(null);

  // Some ao descer e volta ao subir, para as peças terem a tela toda.
  useEffect(() => {
    let antes = scrollY;
    const rolar = () => { const y = scrollY; if (Math.abs(y - antes) < 6) return; setLonge(y > antes && y > 160); antes = y; };
    const fora = (e: PointerEvent) => { if (lista.current?.open && !lista.current.contains(e.target as Node)) lista.current.open = false; };
    addEventListener("scroll", rolar, { passive: true }); addEventListener("pointerdown", fora);
    return () => { removeEventListener("scroll", rolar); removeEventListener("pointerdown", fora); };
  }, []);
  const fechar = () => { setAberto(false); if (lista.current) lista.current.open = false; };
  useEffect(fechar, [caminho]);

  const buscar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const t = String(new FormData(e.currentTarget).get("busca") ?? "").trim();
    fechar(); rota.push(t ? `/loja?busca=${encodeURIComponent(t)}` : "/loja");
  };
  const busca = (id: string) => (
    <form className="busca" role="search" action="/loja" onSubmit={buscar}>
      <label className="so-leitor" htmlFor={id}>Buscar peça ou cor</label>
      <input id={id} name="busca" type="search" placeholder="Buscar peça ou cor" autoComplete="off" />
      <button type="submit" aria-label="Buscar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg></button>
    </form>
  );

  return (
    <header className="topo" data-longe={longe && !aberto} onKeyDown={(e) => e.key === "Escape" && fechar()}>
      <Link className="marca" href="/" onClick={fechar}><Flor />Threadly</Link>
      <details className="pecas-menu" ref={lista}>
        <summary>Peças <Seta /></summary>
        <ul>{LISTA_FORMAS.map((f) => <li key={f}><Link href={`/loja?peca=${f}`} onClick={fechar}>{FORMAS[f].plural}</Link></li>)}</ul>
      </details>
      <div className="busca-topo">{busca("busca-topo")}</div>
      <nav className="menu" aria-label="Principal">
        {LINKS.map(([n, h]) => <Link key={h} href={h} aria-current={caminho === h ? "page" : undefined}>{n}</Link>)}
      </nav>
      <button type="button" className="abre-sacola" onClick={abrir} aria-label={`Abrir sacola, ${quantas} ${quantas === 1 ? "peça" : "peças"}`}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" strokeLinecap="round" /></svg>
        <span className="sacola-nome">Sacola</span><span className="conta" key={quantas}>{quantas}</span>
      </button>
      <button type="button" className="abre-menu" aria-expanded={aberto} aria-controls="menu-celular" aria-label={aberto ? "Fechar menu" : "Abrir menu"} onClick={() => setAberto((a) => !a)}>
        {aberto ? <Xis /> : <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 9h16M4 15h16" /></svg>}
      </button>
      <div id="menu-celular" className="menu-celular" hidden={!aberto}>
        {busca("busca-celular")}
        <nav aria-label="Menu">
          {LINKS.map(([n, h]) => <Link key={h} href={h} onClick={fechar}>{n}</Link>)}
        </nav>
        <ul>{LISTA_FORMAS.map((f) => <li key={f}><Link href={`/loja?peca=${f}`} onClick={fechar}>{FORMAS[f].plural}</Link></li>)}</ul>
      </div>
    </header>
  );
}

export const Seta = () => <svg className="seta" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
export const Flor = () => (
  <svg className="flor" viewBox="-12 -12 24 24" width="26" height="26" aria-hidden="true">
    {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -1.5C-4.6 -4.5 -3.6 -9.5 0 -11.5C3.6 -9.5 4.6 -4.5 0 -1.5Z" transform={`rotate(${a})`} fill="var(--linha)" />)}
    <circle r="2" fill="var(--tinta)" />
  </svg>
);
