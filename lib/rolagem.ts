import { useEffect, useRef, type RefObject } from "react";

export const limita = (v: number) => Math.min(1, Math.max(0, v));
export const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
export const macio = (t: number) => t * t * (3 - 2 * t);
/** Avanço de 0 a 1 dentro de um trecho da rolagem. */
export const trecho = (v: number, de: number, ate: number) => macio(limita((v - de) / (ate - de)));

type Quadro = { dt: number; /** 0 a 1 enquanto o palco fica preso */ preso: number; /** 0 quando a seção aponta embaixo, 1 quando encosta no topo */ chegada: number; calmo: boolean };

/** Chama `desenha` a cada quadro, só enquanto a seção está perto da tela. Com menos movimento pedido, tudo já chega pronto. */
export function useQuadros(secao: RefObject<HTMLElement | null>, desenha: (q: Quadro) => void) {
  const atual = useRef(desenha);
  useEffect(() => { atual.current = desenha; });
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quadro = 0, antes = 0;
    const passo = (agora: number) => {
      const dt = Math.min((agora - (antes || agora)) / 1000, 0.05), r = el.getBoundingClientRect(), sobra = r.height - innerHeight;
      antes = agora;
      atual.current({ dt, preso: calmo || sobra < 1 ? 1 : limita(-r.top / sobra), chegada: calmo ? 1 : limita(1 - r.top / innerHeight), calmo });
      quadro = requestAnimationFrame(passo);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadro); antes = 0;
      if (e.isIntersecting) quadro = requestAnimationFrame(passo);
    }, { rootMargin: "10% 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(quadro); };
  }, [secao]);
}

/** Marca data-espera no que ainda está abaixo da tela e tira quando entra. Sem script, tudo aparece normalmente. */
export function useEntrada(ref: RefObject<HTMLElement | null>, margem = "-14%") {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.espera = "";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.espera; io.disconnect(); } }, { rootMargin: `0px 0px ${margem} 0px` });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.espera; };
  }, [ref, margem]);
}
