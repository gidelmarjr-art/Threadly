import type { Metadata } from "next";
import Finalizar from "@/components/Finalizar";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };
export default function PaginaFinalizar() { return <main className="finalizar"><Finalizar /></main>; }
