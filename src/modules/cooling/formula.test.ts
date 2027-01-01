import { describe, expect, test } from "vitest";
import { calculate, type Room } from "./formula";

// Exemplo de referência do briefing (seção 5).
const rio: Room = {
  widthM: 3,
  lengthM: 4,
  climate: "coast",
  window: { orientation: "W", areaM2: 1.8, protection: "none" },
  roof: "betweenFloors",
  people: 2,
  devices: ["tv"],
};

function estimate(changes: Partial<Room> = {}) {
  const result = calculate({ ...rio, ...changes });
  if (result.kind !== "estimate") throw new Error("esperava estimativa");
  return result;
}

const withWindow = (changes: Partial<Room["window"]>) =>
  estimate({ window: { ...rio.window, ...changes } });

describe("exemplo do Rio", () => {
  test("sem proteção: 11.200, faixa 10.100–12.300, aparelho 12.000", () => {
    const r = estimate();
    expect(r.estimate).toBe(11200);
    expect(r.range).toEqual({ min: 10100, max: 12300 });
    expect(r.recommended).toBe(12000);
    expect(r.frontier).toBeNull();
    expect(r.mainLever).toBe("window");
    expect(r.parts.base.btu).toBe(7560);
    expect(r.parts.window.btu).toBe(2520);
    expect(r.parts.people.btu).toBe(600);
    expect(r.parts.equipment.btu).toBe(512);
    expect(r.parts.roof.btu).toBe(0);
  });

  test("sem sol: 8.700 e 9.000", () => {
    const r = withWindow({ orientation: "noSun" });
    expect(r.estimate).toBe(8700);
    expect(r.recommended).toBe(9000);
    expect(r.mainLever).toBe("area");
  });

  test("blackout: 10.200, segue em 12.000", () => {
    const r = withWindow({ protection: "internal" });
    expect(r.estimate).toBe(10200);
    expect(r.recommended).toBe(12000);
  });

  test("sombreamento externo: 9.200, fronteira 9.000/12.000", () => {
    const r = withWindow({ protection: "external" });
    expect(r.estimate).toBe(9200);
    expect(r.frontier).toEqual([9000, 12000]);
  });
});

describe("janela", () => {
  test("película + blackout deixam 30% do ganho", () => {
    expect(withWindow({ protection: "filmAndInternal" }).parts.window.btu).toBe(
      756,
    );
  });

  test("NE e SE usam a linha Leste; Sul não soma", () => {
    expect(withWindow({ orientation: "NE" }).parts.window.btu).toBe(1260);
    expect(withWindow({ orientation: "SE" }).parts.window.btu).toBe(1260);
    expect(
      withWindow({ orientation: "E", nightUseOnly: true }).parts.window.btu,
    ).toBe(360);
    expect(withWindow({ orientation: "S" }).parts.window.btu).toBe(0);
  });
});

describe("outras parcelas", () => {
  test("telhado sem laje soma 25% de área × 600", () => {
    const r = estimate({ roof: "roofWithoutSlab" });
    expect(r.parts.roof.btu).toBe(1800);
  });

  test("pé-direito de 3,5 m aumenta a base em 14%", () => {
    expect(estimate({ ceilingM: 3.5 }).parts.base.btu).toBe(
      Math.round(7560 * Math.sqrt(3.5 / 2.7)),
    );
  });

  test("aparelho sem watts conta 600", () => {
    expect(
      estimate({ devices: [], devicesWithoutWatts: 1 }).parts.equipment.btu,
    ).toBe(600);
  });
});

test("fabricantes apontando outro degrau vira fronteira", () => {
  // 20 m²: a fórmula dá 16.232 (18.000); 800 × 22 = 17.600 também.
  expect(estimate({ lengthM: 5, widthM: 4 }).frontier).toBeNull();
  // 22 m²: a fórmula dá 17.492 (18.000); 800 × 24 = 19.200 (24.000).
  expect(estimate({ lengthM: 5.5, widthM: 4 }).frontier).toEqual([
    18000, 24000,
  ]);
});

describe("fora do escopo não devolve número", () => {
  test.each([
    [{ openKitchen: true }, "openKitchen"],
    [{ floorToCeilingGlass: true }, "floorToCeilingGlass"],
    [{ ceilingM: 4.5 }, "highCeiling"],
    [{ widthM: 6, lengthM: 7 }, "loadTooHigh"],
  ] as const)("%o", (changes, reason) => {
    expect(calculate({ ...rio, ...changes })).toEqual({
      kind: "outOfScope",
      reasons: [reason],
    });
  });
});

test.each([0, -1, Number.NaN])("largura %s é recusada", (widthM) => {
  expect(() => calculate({ ...rio, widthM })).toThrow(RangeError);
});
