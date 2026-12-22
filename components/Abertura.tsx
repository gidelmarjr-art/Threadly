"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FORMAS, PECAS, foto } from "@/lib/catalogo";

/** As mesmas peças da esteira, das que ficam perto do centro para fora. Cada uma pousa no próprio cartão. */
const PECAS_SOLTAS = [0, 1, 9, 2, 8, 3, 7];
/** Onde cada peça para depois de estourar: distância do centro, em % da tela, o giro e o tamanho. */
const LUGAR = [[1, 31, -5, 1], [27, 28, 8, 1], [-27, 29, -9, 1], [30, -28, -7, 1], [-30, -27, 7, 1], [0, -32, 5, 1], [-40, 1, -12, 0.78]];
const VOA = "cubic-bezier(0.65, 0, 0.2, 1)", SAI = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Em milissegundos: quando cada momento começa. */
const T = { linha: 350, estouro: 850, nome: 900, traco: 1500, saida: 2450 };

/** Roda antes da primeira pintura: quem recarrega no meio da página, chega por âncora ou pede menos movimento não vê a abertura. */
const ANTES = `(()=>{let v="aberta";try{const n=performance.getEntriesByType("navigation")[0]?.type;if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||n==="back_forward"||(n==="reload"&&sessionStorage.getItem("abertura")==="vista"))v="fora"}catch{}document.documentElement.dataset.abertura=v})()`;

/**
 * A agulha e a linha do logo se desenham, o nome aparece e as roupas estouram em volta.
 * Depois o logo voa para o topo e cada roupa pousa no seu cartão da esteira. Qualquer gesto adianta a cena.
 */
export default function Abertura() {
  const inicial = usePathname() === "/";
  const [viva, setViva] = useState(inicial);
  if (viva && !inicial) setViva(false);
  const caixa = useRef<HTMLDivElement>(null), marca = useRef<HTMLDivElement>(null);
  const pecas = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const raiz = document.documentElement, el = caixa.current, logo = marca.current;
    if (!viva || !el || !logo || raiz.dataset.abertura === "fora" || scrollY > 40) {
      delete raiz.dataset.abertura;
      setViva(false);
      return;
    }
    raiz.dataset.abertura = "aberta";
    let acabou = false, pressa = false;
    const cenas: Animation[] = [];
    const anima = (alvo: Element | null | undefined, quadros: Keyframe[], opcoes: KeyframeAnimationOptions) => {
      const a = alvo?.animate(quadros, { fill: "both", ...opcoes });
      if (a) { if (pressa) a.updatePlaybackRate(4); cenas.push(a); }
      return a;
    };
    const pose = (i: number) => `translate(${(LUGAR[i][0] / 100) * el.clientWidth}px, ${(LUGAR[i][1] / 100) * el.clientHeight}px)`;

    const fim = () => {
      if (acabou) return;
      acabou = true;
      delete raiz.dataset.abertura;
      flushSync(() => setViva(false));
    };
    const sair = () => {
      if (acabou) return;
      raiz.dataset.abertura = "saindo";
      const tela = el.getBoundingClientRect(), cx = tela.left + tela.width / 2, cy = tela.top + tela.height / 2;
      anima(el.querySelector(".abertura-fundo"), [{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: "ease-out" });
      const destino = document.querySelector(".topo .marca")?.getBoundingClientRect(), de = logo.getBoundingClientRect();
      if (destino) anima(logo, [{ transform: "none" }, {
        transform: `translate(${destino.left + destino.width / 2 - de.left - de.width / 2}px, ${destino.top + destino.height / 2 - de.top - de.height / 2}px) scale(${destino.width / de.width})`,
      }], { duration: 800, easing: VOA });
      const cartoes = document.querySelectorAll(".esteira li img");
      const voos = PECAS_SOLTAS.map((n, i) => {
        const img = pecas.current[i], r = cartoes[n]?.getBoundingClientRect();
        if (!img || !r || getComputedStyle(img).opacity === "0") return;
        return anima(img, [{ transform: getComputedStyle(img).transform }, {
          transform: `translate(${r.left + r.width / 2 - cx}px, ${r.top + r.height / 2 - cy}px) scale(${r.height / img.offsetHeight})`,
        }], { duration: 850, delay: i * 35, easing: VOA })?.finished;
      });
      Promise.all(voos).then(fim, () => {});
    };
    const comecar = () => {
      if (acabou) return;
      anima(el.querySelector(".abertura-agulha"), [{ transform: "translateY(-160%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: SAI });
      anima(el.querySelector(".abertura-linha"), [{ strokeDashoffset: 1.1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 560, delay: T.linha, easing: VOA });
      anima(el.querySelector(".abertura-nome"), [{ clipPath: "inset(-20% 100% -30% 0)" }, { clipPath: "inset(-20% -5% -30% 0)" }], { duration: 620, delay: T.nome, easing: VOA });
      anima(el.querySelector(".abertura-risco"), [
        { clipPath: "inset(-200% 103% -200% -3%)", easing: VOA }, { clipPath: "inset(-200% -3% -200% -3%)", offset: 0.5 }, { clipPath: "inset(-200% -3% -200% -3%)", offset: 0.55, easing: VOA }, { clipPath: "inset(-200% -3% -200% 103%)" },
      ], { duration: 950, delay: T.traco });
      pecas.current.forEach((img, i) => {
        const g = LUGAR[i][2], k = LUGAR[i][3];
        // Em tela estreita, a peça da lateral cobriria o nome: ela fica de fora.
        if (k < 1 && el.clientWidth < 860) return;
        // Estoura até o lugar e continua girando devagar, para a cena não congelar.
        anima(img, [
          { transform: "translate(0, 0) scale(0.1) rotate(0deg)", opacity: 0, easing: "cubic-bezier(0.2, 1.35, 0.4, 1)" },
          { opacity: 1, offset: 0.12 },
          { transform: `${pose(i)} scale(${k}) rotate(${g}deg)`, opacity: 1, offset: 0.48, easing: "linear" },
          { transform: `${pose(i)} scale(${k}) rotate(${g * 1.6}deg)`, opacity: 1 },
        ], { duration: T.saida - T.estouro - i * 45, delay: T.estouro + i * 45 });
      });
      anima(el, [{ opacity: 1 }, { opacity: 1 }], { duration: T.saida })?.finished.then(sair, () => {});
    };
    const adianta = () => { if (pressa) return; pressa = true; cenas.forEach((a) => { if (a.playState === "running") a.updatePlaybackRate(4); }); };

    // Espera as fotos e a fonte, mas nunca mais que um instante.
    const prontas = Promise.allSettled([document.fonts.ready, ...pecas.current.map((p) => p?.decode())]);
    const limite = new Promise((r) => setTimeout(r, 900));
    Promise.race([prontas, limite]).then(comecar);

    const gestos = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    gestos.forEach((g) => addEventListener(g, adianta, { passive: true }));
    return () => {
      acabou = true;
      gestos.forEach((g) => removeEventListener(g, adianta));
      cenas.forEach((a) => a.cancel());
      delete raiz.dataset.abertura;
    };
  }, [viva]);

  // Recarregar no topo repete a abertura; no meio da página, não.
  useEffect(() => {
    const guarda = () => { try { sessionStorage.setItem("abertura", scrollY > 40 ? "vista" : ""); } catch {} };
    addEventListener("beforeunload", guarda); addEventListener("pagehide", guarda);
    return () => { removeEventListener("beforeunload", guarda); removeEventListener("pagehide", guarda); };
  }, []);

  if (!viva) return null;
  return (
    <div ref={caixa} className="abertura" aria-hidden="true">
      <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ANTES }} />
      <noscript><style>{".abertura{display:none}"}</style></noscript>
      <div className="abertura-fundo" />
      {PECAS_SOLTAS.map((n, i) => {
        const p = PECAS[n], razao = FORMAS[p.forma].razao;
        return <Image key={p.id} ref={(e) => { pecas.current[i] = e; }} className="abertura-peca" src={foto(p)} alt="" width={Math.round(900 * razao)} height={900} sizes="40vh" loading="eager" style={{ "--razao": razao }} />;
      })}
      <div ref={marca} className="abertura-marca">
        <svg viewBox="0 0 32 32">
          <path className="abertura-agulha" fill="currentColor" fillRule="evenodd" d="M16 0c2.100 0 3 1.700 3 4.200 0 9.300-1.300 19-3 27.800-1.700-8.800-3-18.500-3-27.800C13 1.700 13.900 0 16 0Zm0 2.700c-.7 0-1 .6-1 1.500v8.300c0 .9.300 1.500 1 1.500s1-.6 1-1.500V4.200c0-.9-.3-1.500-1-1.500Z" />
          <path className="abertura-linha" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" d="M1.800 11.500C4.500 5 10 4.300 16 8.300s11.500 3.300 14.200-3.300" />
        </svg>
        <span className="abertura-nome">Threadly</span>
        <svg className="abertura-risco" viewBox="0 0 220 14" preserveAspectRatio="none"><path d="M3 10C48 3 96 2 134 5s58 5 83 1" /></svg>
      </div>
    </div>
  );
}
