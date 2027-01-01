// Guarda o último preenchimento neste computador. Nada sai daqui.

const KEY = "frost-rotom.last-form";

type Store = Pick<Storage, "getItem" | "setItem">;
/** Valores aceitos nos campos de escolha (e nos itens de listas). */
type Allowed<T> = Partial<Record<keyof T, readonly string[]>>;

/** null se não houver nada legível. Campo estranho ou inválido volta ao padrão. */
export function loadForm<T extends object>(
  storage: Store,
  defaults: T,
  allowed: Allowed<T>,
): T | null {
  try {
    const saved: unknown = JSON.parse(storage.getItem(KEY) ?? "null");
    if (typeof saved !== "object" || saved === null || Array.isArray(saved)) return null;
    const form = { ...defaults } as Record<string, unknown>;
    for (const [key, fallback] of Object.entries(defaults)) {
      const value = (saved as Record<string, unknown>)[key];
      const options = (allowed as Record<string, readonly string[] | undefined>)[key];
      const accepted = (item: unknown) =>
        typeof item === "string" && (!options || options.includes(item));
      if (Array.isArray(fallback)) {
        if (Array.isArray(value)) form[key] = value.filter(accepted);
      } else if (typeof fallback === "boolean") {
        if (typeof value === "boolean") form[key] = value;
      } else if (accepted(value)) {
        form[key] = value;
      }
    }
    return form as T;
  } catch {
    return null;
  }
}

export function saveForm(storage: Store, form: object): void {
  try {
    storage.setItem(KEY, JSON.stringify(form));
  } catch {
    // Sem espaço ou bloqueado: o app segue sem lembrar.
  }
}
