import type { Metadata } from "next";
import { Suspense } from "react";
import Loja from "@/components/Loja";
import { LISTA_MARCAS, PECAS } from "@/lib/catalogo";

export const metadata: Metadata = { title: "Loja", description: "Todas as peças da Threadly, com filtro por marca, tamanho, cor e preço." };

export default function PaginaLoja() {
  return (
    <main className="loja">
      <div className="loja-topo"><h1>Loja</h1><p>{PECAS.length} peças de {LISTA_MARCAS.length} marcas. Abra qualquer uma para girar em 3D antes de escolher o tamanho.</p></div>
      <Suspense fallback={<p className="carregando">Carregando as peças</p>}><Loja /></Suspense>
    </main>
  );
}
