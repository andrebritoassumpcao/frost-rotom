import { loadForm } from "../modules/app/lastForm";
import { climateFor } from "../modules/cooling/climate";
import { DEVICE_WATTS, ROOF_FACTOR } from "../modules/cooling/constants";
import { STATES, type Uf } from "../modules/weather/openMeteo";
import { loadReading } from "../modules/weather/reading";
import type { Orientation, Protection, Room } from "../modules/cooling/formula";

export type Device = NonNullable<Room["devices"]>[number];

export type Form = {
  width: string;
  length: string;
  ceiling: string;
  /** Define o clima do cálculo e o lugar do tempo agora. */
  city: string;
  uf: Uf | "";
  orientation: Orientation | "";
  glassWidth: string;
  glassHeight: string;
  protection: Protection;
  nightUseOnly: boolean;
  roof: Room["roof"];
  people: string;
  devices: Device[];
  extraWatts: string;
  openKitchen: boolean;
  floorToCeilingGlass: boolean;
  // Só para as sugestões.
  budget: string;
  noFacade: boolean;
  keepLight: boolean;
  rented: boolean;
  noDrill: boolean;
  air: "dry" | "humid" | "";
  wall: "none" | "light" | "dark";
};

export const EMPTY_FORM: Form = {
  width: "",
  length: "",
  ceiling: "2,7",
  city: "",
  uf: "",
  orientation: "",
  glassWidth: "1,5",
  glassHeight: "1,2",
  protection: "none",
  nightUseOnly: false,
  roof: "betweenFloors",
  people: "1",
  devices: [],
  extraWatts: "",
  openKitchen: false,
  floorToCeilingGlass: false,
  budget: "",
  noFacade: false,
  keepLight: false,
  rented: false,
  noDrill: false,
  air: "",
  wall: "none",
};

/** Reabre com a última cidade consultada, para mostrar a leitura mesmo sem internet. */
const CHOICES = {
  uf: ["", ...Object.keys(STATES)],
  orientation: [
    "",
    "N",
    "NE",
    "E",
    "SE",
    "S",
    "SW",
    "W",
    "NW",
    "morningSun",
    "afternoonSun",
    "noSun",
  ],
  protection: ["none", "internal", "film", "external", "filmAndInternal"],
  roof: Object.keys(ROOF_FACTOR),
  devices: Object.keys(DEVICE_WATTS),
  air: ["", "dry", "humid"],
  wall: ["none", "light", "dark"],
};

/** Reabre com o último preenchimento; sem ele, ao menos com a última cidade consultada. */
export function initialForm(): Form {
  if (typeof localStorage === "undefined") return EMPTY_FORM;
  const saved = loadForm(localStorage, EMPTY_FORM, CHOICES);
  if (saved) return saved;
  const last = loadReading(localStorage);
  return last ? { ...EMPTY_FORM, city: last.city, uf: last.uf } : EMPTY_FORM;
}

/** Aceita vírgula ou ponto. Devolve null se não for um número >= 0. */
export function parseNumber(text: string): number | null {
  const clean = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : null;
}

/** Dinheiro à brasileira: "1.500" é mil e quinhentos. Vazio ou inválido: sem teto. */
export const parseMoney = (text: string) => parseNumber(text.replace(/\./g, ""));

export const positive = (text: string) => parseNumber(text) || null;

/** Campo da aba QUARTO que resolve cada item de "missing". */
export const FIELD_IDS: Record<string, string> = {
  "largura do quarto": "room-width",
  "comprimento do quarto": "room-length",
  "altura do quarto": "room-height",
  "estado e cidade": "room-uf",
  cidade: "weather-city",
  "lado da janela": "room-orientation",
  "largura do vidro": "glass-width",
  "altura do vidro": "glass-height",
  "número de pessoas": "room-people",
  "watts dos outros aparelhos": "room-watts",
};

/** Monta o quarto para o cálculo, ou diz o que ainda falta. */
export function buildRoom(form: Form): { room: Room } | { missing: string[] } {
  const width = positive(form.width);
  const length = positive(form.length);
  const ceiling = positive(form.ceiling);
  const glassWidth = parseNumber(form.glassWidth);
  const glassHeight = parseNumber(form.glassHeight);
  const people = parseNumber(form.people);
  const watts = form.extraWatts.trim() === "" ? 0 : parseNumber(form.extraWatts);

  const missing: string[] = [];
  if (width === null) missing.push("largura do quarto");
  if (length === null) missing.push("comprimento do quarto");
  if (ceiling === null) missing.push("altura do quarto");
  if (!form.uf) missing.push("estado e cidade");
  else if (!form.city) missing.push("cidade");
  if (!form.orientation) missing.push("lado da janela");
  if (glassWidth === null) missing.push("largura do vidro");
  if (glassHeight === null) missing.push("altura do vidro");
  if (people === null || !Number.isInteger(people)) missing.push("número de pessoas");
  if (watts === null) missing.push("watts dos outros aparelhos");

  if (
    missing.length > 0 ||
    width === null ||
    length === null ||
    ceiling === null ||
    !form.uf ||
    !form.city ||
    !form.orientation ||
    glassWidth === null ||
    glassHeight === null ||
    people === null ||
    watts === null
  ) {
    return { missing };
  }

  return {
    room: {
      widthM: width,
      lengthM: length,
      ceilingM: ceiling,
      climate: climateFor(form.uf, form.city),
      window: {
        orientation: form.orientation,
        areaM2: glassWidth * glassHeight,
        protection: form.protection,
        nightUseOnly: form.nightUseOnly,
      },
      roof: form.roof,
      people,
      devices: form.devices,
      extraWatts: watts,
      openKitchen: form.openKitchen,
      floorToCeilingGlass: form.floorToCeilingGlass,
    },
  };
}
