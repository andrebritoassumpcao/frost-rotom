import {
  forecastUrl,
  geocodingUrl,
  parseCurrent,
  pickPlace,
  STATES,
  type Current,
  type Uf,
} from "./openMeteo";

export type Reading = Current & { city: string; uf: Uf; at: number };
export type Weather = { reading: Reading; stale: boolean };

type Store = Pick<Storage, "getItem" | "setItem">;
type Deps = { fetch: typeof fetch; storage: Store; now: () => number };

const KEY = "frost-rotom.weather";
const REUSE_MS = 15 * 60 * 1000;
const TIMEOUT_MS = 8000;

export function loadReading(storage: Store): Reading | null {
  try {
    const saved: unknown = JSON.parse(storage.getItem(KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) return null;
    const r = saved as Partial<Reading>;
    const numbers = [r.temperature, r.feelsLike, r.humidity, r.at];
    if (typeof r.city !== "string" || !r.uf || !(r.uf in STATES)) return null;
    return numbers.every((n) => typeof n === "number") ? (r as Reading) : null;
  } catch {
    return null;
  }
}

async function getJson(url: string, deps: Deps): Promise<unknown> {
  const response = await deps.fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/** Nunca lança erro: sem rede, devolve a última leitura como antiga, ou null. */
export async function getWeather(city: string, uf: Uf, deps: Deps): Promise<Weather | null> {
  const name = city.trim();
  const last = loadReading(deps.storage);
  const cached =
    last && last.uf === uf && last.city.toLowerCase() === name.toLowerCase() ? last : null;
  if (cached && deps.now() - cached.at < REUSE_MS) return { reading: cached, stale: false };

  const old = cached ? { reading: cached, stale: true } : null;
  try {
    const place = pickPlace(await getJson(geocodingUrl(name), deps), uf);
    if (!place) return old;
    const current = parseCurrent(await getJson(forecastUrl(place), deps));
    if (!current) return old;
    const reading: Reading = { ...current, city: name, uf, at: deps.now() };
    try {
      deps.storage.setItem(KEY, JSON.stringify(reading));
    } catch {
      // Sem espaço ou bloqueado: mostra a leitura mesmo sem guardar.
    }
    return { reading, stale: false };
  } catch {
    return old;
  }
}
