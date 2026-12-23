import Link from "next/link";
import { CREDITOS, EMAIL, FOTOS, FORMAS, LISTA_FORMAS, LISTA_MARCAS, MARCAS } from "@/lib/catalogo";
import { Logo } from "./Icones";

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-links">
        <nav aria-labelledby="rodape-marcas"><h2 id="rodape-marcas">Marcas</h2>{LISTA_MARCAS.map((m) => <Link key={m} href={`/loja?marca=${m}`}>{MARCAS[m].nome}</Link>)}</nav>
        <nav aria-labelledby="rodape-pecas"><h2 id="rodape-pecas">Produtos</h2>{LISTA_FORMAS.map((f) => <Link key={f} href={`/loja?peca=${f}`}>{FORMAS[f].plural}</Link>)}</nav>
        <nav aria-labelledby="rodape-precos"><h2 id="rodape-precos">Preços</h2><Link href="/loja?preco=ate-200">Até R$ 200</Link><Link href="/loja?preco=200-350">R$ 200 a R$ 350</Link><Link href="/loja?preco=mais-350">Acima de R$ 350</Link></nav>
        <nav aria-labelledby="rodape-ajuda"><h2 id="rodape-ajuda">Ajuda</h2><Link href="/#favoritos">Favoritos</Link><Link href="/#medidas">Medidas</Link><Link href="/#duvidas">Dúvidas</Link><a href={`mailto:${EMAIL}`}>{EMAIL}</a></nav>
      </div>
      <p className="rodape-nome" aria-hidden="true"><Logo />Threadly</p>
      <div className="rodape-base">
        <p>Loja fictícia, criada para portfólio. As peças, os preços e o estoque não são reais, e nenhuma compra é cobrada. Os nomes das marcas pertencem aos seus donos, e a Threadly não tem vínculo com eles nem com as pessoas das fotos.</p>
        <p>Modelos 3D adaptados, com licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br">CC BY 4.0</a>: {CREDITOS.map(([peca, autor, link], i) => <span key={link}>{i > 0 && ", "}<a href={link}>{peca}</a> de {autor}</span>)}. Mudamos cores, caimento e tamanho dos arquivos.</p>
        <p>Fotos do <a href="https://unsplash.com/license">Unsplash</a>: {FOTOS.map(([autor, id], i) => <span key={id}>{i > 0 && ", "}<a href={`https://unsplash.com/photos/${id}`}>{autor}</a></span>)}.</p>
      </div>
    </footer>
  );
}
