const FRASES = ["Nike, adidas, Puma, Vans e Levi’s", "Troca em até 30 dias", "6x sem juros", "5% de desconto no Pix", "Frete grátis a partir de R$ 350"];

export default function Faixa() {
  return (
    <section className="faixa" aria-label="Vantagens">
      <ul className="so-leitor">{FRASES.map((f) => <li key={f}>{f}</li>)}</ul>
      <div className="faixa-fita" aria-hidden="true">
        {[0, 1].map((k) => (
          <div key={k}>{[...FRASES, ...FRASES].map((f, i) => (
            <span key={i}>{f}<svg viewBox="0 0 60 12" width="60" height="12"><path d="M2 6h10M18 6h10M34 6h10M50 6h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></span>
          ))}</div>
        ))}
      </div>
    </section>
  );
}
