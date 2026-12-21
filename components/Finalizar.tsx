"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FRETE_GRATIS, PARCELAS, PIX, foto, reais } from "@/lib/catalogo";
import { useSacola } from "./Sacola";

// Frete fictício: muda com o primeiro número do CEP.
const PRAZO = [2, 2, 3, 3, 5, 6, 7, 6, 4, 4], VALOR = [14.9, 14.9, 18.9, 18.9, 24.9, 27.9, 31.9, 27.9, 19.9, 19.9];
type Forma = "pix" | "cartao" | "boleto";
const FORMAS: [Forma, string, string][] = [["pix", "Pix", "5% de desconto, confirmado na hora"], ["cartao", "Cartão", `Até ${PARCELAS}x sem juros`], ["boleto", "Boleto", "Vence em 2 dias úteis"]];

export default function Finalizar() {
  const { linhas, total, pronta, esvaziar } = useSacola();
  const [cep, setCep] = useState(""), [pagar, setPagar] = useState<Forma>("pix"), [vezes, setVezes] = useState(1);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [feito, setFeito] = useState<{ numero: string; valor: number; forma: Forma; prazo: number } | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (feito) { scrollTo(0, 0); titulo.current?.focus(); } }, [feito]);

  const numeros = cep.replace(/\D/g, ""), regiao = numeros.length === 8 ? +numeros[0] : -1;
  const frete = total >= FRETE_GRATIS ? 0 : regiao >= 0 ? VALOR[regiao] : null;
  const desconto = pagar === "pix" ? total * PIX : 0, fim = total - desconto + (frete ?? 0);

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget), v = (k: string) => String(d.get(k) ?? "").trim(), n: Record<string, string> = {};
    if (v("nome").length < 3) n.nome = "Escreva o seu nome.";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) n.email = "Escreva um e-mail completo, como nome@exemplo.com.";
    if (numeros.length !== 8) n.cep = "O CEP tem 8 números.";
    if (v("endereco").length < 5) n.endereco = "Escreva a rua e o número.";
    setErros(n);
    const primeiro = Object.keys(n)[0];
    if (primeiro) return e.currentTarget.querySelector<HTMLInputElement>(`[name=${primeiro}]`)?.focus();
    setFeito({ numero: `TH-${Math.floor(10000 + Math.random() * 90000)}`, valor: fim, forma: pagar, prazo: PRAZO[regiao] + 1 });
    esvaziar();
  };

  if (feito) return (
    <div className="recado">
      <h1 ref={titulo} tabIndex={-1}>Pedido {feito.numero} simulado</h1>
      <p>Aqui a loja mostraria {feito.forma === "pix" ? "o código do Pix" : feito.forma === "boleto" ? "o boleto" : "a aprovação do cartão"} no valor de <strong>{reais(feito.valor)}</strong>, com entrega em até {feito.prazo} dias úteis.</p>
      <p>Como a Threadly é um projeto de portfólio, nada foi cobrado e os seus dados não saíram desta página.</p>
      <Link className="botao" href="/loja">Voltar à loja</Link>
    </div>
  );
  if (pronta && !linhas.length) return <div className="recado"><h1>Sua sacola está vazia</h1><p>Escolha uma peça para continuar.</p><Link className="botao" href="/loja">Ver a loja</Link></div>;

  const campo = (nome: string, rotulo: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="campo-caixa"><span>{rotulo}</span><input className="campo" name={nome} aria-invalid={!!erros[nome]} aria-describedby={erros[nome] ? `erro-${nome}` : undefined} {...extra} />{erros[nome] && <small id={`erro-${nome}`} className="erro">{erros[nome]}</small>}</label>
  );
  return (
    <>
      <h1>Finalizar compra</h1>
      <p className="aviso-ficticio">Esta loja é fictícia. Nada é cobrado e nenhum dado é enviado, então pode preencher com informações inventadas.</p>
      <form className="finalizar-corpo" onSubmit={enviar} noValidate>
        <div>
          <h2>Entrega</h2>
          {campo("nome", "Nome", { autoComplete: "off" })}
          {campo("email", "E-mail", { type: "email", autoComplete: "off" })}
          {campo("cep", "CEP", { inputMode: "numeric", autoComplete: "off", placeholder: "00000-000", value: cep, onChange: (e) => setCep(e.target.value.replace(/\D/g, "").slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2")) })}
          {campo("endereco", "Rua, número e complemento", { autoComplete: "off" })}
          <h2>Pagamento</h2>
          <fieldset className="pagar"><legend className="so-leitor">Forma de pagamento</legend>
            {FORMAS.map(([id, n, d]) => <label key={id}><input type="radio" name="pagar" value={id} checked={pagar === id} onChange={() => setPagar(id)} /><strong>{n}</strong><span>{d}</span></label>)}
          </fieldset>
          {pagar === "cartao" && <label className="campo-caixa"><span>Parcelas</span><select className="campo" value={vezes} onChange={(e) => setVezes(+e.target.value)}>{Array.from({ length: PARCELAS }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}x de {reais(fim / n)} sem juros</option>)}</select></label>}
        </div>
        <aside className="resumo">
          <h2>Resumo</h2>
          <ul>{linhas.map((l) => <li key={l.id + l.tamanho}><span className="mini" style={{ background: l.peca.fundo }}><Image src={foto(l.peca)} alt="" width={90} height={96} /></span><span><strong>{l.peca.nome}</strong><br />{l.peca.tom}, {l.tamanho}, {l.qtd} {l.qtd === 1 ? "unidade" : "unidades"}</span><span>{reais(l.peca.preco * l.qtd)}</span></li>)}</ul>
          <dl>
            <div><dt>Subtotal</dt><dd>{reais(total)}</dd></div>
            {desconto > 0 && <div><dt>Desconto no Pix</dt><dd>−{reais(desconto)}</dd></div>}
            <div><dt>Frete</dt><dd>{frete === 0 ? "Grátis" : frete === null ? "Informe o CEP" : reais(frete)}</dd></div>
            <div className="fim"><dt>Total</dt><dd>{reais(fim)}</dd></div>
          </dl>
          <button type="submit" className="botao" disabled={!linhas.length}>Simular pedido</button>
        </aside>
      </form>
    </>
  );
}
