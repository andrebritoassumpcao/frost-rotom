import { openUrl } from "@tauri-apps/plugin-opener";
import { useState } from "react";
import { offers, searchTerms } from "../modules/offers/links";

async function open(url: string) {
  // No pnpm dev (navegador) não existe Tauri: abre uma aba.
  if ("__TAURI_INTERNALS__" in window) await openUrl(url);
  else globalThis.open(url, "_blank", "noopener,noreferrer");
}

type Props = { id: string; tier?: number; budget: number | null };

export function OfferLinks({ id, tier, budget }: Props) {
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  const terms = searchTerms(id, tier);
  if (terms.length === 0) return null;

  return (
    <div className="offers">
      <button type="button" aria-expanded={shown} onClick={() => setShown(!shown)}>
        ver ofertas
      </button>
      {shown &&
        terms.map((term) => (
          <p key={term}>
            <span className="dim">{term}: </span>
            {offers(term, budget).map((offer) => (
              <button
                key={offer.store}
                type="button"
                onClick={() => {
                  setFailed(false);
                  open(offer.url).catch(() => setFailed(true));
                }}
              >
                {offer.store}
                {budget && !offer.filtersPrice ? " (sem filtro de preço)" : ""}
              </button>
            ))}
          </p>
        ))}
      {failed && <p>Não foi possível abrir o navegador.</p>}
    </div>
  );
}
