// Prepara os modelos do site a partir de estudos/modelos/{forma}/original.glb: abaixa mangas, reduz a malha, calcula a sombra das dobras e grava public/pecas/{forma}.glb e {forma}-leve.glb.
// Uso, em uma pasta com @gltf-transform/{core,functions,extensions}, meshoptimizer, three e three-mesh-bvh: node preparar.mjs <raiz do projeto> <forma>
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const req = createRequire(pathToFileURL(process.cwd() + "/")), imp = (n) => import(pathToFileURL(req.resolve(n)).href);
const { NodeIO } = await imp("@gltf-transform/core"), F = await imp("@gltf-transform/functions"), { ALL_EXTENSIONS } = await imp("@gltf-transform/extensions"), { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = await imp("meshoptimizer");
const T = req("three"), { MeshBVH } = req("three-mesh-bvh");
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
const [, , raiz, forma] = process.argv, ALTO = 78.76; // todas as peças trabalham nesta altura, com a barra em y = 0
const AJUSTE = {
  moletom: { giro: 0.6, px: 20, py: 53, axila: 36, dentro: 18, corpo: 23, abre: 4.6, z: 0.86, punho: 47, fica: 0.13 },
  jaqueta: { giro: 0.74, px: 22.5, py: 60, axila: 48, dentro: 19, corpo: 22, abre: 1.5, z: 0.9, fica: 1 },
  camiseta: { giro: 0, z: 0.92, fica: 0.1 }, calca: { giro: 0, z: 1, fica: 0.24 },
}[forma];
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const doc = await io.read(`${raiz}/estudos/modelos/${forma}/original.glb`), raizDoc = doc.getRoot();
const prims = () => raizDoc.listMeshes().flatMap((m) => m.listPrimitives());
const caixa = () => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of prims()) { const t = p.getAttribute("POSITION"), e = []; for (let i = 0; i < t.getCount(); i++) { t.getElement(i, e); for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], e[k]); b[k] = Math.max(b[k], e[k]); } } } return [a, b]; };
const cada = (f) => { for (const p of prims()) { const pos = p.getAttribute("POSITION"), nor = p.getAttribute("NORMAL"); for (let i = 0; i < pos.getCount(); i++) { const [q, n] = f(pos.getElement(i, []), nor.getElement(i, [])); pos.setElement(i, q); nor.setElement(i, n); } } };

await doc.transform(F.flatten(), F.unweld());
for (const n of raizDoc.listNodes()) if (n.getMesh()) F.clearNodeTransform(n);
const liso = doc.createMaterial("tecido");
for (const p of prims()) { for (const s of p.listSemantics()) if (!["POSITION", "NORMAL", "TEXCOORD_0"].includes(s)) p.setAttribute(s, null); p.setMaterial(liso); }
let [a, b] = caixa(); const e = ALTO / (b[1] - a[1]), cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, y0 = a[1];
cada(([x, y, z], n) => [[(x - cx) * e, (y - y0) * e, (z - cz) * e], n]);
const A = AJUSTE;
cada(([x, y, z], [na, nb, nc]) => {
  if (!A.giro) return [[x, y, z * A.z], [na, nb, nc]];
  // acima da axila a dobra é larga; abaixo, uma linha inclinada separa a manga do corpo
  const l = Math.sign(x), fora = A.corpo + 3, linha = y > A.axila ? fora - (fora - A.dentro) * suave(A.axila, A.axila + 11, y) : fora + (A.axila - y) * 0.36, faixa = 3 + 11 * suave(A.axila - 4, A.axila + 12, y);
  const g = -l * A.giro * suave(linha - 1, linha + faixa, Math.abs(x)), s = Math.sin(g), k = Math.cos(g); let dx = x - l * A.px, dy = y - A.py;
  // punho mais curto, para não passar da barra
  const longe = Math.hypot(dx, dy); if (A.punho && longe > A.punho && Math.abs(x) > fora) { const q = (A.punho + (longe - A.punho) * 0.45) / longe; dx *= q; dy *= q; }
  const nx = l * A.px + dx * k - dy * s;
  // corpo mais reto: abre a barra e achata um pouco, como peça pendurada e não vestida
  return [[nx + Math.max(-1, Math.min(1, nx / A.corpo)) * A.abre * suave(A.axila + 15, A.axila - 28, y), A.py + dx * s + dy * k, z * A.z], [na * k - nb * s, na * s + nb * k, nc]];
});
let u0 = [1e9, 1e9], u1 = [-1e9, -1e9]; const uvs = [...new Set(prims().map((p) => p.getAttribute("TEXCOORD_0")))];
for (const t of uvs) for (let i = 0; i < t.getCount(); i++) { const q = t.getElement(i, []); for (const k of [0, 1]) { u0[k] = Math.min(u0[k], q[k]); u1[k] = Math.max(u1[k], q[k]); } }
if (forma === "moletom") for (const t of uvs) for (let i = 0; i < t.getCount(); i++) { const q = t.getElement(i, []); t.setElement(i, [q[0] - u0[0], q[1] - u0[1]]); }
await doc.transform(F.join(), F.weld(), F.simplify({ simplifier: MeshoptSimplifier, ratio: A.fica, error: 0.0015 }), F.prune({ keepAttributes: true }));

// Oclusão por vértice: escurece dobras, gola e axila sem custar textura.
const RAIOS = 48, ALCANCE = 22, ray = new T.Ray(), n = new T.Vector3(), v = new T.Vector3(), t1 = new T.Vector3(), t2 = new T.Vector3();
for (const p of prims()) {
  const pos = p.getAttribute("POSITION"), nor = p.getAttribute("NORMAL"), N = pos.getCount(), g = new T.BufferGeometry(), cor = new Uint8Array(N * 4).fill(255);
  g.setAttribute("position", new T.BufferAttribute(Float32Array.from(pos.getArray()), 3)); g.setIndex(new T.BufferAttribute(Uint32Array.from(p.getIndices().getArray()), 1));
  const bvh = new MeshBVH(g);
  for (let i = 0; i < N; i++) {
    n.fromArray(nor.getElement(i, [])).normalize(); v.fromArray(pos.getElement(i, [])); const deitado = Math.abs(n.x) > 0.9; t1.set(deitado ? 0 : 1, deitado ? 1 : 0, 0).cross(n).normalize(); t2.crossVectors(n, t1);
    let luz = 0;
    for (let r = 0; r < RAIOS; r++) {
      const u = (r + 0.5) / RAIOS, f = r * 2.39996, s = Math.sqrt(u);
      ray.direction.copy(n).multiplyScalar(Math.sqrt(1 - u)).addScaledVector(t1, Math.cos(f) * s).addScaledVector(t2, Math.sin(f) * s); ray.origin.copy(v).addScaledVector(n, 0.35);
      const h = bvh.raycastFirst(ray, T.DoubleSide, 0, ALCANCE); luz += h ? h.distance / ALCANCE : 1;
    }
    cor.fill(Math.round(255 * (0.25 + 0.75 * luz / RAIOS)), i * 4, i * 4 + 3);
  }
  p.setAttribute("COLOR_0", doc.createAccessor().setType("VEC4").setArray(cor).setNormalized(true).setBuffer(raizDoc.listBuffers()[0]));
}
[a, b] = caixa(); const alto = b[1] - a[1], m = [0, 1, 2].map((k) => (a[k] + b[k]) / 2);
cada((q, w) => [q.map((c, k) => (c - m[k]) / alto), w]);
let tri = 0; for (const p of prims()) tri += p.getIndices().getCount() / 3;
const leve = F.cloneDocument(doc); // a hero e a arara mostram muitas peças pequenas ao mesmo tempo
await leve.transform(F.simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, 24000 / tri), error: 0.0012 }), F.prune({ keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: "high" }));
await io.write(`${raiz}/public/pecas/${forma}-leve.glb`, leve);
await doc.transform(F.meshopt({ encoder: MeshoptEncoder, level: "high" }));
await io.write(`${raiz}/public/pecas/${forma}.glb`, doc);
console.log(forma, "triângulos", tri, "razao", ((b[0] - a[0]) / alto).toFixed(3), "fundura", ((b[2] - a[2]) / alto).toFixed(3), "uv", u0.map((x) => x.toFixed(2)), u1.map((x) => x.toFixed(2)));
