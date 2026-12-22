import Campanha from "@/components/Campanha";
import Categorias from "@/components/Categorias";
import Duvidas from "@/components/Duvidas";
import Faixa from "@/components/Faixa";
import Hero from "@/components/Hero";
import Lancamento from "@/components/Lancamento";
import Look from "@/components/Look";
import Marcas from "@/components/Marcas";
import Medidas from "@/components/Medidas";
import Servicos from "@/components/Servicos";
import Vitrine from "@/components/Vitrine";

export default function Inicio() {
  return (
    <main>
      <Hero />
      <Faixa />
      <Vitrine />
      <Campanha imagem="/campanha/rua-uniforme.webp" alt="Quatro pessoas de costas, com o capuz do moletom na cabeça, olhando para as montanhas" foco="62% 50%" linhas={["Moletom", "é uniforme"]} texto="Oito cores, quatro marcas e o mesmo capuz largo." links={[{ nome: "Ver moletons", href: "/loja?peca=moletom" }, { nome: "Ver tudo", href: "/loja" }]} />
      <Categorias />
      <Lancamento />
      <Look />
      <Marcas />
      <Medidas />
      <Servicos />
      <Duvidas />
    </main>
  );
}
