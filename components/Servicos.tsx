import Entra from "./Entra";

const LISTA = [
  ["R$ 350", "Frete grátis", "A partir desse valor, para todo o Brasil. O pedido sai em 1 dia útil."],
  ["6x", "Sem juros", "No cartão, com a parcela já ao lado do preço."],
  ["5%", "Desconto no Pix", "O pagamento é confirmado na hora."],
  ["30 dias", "Para trocar", "A primeira troca é grátis, com a peça sem uso e com etiqueta."],
];

export default function Servicos() {
  return (
    <Entra className="servicos" aria-labelledby="servicos-titulo">
      <h2 id="servicos-titulo" className="so-leitor">Condições de compra</h2>
      <ul>{LISTA.map(([n, t, d], i) => <li key={n} style={{ "--i": i }}><span className="corte"><strong className="forte">{n}</strong></span><h3>{t}</h3><p>{d}</p></li>)}</ul>
    </Entra>
  );
}
