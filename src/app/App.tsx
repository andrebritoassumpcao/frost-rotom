import { useState } from "react";
import { calculate } from "../modules/cooling/formula";
import { DataScreen } from "../ui/DataScreen";
import { buildRoom, EMPTY_FORM, positive, type Form } from "../ui/form";
import { btu } from "../ui/format";
import { ResultScreen } from "../ui/ResultScreen";
import { RoomScreen } from "../ui/RoomScreen";

const TABS = ["QUARTO", "RESULTADO", "SUGESTÕES", "DADOS"] as const;
type Tab = (typeof TABS)[number];

export function App() {
  const [tab, setTab] = useState<Tab>("QUARTO");
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const update = (changes: Partial<Form>) => setForm((f) => ({ ...f, ...changes }));

  const built = buildRoom(form);
  const result = "room" in built ? calculate(built.room) : null;
  const width = positive(form.width);
  const length = positive(form.length);
  const area = width && length ? `${(width * length).toLocaleString("pt-BR")} m²` : "—";

  return (
    <div className="terminal">
      <header>
        <h1 className="sr-only">Frost Rotom</h1>
        <nav aria-label="Telas">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={tab === name ? "page" : undefined}
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === "QUARTO" && <RoomScreen form={form} update={update} />}
        {tab === "RESULTADO" && (
          <ResultScreen result={result} missing={"missing" in built ? built.missing : []} />
        )}
        {tab === "SUGESTÕES" && <p>As sugestões para refrescar chegam na próxima fase.</p>}
        {tab === "DADOS" && <DataScreen />}
      </main>
      <footer>
        <span>ÁREA {area}</span>
        <span>
          {result?.kind === "estimate"
            ? `FAIXA ${btu(result.range.min)}–${btu(result.range.max)} BTU/h`
            : "FAIXA —"}
        </span>
        <span>
          {result?.kind === "estimate" ? `APARELHO ${btu(result.recommended)}` : "APARELHO —"}
        </span>
      </footer>
    </div>
  );
}
