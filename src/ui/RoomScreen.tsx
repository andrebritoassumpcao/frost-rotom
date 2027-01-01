import { CLIMATE_NAMES, climateFor, type Climate } from "../modules/cooling/climate";
import { CLIMATE_FACTOR } from "../modules/cooling/constants";
import { STATES } from "../modules/weather/openMeteo";
import type { Orientation, Protection } from "../modules/cooling/formula";
import { CityCombobox } from "./CityCombobox";
import { parseNumber, positive, type Device, type Form } from "./form";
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

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
}) {
  const invalid = props.value.trim() !== "" && parseNumber(props.value) === null;
  return (
    <label className="field">
      <span>{props.label}</span>
      <input
        inputMode="decimal"
        value={props.value}
        aria-invalid={invalid}
        onChange={(e) => props.onChange(e.target.value)}
      />
      {invalid && <em>Digite só números, como 3,5.</em>}
    </label>
  );
}

function Choices<T extends string>(props: {
  legend: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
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

export function RoomScreen({ form, update }: { form: Form; update: Update }) {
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
          devices: form.devices.length,
        }
      : null;
  const orientationName = ORIENTATIONS.find(([v]) => v === form.orientation)?.[1];
  const description = scene
    ? `Quarto de ${form.width} × ${form.length} m. Janela: ${orientationName ?? "não informada"}. Pessoas: ${people}. Eletrônicos: ${form.devices.length}.`
    : "";

  return (
    <div className="split">
      <form className="questions" onSubmit={(e) => e.preventDefault()}>
        <div className="row">
          <Field label="Largura (m)" value={form.width} onChange={(width) => update({ width })} />
          <Field
            label="Comprimento (m)"
            value={form.length}
            onChange={(length) => update({ length })}
          />
          <Field
            label="Pé-direito (m)"
            value={form.ceiling}
            onChange={(ceiling) => update({ ceiling })}
          />
        </div>
        <div className="row">
          <label className="field uf">
            <span>UF</span>
            <select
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
        <label className="field">
          <span>Para onde a janela principal está virada</span>
          <select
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
        <Check
          label="Uso o quarto só à noite"
          checked={form.nightUseOnly}
          onChange={(nightUseOnly) => update({ nightUseOnly })}
        />
        <div className="row">
          <Field
            label="Largura do vidro (m)"
            value={form.glassWidth}
            onChange={(glassWidth) => update({ glassWidth })}
          />
          <Field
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
        <Choices
          legend="Teto"
          options={ROOFS}
          value={form.roof}
          onChange={(roof) => update({ roof })}
        />
        <Field
          label="Pessoas ao mesmo tempo"
          value={form.people}
          onChange={(people) => update({ people })}
        />
        <fieldset>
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
          label="Outros aparelhos (watts)"
          value={form.extraWatts}
          onChange={(extraWatts) => update({ extraWatts })}
        />
        <fieldset>
          <legend>Casos especiais</legend>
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
      </form>
      <RoomModel scene={scene} label={description} />
    </div>
  );
}
