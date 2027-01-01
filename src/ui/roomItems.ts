// Objetos do modelo em linhas. Medidas em metros; norte em -z, leste em +x, piso em y = 0.

export type Point = [x: number, y: number, z: number];
export type Line = { from: Point; to: Point; kind: "room" | "window" | "item" | "detail" };
type Kind = Line["kind"];

export const seg = (from: Point, to: Point, kind: Kind = "item"): Line => ({ from, to, kind });

/** Contorno fechado passando pelos pontos. */
export const loop = (points: Point[], kind: Kind = "item"): Line[] =>
  points.map((p, i) => seg(p, points[(i + 1) % points.length], kind));

export function box([x, y, z]: Point, [w, h, d]: Point, kind: Kind = "item"): Line[] {
  const corner = (i: number, j: number, k: number): Point => [x + i * w, y + j * h, z + k * d];
  const lines: Line[] = [];
  for (const a of [0, 1]) {
    for (const b of [0, 1]) {
      lines.push(seg(corner(0, a, b), corner(1, a, b), kind));
      lines.push(seg(corner(a, 0, b), corner(a, 1, b), kind));
      lines.push(seg(corner(a, b, 0), corner(a, b, 1), kind));
    }
  }
  return lines;
}

/** Círculo no plano perpendicular ao eixo dado. */
function circle([x, y, z]: Point, r: number, axis: "x" | "y" | "z", kind: Kind = "item"): Line[] {
  const points = Array.from({ length: 12 }, (_, i): Point => {
    const a = (i / 12) * 2 * Math.PI;
    const [u, v] = [Math.cos(a) * r, Math.sin(a) * r];
    if (axis === "y") return [x + u, y, z + v];
    if (axis === "x") return [x, y + v, z + u];
    return [x + u, y + v, z];
  });
  return loop(points, kind);
}

const legs = ([x, y, z]: Point, [w, h, d]: Point): Line[] =>
  [
    [x, z],
    [x + w, z],
    [x, z + d],
    [x + w, z + d],
  ].map(([px, pz]) => seg([px, y, pz], [px, y + h, pz]));

/** Cama com a cabeceira virada para o norte. x é o centro, z é a cabeceira. */
export function bed(x: number, z: number, s: number): Line[] {
  const w = 1.4 * s;
  const d = 2 * s;
  const left = x - w / 2;
  const top = 0.48 * s;
  return [
    ...legs([left, 0, z], [w, 0.18 * s, d]),
    ...box([left, 0.18 * s, z], [w, 0.12 * s, d]),
    ...box([left + 0.04 * s, 0.3 * s, z + 0.04 * s], [w - 0.08 * s, top - 0.3 * s, d - 0.08 * s]),
    ...box([left, 0.18 * s, z - 0.07 * s], [w, 0.75 * s, 0.07 * s]),
    ...box([x - 0.5 * s, top, z + 0.14 * s], [0.42 * s, 0.1 * s, 0.3 * s], "detail"),
    ...box([x + 0.08 * s, top, z + 0.14 * s], [0.42 * s, 0.1 * s, 0.3 * s], "detail"),
    seg([left, top, z + 0.65 * s], [left + w, top, z + 0.65 * s]),
    seg([left, top, z + 0.75 * s], [left + w, top, z + 0.75 * s], "detail"),
  ];
}

/** Rack baixo encostado na parede sul. x é o centro, z é a face da parede. */
export function rack(x: number, z: number, s: number): Line[] {
  const [w, d] = [1.2 * s, 0.38 * s];
  return [
    ...legs([x - w / 2, 0, z - d], [w, 0.1 * s, d]),
    ...box([x - w / 2, 0.1 * s, z - d], [w, 0.34 * s, d]),
    seg([x - w / 6, 0.1 * s, z - d], [x - w / 6, 0.44 * s, z - d], "detail"),
    seg([x + w / 6, 0.1 * s, z - d], [x + w / 6, 0.44 * s, z - d], "detail"),
  ];
}

/** TV de tela plana sobre o rack, virada para o norte. */
export function tv(x: number, z: number, s: number): Line[] {
  const [w, h] = [1 * s, 0.58 * s];
  const front = z - 0.18 * s;
  const y = 0.54 * s;
  const m = 0.035 * s;
  return [
    ...box([x - w / 2, y, front], [w, h, 0.05 * s]),
    ...loop(
      [
        [x - w / 2 + m, y + m, front],
        [x + w / 2 - m, y + m, front],
        [x + w / 2 - m, y + h - m, front],
        [x - w / 2 + m, y + h - m, front],
      ],
      "detail",
    ),
    // Reflexo na tela
    seg([x - 0.36 * s, y + 0.3 * s, front], [x - 0.22 * s, y + 0.48 * s, front], "detail"),
    seg([x - 0.28 * s, y + 0.26 * s, front], [x - 0.19 * s, y + 0.38 * s, front], "detail"),
    seg([x, 0.44 * s, front], [x, y, front]),
    ...loop([
      [x - 0.16 * s, 0.44 * s, front - 0.08 * s],
      [x + 0.16 * s, 0.44 * s, front - 0.08 * s],
      [x + 0.16 * s, 0.44 * s, front + 0.08 * s],
      [x - 0.16 * s, 0.44 * s, front + 0.08 * s],
    ]),
  ];
}

/** Videogame: aparelho fino no rack e um controle no chão, à frente. */
export function gameConsole(x: number, z: number, s: number): Line[] {
  const y = 0.44 * s;
  const front = z - 0.36 * s;
  const pad = z - 0.65 * s;
  return [
    ...box([x + 0.26 * s, y, front], [0.3 * s, 0.07 * s, 0.24 * s]),
    ...circle([x + 0.33 * s, y + 0.035 * s, front], 0.018 * s, "z", "detail"),
    seg([x + 0.4 * s, y + 0.035 * s, front], [x + 0.52 * s, y + 0.035 * s, front], "detail"),
    // Controle
    ...loop(
      (
        [
          [-0.13, -0.05],
          [0.13, -0.05],
          [0.16, 0.08],
          [0.08, 0.07],
          [0.05, 0.03],
          [-0.05, 0.03],
          [-0.08, 0.07],
          [-0.16, 0.08],
        ] as const
      ).map(([u, v]): Point => [x + 0.3 * s + u * s, 0.02, pad - v * s]),
    ),
    ...circle([x + 0.23 * s, 0.02, pad], 0.025 * s, "y", "detail"),
    ...circle([x + 0.37 * s, 0.02, pad], 0.025 * s, "y", "detail"),
  ];
}

/** Mesa com monitor, teclado e gabinete, encostada na parede oeste. x é a parede. */
export function pc(x: number, z: number, s: number): Line[] {
  const [d, w, h] = [0.55 * s, 1 * s, 0.72 * s];
  const screen = x + 0.18 * s;
  return [
    ...box([x, h, z - w / 2], [d, 0.04 * s, w]),
    ...legs([x + 0.04 * s, 0, z - w / 2 + 0.04 * s], [d - 0.08 * s, h, w - 0.08 * s]),
    // Monitor
    ...box([screen - 0.04 * s, h + 0.14 * s, z - 0.3 * s], [0.04 * s, 0.36 * s, 0.6 * s]),
    ...loop(
      [
        [screen, h + 0.17 * s, z - 0.27 * s],
        [screen, h + 0.17 * s, z + 0.27 * s],
        [screen, h + 0.47 * s, z + 0.27 * s],
        [screen, h + 0.47 * s, z - 0.27 * s],
      ],
      "detail",
    ),
    seg([screen, h + 0.42 * s, z - 0.22 * s], [screen, h + 0.42 * s, z - 0.02 * s], "detail"),
    seg([screen, h + 0.36 * s, z - 0.22 * s], [screen, h + 0.36 * s, z + 0.1 * s], "detail"),
    seg([screen - 0.02 * s, h + 0.04 * s, z], [screen - 0.02 * s, h + 0.14 * s, z]),
    ...circle([screen - 0.02 * s, h + 0.045 * s, z], 0.09 * s, "y"),
    // Teclado
    ...box([x + 0.32 * s, h + 0.04 * s, z - 0.22 * s], [0.14 * s, 0.025 * s, 0.44 * s], "detail"),
    // Gabinete no chão
    ...box([x + 0.06 * s, 0.04 * s, z + 0.16 * s], [0.42 * s, 0.44 * s, 0.2 * s]),
    ...circle([x + 0.48 * s, 0.38 * s, z + 0.26 * s], 0.025 * s, "x"),
    seg([x + 0.48 * s, 0.1 * s, z + 0.2 * s], [x + 0.48 * s, 0.1 * s, z + 0.32 * s], "detail"),
    seg([x + 0.48 * s, 0.16 * s, z + 0.2 * s], [x + 0.48 * s, 0.16 * s, z + 0.32 * s], "detail"),
  ];
}

/** Frigobar no canto, com a porta virada para o norte. */
export function minibar(x: number, z: number, s: number): Line[] {
  const [w, h, d] = [0.5 * s, 0.82 * s, 0.48 * s];
  const front = z - d;
  return [
    ...box([x - w / 2, 0.05 * s, front], [w, h, d]),
    ...legs([x - w / 2 + 0.05 * s, 0, front + 0.05 * s], [w - 0.1 * s, 0.05 * s, d - 0.1 * s]),
    seg([x - w / 2, 0.64 * s, front], [x + w / 2, 0.64 * s, front]),
    seg([x - 0.17 * s, 0.68 * s, front], [x - 0.17 * s, 0.82 * s, front]),
    seg([x - 0.17 * s, 0.34 * s, front], [x - 0.17 * s, 0.58 * s, front]),
  ];
}

/** Pessoa em pé, sem rosto. */
export function person(x: number, z: number, s: number): Line[] {
  const at = (dx: number, y: number, dz = 0): Point => [x + dx * s, y * s, z + dz * s];
  const ring = (half: number, y: number, depth: number): Point[] => [
    at(-half, y, -depth),
    at(half, y, -depth),
    at(half, y, depth),
    at(-half, y, depth),
  ];
  const shoulders = ring(0.2, 1.4, 0.08);
  const hips = ring(0.13, 0.9, 0.07);
  const head: Point = at(0, 1.62);
  return [
    ...circle(head, 0.13 * s, "y", "detail"),
    ...circle(head, 0.13 * s, "x", "detail"),
    ...circle(head, 0.13 * s, "z"),
    seg(at(0, 1.4), at(0, 1.49)),
    ...loop(shoulders),
    ...loop(hips),
    ...shoulders.map((p, i) => seg(p, hips[i])),
    // Braços e pernas, com cotovelo e joelho
    ...[-1, 1].flatMap((side) => [
      seg(at(side * 0.2, 1.38), at(side * 0.27, 1.1)),
      seg(at(side * 0.27, 1.1), at(side * 0.29, 0.82, -0.04)),
      seg(at(side * 0.09, 0.9), at(side * 0.11, 0.48, -0.02)),
      seg(at(side * 0.11, 0.48, -0.02), at(side * 0.12, 0.03)),
      seg(at(side * 0.12, 0.03), at(side * 0.12, 0.03, -0.14)),
    ]),
  ];
}
