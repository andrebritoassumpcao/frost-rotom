import { useState } from "react";

/** Apaga o que foi preenchido, em dois passos para não apagar sem querer. */
export function ClearForm({ onClear }: { onClear: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className="button" onClick={() => setAsking(true)}>
        Limpar formulário
      </button>
    );
  }
  return (
    <div className="row">
      <button
        type="button"
        className="button"
        onClick={() => {
          setAsking(false);
          onClear();
        }}
      >
        Apagar tudo
      </button>
      <button type="button" className="button" data-sound="back" onClick={() => setAsking(false)}>
        Cancelar
      </button>
    </div>
  );
}
