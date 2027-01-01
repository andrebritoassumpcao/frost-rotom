import { useCallback, useEffect, useState } from "react";
import { cueFor, type UiEvent } from "../../modules/sound/cues";
import { createPlayer } from "../../modules/sound/player";
import { loadMuted, saveMuted } from "../../modules/sound/preference";

const CONTROLS = "button, summary, input, select, textarea, [data-sound]";

/** O próprio acesso a localStorage pode lançar, ou ele pode não existir. */
function browserStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function initialMuted(): boolean {
  const storage = browserStorage();
  return storage ? loadMuted(storage) : false;
}

function describeEvent(event: Event): UiEvent | null {
  const control =
    event.target instanceof Element ? event.target.closest(CONTROLS) : null;
  if (!control) return null;
  return {
    type: event.type as UiEvent["type"],
    tag: control.tagName,
    inputType: control instanceof HTMLInputElement ? control.type : undefined,
    sound: control.getAttribute("data-sound") ?? undefined,
    // A aba inativa não tem aria-current: o que a identifica é estar dentro do nav.
    tab: control.matches("[aria-current], [role=tab], nav *"),
    disabled: control.matches(":disabled, [aria-disabled=true]"),
  };
}

/** Sons da interface inteira. Usar uma vez só, na raiz do app. */
export function useUiSounds() {
  const [muted, setMuted] = useState(initialMuted);
  const [player] = useState(() =>
    createPlayer({
      createContext: () =>
        typeof AudioContext === "undefined" ? null : new AudioContext(),
      muted,
    }),
  );

  useEffect(() => {
    const onEvent = (event: Event) => {
      const described = describeEvent(event);
      const cue = described && cueFor(described);
      if (cue) player.play(cue);
    };
    // Captura: lê o elemento antes de o React trocar a tela em resposta ao clique.
    document.addEventListener("click", onEvent, true);
    document.addEventListener("change", onEvent, true);
    document.addEventListener("input", onEvent, true);
    return () => {
      document.removeEventListener("click", onEvent, true);
      document.removeEventListener("change", onEvent, true);
      document.removeEventListener("input", onEvent, true);
    };
  }, [player]);

  const toggleMuted = useCallback(() => {
    const next = !muted;
    setMuted(next);
    player.setMuted(next);
    const storage = browserStorage();
    if (storage) saveMuted(storage, next);
    if (!next) player.play("confirm");
  }, [muted, player]);

  return { muted, toggleMuted };
}
