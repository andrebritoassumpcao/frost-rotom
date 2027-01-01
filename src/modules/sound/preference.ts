type Store = Pick<Storage, "getItem" | "setItem">;

const KEY = "frost-rotom.muted";

/** O som vem ligado: só fica mudo se a preferência salva disser isso. */
export function loadMuted(storage: Store): boolean {
  try {
    return storage.getItem(KEY) === "true";
  } catch {
    return false;
  }
}

export function saveMuted(storage: Store, muted: boolean): void {
  try {
    storage.setItem(KEY, String(muted));
  } catch {
    // Sem espaço ou bloqueado: a escolha vale só até fechar o app.
  }
}
