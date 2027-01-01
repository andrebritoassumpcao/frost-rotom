import { MODULES, type ModuleId } from "./modules";

export type View = { screen: "name" } | { screen: "hub" } | { screen: "module"; id: ModuleId };

export function initialView(name: string | null): View {
  return name ? goHub() : { screen: "name" };
}

/** Módulo indisponível não abre: devolve a mesma tela. */
export function openModule(view: View, id: ModuleId): View {
  const available = MODULES.some((m) => m.id === id && m.available);
  return available ? { screen: "module", id } : view;
}

export function goHub(): View {
  return { screen: "hub" };
}
