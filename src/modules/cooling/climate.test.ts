import { expect, test } from "vitest";
import { climateFor } from "./climate";

test("o clima vem da UF, com exceção para as cidades de calor extremo", () => {
  expect(climateFor("RJ", "Queimados")).toBe("coast");
  expect(climateFor("SP", "São Paulo")).toBe("mild");
  expect(climateFor("MT", "Sinop")).toBe("hot");
  expect(climateFor("MT", "Cuiabá")).toBe("extreme");
  expect(climateFor("PI", "Teresina")).toBe("extreme");
});
