import Image from "next/image";
import { DUVIDAS, EMAIL, FORMAS, PECAS, foto } from "@/lib/catalogo";

const DOBRADAS = ["moletom-noite", "camiseta-giz", "moletom-vinho"].map((a) => PECAS.find((p) => p.arte === a)!);

export default function Duvidas() {
  return (
    <section id="duvidas" className="duvidas">
      <div className="duvidas-lado">
        <h2 className="titulo">Antes de você <em>comprar.</em></h2>
        <p>Não achou a sua dúvida? Escreva para <a href={`mailto:${EMAIL}?subject=D%C3%BAvida%20sobre%20a%20Threadly`}>{EMAIL}</a>.</p>
        <div className="duvidas-pilha" aria-hidden="true">{DOBRADAS.map((p) => <Image key={p.id} src={foto(p)} alt="" width={Math.round(900 * FORMAS[p.forma].razao)} height={900} sizes="260px" />)}</div>
      </div>
      <div className="duvidas-lista">
        {DUVIDAS.map(([, p, r], i) => (
          <details key={p} open={i === 0}>
            <summary>{p}<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
