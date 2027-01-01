import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HubScreen } from "./HubScreen";
import { NameScreen } from "./NameScreen";

const noop = () => {};
const buttons = (html: string) => html.match(/<button.*?<\/button>/g) ?? [];

describe("NameScreen", () => {
  it("tem formulário com rótulo ligado ao campo e envio bloqueado se vazio", () => {
    const html = renderToStaticMarkup(<NameScreen initial="" onSave={noop} />);
    expect(html).toContain("<form");
    expect(html).toContain('<label for="hub-name"');
    expect(html).toContain('id="hub-name"');
    expect(buttons(html)).toHaveLength(1);
    expect(buttons(html)[0]).toMatch(/type="submit"[^>]*disabled=""/);
  });

  it("só espaços também bloqueia o envio", () => {
    const html = renderToStaticMarkup(<NameScreen initial="   " onSave={noop} />);
    expect(buttons(html)[0]).toContain('disabled=""');
  });

  it("ao trocar de nome, vem preenchido e com cancelar", () => {
    const html = renderToStaticMarkup(<NameScreen initial="André" onSave={noop} onCancel={noop} />);
    expect(html).toContain('value="André"');
    const [save, cancel] = buttons(html);
    expect(save).not.toContain("disabled");
    expect(cancel).toContain('data-sound="back"');
    expect(cancel).toContain("Cancelar");
  });
});

describe("HubScreen", () => {
  const html = renderToStaticMarkup(<HubScreen name="André" onOpen={noop} onRename={noop} />);
  const button = (text: string) => buttons(html).find((b) => b.includes(text));

  it("cumprimenta pelo nome em h2 e oferece trocar", () => {
    expect(html).toMatch(/<h2[^>]*>Bem-vindo, André<\/h2>/);
    expect(button("trocar nome")).toBeDefined();
  });

  it("resfriação está habilitada", () => {
    expect(button("Resfriação do quarto")).not.toContain("disabled");
    expect(button("Resfriação do quarto")).not.toContain("em breve");
  });

  it.each(["Energia solar", "Sistema off-grid"])("%s aparece em breve e desabilitado", (name) => {
    expect(button(name)).toContain('disabled=""');
    expect(button(name)).toContain("em breve");
  });

  it("escapa o nome digitado", () => {
    const risky = renderToStaticMarkup(<HubScreen name="<b>x" onOpen={noop} onRename={noop} />);
    expect(risky).toContain("&lt;b&gt;x");
  });
});
