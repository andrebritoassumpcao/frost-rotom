import { expect, test } from "vitest";
import { offers, searchTerms } from "./links";

test("monta as quatro buscas com o orçamento onde o site permite", () => {
  expect(offers("ventilador de teto", 500).map((o) => o.url)).toEqual([
    "https://lista.mercadolivre.com.br/ventilador-de-teto_PriceRange_0-500",
    "https://www.amazon.com.br/s?k=ventilador+de+teto&rh=p_36%3A-50000",
    "https://www.zoom.com.br/search?q=ventilador+de+teto",
    "https://www.buscape.com.br/search?q=ventilador+de+teto",
  ]);
});

test("sem orçamento não filtra preço, e o termo vai codificado", () => {
  const [ml, amazon] = offers("película & cia", null);
  expect(ml.url).toBe("https://lista.mercadolivre.com.br/pelicula-cia");
  expect(amazon.url).toBe("https://www.amazon.com.br/s?k=pel%C3%ADcula+%26+cia");
  expect(ml.filtersPrice).toBe(false);
});

test("o ar-condicionado leva o degrau recomendado", () => {
  expect(searchTerms("airConditioner", 12000)).toEqual([
    "ar condicionado split inverter 12000 btus",
  ]);
  expect(searchTerms("filmAndBlackout")).toHaveLength(2);
});
