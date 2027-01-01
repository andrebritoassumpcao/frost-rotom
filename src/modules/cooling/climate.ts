import type { Uf } from "../weather/openMeteo";
import type { CLIMATE_FACTOR } from "./constants";

export type Climate = keyof typeof CLIMATE_FACTOR;

// Clima de projeto por estado (faixas do briefing, seção 4). Edite aqui.
const BY_STATE: Record<Uf, Climate> = {
  PR: "mild",
  SC: "mild",
  RS: "mild",
  SP: "mild",
  MG: "southeast",
  ES: "southeast",
  RJ: "coast",
  BA: "coast",
  SE: "coast",
  AL: "coast",
  PE: "coast",
  PB: "coast",
  RN: "coast",
  CE: "coast",
  PI: "hot",
  MA: "hot",
  AC: "hot",
  AM: "hot",
  AP: "hot",
  PA: "hot",
  RO: "hot",
  RR: "hot",
  TO: "hot",
  MT: "hot",
  MS: "hot",
  GO: "hot",
  DF: "hot",
};

// Cidades que fogem da regra do estado.
const BY_CITY: Record<string, Climate> = {
  "PI/Teresina": "extreme",
  "MT/Cuiabá": "extreme",
};

export const CLIMATE_NAMES: Record<Climate, string> = {
  mild: "Sul/Sudeste ameno",
  southeast: "Sudeste",
  coast: "Rio e litoral do Nordeste",
  hot: "Norte, Nordeste e Centro-Oeste quentes",
  extreme: "calor extremo",
};

export const climateFor = (uf: Uf, city: string): Climate =>
  BY_CITY[`${uf}/${city}`] ?? BY_STATE[uf];
