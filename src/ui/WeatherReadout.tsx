import type { Weather } from "../modules/weather/reading";

const degrees = (value: number) => `${Math.round(value)} °C`;

export function WeatherReadout({ weather }: { weather: Weather | null }) {
  if (!weather) return null;
  const { reading, stale } = weather;
  const when = new Date(reading.at).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <p className={stale ? "weather dim" : "weather"}>
      AGORA EM {reading.city.toUpperCase()}/{reading.uf}: {degrees(reading.temperature)} · SENSAÇÃO{" "}
      {degrees(reading.feelsLike)} · UMIDADE {Math.round(reading.humidity)}% · {when}
      {stale && " (leitura antiga)"}
    </p>
  );
}
