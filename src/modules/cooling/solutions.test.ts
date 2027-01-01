import { describe, expect, test } from "vitest";
import type { Room } from "./formula";
import { suggest, type Preferences } from "./solutions";

const rio: Room = {
  widthM: 3,
  lengthM: 4,
  climate: "coast",
  window: { orientation: "W", areaM2: 1.8, protection: "none" },
  roof: "betweenFloors",
  people: 2,
  devices: ["tv"],
};
const any: Preferences = { budget: null, noFacade: false, keepLight: false, rented: false };

function run(preferences: Partial<Preferences> = {}, window: Partial<Room["window"]> = {}) {
  const result = suggest(
    { ...rio, window: { ...rio.window, ...window } },
    { ...any, ...preferences },
  );
  if (!result) throw new Error("esperava sugestões");
  return result;
}
const ids = (r: ReturnType<typeof run>) => r.ranked.map((s) => s.id);
const find = (r: ReturnType<typeof run>, id: string) => r.ranked.find((s) => s.id === id)!;

describe("exemplo do Rio", () => {
  test("BTU/h evitados por blackout, película e sombreamento externo", () => {
    const r = run();
    expect(find(r, "blackout").avoided).toBe(990);
    expect(find(r, "reflectiveFilm").avoided).toBe(1440);
    expect(find(r, "awning").avoided).toBe(1980);
    expect(find(r, "awning").newFrontier).toEqual([9000, 12000]);
    expect(find(r, "awning").changesDevice).toBe(true);
    expect(find(r, "blackout").changesDevice).toBe(false);
  });

  test("ordena por BTU/h evitado por real", () => {
    // Com os preços da seção 8, a película refletiva passa o blackout por pouco.
    expect(ids(run()).slice(0, 2)).toEqual(["reflectiveFilm", "blackout"]);
  });
});

describe("restrições e orçamento", () => {
  test("sem mexer na fachada saem os externos e a película refletiva", () => {
    expect(ids(run({ noFacade: true })).sort()).toEqual(
      ["blackout", "blind", "ceramicFilm", "filmAndBlackout"].sort(),
    );
  });

  test("manter luz e vista sobe tela solar e película clara", () => {
    expect(
      ids(run({ keepLight: true }))
        .slice(0, 2)
        .sort(),
    ).toEqual(["ceramicFilm", "solarScreen"]);
  });

  test("aluguel sobe o removível", () => {
    expect(ids(run({ rented: true }))[0]).toBe("blackout");
  });

  test("o orçamento filtra a lista, mas o maior efeito continua à vista", () => {
    const r = run({ budget: 100 });
    expect(ids(r)).toEqual(["blackout"]);
    expect(r.biggest?.avoided).toBe(1980);
    expect(r.biggest?.overBudget).toBe(true);
  });
});

describe("proteção que já existe", () => {
  test("película sobre a cortina conta como as duas juntas", () => {
    expect(find(run({}, { protection: "internal" }), "ceramicFilm").avoided).toBe(774);
  });

  test("com sombreamento externo não há o que acrescentar", () => {
    expect(run({}, { protection: "external" }).ranked).toEqual([]);
  });
});

test("janela sem peso no total não recebe película nem toldo", () => {
  const r = run({}, { orientation: "S" });
  expect(r.windowMatters).toBe(false);
  expect(r.ranked).toEqual([]);
  expect(r.biggest).toBeNull();
});

test("preço do ar só onde há levantamento", () => {
  expect(run().airConditioner?.cost).toEqual({ min: 2939, max: 3499 });
  const big = suggest({ ...rio, widthM: 4, lengthM: 6 }, any);
  expect(big?.airConditioner?.cost).toBeNull();
});

test("sem poder furar saem split, ventilador de teto, toldo, tela e veneziana", () => {
  const r = run({ noDrill: true });
  expect(ids(r)).not.toContain("awning");
  expect(ids(r)).not.toContain("shutter");
  expect(ids(r)).not.toContain("solarScreen");
  // Nenhum externo sobra, nem como "maior efeito".
  expect(["awning", "solarScreen", "shutter"]).not.toContain(r.biggest?.id);
  expect(r.airConditioner).toBeNull();
  expect(r.fans.map((f) => f.id)).toEqual(["standFan"]);
});

test("o ar só cabe com orçamento acima de 1.000 e a partir do mínimo da faixa", () => {
  expect(run({ budget: 2938 }).airConditioner?.overBudget).toBe(true);
  expect(run({ budget: 2939 }).airConditioner?.overBudget).toBe(false);
  const big = (budget: number) =>
    suggest({ ...rio, widthM: 4, lengthM: 6 }, { ...any, budget })?.airConditioner?.overBudget;
  expect(big(1000)).toBe(true);
  expect(big(1001)).toBe(false);
});
