"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CORES, FAIXAS, FORMAS, LISTA_FORMAS, LISTA_MARCAS, MARCAS, PECAS, type Cor, type Forma, type Peca } from "@/lib/catalogo";
import CartaoPeca from "./CartaoPeca";

const TAMANHOS = [...new Set(LISTA_FORMAS.flatMap((f) => FORMAS[f].tamanhos))];
const limpo = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").toLowerCase();
type Chave = "marca" | "peca" | "tamanho" | "cor" | "preco";
type Filtro = Record<Chave, string>;

const passa = (p: Peca, f: Filtro, busca: string, menos?: Chave) =>
  (menos === "marca" || !f.marca || p.marca === f.marca) &&
  (menos === "peca" || !f.peca || p.forma === f.peca) &&
  (menos === "tamanho" || !f.tamanho || (FORMAS[p.forma].tamanhos.includes(f.tamanho) && !p.esgotados.includes(f.tamanho))) &&
  (menos === "cor" || !f.cor || p.cor === f.cor) &&
  (menos === "preco" || !f.preco || (FAIXAS[f.preco as keyof typeof FAIXAS]?.cabe(p.preco) ?? true)) &&
  limpo(busca).split(/\s+/).every((t) => limpo(`${p.nome} ${FORMAS[p.forma].plural} ${p.tom} ${CORES[p.cor].nome}`).includes(t));

export default function Loja() {
  const url = useSearchParams(), caminho = usePathname();
  const f: Filtro = { marca: url.get("marca") ?? "", peca: url.get("peca") ?? "", tamanho: url.get("tamanho") ?? "", cor: url.get("cor") ?? "", preco: url.get("preco") ?? "" };
  const busca = url.get("busca") ?? "", ordem = url.get("ordem") ?? "";
  const [texto, setTexto] = useState(busca);
  const [abertos, setAbertos] = useState(false);
  useEffect(() => setTexto(busca), [busca]);

  // Os filtros vivem no endereço: dá para voltar, compartilhar e recarregar.
  const mudar = (chave: string, valor: string) => {
    const q = new URLSearchParams(url.toString());
    if (valor) q.set(chave, valor); else q.delete(chave);
    history.replaceState(null, "", q.size ? `${caminho}?${q}` : caminho);
  };
  const conta = (chave: Chave, valor: string) => PECAS.filter((p) => passa(p, { ...f, [chave]: valor }, busca)).length;
  const lista = useMemo(() => {
    const l = PECAS.filter((p) => passa(p, f, busca));
    if (ordem === "menor") l.sort((a, b) => a.preco - b.preco); else if (ordem === "maior") l.sort((a, b) => b.preco - a.preco);
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  const ativos = Object.values(f).filter(Boolean).length + (busca ? 1 : 0);
  const opcao = (chave: Chave, valor: string, nome: string, cor?: string) => {
    const n = conta(chave, valor), ligado = f[chave] === valor;
    return <button key={valor} type="button" className="opcao" aria-pressed={ligado} disabled={!n && !ligado} onClick={() => mudar(chave, ligado ? "" : valor)}>{cor && <i style={{ background: cor }} />}<span>{nome}</span><small>{n}</small></button>;
  };

  return (
    <div className="loja-corpo">
      <button type="button" className="abre-filtros opcao" aria-expanded={abertos} aria-controls="filtros" onClick={() => setAbertos((a) => !a)}><span>Filtros</span><small>{ativos || ""}</small></button>
      <aside id="filtros" className="filtros" data-aberto={abertos} aria-label="Filtros">
        <div role="group" aria-label="Marca" className="duas"><h2>Marca</h2>{LISTA_MARCAS.map((x) => opcao("marca", x, MARCAS[x].nome))}</div>
        <div role="group" aria-label="Peça" className="duas"><h2>Peça</h2>{LISTA_FORMAS.map((x: Forma) => opcao("peca", x, FORMAS[x].plural))}</div>
        <div role="group" aria-label="Tamanho" className="duas"><h2>Tamanho <Link className="sublinhado" href="/#medidas">Qual é o meu?</Link></h2>{TAMANHOS.map((x) => opcao("tamanho", x, x))}</div>
        <div role="group" aria-label="Cor" className="duas"><h2>Cor</h2>{(Object.keys(CORES) as Cor[]).map((x) => opcao("cor", x, CORES[x].nome, CORES[x].hex))}</div>
        <div role="group" aria-label="Preço"><h2>Preço</h2>{Object.entries(FAIXAS).map(([x, y]) => opcao("preco", x, y.nome))}</div>
      </aside>
      <div>
        <div className="loja-barra">
          <label><span>Buscar</span><input className="campo" type="search" value={texto} placeholder="Marca, peça ou cor" onChange={(e) => { setTexto(e.target.value); mudar("busca", e.target.value.trim()); }} /></label>
          <label><span>Ordenar</span><select className="campo" value={ordem} onChange={(e) => mudar("ordem", e.target.value)}><option value="">Destaques</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select></label>
        </div>
        <p className="loja-conta"><span role="status">{lista.length} {lista.length === 1 ? "peça" : "peças"}</span>{ativos > 0 && <button type="button" className="sublinhado" onClick={() => history.replaceState(null, "", caminho)}>Limpar filtros</button>}</p>
        {lista.length ? <ul className="grade">{lista.map((p, i) => <li key={p.id}><CartaoPeca peca={p} prioridade={i < 3} /></li>)}</ul>
          : <div className="nada"><p>Nenhuma peça com esses filtros.</p><button type="button" className="botao" onClick={() => history.replaceState(null, "", caminho)}>Ver todas as peças</button></div>}
      </div>
    </div>
  );
}
