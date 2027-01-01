import type { KeyboardEvent } from "react";
import { MODULES, type ModuleId } from "../../modules/app/modules";

type Props = { name: string; onOpen: (id: ModuleId) => void; onRename: () => void };

const firstAvailable = MODULES.find((m) => m.available)?.id;
const available = MODULES.filter((m) => m.available).length;

function moveFocus(event: KeyboardEvent<HTMLUListElement>) {
  const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled")];
  const current = items.findIndex((item) => item === document.activeElement);
  items[(current + step + items.length) % items.length]?.focus();
}

export function HubScreen({ name, onOpen, onRename }: Props) {
  return (
    <>
      <main className="hub-screen">
        <div className="hub-header">
          <h2 className="hub-greeting">Bem-vindo, {name}</h2>
          <button type="button" className="hub-rename" onClick={onRename}>
            trocar nome
          </button>
        </div>
        <ul className="list hub-list" aria-label="Módulos" onKeyDown={moveFocus}>
          {MODULES.map((module) => (
            <li key={module.id}>
              <button
                type="button"
                className="menu-item hub-item"
                disabled={!module.available}
                autoFocus={module.id === firstAvailable}
                onClick={() => onOpen(module.id)}
              >
                <span className="hub-item-name">{module.name}</span>
                {!module.available && <span className="hub-soon">em breve</span>}
                <span className="hub-item-description">{module.description}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
      <footer>
        <span>
          <span className="dim">MÓDULOS</span> {available} de {MODULES.length} prontos
        </span>
        <span>
          <span className="dim">ENTER</span> abre o escolhido
        </span>
      </footer>
    </>
  );
}
