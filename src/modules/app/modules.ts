export type ModuleId = "cooling" | "solar" | "offgrid";

export type AppModule = {
  id: ModuleId;
  name: string;
  description: string;
  available: boolean;
};

export const MODULES: readonly AppModule[] = [
  {
    id: "cooling",
    name: "Resfriação do quarto",
    description: "Calcula o calor do quarto e sugere como resfriar.",
    available: true,
  },
  {
    id: "solar",
    name: "Energia solar",
    description: "Geração de energia com painéis solares.",
    available: false,
  },
  {
    id: "offgrid",
    name: "Sistema off-grid",
    description: "Energia com baterias, sem depender da rede.",
    available: false,
  },
];
