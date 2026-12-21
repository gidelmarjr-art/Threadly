import * as THREE from "three";

/** Cor das peças de malha. O jeans traz a cor na própria textura. */
const TINTA: Record<string, string> = { asfalto: "#19191a", giz: "#efe9de", vinho: "#5c1b29", ceu: "#a3c4e6", mato: "#59683f", noite: "#1b2742", cimento: "#a7a8aa", terra: "#64483a" };
const jeans = (forma: string) => forma === "calca" || forma === "jaqueta";

/** Cor e relevo do tecido, nesta ordem. */
export const texturas = (forma: string, arte: string) => (jeans(forma) ? [`${arte}.webp`, `${forma}-normal.webp`] : ["malha-cor.webp", "malha-normal.webp"]).map((x) => `/pecas/tecido/${x}`);

/** Material da peça. A sombra das dobras vem gravada nos vértices do modelo. */
export function tecido(forma: string, arte: string, [cor, relevo]: THREE.Texture[], nitidez = 8) {
  for (const t of [cor, relevo]) {
    if (t.anisotropy === nitidez && !t.flipY) continue;
    t.flipY = false; t.anisotropy = nitidez; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (!jeans(forma)) t.repeat.setScalar(5);
    if (t === cor) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
  }
  return new THREE.MeshStandardMaterial({
    map: cor, normalMap: relevo, normalScale: new THREE.Vector2(1, 1).multiplyScalar(jeans(forma) ? 0.9 : 0.6), vertexColors: true, side: THREE.DoubleSide,
    color: jeans(forma) ? "#fff" : TINTA[arte.split("-")[1]], roughness: 0.95, metalness: 0,
  });
}
