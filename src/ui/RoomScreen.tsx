import { ClearForm } from "./ClearForm";
import { CLIMATE_NAMES, climateFor, type Climate } from "../modules/cooling/climate";
import { CLIMATE_FACTOR } from "../modules/cooling/constants";
import { STATES } from "../modules/weather/openMeteo";
import type { Orientation, Protection } from "../modules/cooling/formula";
import { CityCombobox } from "./CityCombobox";
import { EMPTY_FORM, parseNumber, positive, type Device, type Form } from "./form";
import { RoomModel } from "./RoomModel";

const ORIENTATIONS: [Orientation, string][] = [
  ["N", "Norte"],
  ["NE", "Nordeste"],
  ["E", "Leste"],
  ["SE", "Sudeste"],
  ["S", "Sul"],
  ["SW", "Sudoeste"],
  ["W", "Oeste"],
  ["NW", "Noroeste"],
  ["morningSun", "Não sei: pega sol de manhã"],
  ["afternoonSun", "Não sei: pega sol à tarde"],
  ["noSun", "Não sei: não pega sol"],
];

const PROTECTIONS: [Protection, string][] = [
  ["none", "Nenhuma"],
  ["internal", "Cortina ou persiana interna"],
  ["film", "Película"],
  ["external", "Sombreamento externo"],
  ["filmAndInternal", "Película e blackout"],
];

const ROOFS: [Form["roof"], string][] = [
  ["betweenFloors", "Entre andares"],
  ["topFloorSlab", "Último andar, com laje"],
  ["roofWithoutSlab", "Sob telhado, sem laje"],
];

const DEVICES: [Device, string][] = [
  ["tv", "TV"],
  ["pc", "PC"],
  ["console", "Videogame"],
  ["minibar", "Frigobar"],
];

type Update = (changes: Partial<Form>) => void;

function ClimateNote({ climate }: { climate: Climate }) {
  const factor = CLIMATE_FACTOR[climate].toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  return (
    <p className="dim">
      Clima do cálculo: {CLIMATE_NAMES[climate]} (×{factor})
    </p>
  );
}

function problem(text: string, rule?: "positive" | "integer"): string | null {
  if (text.trim() === "") return null;
  const number = parseNumber(text);
  if (number === null) return "Digite só números, como 3,5.";
  if (rule === "positive" && number === 0) return "Precisa ser maior que zero.";
  if (rule === "integer" && !Number.isInteger(number)) return "Digite um número inteiro, como 2.";
  return null;
}

function Field(props: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rule?: "positive" | "integer";
}) {
  const error = problem(props.value, props.rule);
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      <input
        id={props.id}
        inputMode="decimal"
        autoComplete="off"
        value={props.value}
        aria-invalid={error !== null}
        aria-describedby={error ? `${props.id}-error` : undefined}
        onChange={(e) => props.onChange(e.target.value)}
      />
      {error && (
        <p id={`${props.id}-error`} className="error">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices<T extends string>(props: {
  legend: string;
  className?: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className={props.className}>
      <legend>{props.legend}</legend>
      {props.options.map(([value, label]) => (
        <label key={value} className="choice">
          <input
            type="radio"
            name={props.legend}
            checked={props.value === value}
            onChange={() => props.onChange(value)}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Check(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="choice">
      <input
        type="checkbox"
        checked={props.checked}
        onChange={(e) => props.onChange(e.target.checked)}
      />
      <span>{props.label}</span>
    </label>
  );
}

type Props = {
  form: Form;
  update: Update;
  missing: string[];
  onFix: (item: string) => void;
  onNext: () => void;
};

export function RoomScreen({ form, update, missing, onFix, onNext }: Props) {
  const width = positive(form.width);
  const length = positive(form.length);
  const people = parseNumber(form.people) ?? 0;
  const scene =
    width && length
      ? {
          width,
          length,
          height: positive(form.ceiling) ?? 2.7,
          orientation: form.orientation,
          glassWidth: parseNumber(form.glassWidth) ?? 0,
          glassHeight: parseNumber(form.glassHeight) ?? 0,
          people,
          devices: form.devices,
        }
      : null;
  const orientationName = ORIENTATIONS.find(([v]) => v === form.orientation)?.[1];
  const description = scene
    ? `Quarto de ${form.width} × ${form.length} m. Janela: ${orientationName ?? "não informada"}. Pessoas: ${people}. Eletrônicos: ${form.devices.length}.`
    : "";

  return (
    <div className="split">
      <div className="ask">
        <form className="questions" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="group">
            <legend>Medidas e lugar</legend>
            <div className="row sizes">
              <Field
                id="room-width"
                label="Largura (m)"
                value={form.width}
                rule="positive"
                onChange={(width) => update({ width })}
              />
              <Field
                id="room-length"
                label="Comprimento (m)"
                value={form.length}
                rule="positive"
                onChange={(length) => update({ length })}
              />
              <Field
                id="room-height"
                label="Altura (m)"
                value={form.ceiling}
                rule="positive"
                onChange={(ceiling) => update({ ceiling })}
              />
            </div>
            <div className="row">
              <label className="field uf">
                <span>Estado</span>
                <select
                  id="room-uf"
                  value={form.uf}
                  onChange={(e) => update({ uf: e.target.value as Form["uf"], city: "" })}
                >
                  <option value="">—</option>
                  {Object.keys(STATES).map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </label>
              <CityCombobox
                key={form.uf}
                uf={form.uf}
                value={form.city}
                onChange={(city) => update({ city })}
              />
            </div>
            {form.uf && form.city && <ClimateNote climate={climateFor(form.uf, form.city)} />}
          </fieldset>

          <fieldset className="group">
            <legend>Janela</legend>
            <label className="field">
              <span>Para onde a janela principal está virada</span>
              <select
                id="room-orientation"
                value={form.orientation}
                onChange={(e) => update({ orientation: e.target.value as Form["orientation"] })}
              >
                <option value="">Escolha</option>
                {ORIENTATIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div className="row">
              <Field
                id="glass-width"
                label="Largura do vidro (m)"
                value={form.glassWidth}
                onChange={(glassWidth) => update({ glassWidth })}
              />
              <Field
                id="glass-height"
                label="Altura do vidro (m)"
                value={form.glassHeight}
                onChange={(glassHeight) => update({ glassHeight })}
              />
            </div>
            <Choices
              legend="Proteção atual da janela"
              options={PROTECTIONS}
              value={form.protection}
              onChange={(protection) => update({ protection })}
            />
          </fieldset>

          <Choices
            className="group"
            legend="Teto"
            options={ROOFS}
            value={form.roof}
            onChange={(roof) => update({ roof })}
          />

          <fieldset className="group">
            <legend>Uso do quarto</legend>
            <Field
              id="room-people"
              label="Pessoas ao mesmo tempo"
              value={form.people}
              rule="integer"
              onChange={(people) => update({ people })}
            />
            <Check
              label="Uso o quarto só à noite"
              checked={form.nightUseOnly}
              onChange={(nightUseOnly) => update({ nightUseOnly })}
            />
            <fieldset className="pairs">
              <legend>Eletrônicos ligados</legend>
              {DEVICES.map(([device, label]) => (
                <Check
                  key={device}
                  label={label}
                  checked={form.devices.includes(device)}
                  onChange={(on) =>
                    update({
                      devices: on
                        ? [...form.devices, device]
                        : form.devices.filter((d) => d !== device),
                    })
                  }
                />
              ))}
            </fieldset>
            <Field
              id="room-watts"
              label="Outros aparelhos, em watts (opcional)"
              value={form.extraWatts}
              onChange={(extraWatts) => update({ extraWatts })}
            />
          </fieldset>

          <fieldset className="group">
            <legend>Marque se for o caso</legend>
            <Check
              label="Cozinha aberta para o quarto"
              checked={form.openKitchen}
              onChange={(openKitchen) => update({ openKitchen })}
            />
            <Check
              label="Vidro do chão ao teto"
              checked={form.floorToCeilingGlass}
              onChange={(floorToCeilingGlass) => update({ floorToCeilingGlass })}
            />
          </fieldset>
          <ClearForm onClear={() => update(EMPTY_FORM)} />
        </form>
        <div className="step">
          <p role="status">
            {missing.length === 0
              ? "Tudo preenchido."
              : `Falta: ${missing[0]}${missing.length > 1 ? ` e mais ${missing.length - 1}` : ""}`}
          </p>
          {missing.length === 0 ? (
            <button type="button" className="button" onClick={onNext}>
              Ver resultado ›
            </button>
          ) : (
            <button type="button" className="button" onClick={() => onFix(missing[0])}>
              Ir ao campo
            </button>
          )}
        </div>
      </div>
      <RoomModel scene={scene} label={description} />
    </div>
  );
}
