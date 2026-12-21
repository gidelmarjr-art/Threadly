import Image from "next/image";
import Link from "next/link";
import { FORMAS, FRETE_GRATIS, PARCELAS, PIX, foto, reais, type Peca } from "@/lib/catalogo";

export default function CartaoPeca({ peca: p, prioridade }: { peca: Peca; prioridade?: boolean }) {
  const f = FORMAS[p.forma], tem = f.tamanhos.filter((t) => !p.esgotados.includes(t));
  return (
    <Link href={`/peca/${p.id}`} className="peca">
      <span className="peca-foto" style={{ background: p.fundo }}>
        {p.preco >= FRETE_GRATIS && <span className="selo">Frete grátis</span>}
        <Image src={foto(p)} alt="" width={Math.round(900 * f.razao)} height={900} sizes="(max-width: 700px) 60vw, 30vw" loading={prioridade ? "eager" : "lazy"} />
      </span>
      <strong>{p.nome}</strong>
      <span>{p.tom}{p.favorito && ", favorito da casa"}</span>
      <span className="peca-preco">{reais(p.preco)}</span>
      <span>{PARCELAS}x de {reais(p.preco / PARCELAS)} sem juros</span>
      <span className="pix">{reais(p.preco * (1 - PIX))} no Pix</span>
      <span>{tem.length === f.tamanhos.length ? "Todos os tamanhos" : `Tamanhos ${tem.join(", ")}`}</span>
    </Link>
  );
}
