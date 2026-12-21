import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";

const titulo = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--fonte-titulo", display: "swap" });
const texto = Hanken_Grotesk({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });

export const metadata: Metadata = {
  title: "Threadly, streetwear bordado em 3D",
  description: "Moletons, camisetas, calças e jaquetas com bordado. Gire cada peça em 3D antes de escolher.",
};
export const viewport: Viewport = { themeColor: "#e9e9e6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
