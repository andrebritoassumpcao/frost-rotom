import type { Room } from "../modules/cooling/formula";
import { suggest, type Cost, type Extra, type Solution } from "../modules/cooling/solutions";
import { parseMoney, type Form } from "./form";
import { btu } from "./format";

const money = (cost: Cost | null) =>
  cost ? `R$ ${btu(cost.min)}–${btu(cost.max)}` : "sem preço levantado: peça orçamento";

function WindowCard({ solution, title }: { solution: Solution; title?: string }) {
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
    </li>
  );
}

function ExtraCard({ extra }: { extra: Extra }) {
  return (
    <li className="card">
      <h3>{extra.name}</h3>
      <p>
        {money(extra.cost)}
        {extra.overBudget && " · acima do orçamento"}
      </p>
      <p className="dim">{extra.note}</p>
    </li>
  );
}

type Props = { room: Room | null; form: Form; update: (changes: Partial<Form>) => void };

export function SuggestionsScreen({ room, form, update }: Props) {
  if (!room) return <p>Preencha a aba QUARTO para ver as sugestões.</p>;
  const result = suggest(room, {
    budget: parseMoney(form.budget),
    noFacade: form.noFacade,
    keepLight: form.keepLight,
    rented: form.rented,
  });
  if (!result) return <p>Este caso está fora do que o app calcula. Veja a aba RESULTADO.</p>;

  const toggles = [
    ["noFacade", "Não posso mexer na fachada"],
    ["keepLight", "Quero manter luz e vista"],
    ["rented", "Imóvel alugado"],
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
      </div>

      <h2>Grátis, hoje</h2>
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
          <WindowCard key={s.id} solution={s} />
        ))}
      </ul>
      {result.windowMatters && result.ranked.length === 0 && (
        <p>Nada a acrescentar com essas restrições e esse orçamento.</p>
      )}

      {result.biggest && (
        <ul className="cards">
          <WindowCard solution={result.biggest} title="Maior efeito" />
        </ul>
      )}

      <h2>Conforto</h2>
      <ul className="cards">
        {result.fans.map((extra) => (
          <ExtraCard key={extra.id} extra={extra} />
        ))}
        <ExtraCard extra={result.airConditioner} />
      </ul>
      <p className="dim">Preços são faixas de referência e variam por cidade. Peça orçamento.</p>
    </section>
  );
}
