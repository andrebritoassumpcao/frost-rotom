import { describe, expect, test, vi } from "vitest";
import { forecastUrl, geocodingUrl, parseCurrent, pickPlace } from "./openMeteo";
import { getWeather } from "./reading";

// Respostas simuladas: nenhum teste usa a rede.
const places = {
  results: [
    { admin1: "Paraíba", latitude: -7, longitude: -35 },
    { admin1: "Rio de Janeiro", latitude: -22.9, longitude: -43.2 },
  ],
};
const forecast = {
  current: { temperature_2m: 31.4, apparent_temperature: 35.2, relative_humidity_2m: 66 },
};

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
};

const online = () =>
  vi.fn<typeof fetch>(async (url) =>
    Response.json(String(url).includes("geocoding") ? places : forecast),
  );
const offline = () => vi.fn<typeof fetch>(async () => Promise.reject(new TypeError("offline")));

const HOUR = 60 * 60 * 1000;

describe("leitura das respostas", () => {
  test("escolhe a cidade pela UF, nunca a de outro estado", () => {
    expect(pickPlace(places, "RJ")).toEqual({ latitude: -22.9, longitude: -43.2 });
    expect(pickPlace(places, "SP")).toBeNull();
  });

  test.each([null, {}, { results: "x" }, { current: {} }])("resposta inválida %o", (json) => {
    expect(pickPlace(json, "RJ")).toBeNull();
    expect(parseCurrent(json)).toBeNull();
  });

  test("monta as duas URLs", () => {
    expect(geocodingUrl(" São Paulo ")).toContain("name=S%C3%A3o+Paulo&language=pt&countryCode=BR");
    expect(forecastUrl({ latitude: 1, longitude: 2 })).toContain("timezone=auto");
  });
});

describe("cache e fallback", () => {
  test("reaproveita por 15 minutos sem chamar a rede", async () => {
    const storage = memory();
    await getWeather("Rio de Janeiro", "RJ", { fetch: online(), storage, now: () => 0 });
    const fetch = online();
    const again = await getWeather("rio de janeiro", "RJ", { fetch, storage, now: () => 60_000 });
    expect(again?.stale).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  test("offline mostra a última leitura como antiga", async () => {
    const storage = memory();
    await getWeather("Rio de Janeiro", "RJ", { fetch: online(), storage, now: () => 0 });
    const result = await getWeather("Rio de Janeiro", "RJ", {
      fetch: offline(),
      storage,
      now: () => HOUR,
    });
    expect(result).toMatchObject({ stale: true, reading: { temperature: 31.4, at: 0 } });
  });

  test("erro HTTP sem cache esconde o campo", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response("", { status: 500 }));
    const result = await getWeather("Rio de Janeiro", "RJ", {
      fetch,
      storage: memory(),
      now: () => 0,
    });
    expect(result).toBeNull();
  });

  test("não usa o cache de outra cidade", async () => {
    const storage = memory();
    await getWeather("Rio de Janeiro", "RJ", { fetch: online(), storage, now: () => 0 });
    const deps = { fetch: offline(), storage, now: () => HOUR };
    expect(await getWeather("Niterói", "RJ", deps)).toBeNull();
  });
});
