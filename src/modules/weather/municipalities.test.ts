import { expect, test } from "vitest";
import { searchCities } from "./municipalities";
import { STATES, type Uf } from "./openMeteo";

test("filtra dentro da UF, sem ligar para acento e caixa", () => {
  expect(searchCities("RJ", "niteroi")).toEqual(["Niterói"]);
  expect(searchCities("SP", "niteroi")).toEqual([]);
});

test("quem começa pelo texto vem antes", () => {
  expect(searchCities("RJ", "rio")[0].startsWith("Rio")).toBe(true);
});

test("todas as UFs têm cidades", () => {
  for (const uf of Object.keys(STATES) as Uf[]) {
    expect(searchCities(uf, "").length).toBeGreaterThan(0);
  }
});
