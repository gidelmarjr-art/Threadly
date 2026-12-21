"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FORMAS, PECAS, foto } from "@/lib/catalogo";
import { Flecha } from "./Icones";

const NOME = [..."Threadly"], MEIO = 4;
/** A ordem alterna cores e formas. O fundo laranja fica de fora porque sumiria na cortina. */
const PILHA = [1, 3, 5, 6, 7, 8, 9, 2, 4].map((i) => PECAS[i]);
/** Quanto cada foto sai do centro, em % do próprio tamanho. A última fica reta, por cima. */
const DESVIO = [[-5, 4], [6, -5], [-7, -3], [4, 6], [7, 2], [-4, -6], [-6, 5], [4, -3], [0, 0]];
const DURACAO = 2.1; // segundos
const limita = (v: number) => Math.min(1, Math.max(0, v));
const sobe = (t: number) => 1 - (1 - t) ** 3;

/**
 * Roda antes da primeira pintura: quem recarrega no meio da página, chega por âncora ou pede menos movimento não vê a abertura.
 * Com ela na tela, o navegador não restaura a rolagem: ele voltaria para o elemento que estava no topo e pularia a abertura.
 */
const ANTES = `(()=>{let v="aberta";try{const n=performance.getEntriesByType("navigation")[0]?.type;if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||n==="back_forward"||(n==="reload"&&sessionStorage.getItem("abertura")==="vista"))v="fora"}catch{}if(v==="aberta")history.scrollRestoration="manual";document.documentElement.dataset.abertura=v})()`;

/**
 * As letras sobem e as peças se empilham no meio do nome. A rolagem desfaz tudo ao contrário e a cortina sobe.
 * Só toca ao abrir o site na página inicial. Depois de passar, sai da página sem mexer no que está na tela.
 */
export default function Abertura() {
  const inicial = usePathname() === "/";
  const [viva, setViva] = useState(inicial);
  if (viva && !inicial) setViva(false);
  const caixa = useRef<HTMLElement>(null), palco = useRef<HTMLDivElement>(null);
  const letras = useRef<(HTMLSpanElement | null)[]>([]), fotos = useRef<(HTMLSpanElement | null)[]>([]), conta = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const raiz = document.documentElement, el = caixa.current, tela = palco.current;
    if (!viva || !el || !tela || raiz.dataset.abertura === "fora") {
      delete raiz.dataset.abertura;
      setViva(false);
      return;
    }
    raiz.dataset.abertura ??= "aberta";
    history.scrollRestoration = "manual";
    if (scrollY && performance.getEntriesByType("navigation").some((n) => (n as PerformanceNavigationTiming).type === "reload")) scrollTo({ top: 0, behavior: "instant" });
    let quadro = 0, antes = 0, tempo = 0, pos = 0, parado = 0, tocando = false;

    const desenhar = () => {
      letras.current.forEach((l, i) => {
        if (l) l.style.transform = `translateY(${((1 - sobe(limita((pos - i * 0.095) / 0.3))) * 140).toFixed(2)}%)`;
      });
      let vistas = 0;
      fotos.current.forEach((f, i) => {
        if (!f) return;
        const p = sobe(limita((pos - 0.06 - i * 0.085) / 0.07));
        if (p > 0.5) vistas = i + 1;
        f.style.opacity = p > 0 ? "1" : "0";
        f.style.transform = `translate(${DESVIO[i][0]}%, ${DESVIO[i][1]}%) scale(${(0.72 + p * 0.28).toFixed(3)})`;
      });
      if (conta.current) conta.current.textContent = String(Math.round((vistas / PILHA.length) * PECAS.length));
    };
    const passo = (agora: number) => {
      const dt = Math.min((agora - (antes || agora)) / 1000, 0.05); antes = agora;
      tempo = Math.min(1, tempo + dt / DURACAO);
      const rolado = limita(scrollY / Math.max(1, (el.offsetHeight - tela.offsetHeight) * 0.94));
      const alvo = Math.min(tempo, 1 - rolado);
      // Na entrada segue o relógio; na rolagem segue a mão, com um leve amortecimento.
      pos = rolado ? pos + (alvo - pos) * (1 - Math.exp(-16 * dt)) : tempo < 1 ? Math.max(pos, alvo) : pos + (alvo - pos) * (1 - Math.exp(-16 * dt));
      if (Math.abs(alvo - pos) < 0.0015) pos = alvo;
      desenhar();
      quadro = tempo < 1 || pos !== alvo ? requestAnimationFrame(passo) : 0;
    };
    const ligar = () => { if (!quadro) { antes = 0; quadro = requestAnimationFrame(passo); } };

    /** Tira a abertura e desconta a altura dela, para nada pular na tela. */
    const sair = () => {
      const altura = el.offsetHeight;
      if (tocando || scrollY < altura - 2) return;
      const y = scrollY - altura;
      raiz.style.overflowAnchor = "none";
      delete raiz.dataset.abertura;
      history.scrollRestoration = "auto";
      flushSync(() => setViva(false));
      scrollTo({ top: Math.max(0, y), behavior: "instant" });
      requestAnimationFrame(() => requestAnimationFrame(() => { raiz.style.overflowAnchor = ""; }));
    };
    const rolar = () => {
      ligar();
      // A loja começa a entrar quando ocupa um terço da tela.
      if (el.getBoundingClientRect().bottom < innerHeight * 0.66) raiz.dataset.abertura = "subindo";
      clearTimeout(parado); parado = window.setTimeout(sair, 160);
    };
    const toca = () => { tocando = true; };
    const larga = (e: TouchEvent) => { tocando = e.touches.length > 0; if (!tocando) rolar(); };

    addEventListener("scroll", rolar, { passive: true }); addEventListener("resize", ligar);
    addEventListener("touchstart", toca, { passive: true }); addEventListener("touchend", larga); addEventListener("touchcancel", larga);
    if (scrollY) rolar(); else ligar();
    return () => {
      cancelAnimationFrame(quadro); clearTimeout(parado); delete raiz.dataset.abertura; history.scrollRestoration = "auto";
      removeEventListener("scroll", rolar); removeEventListener("resize", ligar);
      removeEventListener("touchstart", toca); removeEventListener("touchend", larga); removeEventListener("touchcancel", larga);
    };
  }, [viva]);

  useEffect(() => {
    // Quem sai no topo vê a abertura de novo ao recarregar. O aviso ao navegador precisa partir daqui: na página nova já é tarde.
    const guarda = () => {
      const vista = !caixa.current && scrollY > 40;
      if (!vista && location.pathname === "/") history.scrollRestoration = "manual";
      try { sessionStorage.setItem("abertura", vista ? "vista" : ""); } catch {}
    };
    const volta = () => { if (!caixa.current) history.scrollRestoration = "auto"; };
    addEventListener("beforeunload", guarda); addEventListener("pagehide", guarda); addEventListener("pageshow", volta);
    return () => { removeEventListener("beforeunload", guarda); removeEventListener("pagehide", guarda); removeEventListener("pageshow", volta); };
  }, []);

  if (!viva) return null;
  return (
    <section ref={caixa} className="abertura" aria-label="Abertura">
      <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ANTES }} />
      <noscript><style>{".abertura{display:none}"}</style></noscript>
      <div ref={palco} className="abertura-palco">
        <button type="button" className="abertura-pular" onClick={() => scrollTo({ top: caixa.current?.offsetHeight ?? 0, behavior: "smooth" })}>Pular abertura <Flecha /></button>
        <div className="abertura-marca" aria-hidden="true">
          <div className="abertura-nome">
            {NOME.slice(0, MEIO).map((l, i) => <span key={i} ref={(e) => { letras.current[i] = e; }}>{l}</span>)}
            <div className="abertura-pilha">
              {PILHA.map((p, i) => (
                <span key={p.id} ref={(e) => { fotos.current[i] = e; }} style={{ background: p.fundo }}>
                  <Image src={foto(p)} alt="" width={Math.round(900 * FORMAS[p.forma].razao)} height={900} sizes="20vw" loading="eager" />
                </span>
              ))}
            </div>
            {NOME.slice(MEIO).map((l, i) => <span key={i} ref={(e) => { letras.current[MEIO + i] = e; }}>{l}</span>)}
          </div>
          <p className="abertura-conta"><span ref={conta}>0</span> peças</p>
        </div>
        <p className="abertura-role" aria-hidden="true">Role para entrar <Flecha /></p>
      </div>
    </section>
  );
}
