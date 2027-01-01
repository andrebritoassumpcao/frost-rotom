import { MYTHS, type Catalog, type Track } from "../modules/cooling/catalog";
import { OfferLinks } from "./OfferLinks";

const TRACKS: [Track, string][] = [
  ["free", "Grátis, hoje"],
  ["noWork", "Sem obra"],
  ["work", "Obra ou investimento"],
];

export function CatalogSection({ catalog, budget }: { catalog: Catalog; budget: number | null }) {
  return (
    <>
      <h2>Mais ideias</h2>
      {catalog.evaporative === "askAir" && (
        <p className="dim">
          Responda como é o ar na sua cidade para saber se um climatizador serve.
        </p>
      )}
      {catalog.evaporative === "blockedHumid" && (
        <p className="dim">
          Climatizador ficou de fora: em ar úmido ou no litoral ele quase não esfria.
        </p>
      )}
      {TRACKS.map(([track, title]) => (
        <div key={track}>
          <h3>{title}</h3>
          <ul className="cards">
            {catalog.items
              .filter((item) => item.track === track)
              .map((item) => (
                <li key={item.id} className="card">
                  <h4>{item.name}</h4>
                  <p>{item.how}</p>
                  <p>{item.effect}</p>
                  <p>
                    {item.price}
                    {item.overBudget && " · acima do orçamento"}
                  </p>
                  <p className="dim">
                    {item.why} {item.caveat}
                  </p>
                  <OfferLinks id={item.id} budget={budget} />
                </li>
              ))}
          </ul>
        </div>
      ))}
      <details>
        <summary>Mitos, com veredito</summary>
        <ul className="cards">
          {MYTHS.map(([myth, verdict]) => (
            <li key={myth} className="card">
              <strong>{myth}</strong>
              <p>{verdict}</p>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
