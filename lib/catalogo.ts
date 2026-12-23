/** Todo o conteúdo da loja fica aqui. Peças, preços e estoque são fictícios. */
export type Forma = "moletom" | "camiseta" | "calca" | "jaqueta";

export const FORMAS: Record<Forma, { nome: string; plural: string; razao: number; tamanhos: string[]; frase: string; materia: string; detalhe: string; frente: string; costas: string }> = {
  moletom: {
    nome: "Moletom", plural: "Moletons", razao: 1.018, tamanhos: ["P", "M", "G", "GG"],
    frase: "Capuz largo, bolso canguru e ombro caído.",
    materia: "Moletom pesado de algodão, felpado por dentro.", detalhe: "Punhos e barra em ribana, que voltam ao lugar depois da lavagem.",
    frente: "O bolso canguru é inteiro, com abertura inclinada dos dois lados.", costas: "O capuz cai para trás com volume, e o tecido dobra na altura da barra.",
  },
  camiseta: {
    nome: "Camiseta", plural: "Camisetas", razao: 0.896, tamanhos: ["P", "M", "G", "GG"],
    frase: "Corte reto, manga até o cotovelo e gola firme.",
    materia: "Malha de algodão encorpada, que não marca.", detalhe: "Gola em ribana dupla e costura reforçada de ombro a ombro.",
    frente: "A gola em ribana fica rente ao pescoço, e a manga desce até o cotovelo.", costas: "As costas são lisas, e a costura do ombro cai um pouco para o braço.",
  },
  calca: {
    nome: "Calça", plural: "Calças", razao: 0.478, tamanhos: ["38", "40", "42", "44", "46"],
    frase: "Perna larga, cintura no lugar e barra que cai sobre o tênis.",
    materia: "Jeans de algodão sem elastano.", detalhe: "Bolsos fundos, botão de metal e pesponto aparente.",
    frente: "O bolso é fundo e curvo, e a barra se acumula sobre o tênis.", costas: "Dois bolsos grandes abaixo da pala, com pesponto claro.",
  },
  jaqueta: {
    nome: "Jaqueta", plural: "Jaquetas", razao: 1.02, tamanhos: ["P", "M", "G", "GG"],
    frase: "Jaqueta jeans reta, com quatro bolsos.",
    materia: "Sarja de algodão firme, que amacia com o uso.", detalhe: "Botões de metal, punho com regulagem e pesponto duplo.",
    frente: "Dois bolsos com aba no peito, dois inclinados embaixo e botões de metal.", costas: "A pala atravessa os ombros, e dois recortes afinam a cintura.",
  },
};
export const LISTA_FORMAS = Object.keys(FORMAS) as Forma[];

export const CORES = {
  preto: { nome: "Preto", hex: "#232324" }, branco: { nome: "Branco", hex: "#f4f0e6" }, cinza: { nome: "Cinza", hex: "#a9aaab" },
  azul: { nome: "Azul", hex: "#3f6a99" }, verde: { nome: "Verde", hex: "#5a6b42" }, vinho: { nome: "Vinho", hex: "#6a2436" },
  marrom: { nome: "Marrom", hex: "#5f463a" }, areia: { nome: "Areia", hex: "#c9b491" },
} as const;
export type Cor = keyof typeof CORES;

export const MARCAS = {
  nike: { nome: "Nike", fundo: "#e07a62" }, adidas: { nome: "adidas", fundo: "#8fb0d6" }, puma: { nome: "Puma", fundo: "#e9b63b" },
  vans: { nome: "Vans", fundo: "#9bb58a" }, levis: { nome: "Levi’s", fundo: "#d98a9b" },
} as const;
export type Marca = keyof typeof MARCAS;
export const LISTA_MARCAS = Object.keys(MARCAS) as Marca[];

export type Peca = {
  id: string; forma: Forma; marca: Marca; nome: string; tom: string; cor: Cor; preco: number;
  /** nome dos arquivos de textura e foto em public/pecas */
  arte: string;
  /** cor do cartão e do palco */
  fundo: string; esgotados: string[];
};

const p = (forma: Forma, arte: string, marca: Marca, tom: string, cor: Cor, preco: number, fundo: string, esgotados = ""): Peca => ({
  id: `${forma}-${marca}-${tom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ /g, "-")}`,
  forma, marca, nome: `${FORMAS[forma].nome} ${MARCAS[marca].nome}`, tom, cor, preco, arte: `${forma}-${arte}`, fundo,
  esgotados: esgotados ? esgotados.split(" ") : [],
});

export const PECAS: Peca[] = [
  p("moletom", "asfalto", "nike", "Preto", "preto", 359.9, "#f0861c"),
  p("camiseta", "giz", "adidas", "Branca", "branco", 149.9, "#6f8f5f"),
  p("jaqueta", "indigo", "levis", "Jeans escuro", "azul", 499.9, "#e9b63b", "P"),
  p("calca", "anil", "levis", "Jeans claro", "azul", 399.9, "#ea8f6d", "46"),
  p("moletom", "vinho", "vans", "Vinho", "vinho", 319.9, "#efaab2", "GG"),
  p("moletom", "ceu", "puma", "Azul-claro", "azul", 299.9, "#dc6a45", "P"),
  p("jaqueta", "areia", "levis", "Areia", "areia", 479.9, "#7d9cc0", "GG"),
  p("moletom", "mato", "adidas", "Verde", "verde", 339.9, "#cdbbe0"),
  p("camiseta", "noite", "puma", "Azul-marinho", "azul", 119.9, "#f0b45a", "M"),
  p("calca", "giz", "vans", "Cru", "branco", 329.9, "#9d7f6c", "38 46"),
  p("moletom", "giz", "nike", "Off-white", "branco", 359.9, "#7fa8a1", "G"),
  p("camiseta", "asfalto", "vans", "Preta", "preto", 139.9, "#c3cf6a"),
  p("moletom", "noite", "adidas", "Azul-marinho", "azul", 339.9, "#e8cf52", "P GG"),
  p("jaqueta", "asfalto", "levis", "Preta", "preto", 499.9, "#e07a62", "M"),
  p("moletom", "cimento", "nike", "Cinza mescla", "cinza", 329.9, "#e0a13a"),
  p("calca", "asfalto", "levis", "Preta", "preto", 399.9, "#a9c4d6", "40"),
  p("camiseta", "cimento", "nike", "Cinza mescla", "cinza", 159.9, "#d98a9b", "GG"),
  p("moletom", "terra", "puma", "Marrom", "marrom", 299.9, "#a5cbe0", "G"),
];
/** Os dez favoritos, na ordem em que ficam pendurados na arara. */
export const FAVORITOS = ["camiseta-giz", "moletom-ceu", "calca-anil", "moletom-vinho", "moletom-asfalto", "jaqueta-areia", "moletom-mato", "camiseta-noite", "jaqueta-indigo", "moletom-cimento"].map((a) => PECAS.find((x) => x.arte === a)!);
export const completo = (x: Peca) => `${x.nome}, ${x.tom.toLowerCase()}`;
export const acha = (id: string) => PECAS.find((x) => x.id === id);
export const irmas = (forma: Forma) => PECAS.filter((x) => x.forma === forma);
export const foto = (x: Peca) => `/pecas/vista/${x.arte}.webp`;
export const costas = (x: Peca) => `/pecas/costas/${x.arte}.webp`;

export const FRETE_GRATIS = 350, PARCELAS = 6, PIX = 0.05;
export const reais = (v: number) => {
  const [i, d] = v.toFixed(2).split(".");
  return `R$\u00a0${i.replace(/\B(?=(\d{3})+$)/g, ".")},${d}`;
};

export const FAIXAS = {
  "ate-200": { nome: "Até R$ 200", cabe: (v: number) => v <= 200 },
  "200-350": { nome: "R$ 200 a R$ 350", cabe: (v: number) => v > 200 && v <= 350 },
  "mais-350": { nome: "Acima de R$ 350", cabe: (v: number) => v > 350 },
} as const;

/** Medidas do corpo em centímetros. O limite é a maior medida que o tamanho veste. */
export const MEDIDAS = {
  cima: { nome: "Moletom, camiseta e jaqueta", ponto: "Tórax", min: 82, max: 122, inicio: 98,
    tamanhos: [{ t: "P", ate: 92, peca: 112, comp: 68 }, { t: "M", ate: 100, peca: 118, comp: 70 }, { t: "G", ate: 110, peca: 126, comp: 72 }, { t: "GG", ate: 122, peca: 136, comp: 74 }] },
  baixo: { nome: "Calça", ponto: "Cintura", min: 70, max: 100, inicio: 82,
    tamanhos: [{ t: "38", ate: 77, peca: 78, comp: 102 }, { t: "40", ate: 82, peca: 83, comp: 103 }, { t: "42", ate: 87, peca: 88, comp: 104 }, { t: "44", ate: 93, peca: 94, comp: 105 }, { t: "46", ate: 100, peca: 101, comp: 106 }] },
} as const;

export const DUVIDAS = [
  ["Peças", "A peça é igual ao que vejo em 3D?", "O 3D mostra a forma, a cor e as costuras. O brilho da tela pode mudar um pouco o tom, principalmente nas cores escuras."],
  ["Peças", "Como lavo sem desbotar?", "Vire a peça do avesso, lave com água fria e seque à sombra. Peças jeans e escuras vão melhor separadas das claras."],
  ["Peças", "Posso ver as costas da peça?", "Pode. Na página da peça, arraste para girar em 3D. Na vitrine do computador, passe o mouse sobre a foto."],
  ["Peças", "Esta loja vende de verdade?", "Não. A Threadly é um projeto de portfólio, sem vínculo com as marcas. Peças, preços e estoque são inventados, e nenhum pedido é cobrado."],
  ["Tamanho", "Como escolho o tamanho?", "Meça o tórax ou a cintura e use o guia de medidas. Ele mostra o tamanho e quantas peças temos nele."],
  ["Tamanho", "As peças são largas?", "Sim, o corte já é amplo. Fique com o seu tamanho para o caimento da foto, ou desça um para usar mais justo."],
  ["Tamanho", "Onde vejo as medidas da peça?", "Na página de cada peça, em Medidas da peça. A tabela mostra o tórax ou a cintura e o comprimento de cada tamanho."],
  ["Tamanho", "Meu tamanho esgotou. E agora?", "Use o filtro de tamanho da loja. Ele mostra só as peças que ainda têm o seu, em todas as marcas."],
  ["Entrega e troca", "Quanto custa o frete?", "É grátis a partir de R$ 350. Abaixo disso, o valor depende do CEP e aparece antes de você pagar."],
  ["Entrega e troca", "Em quanto tempo chega?", "O pedido sai em 1 dia útil. Depois disso, leva de 2 a 9 dias úteis, conforme a região."],
  ["Entrega e troca", "Como funciona a troca?", "Você tem 30 dias, e a primeira troca é grátis. A peça precisa estar sem uso e com a etiqueta."],
  ["Entrega e troca", "A peça veio com defeito. E agora?", "Escreva para a gente com uma foto. Enviamos outra peça ou devolvemos o valor, sem custo para você."],
  ["Pagamento", "Quais são as formas de pagamento?", "Pix com 5% de desconto, cartão em até 6x sem juros ou boleto, que vence em 2 dias úteis."],
  ["Pagamento", "Posso cancelar depois de pagar?", "Pode, até o pedido sair para entrega. O valor volta pela mesma forma de pagamento."],
  ["Pagamento", "Preciso criar uma conta?", "Não. Na hora de finalizar, basta o nome, o e-mail e o endereço de entrega."],
  ["Pagamento", "Quando vejo o valor final?", "Antes de confirmar. O resumo soma as peças, o frete do seu CEP e o desconto do Pix."],
] as const;
export const EMAIL = "ajuda@threadly.example";

/** Fotos de rua, com a licença gratuita do Unsplash: https://unsplash.com/license */
export const FOTOS = [
  ["Rathish Gandhi", "6LOuMosDjyg"], ["Mark Broadhead", "3CH1nBz3UZM"], ["Project 290", "PTorAkUcYHg"], ["Jadon Johnson", "mDNnBckB6Gk"],
  ["Santosh Verma", "i49yJtWD57w"], ["Evelyn Céspedes", "QLSov-QKfWM"], ["Pedram Normohamadian", "M3-eH4_UNpQ"], ["Alberto Martinez Lasheras", "iquNWmVtsVg"],
  ["Artem Mihailov", "Rg0LrcFK_NQ"], ["Mike Von", "QkoDQUBjMKk"], ["Nijwam Swargiary", "fk4e0R8Xw9I"], ["Bruno van der Kraan", "0okbWNBDip8"],
] as const;

/** A licença dos modelos pede crédito visível no site. */
export const CREDITOS = [
  ["moletom", "ShoyoX", "https://sketchfab.com/3d-models/hoodie-2c674228f1e946b5b8f508f8f818e130"],
  ["camiseta", "ap-school", "https://sketchfab.com/3d-models/oversized-t-shirt-e6f9b60f58404ccaa40e8e3bdb4edc95"],
  ["calça", "Roman Demichev", "https://sketchfab.com/3d-models/jnco-twin-cannon-baggy-jeans-024efe9c2b4345409e3b703ab7f565fc"],
  ["jaqueta", "OsvaldoOrtega", "https://sketchfab.com/3d-models/modern-denim-jacket-588fedde7a0a4c5e8a9c6986fb110947"],
] as const;
