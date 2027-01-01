// URLs e leitura das respostas da Open-Meteo. Só exibição: nada aqui entra no cálculo de BTUs.

export const STATES = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
} as const;

export type Uf = keyof typeof STATES;

export type Current = { temperature: number; feelsLike: number; humidity: number };

export function geocodingUrl(city: string): string {
  const query = new URLSearchParams({
    name: city.trim(),
    language: "pt",
    countryCode: "BR",
    count: "10",
  });
  return `https://geocoding-api.open-meteo.com/v1/search?${query}`;
}

export function forecastUrl({ latitude, longitude }: Coordinates): string {
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature",
    timezone: "auto",
  });
  return `https://api.open-meteo.com/v1/forecast?${query}`;
}

export type Coordinates = { latitude: number; longitude: number };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Primeiro resultado do estado informado. Sem correspondência, null: nunca outra UF. */
export function pickPlace(json: unknown, uf: Uf): Coordinates | null {
  if (!isObject(json) || !Array.isArray(json.results)) return null;
  for (const item of json.results) {
    if (!isObject(item)) continue;
    const { admin1, latitude, longitude } = item;
    if (typeof admin1 !== "string" || plain(admin1) !== plain(STATES[uf])) continue;
    if (typeof latitude === "number" && typeof longitude === "number") {
      return { latitude, longitude };
    }
  }
  return null;
}

export function parseCurrent(json: unknown): Current | null {
  if (!isObject(json) || !isObject(json.current)) return null;
  const {
    temperature_2m: temperature,
    apparent_temperature: feelsLike,
    relative_humidity_2m: humidity,
  } = json.current;
  if (
    typeof temperature !== "number" ||
    typeof feelsLike !== "number" ||
    typeof humidity !== "number"
  ) {
    return null;
  }
  return { temperature, feelsLike, humidity };
}
