// Mostra ao Claude só o final da saída dos testes, sem esconder falhas.
import { readFileSync } from "node:fs";

const { tool_input = {} } = JSON.parse(readFileSync(0, "utf8"));
const cmd = tool_input.command ?? "";
// Só comandos simples de teste, sem encadeamento ou redirecionamento.
if (/^pnpm (vitest run|test|test:e2e)( [\w./:=-]+)*$/.test(cmd)) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      updatedInput: { ...tool_input, command: `set -o pipefail; ${cmd} 2>&1 | tail -n 80` },
    },
  }));
}
