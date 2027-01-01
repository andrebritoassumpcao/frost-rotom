import * as K from "../modules/cooling/constants";
import { btu } from "./format";

const ROWS: [keyof typeof K.WINDOW_GAIN, string][] = [
  ["west", "Oeste / Sudoeste"],
  ["northwest", "Noroeste"],
  ["eastMorning", "Leste, NE, SE (uso de manhã)"],
  ["eastNightOrNorth", "Leste só à noite / Norte"],
  ["shaded", "Sul / sem sol"],
];

export function DataScreen() {
  return (
    <section>
      <h2>Como calculamos</h2>
      <ul>
        <li>Tamanho e clima: área × {K.BTU_PER_M2} × fator do clima × fator da altura</li>
        <li>Sol na janela: área do vidro × tabela abaixo</li>
        <li>Teto: área × {K.BTU_PER_M2} × fator do teto</li>
        <li>Pessoas: {K.BTU_PER_EXTRA_PERSON} por pessoa além da primeira</li>
        <li>Aparelhos ligados: watts × 3,412</li>
        <li>Faixa: total com 10% para mais ou para menos</li>
      </ul>
      <table>
        <caption>Calor do sol por m² de vidro, em BTU/h</caption>
        <thead>
          <tr>
            <th scope="col">Orientação</th>
            <th scope="col">Sem proteção</th>
            <th scope="col">Cortina/persiana</th>
            <th scope="col">Película</th>
            <th scope="col">Externa</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([key, label]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td>{btu(K.WINDOW_GAIN[key].none)}</td>
              <td>{btu(K.WINDOW_GAIN[key].internal)}</td>
              <td>{btu(K.WINDOW_GAIN[key].film)}</td>
              <td>{btu(K.WINDOW_GAIN[key].external)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="dim">
        A tabela é uma síntese do app, calibrada a partir da NBR 16655-3; não é valor de norma. A
        base de 600 ou 800 BTU/h por m² segue o que os fabricantes publicam. É uma estimativa, não
        um projeto.
      </p>
      <p className="dim">Tempo agora: Open-Meteo.com (CC BY 4.0). Não entra no cálculo.</p>
    </section>
  );
}
