import Image from "next/image";
import Link from "next/link";
import Cores from "@/components/Cores";
import Duvidas from "@/components/Duvidas";
import Escolha from "@/components/Escolha";
import Faixa from "@/components/Faixa";
import Favoritos from "@/components/Favoritos";
import Hero from "@/components/Hero";
import { Flecha } from "@/components/Icones";
import Medidas from "@/components/Medidas";
import Trilho from "@/components/Trilho";
import { PECAS, foto } from "@/lib/catalogo";

const CONDICOES = [
  ["R$ 350", "Frete grátis a partir daqui", "Abaixo disso, o valor depende do CEP e aparece antes de pagar. O pedido sai em 1 dia útil."],
  ["6x", "Sem juros no cartão", "A parcela já aparece ao lado do preço de cada peça, sem surpresa no fim."],
  ["5%", "De desconto no Pix", "O pagamento é confirmado na hora, e o pedido entra na fila de envio no mesmo dia."],
  ["30 dias", "Para trocar o tamanho", "A primeira troca é grátis. Basta a peça estar sem uso e com a etiqueta."],
];

export default function Inicio() {
  return (
    <main>
      <Hero />
      <Faixa />
      <Favoritos />
      <section className="secao condicoes">
        <div className="titulo-lado"><h2>Comprar é simples</h2><a className="sublinhado" href="#duvidas">Ler todas as condições</a></div>
        <ul>{CONDICOES.map(([n, t, d]) => <li key={n}><strong>{n}</strong><h3>{t}</h3><p>{d}</p></li>)}</ul>
      </section>
      <Trilho titulo="Até R$ 350" pecas={PECAS.filter((p) => p.preco <= 350).slice(0, 10)} />
      <Cores />
      <Medidas />
      <Escolha />
      <Duvidas />
      <section className="painel chamada">
        <div>
          <h2>Entre na loja e <br />ache a sua peça</h2>
          <p>São {PECAS.length} peças. Filtre por marca, tamanho e preço, depois gire em 3D e veja de todos os lados.</p>
          <Link className="botao laranja" href="/loja">Ver a loja <Flecha /></Link>
        </div>
        <div className="chamada-pecas" aria-hidden="true">
          {["jaqueta-areia", "moletom-asfalto", "calca-giz"].map((id) => { const p = PECAS.find((x) => x.arte === id)!; return <Image key={id} src={foto(p)} alt="" width={840} height={900} sizes="30vw" />; })}
        </div>
      </section>
    </main>
  );
}
