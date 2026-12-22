import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

export const limita = (v: number) => Math.min(1, Math.max(0, v));
export const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
export const macio = (t: number) => t * t * (3 - 2 * t);
/** Resto sempre positivo. */
export const volta = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Chama `desenha` a cada quadro, só enquanto a seção está na tela.
 * `p` vai de 0 a 1 no trecho em que o palco fica preso. Com menos movimento pedido, fica sempre em 1.
 */
export function useQuadros(secao: RefObject<HTMLElement | null>, desenha: (dt: number, p: number, calmo: boolean) => void) {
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
      atual.current(dt, calmo || sobra < 1 ? 1 : limita(-r.top / sobra), calmo);
      quadro = requestAnimationFrame(passo);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadro); antes = 0;
      if (e.isIntersecting) quadro = requestAnimationFrame(passo);
    }, { rootMargin: "20% 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(quadro); };
  }, [secao]);
}

/** Roda sem fim com arrasto e inércia. `pos` é o item no centro, com casas decimais. */
export function useRoda(n: number, inicio: number) {
  const pos = useRef(inicio), alvo = useRef(inicio), arrasto = useRef<{ id: number; x: number; de: number; v: number; t: number; andou: number } | null>(null);
  const largura = useRef(200), arrastou = useRef(false);
  const [sel, setSel] = useState(inicio);

  const mover = useCallback((d: number) => { alvo.current = Math.round(alvo.current) + d; }, []);
  /** Vai pelo lado mais curto. */
  const ir = useCallback((i: number) => { const a = Math.round(alvo.current); alvo.current = a + volta(i - a + n / 2, n) - n / 2; }, [n]);
  const distancia = useCallback((i: number) => volta(i - pos.current + n / 2, n) - n / 2, [n]);
  const passo = useCallback((dt: number, calmo: boolean) => {
    if (!arrasto.current) pos.current = calmo ? alvo.current : alvo.current + (pos.current - alvo.current) * Math.exp(-7 * dt);
    setSel(volta(Math.round(pos.current), n));
  }, [n]);

  const eventos = {
    onPointerDown: (e: PointerEvent) => { if (e.button) return; arrastou.current = false; arrasto.current = { id: e.pointerId, x: e.clientX, de: pos.current, v: 0, t: e.timeStamp, andou: 0 }; },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const a = arrasto.current;
      if (!a || a.id !== e.pointerId) return;
      const dx = e.clientX - a.x, dt = Math.max(1, e.timeStamp - a.t);
      a.andou += Math.abs(dx); a.v = a.v * 0.6 + (dx / dt) * 0.4; a.x = e.clientX; a.t = e.timeStamp;
      if (a.andou > 6 && !arrastou.current) { arrastou.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
      if (arrastou.current) pos.current -= dx / largura.current;
    },
    onPointerUp: () => { const a = arrasto.current; arrasto.current = null; if (a && arrastou.current) alvo.current = Math.round(pos.current - (a.v * 160) / largura.current); },
    onPointerCancel: () => { arrasto.current = null; alvo.current = Math.round(pos.current); },
  };
  return { pos, sel, mover, ir, distancia, passo, eventos, largura, arrastou };
}
