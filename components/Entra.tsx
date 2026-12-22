"use client";

import { useRef, type ReactNode } from "react";
import { useEntrada } from "@/lib/rolagem";

/** Seção que se revela ao entrar na tela. O CSS decide como, com [data-espera]. */
export default function Entra({ children, ...resto }: { children: ReactNode; className?: string; id?: string; "aria-labelledby"?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEntrada(ref);
  return <section ref={ref} {...resto}>{children}</section>;
}
