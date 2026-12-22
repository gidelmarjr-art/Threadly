import Curva from "@/components/Curva";
import Duvidas from "@/components/Duvidas";
import Faixa from "@/components/Faixa";
import Favoritos from "@/components/Favoritos";
import Hero from "@/components/Hero";
import Medidas from "@/components/Medidas";
import Orbita from "@/components/Orbita";
import Passos from "@/components/Passos";
import Varal from "@/components/Varal";

export default function Inicio() {
  return (
    <main>
      <Hero />
      <Faixa />
      <Favoritos />
      <Orbita />
      <Passos />
      <Curva />
      <Medidas />
      <Duvidas />
      <Varal />
    </main>
  );
}
