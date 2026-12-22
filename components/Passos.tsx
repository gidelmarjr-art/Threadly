"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { FORMAS, PARCELAS, PECAS, PIX, foto, reais } from "@/lib/catalogo";
import { limita, useQuadros } from "@/lib/rolagem";
import { Flecha, Logo } from "./Icones";

const CORES = ["moletom-ceu", "moletom-vinho", "moletom-mato", "moletom-asfalto"].map((a) => PECAS.find((p) => p.arte === a)!);
const FINAL = CORES[CORES.length - 1];
const ETAPAS = [
  { nome: "A escolha", texto: "Filtre por marca, cor e preço. Depois gire a peça em 3D e veja a frente e as costas.", link: ["/loja", "Ver a loja"] },
  { nome: "A medida", texto: "Passe a fita no tórax ou na cintura. O guia diz o seu tamanho e quantas peças temos nele.", link: ["#medidas", "Achar o meu tamanho"], fundo: "#e9b63b" },
  { nome: "O pagamento", texto: "Pix com 5% de desconto, cartão em até 6x sem juros ou boleto. O total aparece antes de pagar.", fundo: "#7fa8a1" },
  { nome: "A entrega", texto: "O pedido sai em 1 dia útil e leva de 2 a 9 dias úteis. A partir de R$ 350, o frete é grátis.", fundo: "#a5cbe0" },
  { nome: "A troca", texto: "Não serviu? Você tem 30 dias para trocar, e a primeira troca é grátis. Basta estar sem uso e com a etiqueta.", link: ["#duvidas", "Ler as dúvidas"], fundo: "#efaab2" },
] as const;
const N = ETAPAS.length;

/** Cinco etapas presas na tela. A mesma peça atravessa todas: é escolhida, medida, paga, embalada e trocada. */
export default function Passos() {
  const secao = useRef<HTMLElement>(null), palco = useRef<HTMLDivElement>(null), cm = useRef<HTMLSpanElement>(null);
  const [etapa, setEtapa] = useState(0), [cor, setCor] = useState(0), [maior, setMaior] = useState(false);

  useQuadros(secao, (_, rolado, calmo) => {
    if (calmo) return;
    const bruto = Math.min(rolado * N, N - 0.001), i = Math.floor(bruto), t = limita((bruto - i) / 0.82);
    setEtapa(i);
    setCor(i ? CORES.length - 1 : Math.min(CORES.length - 1, Math.floor(t * CORES.length)));
    setMaior(i === N - 1 && t > 0.4);
    palco.current?.style.setProperty("--t", t.toFixed(3));
    if (i === 1 && cm.current) cm.current.textContent = `${Math.round(60 + t * 38)} cm`;
  });
  const vai = (i: number) => {
    const el = secao.current;
    if (!el) return;
    const sobra = el.offsetHeight - innerHeight;
    if (sobra < 1) return setEtapa(i);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + sobra * ((i + 0.62) / N), behavior: "smooth" });
  };
  const e = ETAPAS[etapa], fundo = "fundo" in e ? e.fundo : CORES[cor].fundo;

  return (
    <section ref={secao} className="passos" aria-labelledby="passos-titulo">
      <div className="passos-tela">
        <div ref={palco} className="passos-palco" data-etapa={etapa} style={{ background: fundo }} aria-hidden="true">
          <span className="passo-letra" key={maior ? "G" : "M"}>{maior ? "G" : "M"}</span>
          <span className="caixa-fundo" />
          <div className="passo-peca" data-maior={maior ? "" : undefined}>
            {CORES.map((p, i) => <Image key={p.id} src={foto(p)} alt="" width={Math.round(900 * FORMAS.moletom.razao)} height={900} sizes="(max-width: 860px) 70vw, 32vw" data-ativa={i === cor ? "" : undefined} />)}
          </div>
          <div className="passo-fita"><i /><span ref={cm}>98 cm</span></div>
          <dl className="passo-recibo">
            <div><dt>{FINAL.nome}</dt><dd>{reais(FINAL.preco)}</dd></div>
            <div><dt>Desconto no Pix</dt><dd>− {reais(FINAL.preco * PIX)}</dd></div>
            <div><dt>Total no Pix</dt><dd>{reais(FINAL.preco * (1 - PIX))}</dd></div>
            <div><dt>Ou {PARCELAS}x sem juros</dt><dd>{reais(FINAL.preco / PARCELAS)}</dd></div>
          </dl>
          <div className="caixa"><span><Logo />Threadly</span></div>
        </div>
        <div className="passos-texto">
          <h2 id="passos-titulo" className="titulo">Como a peça chega <em>até você.</em></h2>
          <ol className="passos-lista">
            {ETAPAS.map((x, i) => (
              <li key={x.nome} data-ativa={i === etapa ? "" : undefined}>
                <h3>{x.nome}</h3>
                <p>{x.texto}</p>
                {"link" in x && <Link className="botao" href={x.link[0]}>{x.link[1]} <Flecha /></Link>}
              </li>
            ))}
          </ol>
          <div className="passos-barra" role="group" aria-label="Ir para a etapa">
            {ETAPAS.map((x, i) => <button key={x.nome} type="button" aria-current={i === etapa ? "step" : undefined} data-feita={i <= etapa ? "" : undefined} onClick={() => vai(i)}>{x.nome}</button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
