import { expect, test } from "vitest";
import { loadForm, saveForm } from "./lastForm";

const defaults = { width: "", roof: "a", devices: [] as string[], rented: false };
const allowed = { roof: ["a", "b"], devices: ["tv", "pc"] };

const memory = (initial?: string) => {
  let data = initial ?? null;
  return { getItem: () => data, setItem: (_: string, value: string) => void (data = value) };
};

test("guarda e devolve o preenchimento", () => {
  const storage = memory();
  const form = { width: "3", roof: "b", devices: ["tv"], rented: true };
  saveForm(storage, form);
  expect(loadForm(storage, defaults, allowed)).toEqual(form);
});

test("valor estranho volta ao padrão e campo desconhecido é ignorado", () => {
  const storage = memory('{"width":7,"roof":"x","devices":["tv","gato"],"rented":"sim","extra":1}');
  expect(loadForm(storage, defaults, allowed)).toEqual({ ...defaults, devices: ["tv"] });
});

test.each([undefined, "lixo", "[1]", "null"])("conteúdo %s vira null", (saved) => {
  expect(loadForm(memory(saved), defaults, allowed)).toBeNull();
});

test("storage bloqueado não lança", () => {
  const blocked = {
    getItem: (): string => {
      throw new Error("bloqueado");
    },
    setItem: () => {
      throw new Error("cheio");
    },
  };
  expect(loadForm(blocked, defaults, allowed)).toBeNull();
  expect(() => saveForm(blocked, defaults)).not.toThrow();
});
