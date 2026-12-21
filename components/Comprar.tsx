"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { FORMAS, type Peca } from "@/lib/catalogo";
import { useSacola } from "./Sacola";

/** Escolha de tamanho e botão da sacola. Use key={peca.id} para zerar ao trocar de cor. */
export default function Comprar({ peca, rotuloMedidas = "Guia de medidas" }: { peca: Peca; rotuloMedidas?: string }) {
  const { por } = useSacola();
  const [tam, setTam] = useState(""), [erro, setErro] = useState(false);
  const id = useId();
  const enviar = (e: FormEvent) => { e.preventDefault(); if (!tam) return setErro(true); por(peca.id, tam); };
  return (
    <form className="comprar" onSubmit={enviar} noValidate>
      <fieldset aria-describedby={erro ? id : undefined}>
        <legend>Tamanho</legend>
        <Link className="sublinhado" href="/#medidas">{rotuloMedidas}</Link>
        <div className="tamanhos">
          {FORMAS[peca.forma].tamanhos.map((t) => {
            const fora = peca.esgotados.includes(t);
            return <label key={t}><input type="radio" name={`tam-${id}`} value={t} disabled={fora} checked={tam === t} onChange={() => { setTam(t); setErro(false); }} aria-label={fora ? `${t}, esgotado` : t} />{t}</label>;
          })}
        </div>
      </fieldset>
      <p id={id} className="erro" role="alert">{erro ? "Escolha um tamanho para continuar." : ""}</p>
      <button type="submit" className="botao">Adicionar à sacola</button>
    </form>
  );
}
