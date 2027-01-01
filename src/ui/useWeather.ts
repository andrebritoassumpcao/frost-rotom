import { useEffect, useState } from "react";
import type { Uf } from "../modules/weather/openMeteo";
import { getWeather, type Weather } from "../modules/weather/reading";

// Espera a pessoa parar de digitar antes de consultar.
const DEBOUNCE_MS = 1000;

export function useWeather(city: string, uf: Uf | ""): Weather | null {
  const [found, setFound] = useState<{ key: string; weather: Weather | null } | null>(null);
  const name = city.trim();
  const key = name.length >= 3 && uf ? `${name}|${uf}` : "";

  useEffect(() => {
    if (!key || !uf) return;
    let current = true;
    const timer = setTimeout(async () => {
      const deps = { fetch: window.fetch.bind(window), storage: localStorage, now: Date.now };
      const weather = await getWeather(name, uf, deps);
      if (current) setFound({ key, weather });
    }, DEBOUNCE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [key, name, uf]);

  return found && found.key === key ? found.weather : null;
}
