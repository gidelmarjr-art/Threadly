"use client";

import { useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Peca } from "@/lib/catalogo";

/** Peça com altura 1, centrada na origem. A malha é uma por forma; só a textura muda com a cor. */
export function Roupa({ peca, sombra = false }: { peca: Peca; sombra?: boolean }) {
  const forma = useLoader(GLTFLoader, `/pecas/${peca.forma}.glb`);
  const [frente, costas] = useLoader(THREE.TextureLoader, [`/pecas/cor/${peca.arte}-frente.webp`, `/pecas/cor/${peca.arte}-costas.webp`]);
  const gl = useThree((s) => s.gl);
  const objeto = useMemo(() => {
    const max = Math.min(8, gl.capabilities.getMaxAnisotropy());
    for (const t of [frente, costas]) { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = max; t.needsUpdate = true; }
    const o = forma.scene.clone(true);
    o.traverse((m) => {
      if (m instanceof THREE.Mesh) { m.castShadow = sombra; m.material = new THREE.MeshStandardMaterial({ map: (m.material as THREE.Material).name === "costas" ? costas : frente, roughness: 0.92, metalness: 0 }); }
    });
    return o;
  }, [forma, frente, costas, gl, sombra]);
  useEffect(() => () => objeto.traverse((m) => { if (m instanceof THREE.Mesh) (m.material as THREE.Material).dispose(); }), [objeto]);
  return <primitive object={objeto} dispose={null} />;
}

export function Luz() {
  return (<><ambientLight intensity={1.25} /><directionalLight position={[-3, 4, 5]} intensity={1.9} /><directionalLight position={[4, -1, 3]} intensity={0.5} /></>);
}

/** Avisa quando tudo o que está no mesmo Suspense terminou de carregar. */
export function Aviso({ ao }: { ao: () => void }) {
  useEffect(() => { ao(); }, [ao]);
  return null;
}

export const menosMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
