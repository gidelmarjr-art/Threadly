"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FORMAS, FRETE_GRATIS, acha, foto, reais, type Peca } from "@/lib/catalogo";

type Item = { id: string; tamanho: string; qtd: number };
export type Linha = Item & { peca: Peca };
type Valor = { linhas: Linha[]; total: number; quantas: number; pronta: boolean; por: (id: string, tamanho: string) => void; mudar: (id: string, tamanho: string, qtd: number) => void; esvaziar: () => void; abrir: () => void };

const Ctx = createContext<Valor | null>(null);
export const useSacola = () => { const v = useContext(Ctx); if (!v) throw new Error("useSacola fora do provedor"); return v; };
const CHAVE = "threadly-sacola", MAX = 9;

function ler(): Item[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    if (!Array.isArray(v)) return [];
    return v.filter((i) => { const x = acha(i?.id); return x && FORMAS[x.forma].tamanhos.includes(i.tamanho) && Number.isInteger(i.qtd) && i.qtd > 0 && i.qtd <= MAX; });
  } catch { return []; }
}

export function ProvedorSacola({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<Item[]>([]);
  const [pronta, setPronta] = useState(false);
  const gaveta = useRef<HTMLDialogElement>(null);
  const caminho = usePathname();

  useEffect(() => {
    setItens(ler()); setPronta(true);
    const outra = (e: StorageEvent) => { if (e.key === CHAVE) setItens(ler()); };
    addEventListener("storage", outra);
    return () => removeEventListener("storage", outra);
  }, []);
  useEffect(() => { if (pronta) try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* sem armazenamento, a sacola vale só para esta visita */ } }, [itens, pronta]);
  useEffect(() => { gaveta.current?.close(); }, [caminho]);

  const abrir = useCallback(() => { if (!gaveta.current?.open) gaveta.current?.showModal(); }, []);
  const mudar = useCallback((id: string, tamanho: string, qtd: number) =>
    setItens((l) => l.map((i) => (i.id === id && i.tamanho === tamanho ? { ...i, qtd: Math.min(qtd, MAX) } : i)).filter((i) => i.qtd > 0)), []);
  const por = useCallback((id: string, tamanho: string) => {
    setItens((l) => l.some((i) => i.id === id && i.tamanho === tamanho)
      ? l.map((i) => (i.id === id && i.tamanho === tamanho ? { ...i, qtd: Math.min(i.qtd + 1, MAX) } : i))
      : [...l, { id, tamanho, qtd: 1 }]);
    abrir();
  }, [abrir]);
  const esvaziar = useCallback(() => setItens([]), []);

  const valor = useMemo<Valor>(() => {
    const linhas = itens.flatMap((i) => { const peca = acha(i.id); return peca ? [{ ...i, peca }] : []; });
    return { linhas, total: linhas.reduce((s, l) => s + l.peca.preco * l.qtd, 0), quantas: linhas.reduce((s, l) => s + l.qtd, 0), pronta, por, mudar, esvaziar, abrir };
  }, [itens, pronta, por, mudar, esvaziar, abrir]);
  const falta = FRETE_GRATIS - valor.total;
  const fechar = () => gaveta.current?.close();

  return (
    <Ctx.Provider value={valor}>
      {children}
      <dialog ref={gaveta} className="gaveta" aria-labelledby="gaveta-titulo" onClick={(e) => { if (e.target === e.currentTarget) fechar(); }}>
        <div className="gaveta-dentro">
          <div className="gaveta-topo">
            <h2 id="gaveta-titulo">Sacola</h2>
            <button type="button" className="redondo" aria-label="Fechar sacola" onClick={fechar}><Xis /></button>
          </div>
          {valor.linhas.length ? (
            <>
              <div className="frete">
                <p>{falta > 0 ? <>Faltam <strong>{reais(falta)}</strong> para o frete grátis</> : <strong>Seu frete é grátis</strong>}</p>
                <span className="barra"><span style={{ transform: `scaleX(${Math.min(1, valor.total / FRETE_GRATIS)})` }} /></span>
              </div>
              <ul className="gaveta-lista">
                {valor.linhas.map((l) => (
                  <li key={l.id + l.tamanho}>
                    <Link href={`/peca/${l.id}`} className="mini" style={{ background: l.peca.fundo }} onClick={fechar} aria-label={`Ver ${l.peca.nome}`}>
                      <Image src={foto(l.peca)} alt="" width={90} height={96} />
                    </Link>
                    <div>
                      <strong>{l.peca.nome}</strong>
                      <span>Tamanho {l.tamanho}</span>
                      <div className="qtd">
                        <button type="button" onClick={() => mudar(l.id, l.tamanho, l.qtd - 1)} aria-label={l.qtd === 1 ? `Remover ${l.peca.nome}` : `Diminuir ${l.peca.nome}`}>−</button>
                        <span aria-live="polite">{l.qtd}</span>
                        <button type="button" disabled={l.qtd >= MAX} onClick={() => mudar(l.id, l.tamanho, l.qtd + 1)} aria-label={`Aumentar ${l.peca.nome}`}>+</button>
                      </div>
                    </div>
                    <div className="gaveta-preco">
                      <span>{reais(l.peca.preco * l.qtd)}</span>
                      <button type="button" className="sublinhado" onClick={() => mudar(l.id, l.tamanho, 0)} aria-label={`Remover ${l.peca.nome}, tamanho ${l.tamanho}`}>Remover</button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="gaveta-pe">
                <p><span>Subtotal</span><strong>{reais(valor.total)}</strong></p>
                <Link href="/finalizar" className="botao" onClick={fechar}>Finalizar compra</Link>
              </div>
            </>
          ) : (
            <div className="gaveta-vazia">
              <p>Sua sacola está vazia.</p>
              <Link href="/loja" className="botao" onClick={fechar}>Ver a loja</Link>
            </div>
          )}
        </div>
      </dialog>
    </Ctx.Provider>
  );
}

export const Xis = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
