/** Todo o conteúdo da loja fica aqui. Peças, preços e estoque são fictícios. */
export type Forma = "moletom" | "camiseta" | "calca" | "jaqueta";

export const FORMAS: Record<Forma, { nome: string; plural: string; razao: number; tamanhos: string[]; frase: string; materia: string; detalhe: string; frente: string; costas: string }> = {
  moletom: {
    nome: "Moletom", plural: "Moletons", razao: 0.932, tamanhos: ["P", "M", "G", "GG"],
    frase: "Capuz largo, bolso canguru e ombro caído.",
    materia: "Moletom pesado de algodão, felpado por dentro.", detalhe: "Punhos e barra em ribana, que voltam ao lugar depois da lavagem.",
    frente: "A flor pequena fica no peito, bordada em ponto cheio na linha laranja.", costas: "Nas costas, a mesma flor cresce e ocupa o espaço entre os ombros.",
  },
  camiseta: {
    nome: "Camiseta", plural: "Camisetas", razao: 0.976, tamanhos: ["P", "M", "G", "GG"],
    frase: "Corte reto, manga até o cotovelo e gola firme.",
    materia: "Malha de algodão encorpada, que não marca.", detalhe: "Gola em ribana dupla e costura reforçada de ombro a ombro.",
    frente: "Um ramo discreto no lado do coração, para usar todo dia.", costas: "De costas, o bordado aparece grande e centralizado.",
  },
  calca: {
    nome: "Calça", plural: "Calças", razao: 0.506, tamanhos: ["38", "40", "42", "44", "46"],
    frase: "Perna larga, cintura no lugar e barra que cai sobre o tênis.",
    materia: "Jeans de algodão sem elastano.", detalhe: "Cinco bolsos, passantes largos e pesponto aparente.",
    frente: "A lavagem marca a frente da perna, onde o jeans gasta de verdade.", costas: "O bordado fica em um só ponto, na altura do bolso de trás.",
  },
  jaqueta: {
    nome: "Jaqueta", plural: "Jaquetas", razao: 0.929, tamanhos: ["P", "M", "G", "GG"],
    frase: "Jaqueta jeans reta, com dois bolsos no peito.",
    materia: "Sarja de algodão firme, que amacia com o uso.", detalhe: "Botões de metal, punho com regulagem e pesponto duplo.",
    frente: "A frente é limpa: só costura, botão e bolso.", costas: "O bordado mora nas costas, do tamanho da palma da mão aberta.",
  },
};
export const LISTA_FORMAS = Object.keys(FORMAS) as Forma[];

export const CORES = {
  preto: { nome: "Preto", hex: "#232324" }, branco: { nome: "Branco", hex: "#f4f0e6" }, cinza: { nome: "Cinza", hex: "#a9aaab" },
  azul: { nome: "Azul", hex: "#3f6a99" }, verde: { nome: "Verde", hex: "#5a6b42" }, vinho: { nome: "Vinho", hex: "#6a2436" },
  marrom: { nome: "Marrom", hex: "#5f463a" }, areia: { nome: "Areia", hex: "#c9b491" },
} as const;
export type Cor = keyof typeof CORES;

export type Peca = {
  id: string; forma: Forma; apelido: string; nome: string; tom: string; cor: Cor; preco: number;
  /** cor do cartão e do palco */
  fundo: string; esgotados: string[]; favorito: boolean;
};

const PRECO: Record<Forma, number> = { moletom: 289.9, camiseta: 129.9, calca: 249.9, jaqueta: 399.9 };
const p = (forma: Forma, slug: string, apelido: string, tom: string, cor: Cor, fundo: string, esgotados = "", favorito = false): Peca => ({
  id: `${forma}-${slug}`, forma, apelido, nome: `${FORMAS[forma].nome} ${apelido}`, tom, cor, preco: PRECO[forma], fundo,
  esgotados: esgotados ? esgotados.split(" ") : [], favorito,
});

export const PECAS: Peca[] = [
  p("moletom", "asfalto", "Asfalto", "Preto", "preto", "#f0861c", "", true),
  p("camiseta", "giz", "Giz", "Branco", "branco", "#6f8f5f", "", true),
  p("jaqueta", "indigo", "Índigo", "Jeans escuro", "azul", "#e9b63b", "P", true),
  p("calca", "anil", "Anil", "Jeans claro", "azul", "#ea8f6d", "46", true),
  p("moletom", "vinho", "Vinho", "Vinho", "vinho", "#efaab2", "GG", true),
  p("moletom", "ceu", "Céu", "Azul-claro", "azul", "#dc6a45", "P"),
  p("jaqueta", "areia", "Areia", "Areia", "areia", "#7d9cc0", "GG"),
  p("moletom", "mato", "Mato", "Verde", "verde", "#cdbbe0", ""),
  p("camiseta", "noite", "Noite", "Azul-marinho", "azul", "#f0b45a", "M"),
  p("calca", "giz", "Giz", "Cru", "branco", "#9d7f6c", "38 46"),
  p("moletom", "giz", "Giz", "Off-white", "branco", "#7fa8a1", "G"),
  p("camiseta", "asfalto", "Asfalto", "Preto", "preto", "#c3cf6a", ""),
  p("moletom", "noite", "Noite", "Azul-marinho", "azul", "#e8cf52", "P GG"),
  p("jaqueta", "asfalto", "Asfalto", "Preto", "preto", "#e07a62", "M"),
  p("moletom", "cimento", "Cimento", "Cinza mescla", "cinza", "#e0a13a", ""),
  p("calca", "asfalto", "Asfalto", "Preto", "preto", "#a9c4d6", "40"),
  p("camiseta", "cimento", "Cimento", "Cinza mescla", "cinza", "#d98a9b", "GG"),
  p("moletom", "terra", "Terra", "Marrom", "marrom", "#a5cbe0", "G"),
];
export const FAVORITOS = PECAS.filter((x) => x.favorito);
export const acha = (id: string) => PECAS.find((x) => x.id === id);
export const irmas = (forma: Forma) => PECAS.filter((x) => x.forma === forma);
export const foto = (x: Peca) => `/pecas/foto/${x.id}.webp`;

export const FRETE_GRATIS = 350, PARCELAS = 6, PIX = 0.05;
export const reais = (v: number) => {
  const [i, d] = v.toFixed(2).split(".");
  return `R$\u00a0${i.replace(/\B(?=(\d{3})+$)/g, ".")},${d}`;
};

export const FAIXAS = {
  "ate-200": { nome: "Até R$ 200", cabe: (v: number) => v <= 200 },
  "200-300": { nome: "R$ 200 a R$ 300", cabe: (v: number) => v > 200 && v <= 300 },
  "mais-300": { nome: "Acima de R$ 300", cabe: (v: number) => v > 300 },
} as const;

/** Medidas do corpo em centímetros. O limite é a maior medida que o tamanho veste. */
export const MEDIDAS = {
  cima: { nome: "Moletom, camiseta e jaqueta", ponto: "Tórax", min: 82, max: 122, inicio: 98,
    tamanhos: [{ t: "P", ate: 92, peca: 112, comp: 68 }, { t: "M", ate: 100, peca: 118, comp: 70 }, { t: "G", ate: 110, peca: 126, comp: 72 }, { t: "GG", ate: 122, peca: 136, comp: 74 }] },
  baixo: { nome: "Calça", ponto: "Cintura", min: 70, max: 100, inicio: 82,
    tamanhos: [{ t: "38", ate: 77, peca: 78, comp: 102 }, { t: "40", ate: 82, peca: 83, comp: 103 }, { t: "42", ate: 87, peca: 88, comp: 104 }, { t: "44", ate: 93, peca: 94, comp: 105 }, { t: "46", ate: 100, peca: 101, comp: 106 }] },
} as const;

export const DUVIDAS = [
  ["Peças", "A peça é igual ao que vejo em 3D?", "A cor, o corte e a posição do bordado são os mesmos. O brilho da tela pode mudar um pouco o tom, principalmente nas cores escuras."],
  ["Peças", "Como lavo sem estragar o bordado?", "Vire a peça do avesso, lave com água fria e seque à sombra. Se precisar passar, passe pelo avesso e nunca direto sobre a linha."],
  ["Peças", "O bordado solta com o tempo?", "O ponto cheio é preso por dentro com um forro firme. Se um fio puxar, corte rente em vez de arrancar."],
  ["Tamanho", "Como escolho o tamanho?", "Meça o tórax ou a cintura e use o guia de medidas. Ele mostra o tamanho e quantas peças temos nele."],
  ["Tamanho", "As peças são largas?", "Sim, o corte já é amplo. Fique com o seu tamanho para o caimento da foto, ou desça um para usar mais justo."],
  ["Entrega", "Quanto custa o frete?", "É grátis a partir de R$ 350. Abaixo disso, o valor depende do CEP e aparece antes de você pagar."],
  ["Entrega", "Em quanto tempo chega?", "O pedido sai em 1 dia útil. Depois disso, leva de 2 a 9 dias úteis, conforme a região."],
  ["Pagamento", "Quais são as formas de pagamento?", "Pix com 5% de desconto, cartão em até 6x sem juros ou boleto, que vence em 2 dias úteis."],
  ["Pagamento", "Posso cancelar depois de pagar?", "Pode, até o pedido sair para entrega. O valor volta pela mesma forma de pagamento."],
  ["Troca", "Como funciona a troca?", "Você tem 30 dias, e a primeira troca é grátis. A peça precisa estar sem uso e com a etiqueta."],
  ["Troca", "A peça veio com defeito. E agora?", "Escreva para a gente com uma foto. Enviamos outra peça ou devolvemos o valor, sem custo para você."],
] as const;
export const EMAIL = "ajuda@threadly.example";
