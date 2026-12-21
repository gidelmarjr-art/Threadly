import Link from "next/link";
import { CREDITOS, EMAIL, FORMAS, LISTA_FORMAS, LISTA_MARCAS, MARCAS } from "@/lib/catalogo";

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-links">
        <nav aria-label="Marcas">{LISTA_MARCAS.map((m) => <Link key={m} href={`/loja?marca=${m}`}>{MARCAS[m].nome}</Link>)}</nav>
        <nav aria-label="Peças">{LISTA_FORMAS.map((f) => <Link key={f} href={`/loja?peca=${f}`}>{FORMAS[f].plural}</Link>)}</nav>
        <nav aria-label="Ajuda"><Link href="/#favoritos">Favoritos</Link><Link href="/#medidas">Medidas</Link><Link href="/#duvidas">Dúvidas</Link><a href={`mailto:${EMAIL}`}>{EMAIL}</a></nav>
        <p>Loja fictícia, criada para portfólio. As peças, os preços e o estoque não são reais, e nenhuma compra é cobrada. Os nomes das marcas pertencem aos seus donos, e a Threadly não tem vínculo com eles.</p>
        <p className="creditos">Modelos 3D adaptados, com licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br">CC BY 4.0</a>: {CREDITOS.map(([peca, autor, link], i) => <span key={link}>{i > 0 && ", "}<a href={link}>{peca}</a> de {autor}</span>)}. Mudamos cores, caimento e tamanho dos arquivos.</p>
      </div>
      <p className="rodape-nome" aria-hidden="true">Threadly</p>
    </footer>
  );
}
