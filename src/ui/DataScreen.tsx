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
        <li>Base: área × {K.BTU_PER_M2} × fator do clima × fator da altura</li>
        <li>Janela: área do vidro × tabela abaixo</li>
        <li>Teto: área × {K.BTU_PER_M2} × fator do teto</li>
        <li>Pessoas: {K.BTU_PER_EXTRA_PERSON} por pessoa além da primeira</li>
        <li>Equipamentos: watts × 3,412</li>
        <li>Faixa: total com 10% para mais ou para menos</li>
      </ul>
      <table>
        <caption>BTU/h por m² de vidro</caption>
        <thead>
          <tr>
            <th>Orientação</th>
            <th>Sem proteção</th>
            <th>Cortina/persiana</th>
            <th>Película</th>
            <th>Externa</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([key, label]) => (
            <tr key={key}>
              <th>{label}</th>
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
        base 600/800 segue o que os fabricantes publicam. É uma estimativa, não um projeto.
      </p>
      <p className="dim">Tempo agora: Open-Meteo.com (CC BY 4.0). Não entra no cálculo.</p>
    </section>
  );
}
