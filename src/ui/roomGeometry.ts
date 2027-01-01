import type { Orientation } from "../modules/cooling/formula";

export type Point = [x: number, y: number, z: number];
export type Line = { from: Point; to: Point; kind: "room" | "window" | "item" };
export type Wall = "north" | "east" | "south" | "west";

export type Scene = {
  width: number;
  length: number;
  height: number;
  orientation: Orientation | "";
  glassWidth: number;
  glassHeight: number;
  people: number;
  devices: number;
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

function box([x, y, z]: Point, [w, h, d]: Point, kind: Line["kind"]): Line[] {
  const corner = (i: number, j: number, k: number): Point => [x + i * w, y + j * h, z + k * d];
  const lines: Line[] = [];
  for (const a of [0, 1]) {
    for (const b of [0, 1]) {
      lines.push({ from: corner(0, a, b), to: corner(1, a, b), kind });
      lines.push({ from: corner(a, 0, b), to: corner(a, 1, b), kind });
      lines.push({ from: corner(a, b, 0), to: corner(a, b, 1), kind });
    }
  }
  return lines;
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
  const { width: w, length: l, height: h } = scene;
  const left = -w / 2;
  const back = -l / 2;
  const lines = box([left, 0, back], [w, h, l], "room");
  if (scene.orientation) lines.push(...windowLines(scene, wallFor(scene.orientation)));

  // Cama
  const bed: Point = [Math.min(1.4, w * 0.5), 0.45, Math.min(2, l * 0.65)];
  lines.push(...box([-bed[0] / 2, 0, back + 0.1], bed, "item"));

  // Pessoas (até 6 desenhadas)
  for (let i = 0; i < Math.min(scene.people, 6); i++) {
    const x = left + 0.35 + i * ((w - 0.7) / 5);
    const z = l / 2 - 0.4;
    const part = (a: Point, b: Point): Line => ({ from: a, to: b, kind: "item" });
    lines.push(
      part([x - 0.15, 0, z], [x, 0.7, z]),
      part([x + 0.15, 0, z], [x, 0.7, z]),
      part([x, 0.7, z], [x, 1.3, z]),
      part([x - 0.22, 1.05, z], [x + 0.22, 1.05, z]),
      ...box([x - 0.1, 1.3, z - 0.1], [0.2, 0.22, 0.2], "item"),
    );
  }

  // Eletrônicos (até 4)
  for (let i = 0; i < Math.min(scene.devices, 4); i++) {
    lines.push(...box([w / 2 - 0.45, 0, back + 0.2 + i * 0.6], [0.35, 0.5, 0.4], "item"));
  }
  return lines;
}

/** Gira em torno do eixo vertical e inclina a vista. */
export function project([x, y, z]: Point, angle: number): [number, number] {
  const rx = x * Math.cos(angle) - z * Math.sin(angle);
  const rz = x * Math.sin(angle) + z * Math.cos(angle);
  return [rx, rz * 0.5 - y * 0.87];
}
