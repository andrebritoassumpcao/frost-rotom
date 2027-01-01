import type { Orientation, Room } from "../modules/cooling/formula";
import { bed, box, gameConsole, minibar, pc, person, rack, tv } from "./roomItems";
import type { Line, Point } from "./roomItems";

export type { Line, Point };
export type Device = NonNullable<Room["devices"]>[number];

export type Wall = "north" | "east" | "south" | "west";

export type Scene = {
  width: number;
  length: number;
  height: number;
  orientation: Orientation | "";
  glassWidth: number;
  glassHeight: number;
  people: number;
  devices: Device[];
};

/** Parede onde desenhar a janela. Norte fica em -z, leste em +x. */
export function wallFor(orientation: Orientation): Wall {
  switch (orientation) {
    case "N":
      return "north";
    case "E":
    case "NE":
    case "SE":
    case "morningSun":
      return "east";
    case "W":
    case "NW":
    case "SW":
    case "afternoonSun":
      return "west";
    case "S":
    case "noSun":
      return "south";
  }
}

function windowLines(scene: Scene, wall: Wall): Line[] {
  const alongX = wall === "north" || wall === "south";
  const side = alongX ? scene.width : scene.length;
  const w = Math.min(scene.glassWidth, side * 0.9);
  const h = Math.min(scene.glassHeight, scene.height * 0.8);
  const bottom = Math.max(0, Math.min(1, scene.height - h));
  const at = (along: number, y: number): Point => {
    if (wall === "north") return [along, y, -scene.length / 2];
    if (wall === "south") return [along, y, scene.length / 2];
    return [(wall === "east" ? 1 : -1) * (scene.width / 2), y, along];
  };
  const corners = [
    at(-w / 2, bottom),
    at(w / 2, bottom),
    at(w / 2, bottom + h),
    at(-w / 2, bottom + h),
  ];
  const frame: Line[] = corners.map((from, i) => ({
    from,
    to: corners[(i + 1) % 4],
    kind: "window",
  }));
  return [...frame, { from: at(0, bottom), to: at(0, bottom + h), kind: "window" }];
}

/** Linhas do quarto, centrado na origem, com o piso em y = 0. */
export function roomLines(scene: Scene): Line[] {
  const { width: w, length: l, height: h, devices } = scene;
  const lines = box([-w / 2, 0, -l / 2], [w, h, l], "room");
  if (scene.orientation) lines.push(...windowLines(scene, wallFor(scene.orientation)));

  // Em quarto pequeno os objetos encolhem para caber.
  const s = Math.min(1, w / 3, l / 3.5);
  const south = l / 2 - 0.05;
  const center = -w * 0.12;
  lines.push(...bed(center, -l / 2 + 0.12, s));

  if (devices.includes("tv") || devices.includes("console")) lines.push(...rack(center, south, s));
  if (devices.includes("tv")) lines.push(...tv(center, south, s));
  if (devices.includes("console")) lines.push(...gameConsole(center, south, s));
  if (devices.includes("pc")) lines.push(...pc(-w / 2 + 0.05, l / 2 - 1.1 * s, s));
  if (devices.includes("minibar")) lines.push(...minibar(w / 2 - 0.35 * s, south, s));

  // Pessoas (até 6), em duas filas ao lado da cama.
  for (let i = 0; i < Math.min(scene.people, 6); i++) {
    const x = w / 2 - (0.4 + (i % 2) * 0.65) * s;
    const z = -l / 2 + (0.6 + Math.floor(i / 2) * 0.75) * s;
    lines.push(...person(x, z, s));
  }
  return lines;
}

/** Gira em torno do eixo vertical e inclina a vista. */
export function project([x, y, z]: Point, angle: number): [number, number] {
  const rx = x * Math.cos(angle) - z * Math.sin(angle);
  const rz = x * Math.sin(angle) + z * Math.cos(angle);
  return [rx, rz * 0.5 - y * 0.87];
}
