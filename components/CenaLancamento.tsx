"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Peca } from "@/lib/catalogo";
import { trecho } from "@/lib/rolagem";
import { Aviso, Luz, Roupa } from "./Roupa";

const { lerp } = THREE.MathUtils;

/** Estúdio escuro: a contraluz desenha a peça, uma luz varre a frente e, no fim, o estúdio acende. */
function Cena({ peca, avanco }: { peca: Peca; avanco: RefObject<number> }) {
  const g = useRef<THREE.Group>(null), varre = useRef<THREE.DirectionalLight>(null), contra = useRef<THREE.DirectionalLight>(null), t = useRef(0);
  const { width, height } = useThree((s) => s.viewport), cena = useThree((s) => s.scene);
  useFrame((_, dt) => {
    const o = g.current, v = varre.current, c = contra.current, p = avanco.current;
    if (!o || !v || !c) return;
    t.current += Math.min(dt, 0.05);
    const em = width < height * 0.9, perto = trecho(p, 0.12, 0.34), vira = trecho(p, 0.4, 0.62), fim = trecho(p, 0.72, 0.92);
    const base = Math.min(height * 0.74, width * 0.8), tam = lerp(lerp(base, base * (em ? 1.5 : 1.75), perto), base * (em ? 0.72 : 1.02), fim);
    o.scale.setScalar(tam);
    o.position.set(lerp(lerp(lerp(0, em ? 0 : width * 0.17, perto), em ? 0 : -width * 0.17, vira), em ? 0 : -width * 0.2, fim), lerp(lerp(0, -tam * (em ? 0.02 : 0.12), perto), em ? height * 0.2 : 0, fim) + Math.sin(t.current * 0.9) * 0.02, 0);
    o.rotation.y = lerp(lerp(lerp(-0.7, -0.35, perto), Math.PI - 0.35, vira), Math.PI * 2 + 0.25, fim) + Math.sin(t.current * 0.4) * 0.08;
    v.position.set(lerp(-6, 5, trecho(p, 0, 0.7)), 2.2, 3.2);
    v.intensity = lerp(lerp(0.6, 7, perto), 9, fim);
    c.intensity = lerp(12, 8, fim);
    cena.environmentIntensity = lerp(lerp(0.08, 0.3, perto), 0.22, fim);
  });
  return (
    <>
      <directionalLight ref={varre} />
      <directionalLight ref={contra} color="#ff7a1a" position={[4, 2, -2]} />
      <group ref={g}><Roupa peca={peca} /></group>
    </>
  );
}

export default function CenaLancamento({ peca, avanco, visivel, aoCarregar }: { peca: Peca; avanco: RefObject<number>; visivel: boolean; aoCarregar: () => void }) {
  return (
    <Canvas flat dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 30 }} gl={{ antialias: true, alpha: true }} frameloop={visivel ? "always" : "never"}>
      <Luz sol={false} /><Suspense fallback={null}><Cena peca={peca} avanco={avanco} /><Aviso ao={aoCarregar} /></Suspense>
    </Canvas>
  );
}
