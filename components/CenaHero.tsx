"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { PECAS } from "./pecas";

export type Giro = { ang: number; alvo: number; ativo: boolean; perto: boolean; x: number; andou: number };
type Props = { cartoes: RefObject<(HTMLButtonElement | null)[]>; giros: Giro[]; visivel: boolean; aoCarregar: () => void };

const FOV = 14;
const suave = THREE.MathUtils.damp;

/** Uma unidade da cena vale um pixel, então cada peça segue o cartão dela no HTML. */
function Pecas({ cartoes, giros, aoCarregar, parado }: Omit<Props, "visivel"> & { parado: boolean }) {
  const modelos = useLoader(GLTFLoader, PECAS.map((p) => p.arquivo));
  const { camera, size, gl } = useThree();
  const grupos = useRef<(THREE.Group | null)[]>([]);
  const estado = useRef(PECAS.map(() => ({ entra: 0, sobe: 0 })));
  const tempo = useRef(0);

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.z = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    cam.near = 10; cam.far = cam.position.z * 2;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const max = Math.min(8, gl.capabilities.getMaxAnisotropy());
    modelos.forEach((m) => m.scene.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material.map) { o.material.map.anisotropy = max; o.material.map.needsUpdate = true; }
    }));
    aoCarregar();
  }, [modelos, gl, aoCarregar]);

  useFrame((_, passo) => {
    const dt = Math.min(passo, 1 / 30);
    tempo.current += dt;
    const t = tempo.current, tela = gl.domElement.getBoundingClientRect();
    PECAS.forEach((p, i) => {
      const o = grupos.current[i], c = cartoes.current[i], g = giros[i], e = estado.current[i];
      if (!o || !c) return;
      const r = c.getBoundingClientRect();
      o.visible = r.right > -40 && r.left < innerWidth + 40;
      const alt = Math.min((r.width * 0.9) / p.razao, r.height * 0.98);
      e.entra = parado ? 1 : t > 0.35 + Math.abs(i - 2) * 0.09 ? suave(e.entra, 1, 3.4, dt) : 0;
      e.sobe = suave(e.sobe, g.perto && !parado ? 1 : 0, 7, dt);
      g.ang = parado ? g.alvo : suave(g.ang, g.alvo, g.ativo ? 20 : 5, dt);
      const onda = parado ? 0 : Math.sin(t * 0.9 + i * 1.7);
      // A gola passa um pouco da borda de cima do cartão.
      const topo = r.top - tela.top - alt * 0.1 - e.sobe * 12 + onda * 3 + (1 - e.entra) * 90;
      o.position.set(r.left + r.width / 2 - tela.left - size.width / 2, size.height / 2 - topo - alt / 2, 0);
      o.rotation.set(0, g.ang + (1 - e.entra) * -2.4 + (parado ? 0 : Math.sin(t * 0.6 + i * 1.3) * 0.2 * (1 - e.sobe)), onda * 0.012);
      o.scale.setScalar(Math.max(0.001, alt * e.entra * (1 + e.sobe * 0.03)));
    });
  });

  return PECAS.map((p, i) => (
    <group key={p.id} ref={(o) => { grupos.current[i] = o; }} scale={0.001}>
      <primitive object={modelos[i].scene} />
    </group>
  ));
}

export default function CenaHero({ visivel, ...resto }: Props) {
  const parado = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  return (
    <Canvas flat dpr={[1, 2]} camera={{ fov: FOV }} gl={{ antialias: true, alpha: true }} frameloop={visivel ? "always" : "never"}>
      <ambientLight intensity={1.25} />
      <directionalLight position={[-3, 4, 5]} intensity={1.9} />
      <directionalLight position={[4, -1, 3]} intensity={0.5} />
      <Suspense fallback={null}><Pecas {...resto} parado={parado} /></Suspense>
    </Canvas>
  );
}
