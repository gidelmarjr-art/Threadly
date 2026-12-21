"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { FAVORITOS, type Peca } from "@/lib/catalogo";
import { BARRA, GANCHO, type Cabide, type Medida } from "./Favoritos";
import { Aviso, Luz, Roupa } from "./Roupa";

type Props = { cabides: Cabide[]; medida: RefObject<Medida>; desenhar: RefObject<((t: number) => void) | null>; aoCarregar: () => void };
const FOV = 16, DE_LADO = 1.32, PERTO = 170;

/** Gancho de metal em pixels e madeira na escala da peça. */
function Suporte({ peca, tamanho }: { peca: Peca; tamanho: RefObject<THREE.Group | null> }) {
  const [gancho, madeira] = useMemo(() => {
    const v = (x: number, y: number) => new THREE.Vector3(x, y, 0), calca = peca.forma === "calca";
    const arco = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1.08 - (i / 14) * 1.35); return v(Math.cos(a) * 9, Math.sin(a) * 9 - 3); });
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...arco, v(2, -16), v(0, -24), v(0, -GANCHO - 8)]), 48, 1.7, 8);
    const l = { moletom: 0.09, camiseta: 0.15, jaqueta: 0.13, calca: 0.15 }[peca.forma], q = calca ? 0.012 : 0.05;
    const m = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(-l, -q), v(-l * 0.5, -q * 0.42), v(0, 0), v(l * 0.5, -q * 0.42), v(l, -q)]), 32, 0.0125, 10);
    return [g, m];
  }, [peca.forma]);
  useEffect(() => () => { gancho.dispose(); madeira.dispose(); }, [gancho, madeira]);
  return (
    <>
      <mesh geometry={gancho} castShadow><meshStandardMaterial color="#6d6f72" roughness={0.35} metalness={0.2} /></mesh>
      <group ref={tamanho} position={[0, -GANCHO - 9, 0]}><mesh geometry={madeira} castShadow><meshStandardMaterial color="#c99a66" roughness={0.7} /></mesh></group>
    </>
  );
}

function Pecas({ cabides, medida, desenhar }: Omit<Props, "aoCarregar">) {
  const { camera, size, advance } = useThree();
  const cabide = useRef<(THREE.Group | null)[]>([]), roupa = useRef<(THREE.Group | null)[]>([]);
  const madeiras = useMemo(() => FAVORITOS.map(() => ({ current: null as THREE.Group | null })), []);
  const luz = useRef<THREE.DirectionalLight>(null);

  useEffect(() => { desenhar.current = (t) => advance(t); return () => { desenhar.current = null; }; }, [advance, desenhar]);
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera, l = luz.current;
    c.position.z = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    c.near = 100; c.far = c.position.z * 2; c.updateProjectionMatrix();
    if (!l) return;
    const s = l.shadow.camera; s.left = -size.width / 2 - 100; s.right = -s.left; s.top = size.height / 2 + 60; s.bottom = -s.top; s.near = 10; s.far = 2600; s.updateProjectionMatrix();
  }, [camera, size]);

  useFrame(() => {
    const m = medida.current, longe = camera.position.z, barra = size.height / 2 - BARRA;
    FAVORITOS.forEach((p, i) => {
      const o = cabide.current[i], r = roupa.current[i], w = madeiras[i].current, c = cabides[i];
      if (!o || !r) return;
      const mede = m.peca * (p.forma === "calca" ? 1.04 : 1);
      // De lado na arara; a escolhida vira de frente. Solta, vem para perto e mostra as costas.
      // O atan desconta a perspectiva, para as pontas da arara aparecerem tão de lado quanto o meio.
      const giro = (DE_LADO - Math.atan(c.x / longe)) * (1 - c.frente) + Math.PI * c.costas + c.balanco * 0.9;
      const z = c.solta * PERTO, k = 1 - z / longe;
      o.position.set(c.x * k, barra * k, z);
      o.rotation.set(0, 0, c.balanco);
      r.rotation.y = giro; r.position.y = -GANCHO - mede / 2; r.scale.setScalar(mede);
      if (w) { w.scale.setScalar(m.peca); w.rotation.y = giro; }
    });
  });

  return (
    <>
      <Luz sol={false} />
      <directionalLight ref={luz} position={[-420, 620, 1100]} intensity={1.9} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={7} shadow-bias={-0.0006} shadow-normalBias={1.5} />
      <mesh position={[0, 0, -120]} receiveShadow><planeGeometry args={[size.width * 1.4, size.height * 1.5]} /><shadowMaterial opacity={0.13} /></mesh>
      <mesh position={[0, size.height / 2 - BARRA - 4, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[5, 5, size.width * 1.2, 16]} /><meshStandardMaterial color="#3a3b3d" roughness={0.4} metalness={0.2} /></mesh>
      {FAVORITOS.map((p, i) => (
        <group key={p.id} ref={(o) => { cabide.current[i] = o; }}>
          <Suporte peca={p} tamanho={madeiras[i]} />
          <group ref={(o) => { roupa.current[i] = o; }}><Roupa peca={p} sombra leve /></group>
        </group>
      ))}
    </>
  );
}

export default function CenaArara({ aoCarregar, ...resto }: Props) {
  return (
    <Canvas flat shadows="percentage" dpr={[1, 1.75]} camera={{ fov: FOV }} gl={{ antialias: true, alpha: true }} frameloop="never">
      <Suspense fallback={null}><Pecas {...resto} /><Aviso ao={aoCarregar} /></Suspense>
    </Canvas>
  );
}
