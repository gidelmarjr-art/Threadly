import Link from "next/link";
import Fileira from "./Fileira";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-texto">
        <h1>
          <span className="linha"><span>Da linha à rua,</span></span>
          <span className="linha" style={{ "--d": "80ms" }}><span>
            <span className="bordado">bordado
              <svg viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M3 10C48 3 96 2 134 5s58 5 83 1" /></svg>
            </span> ponto a ponto</span></span>
        </h1>
        <p className="hero-sobe" style={{ "--d": "220ms" }}>Streetwear bordado para ver em 3D, de frente e de costas, antes de comprar.</p>
        <div className="hero-sobe hero-acoes" style={{ "--d": "300ms" }}>
          <Link className="botao" href="/loja">Ver a loja</Link>
          <a className="simples" href="#favoritos">Ver os favoritos</a>
        </div>
      </div>
      <Fileira />
    </section>
  );
}
