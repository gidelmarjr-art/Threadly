"use client";

import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { PECAS } from "./pecas";

type Lugar = { x: number; y: number; z: number; tam: number; ry: number; rz: number };
// x e y em fração da tela (0 = centro); tam em fração da altura.
const LARGO: Lugar[] = [
  { x: 0, y: -0.14, z: 0.4, tam: 0.47, ry: 0, rz: 0 },
  { x: -0.385, y: 0.2, z: -0.3, tam: 0.27, ry: 0.5, rz: 0.12 },
  { x: 0.375, y: 0.17, z: -0.3, tam: 0.31, ry: -0.5, rz: -0.1 },
  { x: -0.3, y: -0.24, z: -0.1, tam: 0.31, ry: 0.42, rz: -0.1 },
  { x: 0.315, y: -0.25, z: -0.1, tam: 0.29, ry: -0.42, rz: 0.12 },
];
const ESTREITO: Lugar[] = [
  { x: 0, y: -0.085, z: 0.4, tam: 0.33, ry: 0, rz: 0 },
  { x: -0.33, y: 0.145, z: -0.4, tam: 0.15, ry: 0.5, rz: 0.12 },
  { x: 0.34, y: 0.135, z: -0.4, tam: 0.165, ry: -0.5, rz: -0.1 },
  { x: -0.35, y: -0.275, z: -0.2, tam: 0.155, ry: 0.42, rz: -0.1 },
  { x: 0.35, y: -0.275, z: -0.2, tam: 0.155, ry: -0.42, rz: 0.12 },
];
const ABRE = 0.75; // segundos com as peças empilhadas antes de se espalharem
const suave = (de: number, para: number, vel: number, dt: number) => THREE.MathUtils.damp(de, para, vel, dt);

type Props = { ordem: number[]; visivel: boolean; aoEscolher: (i: number) => void; aoMexer: () => void; aoCarregar: () => void };
type Relogio = { t: number; ax: number; ay: number };

function Pecas({ ordem, aoEscolher, aoMexer, aoCarregar, parado }: Omit<Props, "visivel"> & { parado: boolean }) {
  const modelos = useLoader(GLTFLoader, PECAS.map((p) => p.arquivo));
  const { viewport, gl, invalidate } = useThree();
  const lugares = viewport.width / viewport.height > 0.95 ? LARGO : ESTREITO;
  const grupos = useRef<(THREE.Group | null)[]>([]);
  const relogio = useRef<Relogio>({ t: 0, ax: 0, ay: 0 });
  const giro = useRef({ ativo: false, x: 0, ang: 0, vel: 0, moveu: 0 });
  const centro = ordem[0];

  useEffect(() => {
    const max = gl.capabilities.getMaxAnisotropy();
    modelos.forEach((m) => m.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const mat = o.material as THREE.MeshStandardMaterial;
      if (mat.map) mat.map.anisotropy = Math.min(8, max);
    }));
    invalidate();
    aoCarregar();
  }, [modelos, gl, invalidate, aoCarregar]);

  // Volta de frente pelo caminho mais curto quando outra peça assume o centro.
  useEffect(() => { giro.current.ang = 0; giro.current.vel = 0; invalidate(); }, [centro, lugares, invalidate]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = relogio.current;
      if (e.pointerType === "mouse") { r.ax = (e.clientX / innerWidth) * 2 - 1; r.ay = (e.clientY / innerHeight) * 2 - 1; }
      const g = giro.current;
      if (!g.ativo) return;
      const dx = e.clientX - g.x;
      g.x = e.clientX; g.moveu += Math.abs(dx); g.ang += dx * 0.011; g.vel = dx * 0.011 * 60;
      invalidate();
    };
    const solta = () => { giro.current.ativo = false; document.body.style.cursor = ""; };
    addEventListener("pointermove", move);
    addEventListener("pointerup", solta);
    addEventListener("pointercancel", solta);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", solta); removeEventListener("pointercancel", solta); document.body.style.cursor = ""; };
  }, [invalidate]);

  useFrame((_, passo) => {
    const dt = Math.min(passo, 1 / 30);
    const r = relogio.current, g = giro.current;
    r.t += dt;
    if (!g.ativo) {
      g.ang += g.vel * dt; g.vel = suave(g.vel, 0, 3, dt);
      // Ao soltar, a peça termina sempre de frente ou de costas.
      if (Math.abs(g.vel) < 1.5) g.ang = suave(g.ang, Math.round(g.ang / Math.PI) * Math.PI, 3.5, dt);
    }
    ordem.forEach((peca, lugar) => {
      const o = grupos.current[peca];
      if (!o) return;
      const l = lugares[lugar], t = r.t;
      const noCentro = lugar === 0;
      const aberto = parado || t > ABRE + (noCentro ? 0 : lugar * 0.07);
      const onda = parado ? 0 : Math.sin(t * 0.8 + peca * 1.9);
      let x = l.x * viewport.width, y = l.y * viewport.height + onda * 0.045, z = l.z;
      let tam = l.tam * viewport.height * PECAS[peca].altura;
      let ry = l.ry + (parado ? 0 : r.ax * 0.22 + Math.sin(t * 0.55 + peca) * 0.16);
      let rz = l.rz + onda * 0.025;
      const rx = parado ? 0 : r.ay * 0.1;
      if (noCentro) ry += g.ang;
      if (!aberto) {
        // Pilha inicial: todas juntas, em leque.
        x = 0; y = (lugares[0].y - 0.01) * viewport.height; z = -lugar * 0.32; ry = 0; rz = (lugar % 2 ? 1 : -1) * lugar * 0.075;
        tam = lugares[0].tam * viewport.height * 0.95 * PECAS[peca].altura;
      }
      const v = parado ? 1e4 : aberto ? 4.2 : 9;
      o.position.set(suave(o.position.x, x, v, dt), suave(o.position.y, y, v, dt), suave(o.position.z, z, v, dt));
      o.rotation.set(suave(o.rotation.x, rx, v, dt), suave(o.rotation.y, ry, noCentro && g.ativo ? 22 : v * 1.2, dt), suave(o.rotation.z, rz, v, dt));
      o.scale.setScalar(suave(o.scale.x, tam, v, dt));
    });
  });

  return ordem.map((_, peca) => (
    <group key={PECAS[peca].id} ref={(o) => { if (o && !grupos.current[peca]) { o.scale.setScalar(0.01); o.rotation.y = -1.6; } grupos.current[peca] = o; }}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (peca !== centro) return;
        Object.assign(giro.current, { ativo: true, x: e.clientX, vel: 0, moveu: 0 });
        document.body.style.cursor = "grabbing";
        aoMexer();
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (peca !== centro) aoEscolher(peca); }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (!giro.current.ativo) document.body.style.cursor = peca === centro ? "grab" : "pointer"; }}
      onPointerOut={() => { if (!giro.current.ativo) document.body.style.cursor = ""; }}>
      <primitive object={modelos[peca].scene} />
    </group>
  ));
}

/** A linha da marca: costura o espaço entre as peças enquanto elas se abrem. */
function Linha({ parado }: { parado: boolean }) {
  const { viewport } = useThree();
  const { width: w, height: h } = viewport;
  const t = useRef(0);
  const geo = useMemo(() => {
    const p = w / h > 0.95
      ? [[-0.56, 0.02, -1], [-0.43, -0.03, -0.9], [-0.3, 0.05, -0.9], [-0.2, -0.12, -0.8], [-0.24, -0.4, -0.7], [-0.09, -0.43, -0.6], [0.0, -0.18, -0.9], [0.13, -0.02, -0.9], [0.2, -0.2, -0.8], [0.18, -0.42, -0.7], [0.34, -0.45, -0.8], [0.46, -0.2, -0.9], [0.42, -0.02, -1], [0.56, 0.06, -1]]
      : [[-0.62, -0.02, -1], [-0.36, 0.0, -0.9], [-0.42, -0.2, -0.8], [-0.12, -0.36, -0.7], [0.12, -0.36, -0.7], [0.0, -0.1, -0.9], [0.36, -0.02, -0.9], [0.4, -0.2, -0.9], [0.62, -0.24, -1]];
    const curva = new THREE.CatmullRomCurve3(p.map(([x, y, z]) => new THREE.Vector3(x * w, y * h, z)), false, "centripetal");
    return new THREE.TubeGeometry(curva, 420, h * 0.0021, 6);
  }, [w, h]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 1 / 30);
    const k = parado ? 1 : THREE.MathUtils.clamp((t.current - ABRE) / 2.4, 0, 1);
    const total = geo.index!.count;
    geo.setDrawRange(0, Math.floor(((1 - (1 - k) ** 3) * total) / 36) * 36);
  });
  return <mesh geometry={geo} raycast={() => null}><meshBasicMaterial color="#f0861c" /></mesh>;
}

export default function CenaHero({ visivel, ...resto }: Props) {
  const parado = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  return (
    <Canvas flat dpr={[1, 1.75]} camera={{ position: [0, 0, 9], fov: 32 }} gl={{ antialias: true, alpha: true }}
      frameloop={!visivel ? "never" : parado ? "demand" : "always"}>
      <ambientLight intensity={1.25} />
      <directionalLight position={[-3, 4, 5]} intensity={1.9} />
      <directionalLight position={[4, -1, 3]} intensity={0.5} />
      <Suspense fallback={null}>
        <Pecas {...resto} parado={parado} />
        <Linha parado={parado} />
      </Suspense>
    </Canvas>
  );
}
