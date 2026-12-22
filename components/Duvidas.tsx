import { DUVIDAS, EMAIL } from "@/lib/catalogo";
import Entra from "./Entra";
import { Mais } from "./Icones";

export default function Duvidas() {
  return (
    <Entra id="duvidas" className="duvidas" aria-labelledby="duvidas-titulo">
      <div className="duvidas-lado">
        <h2 id="duvidas-titulo" className="forte">Precisa de ajuda?</h2>
        <p>Não achou a sua dúvida? Escreva para <a href={`mailto:${EMAIL}?subject=D%C3%BAvida%20sobre%20a%20Threadly`}>{EMAIL}</a>.</p>
      </div>
      <div className="duvidas-lista">
        {DUVIDAS.map(([, p, r], i) => <details key={p} open={i === 0}><summary>{p}<Mais /></summary><p>{r}</p></details>)}
      </div>
    </Entra>
  );
}
