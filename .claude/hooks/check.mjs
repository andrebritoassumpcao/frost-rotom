// Não deixa o Claude encerrar o turno com erro de tipo ou de lint.
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0); // evita laço infinito
if (!existsSync("package.json") || !existsSync("node_modules")) process.exit(0);

const { scripts = {} } = JSON.parse(readFileSync("package.json", "utf8"));
for (const name of ["typecheck", "lint"]) {
  if (!scripts[name]) continue;
  const r = spawnSync("pnpm", ["run", name], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error(`Falhou: pnpm ${name}\n${r.stdout ?? ""}${r.stderr ?? ""}`.slice(0, 3000));
    process.exit(2);
  }
}
