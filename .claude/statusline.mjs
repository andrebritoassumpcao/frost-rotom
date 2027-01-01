// Linha de status: modelo, contexto e limites do plano.
import { readFileSync } from "node:fs";

const d = JSON.parse(readFileSync(0, "utf8"));
const pct = (v) => (v == null ? "--" : `${Math.round(v)}%`);
const limits = d.rate_limits ?? {};
console.log(
  `${d.model?.display_name ?? "?"} | contexto ${pct(d.context_window?.used_percentage)}` +
  ` | 5h ${pct(limits.five_hour?.used_percentage)}` +
  ` | semana ${pct(limits.seven_day?.used_percentage)}`
);
