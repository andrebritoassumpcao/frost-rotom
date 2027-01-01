import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { App } from "./App";

test("a janela abre com o nome do app para leitores de tela", () => {
  expect(renderToStaticMarkup(<App />)).toContain("FROST ROTOM");
});
