type Store = Pick<Storage, "getItem" | "setItem">;

const KEY = "frost-rotom.name";
export const MAX_NAME = 30;

/** Nome sem espaços sobrando e com até 30 caracteres, ou null se não sobrar nada. */
export function cleanName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ");
  // Array.from conta caracteres inteiros: não corta um par substituto ao meio.
  return Array.from(name).slice(0, MAX_NAME).join("").trimEnd() || null;
}

export function loadName(storage: Store): string | null {
  try {
    return cleanName(storage.getItem(KEY) ?? "");
  } catch {
    return null;
  }
}

/** Nunca lança erro: se não der para guardar, o nome ainda vale nesta sessão. */
export function saveName(storage: Store, name: string): string | null {
  const clean = cleanName(name);
  if (!clean) return null;
  try {
    storage.setItem(KEY, clean);
  } catch {
    // Sem espaço ou bloqueado: o app pergunta de novo na próxima abertura.
  }
  return clean;
}
