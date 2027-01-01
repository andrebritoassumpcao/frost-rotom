import { useState } from "react";
import { flushSync } from "react-dom";
import { calculate } from "../modules/cooling/formula";
import { DataScreen } from "./DataScreen";
import { buildRoom, FIELD_IDS, positive, type Form } from "./form";
import { btu } from "./format";
import { MissingScreen } from "./MissingScreen";
import { OutOfScopeScreen, ResultScreen } from "./ResultScreen";
import { RoomScreen } from "./RoomScreen";
import { SuggestionsScreen } from "./SuggestionsScreen";
import { useWeather } from "./useWeather";
import { WeatherReadout } from "./WeatherReadout";

const TABS = ["QUARTO", "RESULTADO", "SUGESTÕES", "DADOS"] as const;
type Tab = (typeof TABS)[number];

type Props = { form: Form; update: (changes: Partial<Form>) => void };

/** Calculadora de resfriação: abas, formulário e rodapé. */
export function CoolingModule({ form, update }: Props) {
  const [tab, setTab] = useState<Tab>("QUARTO");
  const weather = useWeather(form.city, form.uf);

  const built = buildRoom(form);
  const result = "room" in built ? calculate(built.room) : null;
  const missing = "missing" in built ? built.missing : [];
  const width = positive(form.width);
  const length = positive(form.length);
  const area = width && length ? `${(width * length).toLocaleString("pt-BR")} m²` : "—";

  // O botão clicado some com a tela: o foco vai para o campo pedido ou para a aba aberta.
  const go = (next: Tab, fieldId?: string) => {
    flushSync(() => setTab(next));
    const target = fieldId
      ? document.getElementById(fieldId)
      : document.querySelector<HTMLElement>("nav [aria-current]");
    target?.focus();
  };
  const fix = (item: string) => go("QUARTO", FIELD_IDS[item]);

  return (
    <>
      <header>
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
      {/* key: cada aba começa do topo, sem herdar a rolagem da anterior. */}
      <main key={tab}>
        {tab === "QUARTO" && (
          <RoomScreen
            form={form}
            update={update}
            missing={missing}
            onFix={fix}
            onNext={() => go("RESULTADO")}
          />
        )}
        {(tab === "RESULTADO" || tab === "SUGESTÕES") && !result && (
          <MissingScreen missing={missing} onFix={fix} />
        )}
        {(tab === "RESULTADO" || tab === "SUGESTÕES") && result?.kind === "outOfScope" && (
          <OutOfScopeScreen reasons={result.reasons} onReview={() => go("QUARTO")} />
        )}
        {tab === "RESULTADO" && result?.kind === "estimate" && (
          <ResultScreen result={result} onNext={() => go("SUGESTÕES")} />
        )}
        {tab === "SUGESTÕES" && "room" in built && result?.kind === "estimate" && (
          <SuggestionsScreen room={built.room} form={form} update={update} />
        )}
        {tab === "DADOS" && <DataScreen />}
      </main>
      <WeatherReadout weather={weather} />
      <footer>
        <span>
          <span className="dim">ÁREA</span> {area}
        </span>
        <span>
          <span className="dim">FAIXA</span>{" "}
          {result?.kind === "estimate"
            ? `${btu(result.range.min)}–${btu(result.range.max)} BTU/h`
            : "—"}
        </span>
        <span>
          <span className="dim">APARELHO</span>{" "}
          {result?.kind === "estimate" ? `${btu(result.recommended)} BTU/h` : "—"}
        </span>
      </footer>
    </>
  );
}
