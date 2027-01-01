import * as K from "./constants";
import { calculate, type Protection, type Room } from "./formula";

export type Preferences = {
  /** null: sem teto de orçamento. */
  budget: number | null;
  noFacade: boolean;
  keepLight: boolean;
  rented: boolean;
  /** Sem furo: saem split, ventilador de teto, toldo, tela solar e veneziana. */
  noDrill?: boolean;
};

export type Cost = { min: number; max: number };

export type Solution = {
  id: string;
  name: string;
  note: string;
  cost: Cost;
  avoided: number;
  newTotal: number;
  newTier: number;
  newFrontier: [number, number] | null;
  changesDevice: boolean;
  overBudget: boolean;
};

export type Extra = {
  id: string;
  name: string;
  note: string;
  cost: Cost | null;
  overBudget: boolean;
  /** Degrau do aparelho, só no ar-condicionado. */
  tier?: number;
};

export type Suggestions = {
  /** Proteções da janela, já na ordem de recomendação e dentro do orçamento. */
  ranked: Solution[];
  /** A que mais evita calor, mesmo fora do orçamento. */
  biggest: Solution | null;
  windowMatters: boolean;
  fans: Extra[];
  /** null quando não dá para furar. */
  airConditioner: Extra | null;
};

type Option = {
  id: string;
  name: string;
  note: string;
  adds: "internal" | "film" | "external" | "both";
  cost: (glassM2: number) => Cost;
  facade?: boolean;
  needsDrill?: boolean;
  keepsLight?: boolean;
  removable?: boolean;
};

const fixed = ([min, max]: readonly [number, number]): Cost => ({ min, max });
const perM2 = (price: readonly [number, number]) => (m2: number) =>
  fixed([Math.round(price[0] * m2), Math.round(price[1] * m2)]);

const OPTIONS: Option[] = [
  {
    id: "blackout",
    name: "Cortina blackout clara",
    note: "Feche antes de o sol bater. Escurece o quarto.",
    adds: "internal",
    cost: () => fixed(K.PRICES.blackout),
    removable: true,
  },
  {
    id: "blind",
    name: "Persiana interna",
    note: "Regula a luz; barra o calor depois que ele já passou pelo vidro.",
    adds: "internal",
    cost: perM2(K.PRICES.blind),
  },
  {
    id: "reflectiveFilm",
    name: "Película refletiva",
    note: "Funciona sem fechar nada. Muda a aparência da fachada.",
    adds: "film",
    cost: perM2(K.PRICES.reflectiveFilm),
    facade: true,
  },
  {
    id: "ceramicFilm",
    name: "Película cerâmica clara",
    note: "Mantém luz e vista. Peça o fator solar, não só o % de infravermelho.",
    adds: "film",
    cost: perM2(K.PRICES.ceramicFilm),
    keepsLight: true,
  },
  {
    id: "awning",
    needsDrill: true,
    name: "Toldo",
    note: "Barra o sol antes do vidro. Confira o condomínio.",
    adds: "external",
    cost: perM2(K.PRICES.awning),
    facade: true,
  },
  {
    id: "solarScreen",
    needsDrill: true,
    name: "Tela solar externa",
    note: "Sombreia por fora e deixa ver através. Confira o condomínio.",
    adds: "external",
    cost: perM2(K.PRICES.solarScreen),
    facade: true,
    keepsLight: true,
  },
  {
    id: "shutter",
    needsDrill: true,
    name: "Veneziana externa",
    note: "A mais eficaz; é obra na fachada.",
    adds: "external",
    cost: perM2(K.PRICES.shutter),
    facade: true,
  },
];

/** Película + blackout: usa a película cerâmica se não puder mexer na fachada. */
function combined(noFacade: boolean): Option {
  const film = noFacade ? K.PRICES.ceramicFilm : K.PRICES.reflectiveFilm;
  return {
    id: "filmAndBlackout",
    name: `Película ${noFacade ? "cerâmica" : "refletiva"} + blackout`,
    note: "As duas juntas: a película age sempre, o blackout no pico.",
    adds: "both",
    cost: (m2) => {
      const f = perM2(film)(m2);
      return { min: f.min + K.PRICES.blackout[0], max: f.max + K.PRICES.blackout[1] };
    },
    facade: !noFacade,
  };
}

/** Proteção que a janela passa a ter; null se a opção não acrescenta nada. */
function protectionAfter(current: Protection, adds: Option["adds"]): Protection | null {
  if (current === "external") return null;
  if (adds === "external") return "external";
  if (current === "filmAndInternal") return null;
  if (adds === "both") return "filmAndInternal";
  if (current === "none") return adds;
  return current === adds ? null : "filmAndInternal";
}

/**
 * O custo mínimo passa do orçamento? Sem preço numérico (null), cabe em qualquer valor acima de
 * zero. Ar-condicionado exige ainda orçamento acima de AC_MIN_INVESTMENT.
 */
export function exceedsBudget(
  minCost: number | null,
  budget: number | null,
  airConditioner = false,
): boolean {
  if (budget === null) return false;
  if (airConditioner && budget <= K.AC_MIN_INVESTMENT) return true;
  return minCost === null ? budget <= 0 : minCost > budget;
}

const average = (cost: Cost) => (cost.min + cost.max) / 2;

export function suggest(room: Room, preferences: Preferences): Suggestions | null {
  const base = calculate(room);
  if (base.kind !== "estimate") return null;

  const windowMatters = base.parts.window.share >= K.MIN_WINDOW_SHARE;
  const options = windowMatters ? [...OPTIONS, combined(preferences.noFacade)] : [];
  // Quem já tem película ou blackout só compra o que falta.
  const current = room.window.protection;

  const found: { option: Option; solution: Solution }[] = [];
  for (const option of options) {
    if (preferences.noFacade && option.facade) continue;
    if (preferences.noDrill && option.needsDrill) continue;
    if (option.adds === "both" && current !== "none") continue;
    const protection = protectionAfter(current, option.adds);
    if (!protection) continue;
    const after = calculate({ ...room, window: { ...room.window, protection } });
    if (after.kind !== "estimate") continue;
    const avoided = base.parts.window.btu - after.parts.window.btu;
    if (avoided <= 0) continue;
    const cost = option.cost(room.window.areaM2);
    found.push({
      option,
      solution: {
        id: option.id,
        name: option.name,
        note: option.note,
        cost,
        avoided,
        newTotal: after.estimate,
        newTier: after.recommended,
        newFrontier: after.frontier,
        changesDevice:
          after.recommended !== base.recommended || (!base.frontier && after.frontier !== null),
        overBudget: exceedsBudget(cost.min, preferences.budget),
      },
    });
  }

  // Preferências vêm antes do custo-benefício: luz e vista, depois o removível no aluguel.
  const priority = (o: Option) =>
    (preferences.keepLight && o.keepsLight ? 2 : 0) + (preferences.rented && o.removable ? 1 : 0);
  const score = (s: Solution) => s.avoided / average(s.cost);
  const ranked = found
    .filter((f) => !f.solution.overBudget)
    .sort(
      (a, b) => priority(b.option) - priority(a.option) || score(b.solution) - score(a.solution),
    )
    .map((f) => f.solution);
  const biggest =
    found
      .map((f) => f.solution)
      .sort((a, b) => b.avoided - a.avoided || average(a.cost) - average(b.cost))[0] ?? null;

  const extra = (id: string, name: string, note: string, price?: readonly [number, number]) => {
    const cost = price ? fixed(price) : null;
    const overBudget = exceedsBudget(
      cost?.min ?? null,
      preferences.budget,
      id === "airConditioner",
    );
    return { id, name, note, cost, overBudget };
  };
  const fanNote = "Não baixa a temperatura do ar; dá sensação de uns 2 °C a menos.";
  const fans = [
    extra("standFan", "Ventilador de mesa ou coluna", fanNote, K.PRICES.standFan),
    extra("ceilingFan", "Ventilador de teto", fanNote, K.PRICES.ceilingFan),
  ];
  if (!preferences.rented) fans.reverse();
  const allowed = preferences.noDrill ? fans.filter((f) => f.id !== "ceilingFan") : fans;

  return {
    ranked,
    biggest,
    windowMatters,
    fans: allowed,
    airConditioner: preferences.noDrill
      ? null
      : {
          tier: base.recommended,
          ...extra(
            "airConditioner",
            `Ar-condicionado inverter de ${base.recommended.toLocaleString("pt-BR")} BTU/h`,
            "O único que baixa temperatura e umidade de forma controlada.",
            K.AC_PRICES[base.recommended],
          ),
        },
  };
}
