import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Comprar from "@/components/Comprar";
import Palco from "@/components/Palco";
import Trilho from "@/components/Trilho";
import { Seta } from "@/components/Topo";
import { FORMAS, MEDIDAS, PARCELAS, PECAS, PIX, acha, foto, irmas, reais } from "@/lib/catalogo";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PECAS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = acha((await params).id);
  return p ? { title: p.nome, description: `${p.nome}, ${p.tom.toLowerCase()}. ${FORMAS[p.forma].frase} ${reais(p.preco)}.`, openGraph: { images: [foto(p)] } } : {};
}

export default async function PaginaPeca({ params }: Props) {
  const p = acha((await params).id);
  if (!p) notFound();
  const f = FORMAS[p.forma], m = p.forma === "calca" ? MEDIDAS.baixo : MEDIDAS.cima;
  const outras = PECAS.filter((x) => x.forma !== p.forma && x.id !== p.id).sort((a, b) => +b.favorito - +a.favorito).slice(0, 6);
  return (
    <main>
      <Palco key={p.id} peca={p}>
        <div className="palco-nome"><h1>{p.nome}</h1><p>{p.tom}. {f.frase}</p></div>
        <div className="palco-compra">
          <p>Cor: {p.tom}</p>
          <ul className="amostras">{irmas(p.forma).map((c) => <li key={c.id}><Link href={`/peca/${c.id}`} scroll={false} aria-current={c.id === p.id ? "page" : undefined} aria-label={c.tom} title={c.tom}><Image src={foto(c)} alt="" width={56} height={60} /></Link></li>)}</ul>
          <div><strong>{reais(p.preco)}</strong><a className="botao" href="#comprar">Escolher tamanho</a></div>
        </div>
      </Palco>
      <section id="comprar" className="secao ficha">
        <div className="ficha-foto" style={{ background: p.fundo }}><Image src={foto(p)} alt={`${p.nome} vista de frente`} width={Math.round(900 * f.razao)} height={900} sizes="(max-width: 860px) 90vw, 45vw" /></div>
        <div className="ficha-dados">
          <h2>Escolha o seu tamanho</h2>
          <p className="preco">{reais(p.preco)}</p>
          <p>{PARCELAS}x de {reais(p.preco / PARCELAS)} sem juros, ou <strong>{reais(p.preco * (1 - PIX))} no Pix</strong></p>
          <Comprar key={p.id} peca={p} rotuloMedidas="Qual é o meu?" />
          <details open><summary>Medidas da peça<Seta /></summary>
            <table><thead><tr><th scope="col">Tamanho</th><th scope="col">{m.ponto}</th><th scope="col">Comprimento</th></tr></thead>
              <tbody>{m.tamanhos.map((t) => <tr key={t.t}><th scope="row">{t.t}</th><td>{t.peca} cm</td><td>{t.comp} cm</td></tr>)}</tbody></table>
          </details>
          <details><summary>Tecido e acabamento<Seta /></summary><p>{f.materia} {f.detalhe}</p></details>
          <details><summary>Entrega e troca<Seta /></summary><p>O pedido sai em 1 dia útil, com frete grátis a partir de R$ 350. Você tem 30 dias para trocar, e a primeira troca é grátis.</p></details>
        </div>
      </section>
      <Trilho titulo="Combina com" pecas={outras} />
    </main>
  );
}
