"use client";

import { useLoader, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Peca } from "@/lib/catalogo";
import { tecido, texturas } from "@/lib/tecido";

const comMeshopt = (l: GLTFLoader) => { l.setMeshoptDecoder(MeshoptDecoder); };

/** Peça com altura 1, centrada na origem. A malha é uma por forma; a cor vem do tecido. */
export function Roupa({ peca, sombra = false, leve = false }: { peca: Peca; sombra?: boolean; leve?: boolean }) {
  const modelo = useLoader(GLTFLoader, `/pecas/${peca.forma}${leve ? "-leve" : ""}.glb`, comMeshopt);
  const mapas = useLoader(THREE.TextureLoader, texturas(peca.forma, peca.arte));
  const gl = useThree((s) => s.gl);
  const [objeto, material] = useMemo(() => {
    const pano = tecido(peca.forma, peca.arte, mapas, Math.min(8, gl.capabilities.getMaxAnisotropy())), o = modelo.scene.clone(true);
    o.traverse((m) => { if (m instanceof THREE.Mesh) { m.material = pano; m.castShadow = m.receiveShadow = sombra; } });
    return [o, pano] as const;
  }, [modelo, mapas, gl, peca, sombra]);
  useEffect(() => () => material.dispose(), [material]);
  return <primitive object={objeto} dispose={null} />;
}

/** Luz de estúdio: um ambiente suave preenche e uma luz lateral revela as dobras. */
export function Luz({ sol = true }: { sol?: boolean }) {
  const gl = useThree((s) => s.gl), cena = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const gera = new THREE.PMREMGenerator(gl), sala = new RoomEnvironment(), alvo = gera.fromScene(sala, 0.04);
    cena.environment = alvo.texture; cena.environmentIntensity = 0.5;
    return () => { cena.environment = null; alvo.dispose(); sala.dispose(); gera.dispose(); };
  }, [gl, cena]);
  return sol && <directionalLight position={[-3, 4, 5]} intensity={1.9} />;
}

/** Avisa quando tudo o que está no mesmo Suspense terminou de carregar. */
export function Aviso({ ao }: { ao: () => void }) {
  useEffect(() => { ao(); }, [ao]);
  return null;
}

export const menosMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
