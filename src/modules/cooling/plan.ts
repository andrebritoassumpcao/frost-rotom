import * as K from "./constants";
import { catalog, type Answers, type Catalog, type CatalogItem } from "./catalog";
import type { Room } from "./formula";
import { exceedsBudget, suggest, type Extra, type Solution } from "./solutions";

export type PlanItem =
  | { kind: "window"; solution: Solution; biggest: boolean }
  | { kind: "extra"; extra: Extra }
  | { kind: "idea"; idea: CatalogItem };

export type Plan =
  | { kind: "outOfScope" }
  | { kind: "needsBudget" }
  | {
      kind: "plan";
      free: CatalogItem[];
      /** Janela primeiro, na ordem de recomendação; depois conforto e ideias sem obra. */
      affordable: PlanItem[];
      /** Ar-condicionado e obras que cabem no orçamento. */
      investment: PlanItem[];
      /** Proteção de maior efeito, só quando não cabe no orçamento. */
      beyondBudget: Solution | null;
      nothingPaid: boolean;
      /** Por que não há proteção de janela na lista; null se há. */
      windowGap: "lowShare" | "nothingFits" | null;
      /** Aviso sobre o climatizador; null se ele já aparece ou não caberia no orçamento. */
      evaporativeNotice: Exclude<Catalog["evaporative"], "shown"> | null;
    };

/** Junta sugestões e catálogo nos grupos da tela, só com o que cabe no orçamento. */
export function plan(room: Room, answers: Answers): Plan {
  const suggestions = suggest(room, answers);
  if (!suggestions) return { kind: "outOfScope" };
  const { budget } = answers;
  if (budget === null) return { kind: "needsBudget" };

  const { ranked, biggest, windowMatters, fans, airConditioner } = suggestions;
  const ideas = catalog(room, answers);
  const fitting = ideas.items.filter((item) => !item.overBudget);
  const isInvestment = (item: CatalogItem) => item.track === "work" || !!item.airConditioner;
  const toIdea = (idea: CatalogItem): PlanItem => ({ kind: "idea", idea });
  const toExtra = (extra: Extra): PlanItem => ({ kind: "extra", extra });

  const affordable: PlanItem[] = [
    ...ranked.map((solution): PlanItem => ({
      kind: "window",
      solution,
      biggest: solution.id === biggest?.id,
    })),
    ...fans.filter((fan) => !fan.overBudget).map(toExtra),
    ...fitting.filter((item) => item.track === "noWork" && !isInvestment(item)).map(toIdea),
  ];
  const investment: PlanItem[] = [
    ...(airConditioner && !airConditioner.overBudget ? [toExtra(airConditioner)] : []),
    ...fitting.filter(isInvestment).map(toIdea),
  ];

  return {
    kind: "plan",
    free: fitting.filter((item) => item.track === "free"),
    affordable,
    investment,
    // Com orçamento zero a tela promete só o que é grátis.
    beyondBudget: budget > 0 && biggest?.overBudget ? biggest : null,
    nothingPaid: affordable.length + investment.length === 0,
    windowGap: !windowMatters ? "lowShare" : ranked.length === 0 ? "nothingFits" : null,
    evaporativeNotice:
      ideas.evaporative === "shown" || exceedsBudget(K.CATALOG_PRICES.evaporative[0], budget)
        ? null
        : ideas.evaporative,
  };
}
