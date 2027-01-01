import { describe, expect, it, vi } from "vitest";
import { CUES, cueFor, PEAK_GAIN, type Cue, type UiEvent } from "./cues";
import { createPlayer } from "./player";
import { loadMuted, saveMuted } from "./preference";

function fakeStorage(initial?: string) {
  let value = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => void (value = next),
  };
}

const brokenStorage = {
  getItem: () => {
    throw new Error("bloqueado");
  },
  setItem: () => {
    throw new Error("bloqueado");
  },
};

function fakeContext(state = "running", resume = () => Promise.resolve()) {
  const frequencies: number[] = [];
  const gains: number[] = [];
  const stops: number[] = [];
  const context = {
    state,
    currentTime: 10,
    destination: {},
    resume: vi.fn(resume),
    createOscillator: () => ({
      type: "sine",
      frequency: { setValueAtTime: (value: number) => frequencies.push(value) },
      connect: () => {},
      start: () => {},
      stop: (at: number) => stops.push(at),
    }),
    createGain: () => ({
      gain: {
        setValueAtTime: (value: number) => gains.push(value),
        linearRampToValueAtTime: (value: number) => gains.push(value),
      },
      connect: () => {},
    }),
  };
  return {
    context: context as unknown as AudioContext,
    frequencies,
    gains,
    stops,
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const pitches = (cue: Cue) => CUES[cue].map((note) => note.frequency);

describe("preferência", () => {
  it("vem com som ligado, inclusive com valor corrompido ou storage bloqueado", () => {
    expect(loadMuted(fakeStorage())).toBe(false);
    expect(loadMuted(fakeStorage("{lixo"))).toBe(false);
    expect(loadMuted(brokenStorage)).toBe(false);
  });

  it("guarda e recupera a escolha, sem lançar se não puder guardar", () => {
    const storage = fakeStorage();
    saveMuted(storage, true);
    expect(loadMuted(storage)).toBe(true);
    saveMuted(storage, false);
    expect(loadMuted(storage)).toBe(false);
    expect(() => saveMuted(brokenStorage, true)).not.toThrow();
  });
});

describe("sons", () => {
  it("duram no máximo 120 ms e têm volume baixo", () => {
    for (const notes of Object.values(CUES)) {
      expect(
        Math.max(...notes.map((n) => n.start + n.duration)),
      ).toBeLessThanOrEqual(0.12);
    }
    expect(PEAK_GAIN).toBeLessThanOrEqual(0.05);
  });

  it("confirm sobe e back desce", () => {
    expect(pitches("confirm")[1]).toBeGreaterThan(pitches("confirm")[0]);
    expect(pitches("back")[1]).toBeLessThan(pitches("back")[0]);
  });
});

describe("cueFor", () => {
  const event = (changes: Partial<UiEvent>): UiEvent => ({
    type: "click",
    tag: "button",
    disabled: false,
    ...changes,
  });

  it.each<[string, Partial<UiEvent>, Cue | null]>([
    ["botão", {}, "confirm"],
    ["tag em maiúsculas", { tag: "BUTTON" }, "confirm"],
    ["aba", { tab: true }, "move"],
    ["summary", { tag: "summary" }, "move"],
    ["desabilitado", { disabled: true, sound: "back" }, null],
    ["data-sound none", { sound: "none" }, null],
    ["data-sound válido", { sound: "back" }, "back"],
    ["data-sound desconhecido", { sound: "toString" }, "confirm"],
    ["select", { type: "change", tag: "select" }, "move"],
    ["clique no select", { tag: "select" }, null],
    [
      "texto: change",
      { type: "change", tag: "input", inputType: "text" },
      null,
    ],
    ["texto: clique", { tag: "input", inputType: "text" }, null],
    [
      "texto com data-sound",
      { type: "change", tag: "textarea", sound: "move" },
      null,
    ],
    ["outro elemento", { tag: "div" }, null],
  ])("%s", (_name, changes, expected) => {
    expect(cueFor(event(changes))).toBe(expected);
  });

  it.each(["radio", "checkbox"])(
    "%s toca uma vez só por clique, mesmo com data-sound",
    (inputType) => {
      for (const sound of [undefined, "confirm"]) {
        const field = { tag: "input", inputType, sound };
        expect(cueFor(event({ ...field, type: "click" }))).toBeNull();
        expect(cueFor(event({ ...field, type: "change" }))).toBe(
          sound ?? "move",
        );
      }
    },
  );
});

describe("player", () => {
  it("cria o contexto só no primeiro som e reaproveita", () => {
    const fake = fakeContext();
    const createContext = vi.fn(() => fake.context);
    const player = createPlayer({ createContext });
    expect(createContext).not.toHaveBeenCalled();
    player.play("confirm");
    player.play("move");
    expect(createContext).toHaveBeenCalledTimes(1);
    expect(fake.frequencies).toEqual([
      ...pitches("confirm"),
      ...pitches("move"),
    ]);
    expect(Math.max(...fake.gains)).toBeLessThanOrEqual(0.05);
    expect(Math.max(...fake.stops)).toBeLessThanOrEqual(10.12);
  });

  it("mudo não cria contexto; ao desmutar volta a tocar", () => {
    const fake = fakeContext();
    const createContext = vi.fn(() => fake.context);
    const player = createPlayer({ createContext, muted: true });
    player.play("move");
    expect(createContext).not.toHaveBeenCalled();
    player.setMuted(false);
    player.play("move");
    expect(fake.frequencies).toEqual(pitches("move"));
  });

  it("acorda o contexto suspenso e toca só o último som pedido", async () => {
    const fake = fakeContext("suspended");
    const player = createPlayer({ createContext: () => fake.context });
    player.play("confirm");
    player.play("move");
    expect(fake.frequencies).toEqual([]);
    await settle();
    expect(fake.frequencies).toEqual(pitches("move"));
  });

  it("não toca se ficou mudo enquanto o contexto acordava", async () => {
    const fake = fakeContext("suspended");
    const player = createPlayer({ createContext: () => fake.context });
    player.play("confirm");
    player.setMuted(true);
    await settle();
    expect(fake.frequencies).toEqual([]);
  });

  it("fica em silêncio sem erro quando o áudio falha", async () => {
    const failing = vi.fn(() => {
      throw new Error("sem áudio");
    });
    const broken = createPlayer({ createContext: failing });
    expect(() => broken.play("move")).not.toThrow();
    broken.play("move");
    expect(failing).toHaveBeenCalledTimes(1);

    expect(() =>
      createPlayer({ createContext: () => null }).play("move"),
    ).not.toThrow();

    // Uma rejeição sem tratamento faria o Vitest falhar.
    const stuck = fakeContext("suspended", () =>
      Promise.reject(new Error("negado")),
    );
    createPlayer({ createContext: () => stuck.context }).play("move");
    await settle();
    expect(stuck.frequencies).toEqual([]);
  });
});

describe("som de digitação", () => {
  const typing = (event: {
    tag: string;
    inputType?: string;
    sound?: string;
    disabled?: boolean;
  }) => cueFor({ type: "input", disabled: false, ...event });

  it("toca ao digitar em campo de texto", () => {
    expect(typing({ tag: "input", inputType: "text" })).toBe("key");
    expect(typing({ tag: "textarea" })).toBe("key");
  });

  it("não dobra em rádio, checkbox e select, nem ignora o silêncio pedido", () => {
    expect(typing({ tag: "input", inputType: "radio" })).toBeNull();
    expect(typing({ tag: "input", inputType: "checkbox" })).toBeNull();
    expect(typing({ tag: "select" })).toBeNull();
    expect(
      typing({ tag: "input", inputType: "text", sound: "none" }),
    ).toBeNull();
  });

  it("é mais curto e mais baixo que os outros", () => {
    const [key] = CUES.key;
    expect(key.duration).toBeLessThan(CUES.move[0].duration);
    expect(key.level).toBeLessThan(1);
  });
});
