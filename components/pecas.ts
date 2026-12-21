/** Para trocar uma peça provisória pelo modelo final, basta substituir o GLB. */
export type Peca = {
  id: string;
  nome: string;
  arquivo: string;
  /** largura dividida pela altura do modelo */
  razao: number;
  /** cor do cartão e tamanho dele na fileira */
  fundo: string;
  porte: "alto" | "medio" | "baixo";
};

export const PECAS: Peca[] = [
  { id: "calca", nome: "Calça", arquivo: "/pecas/calca.glb", razao: 0.51, fundo: "#c3cfd8", porte: "medio" },
  { id: "camiseta", nome: "Camiseta", arquivo: "/pecas/camiseta.glb", razao: 0.98, fundo: "#4b5540", porte: "baixo" },
  { id: "moletom-preto", nome: "Moletom preto", arquivo: "/pecas/moletom-preto.glb", razao: 0.93, fundo: "#f0861c", porte: "alto" },
  { id: "jaqueta", nome: "Jaqueta", arquivo: "/pecas/jaqueta.glb", razao: 0.93, fundo: "#d3d1c8", porte: "baixo" },
  { id: "moletom-verde", nome: "Moletom verde", arquivo: "/pecas/moletom-verde.glb", razao: 0.93, fundo: "#24304a", porte: "medio" },
];
