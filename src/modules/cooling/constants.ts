// Fatores da fórmula (briefing, seção 4). Edite os números aqui.

export const BTU_PER_M2 = 600;
export const BTU_PER_EXTRA_PERSON = 600;
export const BTU_PER_WATT = 3.412;
export const BTU_PER_DEVICE_WITHOUT_WATTS = 600;
export const STANDARD_CEILING_M = 2.7;
export const RANGE_MARGIN = 0.1;

export const CLIMATE_FACTOR = {
  mild: 0.95, // Sul / Sudeste ameno
  southeast: 1.0,
  coast: 1.05, // Rio / litoral do Nordeste
  hot: 1.1, // Norte, Nordeste quente-úmido, Centro-Oeste quente
  extreme: 1.15, // Teresina, Cuiabá
} as const;

export const ROOF_FACTOR = {
  betweenFloors: 0,
  topFloorSlab: 0.15,
  roofWithoutSlab: 0.25,
  exposed: 0.3,
} as const;

export const DEVICE_WATTS = {
  tv: 150,
  pc: 250,
  console: 150,
  minibar: 100,
} as const;

// Tabela G: BTU/h por m² de vidro. Síntese do app a partir da NBR 16655-3; não é valor de norma.
export const WINDOW_GAIN = {
  west: { none: 1400, internal: 850, film: 600, external: 300 },
  northwest: { none: 1100, internal: 650, film: 450, external: 250 },
  eastMorning: { none: 700, internal: 400, film: 300, external: 150 },
  eastNightOrNorth: { none: 200, internal: 100, film: 80, external: 50 },
  shaded: { none: 0, internal: 0, film: 0, external: 0 },
} as const;

// Película + blackout juntos: fração que resta do ganho sem proteção.
export const FILM_AND_BLACKOUT_REMAINING = 0.3;

export const TIERS = [9000, 12000, 18000, 24000, 30000, 36000] as const;
export const FRONTIER_TOLERANCE = 0.1;

// Conferência cruzada com a conta dos fabricantes, só com sol forte.
export const CROSS_CHECK_BTU = 800;

export const MAX_LOAD_BTU = 24000;
export const MAX_CEILING_M = 4;

// Abaixo desta fração do total, janela ou teto não são a principal alavanca.
export const MIN_LEVER_SHARE = 0.1;

// Preços em reais, faixas [mínimo, máximo]. Amostras de 2025–2026: edite à vontade.
export const PRICES = {
  blackout: [80, 350], // cortina pronta, por janela
  blind: [80, 300], // persiana, por m²
  reflectiveFilm: [70, 260], // por m²
  ceramicFilm: [180, 420], // por m²
  awning: [200, 660], // toldo manual, por m²
  solarScreen: [250, 700], // tela solar externa, por m² (estimativa)
  shutter: [600, 1500], // veneziana externa, por m² (estimativa)
  ceilingFan: [400, 1300], // instalado
  standFan: [106, 237], // mesa ou coluna
} as const;

// Split inverter instalado. Degraus sem preço levantado pedem orçamento.
export const AC_PRICES: Partial<Record<number, readonly [number, number]>> = {
  9000: [2200, 3900],
  12000: [2939, 3499], // aparelho 2.239–2.299 + instalação 700–1.200
};

// Abaixo desta fração do total, não vale empurrar proteção de janela.
export const MIN_WINDOW_SHARE = 0.1;

// Catálogo (seção 8). "perM2" multiplica pela área do teto; paredes ficam por m².
export const CATALOG_PRICES = {
  sealing: [20, 200], // por quarto (estimativa)
  evaporative: [385, 773],
  roofBlanket: [25, 70], // instalado, por m²
  roofInsulation: [60, 250], // por m² (estimativa)
  roofPaint: [15, 45], // por m² (estimativa)
  wallPaint: [25, 70], // por m² (estimativa)
  windowAc: [1300, 1800],
} as const;
export const PORTABLE_AC_FROM = 2079; // 12.000 BTU/h, exemplo de preço inicial

// Ar-condicionado é investimento: só aparece com orçamento acima deste valor, em reais.
export const AC_MIN_INVESTMENT = 1000;
