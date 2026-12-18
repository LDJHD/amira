import type { Content } from "./types";
import pt from "./pt";

// Portugais du Brésil : on reprend le portugais européen et on adapte le vocabulaire
// (presente, zircônias, mão de obra, pedido…).
const BR: [RegExp, string][] = [
  [/zircónias/g, "zircônias"], [/Fénix/g, "Fênix"], [/cerimónia/g, "cerimônia"], [/carácter/g, "caráter"],
  [/A prenda/g, "O presente"], [/prenda/g, "presente"], [/feitio/g, "mão de obra"], [/encomenda/g, "pedido"],
  [/Fio malha/g, "Corrente malha"], [/num fio/g, "em uma corrente"], [/Fio fino/g, "Corrente fina"], [/fio fino/g, "corrente fina"],
  [/O fio do dia a dia/g, "A corrente do dia a dia"], [/depressa/g, "rápido"], [/no seu cofre/g, "em seu estojo"],
  [/a condizer/g, "combinando"], [/O nosso/g, "Nosso"], [/num /g, "em um "],
];
const br = (s: string) => BR.reduce((acc, [re, to]) => acc.replace(re, to), s);

const ptBR: Content = {
  c: Object.fromEntries(Object.entries(pt.c).map(([k, v]) => [k, [br(v[0]), br(v[1])]])) as Content["c"],
  p: Object.fromEntries(
    Object.entries(pt.p).map(([k, [n, d, s]]) => [k, (s === undefined ? [br(n), br(d)] : [br(n), br(d), br(s)]) as Content["p"][string]]),
  ),
  s: [
    ["Loja 6 de Outubro — Zamzam Mall", "6 de Outubro, Gizé", "Zamzam Mall, bairro El-Hosary", "Ao lado da Étoile, em frente à mesquita El-Hosary", "Todos os dias · 11h – 23h"],
    ["Loja Nasr City", "Nasr City, Cairo", "Rua Mostafa El-Nahas", "Perto do restaurante Kentucky", "Todos os dias · 11h – 23h"],
  ],
};
ptBR.c["colliers-dame"] = ["Colares femininos", "Peitorais, kerdans, medalhas e correntes maciças"];
ptBR.c["colliers-jeune-fille"] = ["Colares infantis", "Correntes finas, iniciais, corações e pingentes"];
ptBR.c["bracelets-joncs"] = ["Pulseiras e braceletes", "As famosas ghawayesh, sozinhas ou combinadas"];
ptBR.p["COL-J01"] = ["Corrente malha forçada fina", "A corrente do dia a dia: malha forçada leve, ideal sozinha ou com um pingente."];
ptBR.p["COL-D05"] = ["Corrente malha marinheira maciça", "Malha marinheira maciça de peso generoso, fecho mosquetão reforçado. Use sozinha ou com uma medalha."];
ptBR.p["COL-J02"] = ["Colar círculo da eternidade", "Uma argola de ouro pendurada em uma corrente fina. Minimalista, você não vai querer tirar."];
ptBR.p["COL-J06"] = ["Colar coração safira", "Coração abaulado com uma pedra azul facetada. O presente que nunca erra."];
ptBR.p["COL-J08"] = ["Colar nome em árabe", "Seu nome em caligrafia árabe, recortado e polido à mão. Prazo de fabricação: 3 a 5 dias."];
ptBR.p["COL-J09"] = ["Colar inicial", "Letra à sua escolha (latina ou árabe) em uma corrente fina. Informe a inicial nas observações do pedido."];
ptBR.p["INV-001"] = ["Barra de 1 g", "Barra lacrada em seu cartão certificado. O presente de ouro mais acessível.", "Ouro fino 999,9"];

ptBR.p["BRA-018"] = ["Pulseira de libras de ouro", "Moedas de ouro cinzeladas (gneih) unidas em uma pulseira flexível. Uma joia de investimento para usar todos os dias."];
ptBR.p["BAG-010"] = ["Anel fino empilhável", "Aro fino liso, torcido ou cravejado, vendido por unidade para montar sua combinação em vários dedos."];
ptBR.p["BAG-011"] = ["Anel coquetel esmaltado", "Estrela-do-mar, mão e olho, crocodilo… Anéis coquetel esmaltados em cores vivas, em ouro 18 quilates. Informe o modelo nas observações do pedido."];
ptBR.p["BAG-012"] = ["Anel laço cinzelado", "Laço cinzelado em relevo sobre um aro largo. Também em flor ou borboleta: informe o modelo nas observações do pedido."];
ptBR.p["BAG-014"] = ["Aliança larga cinzelada", "Aliança larga com motivos cinzelados ou cravejados, vendida por unidade. Gravação interna grátis."];
ptBR.p["INV-011"] = ["Barra de 100 g", "Barra lacrada em blister numerado, com certificado. A menor mão de obra por grama da loja.", "Ouro fino 999,9 · blister numerado"];
ptBR.p["COL-D10"] = ["Sautoir sol com franjas", "Grande medalhão de sol cinzelado com uma cascata de franjas, em uma longa corrente groumet. A peça que chama atenção de longe.", "Medalhão 9 cm · corrente 70 cm"];

export default ptBR;
