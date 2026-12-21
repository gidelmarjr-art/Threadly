"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { FAVORITOS } from "@/lib/catalogo";
import type { Trilho } from "./Favoritos";
import { Aviso, Luz, Roupa, menosMovimento } from "./Roupa";

type Props = { trilho: RefObject<Trilho>; visivel: boolean; aoCarregar: () => void };
const N = FAVORITOS.length;

/** As peças ficam em arco. Cada uma dá uma volta completa no caminho até o centro. */
function Arco({ trilho }: { trilho: RefObject<Trilho> }) {
  const grupos = useRef<(THREE.Group | null)[]>([]), t = useRef(0);
  const { width, height } = useThree((s) => s.viewport);
  const calmo = useMemo(menosMovimento, []);
  useFrame((_, d) => {
    const dt = Math.min(d, 0.05), k = trilho.current; t.current += dt;
    k.pos = calmo ? k.alvo : THREE.MathUtils.damp(k.pos, k.alvo, k.arrastando ? 14 : 4.6, dt);
    const passo = Math.max(width * 0.4, height * 0.62), tam = Math.min(height * 0.84, width * 0.92);
    grupos.current.forEach((o, i) => {
      if (!o) return;
      const f = ((((i - k.pos + N / 2) % N) + N) % N) - N / 2, m = Math.abs(f), vivo = calmo ? 0 : 1;
      o.visible = m < 2.2;
      o.position.set(f * passo, -Math.min(m, 1.6) * height * 0.1 + Math.sin(t.current * 1.1 + i) * 0.03 * vivo, -m * 1.5);
      o.rotation.set(0, (calmo ? 0 : f * Math.PI * 2) + Math.sin(t.current * 0.6 + i) * 0.28 * vivo, -f * 0.09);
      o.scale.setScalar(tam);
    });
  });
  return FAVORITOS.map((p, i) => <group key={p.id} ref={(o) => { grupos.current[i] = o; }} visible={false}><Roupa peca={p} /></group>);
}

export default function CenaFavoritos({ trilho, visivel, aoCarregar }: Props) {
  return (
    <Canvas flat dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 30 }} gl={{ antialias: true, alpha: true }} frameloop={visivel ? "always" : "never"}>
      <Luz /><Suspense fallback={null}><Arco trilho={trilho} /><Aviso ao={aoCarregar} /></Suspense>
    </Canvas>
  );
}
