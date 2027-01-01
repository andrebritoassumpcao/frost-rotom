import type { OutOfScope, Part, Result } from "../modules/cooling/formula";
import { btu, percent } from "./format";

const PART_NAMES: Record<Part, string> = {
  base: "Base (área)",
  window: "Janela",
  roof: "Teto",
  people: "Pessoas",
  equipment: "Equipamentos",
};

const REASONS: Record<OutOfScope, string> = {
  openKitchen: "cozinha aberta",
  floorToCeilingGlass: "vidro do chão ao teto",
  highCeiling: "pé-direito acima de 4 m",
  loadTooHigh: "carga acima de 24.000 BTU/h",
};

type Estimate = Extract<Result, { kind: "estimate" }>;

function lever({ mainLever, parts }: Estimate) {
  if (mainLever === "window") {
    return `O sol no vidro é ${percent(parts.window.share)} da sua carga: é aí que vale mexer primeiro.`;
  }
  if (mainLever === "roof") {
    return `O teto exposto é ${percent(parts.roof.share)} da sua carga: é aí que vale mexer primeiro.`;
  }
  return "A área do quarto é o que mais pesa: janela e teto mudam pouco a conta.";
}

export function ResultScreen({ result, missing }: { result: Result | null; missing: string[] }) {
  if (!result) {
    return (
      <section>
        <h2>Ainda falta</h2>
        <ul>
          {missing.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    );
  }
  if (result.kind === "outOfScope") {
    return (
      <section>
        <h2>Fora do que o app calcula</h2>
        <p>Motivo: {result.reasons.map((r) => REASONS[r]).join(", ")}.</p>
        <p>Procure um técnico ou um projeto de climatização (ABNT NBR 16401 / NBR 16655).</p>
      </section>
    );
  }
  return (
    <section>
      <p className="headline">≈ {btu(result.estimate)} BTU/h</p>
      <p>
        Faixa provável: {btu(result.range.min)}–{btu(result.range.max)} BTU/h
      </p>
      <p>
        Aparelho recomendado: <strong>{btu(result.recommended)} BTU/h inverter</strong>
      </p>
      {result.frontier && (
        <p className="notice">
          Fronteira entre {btu(result.frontier[0])} e {btu(result.frontier[1])} BTU/h: os dois são
          uma escolha possível.
        </p>
      )}
      <h2>De onde vem</h2>
      <ul className="parts">
        {(Object.keys(PART_NAMES) as Part[]).map((part) => (
          <li key={part}>
            <span>{PART_NAMES[part]}</span>
            <span className="bar">
              <span style={{ width: percent(result.parts[part].share) }} />
            </span>
            <span>
              {btu(result.parts[part].btu)} BTU/h · {percent(result.parts[part].share)}
            </span>
          </li>
        ))}
      </ul>
      <p>{lever(result)}</p>
    </section>
  );
}
