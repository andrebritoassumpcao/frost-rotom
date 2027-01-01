import type { OutOfScope, Part, Result } from "../modules/cooling/formula";
import { btu, percent } from "./format";

const PART_NAMES: Record<Part, string> = {
  base: "Tamanho e clima",
  window: "Sol na janela",
  roof: "Teto",
  people: "Pessoas",
  equipment: "Aparelhos ligados",
};

const REASONS: Record<OutOfScope, string> = {
  openKitchen: "cozinha aberta",
  floorToCeilingGlass: "vidro do chão ao teto",
  highCeiling: "teto a mais de 4 m de altura",
  loadTooHigh: "mais de 24.000 BTU/h de calor",
};

type Estimate = Extract<Result, { kind: "estimate" }>;

function lever({ mainLever, parts }: Estimate) {
  if (mainLever === "window") {
    return `O sol no vidro é ${percent(parts.window.share)} do calor: é aí que vale mexer primeiro.`;
  }
  if (mainLever === "roof") {
    return `O teto exposto é ${percent(parts.roof.share)} do calor: é aí que vale mexer primeiro.`;
  }
  return "A área do quarto é o que mais pesa: janela e teto mudam pouco a conta.";
}

export function OutOfScopeScreen(props: { reasons: OutOfScope[]; onReview: () => void }) {
  return (
    <section>
      <h2>Fora do que o app calcula</h2>
      <p>Motivo: {props.reasons.map((r) => REASONS[r]).join(", ")}.</p>
      <p>Procure um técnico ou um projeto de climatização (ABNT NBR 16401 / NBR 16655).</p>
      <button type="button" className="button next" onClick={props.onReview}>
        ‹ Rever o quarto
      </button>
    </section>
  );
}

export function ResultScreen({ result, onNext }: { result: Estimate; onNext: () => void }) {
  return (
    <section>
      <div className="answer">
        <div>
          <p>Calor a retirar do quarto</p>
          <p className="headline">≈ {btu(result.estimate)} BTU/h</p>
          <p>
            Faixa provável: {btu(result.range.min)}–{btu(result.range.max)} BTU/h
          </p>
        </div>
        <div className="answer-device">
          <p>Aparelho recomendado</p>
          <p className="headline">{btu(result.recommended)} BTU/h inverter</p>
        </div>
      </div>
      {result.frontier && (
        <p className="notice">
          Seu quarto fica entre dois tamanhos: {btu(result.frontier[0])} e {btu(result.frontier[1])}{" "}
          BTU/h. Os dois são uma escolha possível.
        </p>
      )}
      <h2>De onde vem o calor</h2>
      <p>{lever(result)}</p>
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
      <button type="button" className="button next" onClick={onNext}>
        Ver sugestões ›
      </button>
    </section>
  );
}
