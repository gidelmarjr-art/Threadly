import Link from "next/link";
import { EMAIL, FORMAS, LISTA_FORMAS } from "@/lib/catalogo";

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-links">
        <nav aria-label="Peças">{LISTA_FORMAS.map((f) => <Link key={f} href={`/loja?peca=${f}`}>{FORMAS[f].plural}</Link>)}</nav>
        <nav aria-label="Ajuda"><Link href="/#favoritos">Favoritos</Link><Link href="/#medidas">Medidas</Link><Link href="/#duvidas">Dúvidas</Link><a href={`mailto:${EMAIL}`}>{EMAIL}</a></nav>
        <p>Loja fictícia, criada para portfólio. As peças, os preços e o estoque não são reais, e nenhuma compra é cobrada.</p>
      </div>
      <p className="rodape-nome" aria-hidden="true">Threadly</p>
    </footer>
  );
}
