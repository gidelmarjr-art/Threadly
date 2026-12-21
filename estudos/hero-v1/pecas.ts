/** Para trocar uma peça provisória pelo modelo final, basta substituir o GLB. */
export type Peca = { id: string; nome: string; arquivo: string; altura: number };

export const PECAS: Peca[] = [
  { id: "moletom-preto", nome: "Moletom", arquivo: "/pecas/moletom-preto.glb", altura: 1 },
  { id: "camiseta", nome: "Camiseta", arquivo: "/pecas/camiseta.glb", altura: 0.94 },
  { id: "calca", nome: "Calça", arquivo: "/pecas/calca.glb", altura: 1.14 },
  { id: "jaqueta", nome: "Jaqueta", arquivo: "/pecas/jaqueta.glb", altura: 1 },
  { id: "moletom-verde", nome: "Moletom verde", arquivo: "/pecas/moletom-verde.glb", altura: 1 },
];
