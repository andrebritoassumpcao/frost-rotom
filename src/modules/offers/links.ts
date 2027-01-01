// Monta buscas prontas nas lojas. Não consulta preço nem acessa a rede: só gera o endereço.
// Os formatos de URL são das páginas de busca dos sites e podem mudar.

const TERMS: Record<string, string[]> = {
  blackout: ["cortina blackout"],
  blind: ["persiana rolô"],
  reflectiveFilm: ["película refletiva para janela"],
  ceramicFilm: ["película nano cerâmica para janela"],
  filmAndBlackout: ["película para janela", "cortina blackout"],
  awning: ["toldo para janela"],
  solarScreen: ["tela solar externa para janela"],
  shutter: ["veneziana externa"],
  standFan: ["ventilador de mesa"],
  ceilingFan: ["ventilador de teto"],
  sealing: ["fita de vedação para porta e janela"],
  led: ["lâmpada led"],
  evaporative: ["climatizador evaporativo"],
  roofPaint: ["tinta térmica para telhado"],
  roofBlanket: ["manta térmica aluminizada"],
  roofInsulation: ["isolamento térmico EPS para forro"],
  wallPaint: ["tinta branca externa"],
  windowAc: ["ar condicionado de janela"],
  portableAc: ["ar condicionado portátil"],
};

/** Termos de busca de uma sugestão. O ar-condicionado leva o degrau recomendado. */
export function searchTerms(id: string, tier?: number): string[] {
  if (id === "airConditioner") return tier ? [`ar condicionado split inverter ${tier} btus`] : [];
  return TERMS[id] ?? [];
}

export type Offer = { store: string; url: string; filtersPrice: boolean };

const slug = (term: string) =>
  term
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .split(/[^a-z0-9]+/)
    .join("-");

/** budget em reais; null ou zero: sem filtro de preço. */
export function offers(term: string, budget: number | null): Offer[] {
  const max = budget ? Math.floor(budget) : 0;
  const amazon = new URLSearchParams({ k: term });
  if (max) amazon.set("rh", `p_36:-${max * 100}`); // a Amazon usa centavos
  const q = new URLSearchParams({ q: term });
  return [
    {
      store: "Mercado Livre",
      url: `https://lista.mercadolivre.com.br/${slug(term)}${max ? `_PriceRange_0-${max}` : ""}`,
      filtersPrice: max > 0,
    },
    { store: "Amazon", url: `https://www.amazon.com.br/s?${amazon}`, filtersPrice: max > 0 },
    { store: "Zoom", url: `https://www.zoom.com.br/search?${q}`, filtersPrice: false },
    { store: "Buscapé", url: `https://www.buscape.com.br/search?${q}`, filtersPrice: false },
  ];
}
