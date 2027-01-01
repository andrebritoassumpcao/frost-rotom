import * as K from "./constants";

export type Orientation =
  | "N"
  | "NE"
  | "E"
  | "SE"
  | "S"
  | "SW"
  | "W"
  | "NW"
  // Para quem não sabe a orientação:
  | "morningSun"
  | "afternoonSun"
  | "noSun";

export type Protection =
  "none" | "internal" | "film" | "external" | "filmAndInternal";

export type Room = {
  widthM: number;
  lengthM: number;
  ceilingM?: number;
  climate: keyof typeof K.CLIMATE_FACTOR;
  window: {
    orientation: Orientation;
    areaM2: number;
    protection: Protection;
    /** Quarto usado só à noite: reduz o sol da manhã (NE, L, SE). */
    nightUseOnly?: boolean;
  };
  roof: keyof typeof K.ROOF_FACTOR;
  people: number;
  devices?: (keyof typeof K.DEVICE_WATTS)[];
  /** Soma dos watts informados à mão. */
  extraWatts?: number;
  devicesWithoutWatts?: number;
  openKitchen?: boolean;
  floorToCeilingGlass?: boolean;
};

export type Part = "base" | "window" | "roof" | "people" | "equipment";

export type OutOfScope =
  "openKitchen" | "floorToCeilingGlass" | "highCeiling" | "loadTooHigh";

export type Result =
  | { kind: "outOfScope"; reasons: OutOfScope[] }
  | {
      kind: "estimate";
      /** Arredondados a centenas; a tela nunca mostra o total exato. */
      estimate: number;
      range: { min: number; max: number };
      parts: Record<Part, { btu: number; share: number }>;
      recommended: number;
      /** Dois degraus quando a escolha não é clara. */
      frontier: [number, number] | null;
      mainLever: "window" | "roof" | "area";
    };

function windowRow({
  orientation,
  nightUseOnly,
}: Room["window"]): keyof typeof K.WINDOW_GAIN {
  switch (orientation) {
    case "W":
    case "SW":
    case "afternoonSun":
      return "west";
    case "NW":
      return "northwest";
    case "E":
    case "NE":
    case "SE":
    case "morningSun":
      return nightUseOnly ? "eastNightOrNorth" : "eastMorning";
    case "N":
      return "eastNightOrNorth";
    case "S":
    case "noSun":
      return "shaded";
  }
}

function gainPerM2(window: Room["window"]): number {
  const row = K.WINDOW_GAIN[windowRow(window)];
  return window.protection === "filmAndInternal"
    ? row.none * K.FILM_AND_BLACKOUT_REMAINING
    : row[window.protection];
}

const toHundreds = (btu: number) => Math.round(btu / 100) * 100;

/** Menor degrau que atende a carga; o último, se nenhum atender. */
const tierFor = (btu: number): number =>
  K.TIERS.find((tier) => tier >= btu) ?? K.TIERS.at(-1)!;

function assertValid(room: Room) {
  const positive = [
    room.widthM,
    room.lengthM,
    room.ceilingM ?? K.STANDARD_CEILING_M,
  ];
  const zeroOrMore = [
    room.window.areaM2,
    room.people,
    room.extraWatts ?? 0,
    room.devicesWithoutWatts ?? 0,
  ];
  if (
    !positive.every((n) => Number.isFinite(n) && n > 0) ||
    !zeroOrMore.every((n) => Number.isFinite(n) && n >= 0)
  ) {
    throw new RangeError("Medidas e quantidades precisam ser números válidos.");
  }
}

export function calculate(room: Room): Result {
  assertValid(room);

  const area = room.widthM * room.lengthM;
  const ceiling = room.ceilingM ?? K.STANDARD_CEILING_M;
  const heightFactor = Math.sqrt(
    Math.max(ceiling, K.STANDARD_CEILING_M) / K.STANDARD_CEILING_M,
  );
  const devices = room.devices ?? [];
  const withoutWatts = room.devicesWithoutWatts ?? 0;
  const watts = devices.reduce(
    (sum, d) => sum + K.DEVICE_WATTS[d],
    room.extraWatts ?? 0,
  );
  const extraPeople = Math.max(0, room.people - 1);

  const btu: Record<Part, number> = {
    base: area * K.BTU_PER_M2 * K.CLIMATE_FACTOR[room.climate] * heightFactor,
    window: room.window.areaM2 * gainPerM2(room.window),
    roof: area * K.BTU_PER_M2 * K.ROOF_FACTOR[room.roof],
    people: extraPeople * K.BTU_PER_EXTRA_PERSON,
    equipment:
      watts * K.BTU_PER_WATT + withoutWatts * K.BTU_PER_DEVICE_WITHOUT_WATTS,
  };
  const total = Object.values(btu).reduce((a, b) => a + b, 0);

  const reasons: OutOfScope[] = [];
  if (room.openKitchen) reasons.push("openKitchen");
  if (room.floorToCeilingGlass) reasons.push("floorToCeilingGlass");
  if (ceiling > K.MAX_CEILING_M) reasons.push("highCeiling");
  if (total > K.MAX_LOAD_BTU) reasons.push("loadTooHigh");
  if (reasons.length > 0) return { kind: "outOfScope", reasons };

  const recommended = tierFor(total);
  const lower = K.TIERS.filter((tier) => tier < recommended).at(-1);
  let frontier: [number, number] | null =
    lower && total <= lower * (1 + K.FRONTIER_TOLERANCE)
      ? [lower, recommended]
      : null;

  const strongSun = ["west", "northwest"].includes(windowRow(room.window));
  if (!frontier && strongSun) {
    // extraWatts conta como um aparelho na conta dos fabricantes.
    const deviceCount =
      devices.length + withoutWatts + (room.extraWatts ? 1 : 0);
    const other = tierFor(
      K.CROSS_CHECK_BTU * (area + extraPeople + deviceCount),
    );
    if (other !== recommended) {
      frontier = [Math.min(other, recommended), Math.max(other, recommended)];
    }
  }

  const leverPart = btu.window >= btu.roof ? "window" : "roof";
  const mainLever =
    btu[leverPart] >= total * K.MIN_LEVER_SHARE ? leverPart : "area";

  const part = (value: number) => ({
    btu: Math.round(value),
    share: value / total,
  });

  return {
    kind: "estimate",
    estimate: toHundreds(total),
    range: {
      min: toHundreds(total * (1 - K.RANGE_MARGIN)),
      max: toHundreds(total * (1 + K.RANGE_MARGIN)),
    },
    parts: {
      base: part(btu.base),
      window: part(btu.window),
      roof: part(btu.roof),
      people: part(btu.people),
      equipment: part(btu.equipment),
    },
    recommended,
    frontier,
    mainLever,
  };
}
