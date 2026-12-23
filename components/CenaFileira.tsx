"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { ITENS, altura, type Quadro } from "./Fileira";
import { Aviso, Luz, Roupa, menosMovimento } from "./Roupa";

type Props = { quadros: Quadro[]; desenhar: RefObject<((t: number) => void) | null>; aoCarregar: () => void };
const FOV = 14, suave = THREE.MathUtils.damp;

/** Uma unidade vale um pixel. Quem marca o passo é a esteira, então peça e cartão nunca se separam. */
function Pecas({ quadros, desenhar }: Omit<Props, "aoCarregar">) {
  const { camera, size, advance } = useThree();
  const grupos = useRef<(THREE.Group | null)[]>([]);
  const giro = useRef(ITENS.map(() => 0)), perto = useRef(ITENS.map(() => 0)), t = useRef(0);
  const calmo = useMemo(menosMovimento, []);

  useEffect(() => { desenhar.current = (agora) => advance(agora); return () => { desenhar.current = null; }; }, [advance, desenhar]);
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.z = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    c.near = 10; c.far = c.position.z * 2; c.updateProjectionMatrix();
  }, [camera, size]);

  const passado = useRef(0);
  useFrame(() => {
    const agora = performance.now(), dt = Math.min((agora - (passado.current || agora)) / 1000, 0.05);
    passado.current = agora; t.current += dt;
    const vivo = calmo ? 0 : Math.min(1, t.current / 1.2);
    quadros.forEach((q, i) => {
      const o = grupos.current[i], peca = ITENS[i].peca;
      if (!o || !peca) return;
      o.visible = q.visivel;
      if (!q.visivel) return;
      const cx = q.x + q.l / 2 - size.width / 2;
      // Passando pela tela, a peça vira de leve. Com o mouse em cima, mostra as costas.
      giro.current[i] = calmo ? (q.perto ? Math.PI : 0) : suave(giro.current[i], q.perto ? Math.PI : 0, 5, dt);
      perto.current[i] = suave(perto.current[i], q.perto ? 1 : 0, 6, dt);
      const lado = (cx / size.width) * 0.75 + Math.sin(t.current * 0.7 + i * 1.7) * 0.12;
      o.position.set(cx, size.height / 2 - q.y - q.a / 2, 0);
      o.rotation.set(0, giro.current[i] + lado * vivo * (1 - perto.current[i] * 0.7), 0);
      o.scale.setScalar(q.a * altura(peca) * (1 + perto.current[i] * 0.04));
    });
  });
  return ITENS.map(({ peca }, i) => peca && <group key={peca.id} ref={(o) => { grupos.current[i] = o; }} visible={false}><Roupa peca={peca} leve /></group>);
}

export default function CenaFileira({ aoCarregar, ...resto }: Props) {
  return (
    <Canvas flat dpr={[1, 1.75]} camera={{ fov: FOV }} gl={{ antialias: true, alpha: true }} frameloop="never">
      <Luz />
      <Suspense fallback={null}><Pecas {...resto} /><Aviso ao={aoCarregar} /></Suspense>
    </Canvas>
  );
}
