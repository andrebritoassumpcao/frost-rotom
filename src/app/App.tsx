import { useState } from "react";
import { calculate } from "../modules/cooling/formula";
import { loadReading } from "../modules/weather/reading";
import { DataScreen } from "../ui/DataScreen";
import { buildRoom, EMPTY_FORM, positive, type Form } from "../ui/form";
import { btu } from "../ui/format";
import { ResultScreen } from "../ui/ResultScreen";
import { RoomScreen } from "../ui/RoomScreen";
import { SuggestionsScreen } from "../ui/SuggestionsScreen";
import { useWeather } from "../ui/useWeather";
import { WeatherReadout } from "../ui/WeatherReadout";

const TABS = ["QUARTO", "RESULTADO", "SUGESTÕES", "DADOS"] as const;
type Tab = (typeof TABS)[number];

/** Reabre com a última cidade consultada, para mostrar a leitura mesmo sem internet. */
function initialForm(): Form {
  if (typeof localStorage === "undefined") return EMPTY_FORM;
  const last = loadReading(localStorage);
  return last ? { ...EMPTY_FORM, city: last.city, uf: last.uf } : EMPTY_FORM;
}

export function App() {
  const [tab, setTab] = useState<Tab>("QUARTO");
  const [form, setForm] = useState<Form>(initialForm);
  const weather = useWeather(form.city, form.uf);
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
        {tab === "SUGESTÕES" && (
          <SuggestionsScreen
            room={"room" in built ? built.room : null}
            form={form}
            update={update}
          />
        )}
        {tab === "DADOS" && <DataScreen />}
      </main>
      <WeatherReadout weather={weather} />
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
