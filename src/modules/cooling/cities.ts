import type { CLIMATE_FACTOR } from "./constants";

type Climate = keyof typeof CLIMATE_FACTOR;

// Lista curta. Quem não achar a cidade escolhe o clima parecido.
export const PLACES: { id: string; label: string; climate: Climate }[] = [
  { id: "curitiba", label: "Curitiba", climate: "mild" },
  { id: "porto-alegre", label: "Porto Alegre", climate: "mild" },
  { id: "sao-paulo", label: "São Paulo", climate: "mild" },
  { id: "belo-horizonte", label: "Belo Horizonte", climate: "southeast" },
  { id: "rio", label: "Rio de Janeiro", climate: "coast" },
  { id: "salvador", label: "Salvador", climate: "coast" },
  { id: "recife", label: "Recife", climate: "coast" },
  { id: "fortaleza", label: "Fortaleza", climate: "coast" },
  { id: "belem", label: "Belém", climate: "hot" },
  { id: "manaus", label: "Manaus", climate: "hot" },
  { id: "teresina", label: "Teresina", climate: "extreme" },
  { id: "cuiaba", label: "Cuiabá", climate: "extreme" },
  { id: "outra-amena", label: "Outra: Sul/Sudeste ameno", climate: "mild" },
  { id: "outra-sudeste", label: "Outra: Sudeste", climate: "southeast" },
  { id: "outra-litoral", label: "Outra: litoral do Nordeste", climate: "coast" },
  { id: "outra-quente", label: "Outra: Norte, Nordeste ou Centro-Oeste quente", climate: "hot" },
];
