import { useEffect, useRef, useState } from "react";
import { searchCities } from "../modules/weather/municipalities";
import type { Uf } from "../modules/weather/openMeteo";

type Props = { uf: Uf | ""; value: string; onChange: (city: string) => void };

/** Lista que filtra enquanto se digita. Só aceita cidade da lista. */
export function CityCombobox({ uf, value, onChange }: Props) {
  // null: ninguém está digitando, o campo mostra a cidade escolhida.
  const [typed, setTyped] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const options = open && uf ? searchCities(uf, typed ?? "") : [];

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const close = () => {
    setOpen(false);
    setTyped(null);
  };
  const choose = (city: string) => {
    onChange(city);
    close();
  };

  return (
    <div className="field combobox">
      <label htmlFor="weather-city">Cidade</label>
      <input
        id="weather-city"
        role="combobox"
        aria-expanded={options.length > 0}
        aria-controls="weather-city-list"
        aria-autocomplete="list"
        aria-activedescendant={options[active] ? `city-${active}` : undefined}
        autoComplete="off"
        disabled={!uf}
        placeholder={uf ? "Digite para filtrar" : "Escolha a UF primeiro"}
        value={typed ?? value}
        onFocus={() => {
          setOpen(true);
          setActive(0);
        }}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setTyped(e.target.value);
          setOpen(true);
          setActive(0);
          if (e.target.value === "") onChange("");
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, options.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && options[active]) {
            e.preventDefault();
            choose(options[active]);
          } else if (e.key === "Escape") {
            close();
          }
        }}
        onBlur={close}
      />
      {open && uf && (
        <ul id="weather-city-list" role="listbox" ref={list}>
          {options.map((city, i) => (
            <li
              key={city}
              id={`city-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown em vez de click: acontece antes do blur fechar a lista.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(city);
              }}
              onMouseEnter={() => setActive(i)}
            >
              {city}
            </li>
          ))}
          {options.length === 0 && <li className="dim">Nenhuma cidade com esse nome em {uf}.</li>}
        </ul>
      )}
    </div>
  );
}
