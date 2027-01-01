import { catalog } from "../modules/cooling/catalog";
import type { Room } from "../modules/cooling/formula";
import { suggest, type Cost, type Extra, type Solution } from "../modules/cooling/solutions";
import { CatalogSection } from "./CatalogSection";
import { parseMoney, type Form } from "./form";
import { btu } from "./format";
import { OfferLinks } from "./OfferLinks";

const money = (cost: Cost | null) =>
  cost ? `R$ ${btu(cost.min)}–${btu(cost.max)}` : "sem preço levantado: peça orçamento";

type CardProps = { solution: Solution; title?: string; budget: number | null };

function WindowCard({ solution, title, budget }: CardProps) {
  const device = solution.newFrontier
    ? `${btu(solution.newFrontier[0])} ou ${btu(solution.newFrontier[1])}`
    : btu(solution.newTier);
  return (
    <li className="card">
      {title && <p className="dim">{title}</p>}
      <h3>{solution.name}</h3>
      <p>
        Evita ≈ {btu(Math.round(solution.avoided / 10) * 10)} BTU/h · novo total ≈{" "}
        {btu(solution.newTotal)} · aparelho {device}
        {solution.changesDevice && " (muda a escolha)"}
      </p>
      <p>
        {money(solution.cost)}
        {solution.overBudget && " · acima do orçamento"}
      </p>
      <p className="dim">{solution.note}</p>
      <OfferLinks id={solution.id} budget={budget} />
    </li>
  );
}

function ExtraCard({ extra, budget }: { extra: Extra; budget: number | null }) {
  return (
    <li className="card">
      <h3>{extra.name}</h3>
      <p>
        {money(extra.cost)}
        {extra.overBudget && " · acima do orçamento"}
      </p>
      <p className="dim">{extra.note}</p>
      <OfferLinks id={extra.id} tier={extra.tier} budget={budget} />
    </li>
  );
}

type Props = { room: Room | null; form: Form; update: (changes: Partial<Form>) => void };

export function SuggestionsScreen({ room, form, update }: Props) {
  if (!room) return <p>Preencha a aba QUARTO para ver as sugestões.</p>;
  const budget = parseMoney(form.budget);
  const answers = {
    budget,
    noFacade: form.noFacade,
    keepLight: form.keepLight,
    rented: form.rented,
    noDrill: form.noDrill,
    air: form.air,
    wall: form.wall,
  };
  const result = suggest(room, answers);
  if (!result) return <p>Este caso está fora do que o app calcula. Veja a aba RESULTADO.</p>;

  const toggles = [
    ["noFacade", "Não posso mexer na fachada"],
    ["keepLight", "Quero manter luz e vista"],
    ["rented", "Imóvel alugado"],
    ["noDrill", "Não posso furar"],
  ] as const;

  return (
    <section>
      <div className="preferences">
        <label className="field">
          <span>Orçamento máximo (R$, opcional)</span>
          <input
            inputMode="decimal"
            value={form.budget}
            onChange={(e) => update({ budget: e.target.value })}
          />
        </label>
        {toggles.map(([key, label]) => (
          <label key={key} className="choice">
            <input
              type="checkbox"
              checked={form[key]}
              onChange={(e) => update({ [key]: e.target.checked })}
            />
            <span>{label}</span>
          </label>
        ))}
        <label className="field">
          <span>Como é o ar na sua cidade?</span>
          <select value={form.air} onChange={(e) => update({ air: e.target.value as Form["air"] })}>
            <option value="">Não sei</option>
            <option value="dry">Seco</option>
            <option value="humid">Úmido ou litoral</option>
          </select>
        </label>
        <label className="field">
          <span>Parede de fora pega sol?</span>
          <select
            value={form.wall}
            onChange={(e) => update({ wall: e.target.value as Form["wall"] })}
          >
            <option value="none">Não ou não sei</option>
            <option value="light">Sim, e é clara</option>
            <option value="dark">Sim, e é escura</option>
          </select>
        </label>
      </div>

      <h2>Comece por aqui, de graça</h2>
      <p>
        Feche cortina ou veneziana antes de o sol bater. Abra à noite se estiver mais fresco lá
        fora. Desligue o que não estiver usando.
      </p>

      <h2>Na janela, por custo-benefício</h2>
      {!result.windowMatters && (
        <p>A janela pesa pouco neste quarto: película ou toldo não compensam.</p>
      )}
      <ul className="cards">
        {result.ranked.map((s) => (
          <WindowCard key={s.id} solution={s} budget={budget} />
        ))}
      </ul>
      {result.windowMatters && result.ranked.length === 0 && (
        <p>Nada a acrescentar com essas restrições e esse orçamento.</p>
      )}

      {result.biggest && (
        <ul className="cards">
          <WindowCard solution={result.biggest} title="Maior efeito" budget={budget} />
        </ul>
      )}

      <h2>Conforto</h2>
      <ul className="cards">
        {result.fans.map((extra) => (
          <ExtraCard key={extra.id} extra={extra} budget={budget} />
        ))}
        {result.airConditioner && <ExtraCard extra={result.airConditioner} budget={budget} />}
      </ul>
      <CatalogSection catalog={catalog(room, answers)} budget={budget} />
      <p className="dim">Preços são faixas de referência e variam por cidade. Peça orçamento.</p>
    </section>
  );
}
