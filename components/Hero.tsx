import Link from "next/link";
import { LISTA_MARCAS, PECAS } from "@/lib/catalogo";
import Fileira from "./Fileira";
import Titulo from "./Titulo";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-texto">
        <p className="hero-selo hero-sobe"><b>Em 3D</b>{PECAS.length} peças de {LISTA_MARCAS.length} marcas</p>
        <Titulo />
        <p className="hero-apoio hero-sobe" style={{ "--d": "220ms" }}>Nike, adidas, Puma, Vans e Levi’s em um lugar só. <br />Gire a peça, veja as costas e escolha o seu tamanho.</p>
        <div className="hero-sobe hero-acoes" style={{ "--d": "300ms" }}>
          <Link className="botao" href="/loja">Ver a loja</Link>
        </div>
      </div>
      <Fileira />
    </section>
  );
}
