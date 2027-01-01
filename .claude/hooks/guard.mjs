// Bloqueia ações que nunca devem acontecer. Saída 2 = bloqueado.
import { existsSync, readFileSync } from "node:fs";

const { tool_name, tool_input = {} } = JSON.parse(readFileSync(0, "utf8"));
const block = (why) => {
  console.error(`Bloqueado pelo guard: ${why}`);
  process.exit(2);
};

if (tool_name === "Bash") {
  const cmd = tool_input.command ?? "";
  const rules = [
    [/\brm\s+-[a-z]*(rf|fr)[a-z]*\s+(\/|~|\$HOME)(\s|$)/i, "apagar raiz ou home"],
    [/\bgit\s+push\b.*(\s--force(\s|$)|\s-f(\s|$))/, "push forçado"],
    [/\bgit\b.*\s--(upload-pack|receive-pack|exec)(=|\s)/, "opção do git que executa outro programa"],
    [/\bgit\s+-c\s/, "configuração inline do git"],
    [/\bgit\s+push\b.*(\s\+|--force)/, "push forçado"],
    [/\bgit\s+clone\b.*\s--(config|template|recurse-submodules)/, "clone com configuração ou template"],
    [/\bgit\s+push\b.*(\s-[a-z]*f|--forc|--del|--mirr|\s:\S|\s\+)/i, "push forçado ou exclusão remota"],
    [/\bgit\b.*\s--(upload|receiv|exe)/, "opção abreviada do git que executa programa"],
    [/\bgit\s+clone\b.*(\s-[cu]\b|\s--(conf|recur|templ))/, "clone com configuração ou execução indevida"],
    [/\bgit\s+commit\b.*--no-verify/, "pular verificações do git"],
    [/\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba|z)?sh\b/, "script remoto direto no shell"],
    [/\bdrop\s+(database|schema|table)\b/i, "comando destrutivo de banco"],
  ];
  for (const [re, why] of rules) if (re.test(cmd)) block(why);
} else {
  const path = (tool_input.file_path ?? "").replaceAll("\\", "/");
  if (/(^|\/)\.env(\.(local|production))?$/.test(path)) block("arquivo de segredos");
  if (/\/\.claude\/(hooks\/|settings)/.test(path)) block("o agente não altera as próprias travas");
  if (/\/drizzle\/.*\.sql$/.test(path) && existsSync(path)) block("migração já criada");
}
