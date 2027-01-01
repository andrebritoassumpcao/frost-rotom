import { expect, test } from "vitest";
import { catalog, type Answers } from "./catalog";
import type { Room } from "./formula";

const room: Room = {
  widthM: 3,
  lengthM: 4,
  climate: "coast",
  window: { orientation: "W", areaM2: 1.8, protection: "none" },
  roof: "betweenFloors",
  people: 1,
};
const answers: Answers = {
  budget: null,
  noFacade: false,
  keepLight: false,
  rented: false,
  noDrill: false,
  air: "",
  wall: "none",
};
const ids = (r: Partial<Room> = {}, a: Partial<Answers> = {}) =>
  catalog({ ...room, ...r }, { ...answers, ...a }).items.map((i) => i.id);

test("climatizador só com ar seco", () => {
  expect(ids({}, { air: "dry" })).toContain("evaporative");
  expect(ids({}, { air: "humid" })).not.toContain("evaporative");
  expect(ids()).not.toContain("evaporative");
  expect(catalog(room, answers).evaporative).toBe("askAir");
});

test("telhado só para quem está sob laje ou telhado, com o preço pela área", () => {
  expect(ids()).not.toContain("roofBlanket");
  const items = catalog({ ...room, roof: "roofWithoutSlab" }, answers).items;
  expect(items.find((i) => i.id === "roofBlanket")?.price).toBe("R$ 300–840 para 12 m²");
});

test("fachada proibida tira pintura externa e ar de janela", () => {
  expect(ids({}, { wall: "dark" })).toEqual(expect.arrayContaining(["wallPaint", "windowAc"]));
  const blocked = ids({}, { wall: "dark", noFacade: true });
  expect(blocked).not.toContain("wallPaint");
  expect(blocked).not.toContain("windowAc");
});

test("o orçamento marca o que passa dele", () => {
  const items = catalog(room, { ...answers, budget: 500 }).items;
  expect(items.find((i) => i.id === "portableAc")?.overBudget).toBe(true);
  expect(items.find((i) => i.id === "sealing")?.overBudget).toBe(false);
});

test("grátis cabe em zero; custo baixo precisa de algum orçamento", () => {
  const over = (budget: number, id: string) =>
    catalog(room, { ...answers, budget }).items.find((i) => i.id === id)?.overBudget;
  expect(over(0, "habits")).toBe(false);
  expect(over(0, "led")).toBe(true);
  expect(over(1, "led")).toBe(false);
});
