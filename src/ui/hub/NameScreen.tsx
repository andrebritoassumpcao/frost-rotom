import { useState } from "react";
import { cleanName, MAX_NAME } from "../../modules/app/profile";

type Props = { initial: string; onSave: (name: string) => void; onCancel?: () => void };

export function NameScreen({ initial, onSave, onCancel }: Props) {
  const [value, setValue] = useState(initial);
  const name = cleanName(value);

  return (
    <>
      <main className="hub-screen">
        <form
          className="hub-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (name) onSave(name);
          }}
        >
          {!onCancel && <p>Calcule o calor do seu quarto e veja como resfriar.</p>}
          <label htmlFor="hub-name" className="hub-question">
            Como você quer ser chamado?
          </label>
          <input
            id="hub-name"
            className="hub-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={MAX_NAME}
            autoComplete="off"
            spellCheck={false}
            autoFocus
            required
          />
          <p className="dim">O nome fica guardado só neste computador.</p>
          <div className="hub-actions">
            <button type="submit" className="button" disabled={!name}>
              {onCancel ? "Salvar nome" : "Continuar"}
            </button>
            {onCancel && (
              <button type="button" className="button" data-sound="back" onClick={onCancel}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </main>
      <footer>
        <span>
          <span className="dim">NOME</span> {Array.from(name ?? "").length} de {MAX_NAME} letras
        </span>
        <span>
          <span className="dim">ENTER</span> {onCancel ? "salva" : "continua"}
        </span>
      </footer>
    </>
  );
}
