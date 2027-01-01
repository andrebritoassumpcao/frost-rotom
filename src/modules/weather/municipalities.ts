// municipalities.json: nomes dos municípios por UF, da API de localidades do IBGE (01/2027).
import data from "./municipalities.json";
import type { Uf } from "./openMeteo";

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** Cidades da UF que contêm o texto, sem ligar para acento; as que começam por ele vêm antes. */
export function searchCities(uf: Uf, text: string, limit = 50): string[] {
  const query = plain(text);
  const starts: string[] = [];
  const contains: string[] = [];
  for (const city of data[uf]) {
    const name = plain(city);
    if (name.startsWith(query)) starts.push(city);
    else if (name.includes(query)) contains.push(city);
  }
  return [...starts, ...contains].slice(0, limit);
}
