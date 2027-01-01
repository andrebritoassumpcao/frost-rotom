import { describe, expect, it } from "vitest";
import { MODULES } from "./modules";
import { goHub, initialView, openModule } from "./navigation";
import { loadName, saveName } from "./profile";

function memory() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

const broken = {
  getItem: (): string | null => {
    throw new Error("bloqueado");
  },
  setItem: () => {
    throw new Error("sem espaço");
  },
};

describe("nome", () => {
  it("guarda o nome limpo e lê de volta", () => {
    const storage = memory();
    expect(saveName(storage, "  André   Brito ")).toBe("André Brito");
    expect(storage.data.get("frost-rotom.name")).toBe("André Brito");
    expect(loadName(storage)).toBe("André Brito");
  });

  it("recusa nome vazio sem apagar o anterior", () => {
    const storage = memory();
    saveName(storage, "André");
    expect(saveName(storage, "")).toBeNull();
    expect(saveName(storage, " \t ")).toBeNull();
    expect(loadName(storage)).toBe("André");
  });

  it("corta em 30 caracteres, sem espaço no fim", () => {
    expect(saveName(memory(), "a".repeat(50))).toBe("a".repeat(30));
    expect(saveName(memory(), `${"a".repeat(29)} bcd`)).toBe("a".repeat(29));
  });

  it("não lança quando o storage falha", () => {
    expect(loadName(broken)).toBeNull();
    expect(saveName(broken, " André ")).toBe("André");
  });

  it("trata valor guardado em branco como ausente", () => {
    const storage = memory();
    storage.setItem("frost-rotom.name", "   ");
    expect(loadName(storage)).toBeNull();
  });
});

describe("navegação", () => {
  it("pergunta o nome na primeira vez e abre o hub nas seguintes", () => {
    const storage = memory();
    expect(initialView(loadName(storage))).toEqual({ screen: "name" });
    saveName(storage, "André");
    expect(initialView(loadName(storage))).toEqual({ screen: "hub" });
  });

  it("só a resfriação está disponível", () => {
    expect(MODULES.filter((m) => m.available).map((m) => m.id)).toEqual(["cooling"]);
  });

  it("abre o módulo disponível e ignora os que estão em breve", () => {
    const hub = goHub();
    expect(openModule(hub, "cooling")).toEqual({ screen: "module", id: "cooling" });
    expect(openModule(hub, "solar")).toBe(hub);
    expect(openModule(hub, "offgrid")).toBe(hub);
  });
});
