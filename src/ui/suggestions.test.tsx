import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { buildRoom, EMPTY_FORM, type Form } from "./form";
import { SuggestionsScreen } from "./SuggestionsScreen";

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

function render(changes: Partial<Form> = {}) {
  const form = { ...typed, ...changes };
  const built = buildRoom(form);
  if (!("room" in built)) throw new Error("faltou campo");
  return renderToStaticMarkup(
    <SuggestionsScreen room={built.room} form={form} update={() => {}} />,
  );
}
const count = (html: string, text: string) => html.split(text).length - 1;

test("sem orçamento só há a pergunta", () => {
  const html = render();
  expect(html).toContain("Quanto você pode gastar?");
  expect(html).toContain("Com 0, só o que é grátis");
  expect(html).not.toContain("<li");
  expect(html).not.toContain("<h2");
  expect(html).not.toContain("checkbox");
  expect(html).not.toContain('role="alert"');
});

test("orçamento inválido mostra erro ligado ao campo e nenhuma opção", () => {
  const html = render({ budget: "abc" });
  expect(html).toContain("Valor inválido");
  expect(html).toContain('aria-invalid="true"');
  expect(html).toContain('aria-describedby="sug-budget-error');
  expect(html).not.toContain("<li");
});

test("zero mostra filtros, o que é grátis e a frase de que nada pago cabe", () => {
  const html = render({ budget: "0" });
  expect(html).toContain("checkbox");
  expect(html).toContain("Grátis, hoje");
  expect(html).toContain("Nenhuma opção paga cabe nesse orçamento.");
  expect(html).not.toContain("Cabe no seu orçamento");
  expect(html).not.toContain("Investimento");
  expect(html).not.toContain("fora do seu orçamento");
});

test("os grupos vêm em ordem", () => {
  const html = render({ budget: "5.000" });
  const at = ["Grátis, hoje", "Cabe no seu orçamento", "Investimento"].map((t) => html.indexOf(t));
  expect(at[0]).toBeGreaterThan(-1);
  expect(at).toEqual([...at].sort((a, b) => a - b));
});

test("maior efeito aparece uma vez, com o aviso só quando não cabe", () => {
  const beyond = render({ budget: "100" });
  expect(count(beyond, "Toldo</h3>")).toBe(1);
  expect(count(beyond, "fora do seu orçamento")).toBe(1);
  const fits = render({ budget: "5000" });
  expect(count(fits, "Toldo</h3>")).toBe(1);
  expect(count(fits, "maior efeito")).toBe(1);
  expect(fits).not.toContain("fora do seu orçamento");
});

test("degrau sem preço pede orçamento só acima de 1.000", () => {
  const large = { width: "4", length: "6" };
  const text = "acima de R$ 1.000: peça orçamento";
  expect(render({ ...large, budget: "1000" })).not.toContain("Ar-condicionado");
  expect(render({ ...large, budget: "1001" })).toContain(text);
});

test("pintura de parede mostra o preço por m²", () => {
  expect(render({ budget: "100", wall: "dark" })).toContain("R$ 25–70/m²");
});
