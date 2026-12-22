import Link from "next/link";
import Fileira from "./Fileira";
import Titulo from "./Titulo";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-texto">
        <Titulo />
        <p className="hero-sobe" style={{ "--d": "220ms" }}>Nike, adidas, Puma, Vans e Levi’s para ver em 3D, de frente e de costas.</p>
        <div className="hero-sobe hero-acoes" style={{ "--d": "300ms" }}>
          <Link className="botao" href="/loja">Ver a loja</Link>
          <a className="simples" href="#favoritos">Ver os favoritos</a>
        </div>
      </div>
      <Fileira />
    </section>
  );
}
