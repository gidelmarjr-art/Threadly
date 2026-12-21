"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { FORMAS, type Peca } from "@/lib/catalogo";
import type { Controle } from "./Palco";
import { Aviso, Luz, Roupa, menosMovimento } from "./Roupa";

type Props = { peca: Peca; ctl: RefObject<Controle>; visivel: boolean; aoCarregar: () => void };
const { damp, lerp, smoothstep } = THREE.MathUtils;

function Cena({ peca, ctl }: Pick<Props, "peca" | "ctl">) {
  const g = useRef<THREE.Group>(null), s = useRef(0), giro = useRef(0), t = useRef(0);
  const { width, height } = useThree((e) => e.viewport);
  const calmo = useMemo(menosMovimento, []);
  useFrame((_, d) => {
    const o = g.current, c = ctl.current, dt = Math.min(d, 0.05);
    if (!o) return;
    t.current += dt;
    s.current = calmo ? c.rolagem : damp(s.current, c.rolagem, 7, dt);
    if (!c.ativo && Math.abs(c.vel) > 0.0004) { c.giro += c.vel * dt * 60; c.vel *= Math.exp(-3.2 * dt); }
    giro.current = calmo ? c.giro : damp(giro.current, c.giro, c.ativo ? 22 : 6, dt);
    const em = width < height * 0.9, a = smoothstep(s.current, 0.1, 0.9), b = smoothstep(s.current, 1.1, 1.9);
    // cada tela tem posição, tamanho e ângulo; a rolagem passa de uma para a outra
    const mix = (p: number, q: number, r: number) => lerp(lerp(p, q, a), r, b);
    const base = Math.min(height * 0.68, (width * 0.86) / FORMAS[peca.forma].razao), calca = peca.forma === "calca";
    const tam = mix(base, base * (em ? 1.35 : 1.75), base * (calca ? 1.7 : em ? 1.1 : 1.3));
    o.scale.setScalar(tam);
    o.position.set(mix(0, em ? 0 : width * 0.2, em ? 0 : -width * 0.2),
      mix(em ? height * 0.07 : height * 0.02, calca ? (em ? -tam * 0.02 : -tam * 0.1) : (em ? height * 0.12 : 0) - tam * 0.08, em ? height * 0.1 - (calca ? tam * 0.28 : 0) : calca ? -tam * 0.27 : -height * 0.02) + (calmo ? 0 : Math.sin(t.current) * 0.02), 0);
    o.rotation.set(0, mix(0, -0.42, Math.PI + 0.3) + giro.current + (calmo ? 0 : Math.sin(t.current * 0.55) * 0.22 * (1 - a)), 0);
  });
  return <group ref={g}><Roupa peca={peca} /></group>;
}

export default function CenaPalco({ peca, ctl, visivel, aoCarregar }: Props) {
  return (
    <Canvas flat dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 30 }} gl={{ antialias: true, alpha: true }} frameloop={visivel ? "always" : "never"}>
      <Luz /><Suspense fallback={null}><Cena peca={peca} ctl={ctl} /><Aviso ao={aoCarregar} /></Suspense>
    </Canvas>
  );
}
