// Formata o arquivo que acabou de ser editado.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const { tool_input = {} } = JSON.parse(readFileSync(0, "utf8"));
const file = tool_input.file_path;
if (file && /\.(ts|tsx|js|jsx|css|json|md)$/.test(file)) {
  try {
    execFileSync("pnpm", ["exec", "prettier", "--write", file], { stdio: "ignore" });
  } catch {
    // Prettier ainda não instalado: não interrompe o trabalho.
  }
}
