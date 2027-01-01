import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { calculate } from "../modules/cooling/formula";
import { CoolingModule } from "./CoolingModule";
import { buildRoom, EMPTY_FORM, FIELD_IDS, type Form } from "./form";
import { ResultScreen } from "./ResultScreen";
import { roomLines, wallFor } from "./roomGeometry";

const typed: Form = {
  ...EMPTY_FORM,
  width: "3",
  length: "4",
  uf: "RJ",
  city: "Rio de Janeiro",
  orientation: "W",
  people: "2",
  devices: ["tv"],
};

test("o exemplo digitado mostra faixa, aparelho e parcelas", () => {
  const built = buildRoom(typed);
  if (!("room" in built)) throw new Error("faltou campo");
  const result = calculate(built.room);
  if (result.kind !== "estimate") throw new Error("fora do escopo");
  const html = renderToStaticMarkup(<ResultScreen result={result} onNext={() => {}} />);
  expect(html).toContain("≈ 11.200 BTU/h");
  expect(html).toContain("10.100–12.300");
  expect(html).toContain("12.000 BTU/h inverter");
  expect(html).toContain("7.560 BTU/h");
});

test("formulário vazio ou inválido diz o que falta", () => {
  expect(buildRoom(EMPTY_FORM)).toHaveProperty("missing");
  expect(buildRoom({ ...typed, width: "abc" })).toEqual({ missing: ["largura do quarto"] });
  expect(buildRoom({ ...typed, people: "1,5" })).toEqual({ missing: ["número de pessoas"] });
});

test("todo item que falta leva a um campo que existe na aba QUARTO", () => {
  const bad = { ceiling: "", glassWidth: "x", glassHeight: "x", people: "x", extraWatts: "x" };
  for (const form of [
    { ...EMPTY_FORM, ...bad },
    { ...EMPTY_FORM, ...bad, uf: "RJ" as const },
  ]) {
    const built = buildRoom(form);
    if (!("missing" in built)) throw new Error("deveria faltar");
    const html = renderToStaticMarkup(<CoolingModule form={form} update={() => {}} />);
    expect(built.missing).toHaveLength(9);
    for (const item of built.missing) expect(html).toContain(`id="${FIELD_IDS[item]}"`);
  }
});

test("zero e pessoa quebrada explicam o erro no próprio campo", () => {
  const html = renderToStaticMarkup(
    <CoolingModule form={{ ...typed, width: "0", people: "1,5" }} update={() => {}} />,
  );
  expect(html).toContain("Precisa ser maior que zero.");
  expect(html).toContain("Digite um número inteiro, como 2.");
  expect(html).toContain("Falta: largura do quarto e mais 1");
});

test("a janela vai para a parede certa", () => {
  expect(wallFor("W")).toBe("west");
  expect(wallFor("SE")).toBe("east");
  const lines = roomLines({
    width: 3,
    length: 4,
    height: 2.7,
    orientation: "W",
    glassWidth: 1.5,
    glassHeight: 1.2,
    people: 1,
    devices: [],
  });
  const glass = lines.filter((l) => l.kind === "window");
  expect(glass.length).toBeGreaterThan(0);
  expect(glass.every((l) => l.from[0] === -1.5 && l.to[0] === -1.5)).toBe(true);
});

test.each([
  [2, 2],
  [3, 4],
  [6, 5],
])("os objetos cabem num quarto de %s × %s m", (width, length) => {
  const lines = roomLines({
    width,
    length,
    height: 2.7,
    orientation: "",
    glassWidth: 0,
    glassHeight: 0,
    people: 6,
    devices: ["tv", "pc", "console", "minibar"],
  });
  for (const [x, y, z] of lines.flatMap((l) => [l.from, l.to])) {
    expect(Math.abs(x)).toBeLessThanOrEqual(width / 2 + 0.01);
    expect(Math.abs(z)).toBeLessThanOrEqual(length / 2 + 0.01);
    expect(y).toBeGreaterThanOrEqual(0);
  }
});
