export type Cue = "move" | "confirm" | "back" | "key";

/** Frequência em Hz; início e duração em segundos; volume de 0 a 1 sobre o pico. */
export type Note = {
  frequency: number;
  start: number;
  duration: number;
  level?: number;
};

export const PEAK_GAIN = 0.04;

export const CUES: Record<Cue, readonly Note[]> = {
  move: [{ frequency: 520, start: 0, duration: 0.03 }],
  confirm: [
    { frequency: 440, start: 0, duration: 0.045 },
    { frequency: 660, start: 0.05, duration: 0.06 },
  ],
  back: [
    { frequency: 560, start: 0, duration: 0.045 },
    { frequency: 370, start: 0.05, duration: 0.06 },
  ],
  // Toca a cada tecla: bem curto e mais baixo que os outros.
  key: [{ frequency: 290, start: 0, duration: 0.02, level: 0.5 }],
};

export type UiEvent = {
  type: "click" | "change" | "input";
  tag: string;
  inputType?: string;
  /** Valor de data-sound. */
  sound?: string;
  /** Botão que troca de aba ou tela. */
  tab?: boolean;
  disabled: boolean;
};

// Rádio, checkbox e select também disparam "input", mas já soam no "change".
const TYPED_INPUTS = ["text", "search", "number", "tel", "email"];
const BUTTON_INPUTS = ["button", "submit", "reset"];

function isCue(value: string | undefined): value is Cue {
  return value !== undefined && Object.hasOwn(CUES, value);
}

/** Som padrão do evento. Campos de formulário só soam no change, para não tocar em dobro. */
function defaultCue({
  type,
  tag,
  inputType = "text",
  tab,
}: UiEvent): Cue | null {
  const buttonInput = tag === "input" && BUTTON_INPUTS.includes(inputType);
  if (type === "input") {
    const typed = tag === "input" && TYPED_INPUTS.includes(inputType);
    return typed || tag === "textarea" ? "key" : null;
  }
  if (type === "change") {
    const choice =
      tag === "input" && (inputType === "radio" || inputType === "checkbox");
    return choice || tag === "select" ? "move" : null;
  }
  if (tag === "summary") return "move";
  if (tag === "button" || buttonInput) return tab ? "move" : "confirm";
  return null;
}

export function cueFor(event: UiEvent): Cue | null {
  const normalized = { ...event, tag: event.tag.toLowerCase() };
  if (event.disabled || event.sound === "none") return null;
  const cue = defaultCue(normalized);
  if (!isCue(event.sound)) return cue;
  // data-sound troca o som, mas não faz um campo soar no evento em que ele é mudo.
  const field = ["input", "select", "textarea"].includes(normalized.tag);
  return cue === null && (field || event.type === "change")
    ? null
    : event.sound;
}
