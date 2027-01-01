import * as K from "./constants";
import type { Room } from "./formula";
import { exceedsBudget, type Preferences } from "./solutions";

export type Track = "free" | "noWork" | "work";

export type CatalogItem = {
  id: string;
  track: Track;
  name: string;
  how: string;
  effect: string;
  caveat: string;
  /** Por que aparece para este quarto. */
  why: string;
  price: string;
  /** Mínimo em reais; zero é grátis e null é custo baixo sem preço levantado. */
  minCost: number | null;
  airConditioner?: boolean;
  overBudget: boolean;
};

export type Answers = Preferences & {
  air: "dry" | "humid" | "";
  wall: "none" | "light" | "dark";
};

export type Catalog = {
  items: CatalogItem[];
  evaporative: "shown" | "blockedHumid" | "askAir";
};

const money = (n: number) => n.toLocaleString("pt-BR");
const range = ([min, max]: readonly [number, number], unit = "") =>
  `R$ ${money(min)}–${money(max)}${unit}`;

export function catalog(room: Room, answers: Answers): Catalog {
  const items: CatalogItem[] = [];
  const add = (item: Omit<CatalogItem, "overBudget">) =>
    items.push({
      ...item,
      overBudget: exceedsBudget(item.minCost, answers.budget, item.airConditioner),
    });
  const area = room.widthM * room.lengthM;
  const byArea = ([min, max]: readonly [number, number]) =>
    [Math.round(min * area), Math.round(max * area)] as const;
  const rentNote = answers.rented ? " Alugado: combine com o proprietário." : "";

  add({
    id: "nightAir",
    track: "free",
    name: "Ventilar à noite e de manhã",
    how: "Abra janela e porta quando estiver mais fresco lá fora; feche quando esquentar.",
    effect: "Rende mais onde a noite esfria uns 6 °C ou mais em relação ao dia.",
    caveat: "Pense em segurança, mosquito e ruído.",
    why: "Vale para qualquer quarto.",
    price: "R$ 0",
    minCost: 0,
  });
  add({
    id: "habits",
    track: "free",
    name: "Menos calor dentro do quarto",
    how: "Desligue o que não usa; roupa de cama de algodão ou linho; umidade entre 40% e 60%.",
    effect: "Todo watt ligado vira calor. Desumidificador também esquenta o quarto.",
    caveat: "É complemento, não resolve sozinho.",
    why: "Vale para qualquer quarto.",
    price: "R$ 0",
    minCost: 0,
  });
  add({
    id: "led",
    track: "noWork",
    name: "Trocar lâmpada incandescente por LED",
    how: "Uma lâmpada de 60 W trocada por LED de 9 W.",
    effect: "Tira uns 51 W de calor do quarto.",
    caveat: "Só faz diferença se ainda houver incandescente.",
    why: "Vale para qualquer quarto.",
    price: "custo baixo",
    minCost: null,
  });
  add({
    id: "sealing",
    track: "noWork",
    name: "Vedar frestas",
    how: "Fita ou rodinho de vedação em porta e janela.",
    effect: "Segura o ar frio quando há ar-condicionado.",
    caveat: "Com climatizador, o quarto precisa de janela entreaberta.",
    why: "Ajuda sempre que há ar-condicionado e fresta.",
    price: range(K.CATALOG_PRICES.sealing),
    minCost: K.CATALOG_PRICES.sealing[0],
  });

  const evaporative = answers.air === "dry" ? "shown" : answers.air ? "blockedHumid" : "askAir";
  if (evaporative === "shown") {
    add({
      id: "evaporative",
      track: "noWork",
      name: "Climatizador evaporativo",
      how: "Esfria o ar evaporando água; use com a janela entreaberta.",
      effect: "Funciona em ar seco, com umidade da tarde abaixo de 50–60%.",
      caveat: "Não é ar-condicionado e não se compara por BTU. Fechado ou úmido, dá mofo.",
      why: "Você respondeu que o ar é seco.",
      price: range(K.CATALOG_PRICES.evaporative),
      minCost: K.CATALOG_PRICES.evaporative[0],
    });
  }

  if (room.roof !== "betweenFloors") {
    const roof = (
      id: string,
      name: string,
      how: string,
      effect: string,
      price: readonly [number, number],
    ) =>
      add({
        id,
        track: "work",
        name,
        how,
        effect,
        caveat: `Percentual é do calor que passa pela cobertura, não graus no quarto.${rentNote}`,
        why: "Seu quarto está sob laje ou telhado.",
        price: `${range(byArea(price))} para ${money(area)} m²`,
        minCost: byArea(price)[0],
      });
    roof(
      "roofPaint",
      "Pintura refletiva no telhado ou laje",
      "Tinta clara ou térmica por cima.",
      "A superfície esquenta bem menos.",
      K.CATALOG_PRICES.roofPaint,
    );
    roof(
      "roofBlanket",
      "Manta aluminizada",
      "Sob o telhado, com câmara de ar.",
      "Em estudo, cortou cerca de 66% do calor pela cobertura.",
      K.CATALOG_PRICES.roofBlanket,
    );
    roof(
      "roofInsulation",
      "Isolamento com EPS ou lã",
      "Sobre o forro ou a laje.",
      "Em estudo, cortou cerca de 69% do calor pela cobertura.",
      K.CATALOG_PRICES.roofInsulation,
    );
  }

  // Pintar por fora muda a fachada.
  if (answers.wall === "dark" && !answers.noFacade) {
    add({
      id: "wallPaint",
      track: "work",
      name: "Pintura externa clara",
      how: "Pintar de claro a parede que pega sol.",
      effect: "Parede escura pode passar até 3 vezes mais calor que a branca.",
      caveat: `Confira o condomínio.${rentNote}`,
      why: "Sua parede externa pega sol e é escura.",
      price: range(K.CATALOG_PRICES.wallPaint, "/m²"),
      // Sem a área da parede, a referência é o mínimo por m².
      minCost: K.CATALOG_PRICES.wallPaint[0],
    });
  }

  if (!answers.noFacade) {
    add({
      id: "windowAc",
      track: "work",
      name: "Ar-condicionado de janela",
      how: "Só compensa se já existir a abertura na parede.",
      effect: "Baixa temperatura e umidade.",
      caveat: "Gasta cerca de 80% mais energia por ano que um split de 9.000.",
      why: "Alternativa ao split.",
      price: range(K.CATALOG_PRICES.windowAc),
      minCost: K.CATALOG_PRICES.windowAc[0],
      airConditioner: true,
    });
  }
  add({
    id: "portableAc",
    track: "noWork",
    name: "Ar-condicionado portátil",
    how: "Fica no chão, com o duto saindo pela janela.",
    effect: "Baixa temperatura e umidade, com menos eficiência.",
    caveat: "Barulhento. Escolha só se não der para instalar outro.",
    why: answers.noDrill ? "Você não pode furar." : "Alternativa sem obra.",
    price: `a partir de R$ ${money(K.PORTABLE_AC_FROM)}`,
    minCost: K.PORTABLE_AC_FROM,
    airConditioner: true,
  });

  return { items, evaporative };
}

export const MYTHS: [myth: string, verdict: string][] = [
  ["Gelo na frente do ventilador", "Só refresca quem está na frente, por pouco tempo."],
  ["Toalha molhada na janela", "Efeito pequeno e só em clima seco; no úmido pode mofar."],
  ["Planta dentro do quarto refresca", "Não nessa escala. Do lado de fora, sombreando, ajuda."],
  ["Ventilador ligado em quarto vazio refresca", "Falso: ele refresca a pessoa, não o ar."],
  ["Abrir tudo ao meio-dia refresca", "Falso se lá fora estiver mais quente."],
  ["Ar em 16 °C gela mais rápido", "Falso: muda o alvo, não a potência."],
  ["Toda película escura barra o mesmo calor", "Falso: compare o fator solar."],
  ["Climatizador é um split barato", "Falso em clima úmido ou quarto fechado."],
  ["Mini-ar USB é ar-condicionado", "Não é: só um ventinho em quem está perto."],
  ["Parede interna azul ou verde esfria", "É impressão; o que importa é a cor de fora, ao sol."],
];
