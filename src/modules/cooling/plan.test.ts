import { describe, expect, test } from "vitest";
import type { Answers } from "./catalog";
import type { Room } from "./formula";
import { plan, type PlanItem } from "./plan";

// 12.000 BTU/h, com sol forte na janela.
const rio: Room = {
  widthM: 3,
  lengthM: 4,
  climate: "coast",
  window: { orientation: "W", areaM2: 1.8, protection: "none" },
  roof: "betweenFloors",
  people: 2,
  devices: ["tv"],
};
// 9.000 BTU/h, sem sol.
const small: Room = {
  ...rio,
  window: { ...rio.window, orientation: "S" },
  people: 1,
  devices: [],
};
// Degrau sem preço levantado.
const large: Room = { ...rio, widthM: 4, lengthM: 6 };

const answers: Answers = {
  budget: null,
  noFacade: false,
  keepLight: false,
  rented: false,
  noDrill: false,
  air: "",
  wall: "none",
};

function run(budget: number, changes: Partial<Answers> = {}, room = rio) {
  const result = plan(room, { ...answers, ...changes, budget });
  if (result.kind !== "plan") throw new Error("esperava um plano");
  return result;
}
const id = (item: PlanItem) =>
  item.kind === "window" ? item.solution.id : item.kind === "extra" ? item.extra.id : item.idea.id;
const affordable = (...args: Parameters<typeof run>) => run(...args).affordable.map(id);
const investment = (...args: Parameters<typeof run>) => run(...args).investment.map(id);

test("sem orçamento só pede o orçamento; fora de escopo vem antes", () => {
  expect(plan(rio, answers)).toEqual({ kind: "needsBudget" });
  expect(plan({ ...rio, openKitchen: true }, answers)).toEqual({ kind: "outOfScope" });
});

test("zero mostra só o que é grátis", () => {
  const r = run(0, { wall: "dark", air: "dry" }, { ...rio, roof: "exposed" });
  expect(r.free.map((i) => i.id)).toEqual(["nightAir", "habits"]);
  expect(r.affordable).toEqual([]);
  expect(r.investment).toEqual([]);
  expect(r.beyondBudget).toBeNull();
  expect(r.nothingPaid).toBe(true);
});

test("custo baixo sem preço cabe em qualquer orçamento acima de zero", () => {
  expect(affordable(1)).toEqual(["led"]);
  expect(run(1).nothingPaid).toBe(false);
});

describe("ar-condicionado é investimento", () => {
  test("1.000 não mostra nenhum; 1.001 mostra o degrau sem preço", () => {
    for (const room of [small, rio, large]) expect(investment(1000, {}, room)).toEqual([]);
    const [ac] = run(1001, {}, large).investment;
    expect(ac).toMatchObject({ kind: "extra", extra: { id: "airConditioner", cost: null } });
  });

  test.each([
    ["9.000", small, 9000, 2200],
    ["12.000", rio, 12000, 2939],
  ])("split de %s só a partir do mínimo da faixa", (_, room, tier, min) => {
    expect(investment(min - 1, {}, room)).not.toContain("airConditioner");
    const [ac] = run(min, {}, room).investment;
    expect(ac).toMatchObject({ extra: { id: "airConditioner", tier } });
  });

  test("de janela e portátil respeitam os seus mínimos", () => {
    expect(investment(1299)).not.toContain("windowAc");
    expect(investment(1300)).toContain("windowAc");
    expect(investment(2078)).not.toContain("portableAc");
    expect(investment(2079)).toContain("portableAc");
    expect(affordable(5000)).not.toContain("portableAc");
  });
});

test("obras ficam em investimento, mesmo baratas", () => {
  const room: Room = { ...rio, roof: "roofWithoutSlab" };
  // Pintura do telhado: 15 × 12 m²; parede usa o mínimo por m².
  expect(investment(179, { wall: "dark" }, room)).toEqual(["wallPaint"]);
  expect(investment(180, { wall: "dark" }, room)).toEqual(["roofPaint", "wallPaint"]);
  expect(investment(24, { wall: "dark" }, room)).toEqual([]);
});

describe("maior efeito", () => {
  test("fora do orçamento vem separado e não se repete na lista", () => {
    const r = run(100);
    expect(r.beyondBudget).toMatchObject({ id: "awning", overBudget: true });
    expect(r.affordable.map(id)).not.toContain("awning");
  });

  test("dentro do orçamento só ganha destaque na lista", () => {
    const r = run(360);
    expect(r.beyondBudget).toBeNull();
    const marked = r.affordable.filter((i) => i.kind === "window" && i.biggest);
    expect(marked.map(id)).toEqual(["awning"]);
  });
});

describe("filtros valem junto com o orçamento", () => {
  test("sem furo saem split, ventilador de teto e externos", () => {
    for (const gone of ["awning", "solarScreen", "shutter", "ceilingFan"]) {
      expect(affordable(5000, { noDrill: true })).not.toContain(gone);
    }
    expect(investment(5000, { noDrill: true })).not.toContain("airConditioner");
  });

  test("sem fachada o maior efeito fora do orçamento também respeita a regra", () => {
    expect(run(100, { noFacade: true }).beyondBudget?.id).toBe("filmAndBlackout");
    expect(investment(5000, { noFacade: true, wall: "dark" })).toEqual([
      "airConditioner",
      "portableAc",
    ]);
  });

  test("aluguel e luz mantêm a prioridade", () => {
    expect(affordable(5000, { rented: true })[0]).toBe("blackout");
    expect(affordable(5000, { keepLight: true }).slice(0, 2).sort()).toEqual([
      "ceramicFilm",
      "solarScreen",
    ]);
  });

  test("climatizador só com ar seco e se couber; o aviso segue a mesma regra", () => {
    expect(affordable(385, { air: "dry" })).toContain("evaporative");
    expect(affordable(384, { air: "dry" })).not.toContain("evaporative");
    expect(affordable(385, { air: "humid" })).not.toContain("evaporative");
    expect(run(385).evaporativeNotice).toBe("askAir");
    expect(run(384).evaporativeNotice).toBeNull();
  });

  test("janela sem peso não recebe proteção nem maior efeito", () => {
    const r = run(5000, {}, small);
    expect(r.windowGap).toBe("lowShare");
    expect(r.beyondBudget).toBeNull();
    expect(r.affordable.some((i) => i.kind === "window")).toBe(false);
  });
});
