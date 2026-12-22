import type { Metadata, Viewport } from "next";
import { Archivo, Hanken_Grotesk, Newsreader } from "next/font/google";
import Link from "next/link";
import Abertura from "@/components/Abertura";
import Rodape from "@/components/Rodape";
import { ProvedorSacola } from "@/components/Sacola";
import Topo from "@/components/Topo";
import "./globals.css";

const titulo = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--fonte-titulo", display: "swap" });
const texto = Hanken_Grotesk({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });
const forte = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--fonte-forte", display: "swap" });

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(dominio ? `https://${dominio}` : "http://localhost:3000"),
  title: { default: "Threadly, streetwear em 3D", template: "%s | Threadly" },
  description: "Moletons, camisetas, calças e jaquetas de Nike, adidas, Puma, Vans e Levi’s para girar em 3D. Loja fictícia de portfólio.",
};
export const viewport: Viewport = { themeColor: "#161616" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning data-scroll-behavior="smooth" className={`${titulo.variable} ${texto.variable} ${forte.variable}`}>
      <body>
        <ProvedorSacola>
          <Abertura />
          <div className="avisos"><p>Frete grátis a partir de R$ 350</p><p>6x sem juros no cartão</p><p>5% de desconto no Pix</p><p>Primeira troca grátis em 30 dias</p><Link href="/#duvidas">Ajuda</Link></div>
          <Topo />
          {children}
          <Rodape />
        </ProvedorSacola>
      </body>
    </html>
  );
}
