import { useState, type ReactNode } from "react";
import { MYTHS, type CatalogItem } from "../modules/cooling/catalog";
import { AC_MIN_INVESTMENT } from "../modules/cooling/constants";
import type { Room } from "../modules/cooling/formula";
import { plan, type PlanItem } from "../modules/cooling/plan";
import type { Cost, Extra, Solution } from "../modules/cooling/solutions";
import { parseMoney, type Form } from "./form";
import { btu } from "./format";
import { OfferLinks } from "./OfferLinks";

const money = (cost: Cost) => `R$ ${btu(cost.min)}–${btu(cost.max)}`;

/** O preço fica ao lado do nome: é por ele que a pessoa compara. */
function CardTitle({ name, price }: { name: string; price: string }) {
  return (
    <div className="sug-title">
      <h3>{name}</h3>
      <p>{price}</p>
    </div>
  );
}

type WindowCardProps = {
  solution: Solution;
  biggest: boolean;
  /** Filtro de preço das ofertas; null quando o item passa do orçamento. */
  budget: number | null;
};

function WindowCard({ solution, biggest, budget }: WindowCardProps) {
  const device = solution.newFrontier
    ? `${btu(solution.newFrontier[0])} ou ${btu(solution.newFrontier[1])}`
    : btu(solution.newTier);
  return (
    <li className={solution.overBudget ? "card sug-beyond" : "card"}>
      {(biggest || solution.overBudget) && (
        <p className="sug-tags">
          {biggest && <span className="sug-tag">maior efeito</span>}
          {solution.overBudget && (
            <span className="sug-tag sug-tag-beyond">fora do seu orçamento</span>
          )}
        </p>
      )}
      <CardTitle name={solution.name} price={money(solution.cost)} />
      <p>
        Evita ≈ {btu(Math.round(solution.avoided / 10) * 10)} BTU/h de calor. O quarto fica com ≈{" "}
        {btu(solution.newTotal)}: aparelho de {device}
        {solution.changesDevice && " (muda a escolha)"}.
      </p>
      <p className="dim">{solution.note}</p>
      <OfferLinks id={solution.id} name={solution.name} budget={budget} />
    </li>
  );
}

function ExtraCard({ extra, budget }: { extra: Extra; budget: number }) {
  return (
    <li className="card">
      <CardTitle
        name={extra.name}
        price={
          extra.cost ? money(extra.cost) : `acima de R$ ${btu(AC_MIN_INVESTMENT)}: peça orçamento`
        }
      />
      <p className="dim">{extra.note}</p>
      <OfferLinks id={extra.id} name={extra.name} tier={extra.tier} budget={budget} />
    </li>
  );
}

function IdeaCard({ idea, budget }: { idea: CatalogItem; budget: number }) {
  return (
    <li className="card">
      <CardTitle name={idea.name} price={idea.price} />
      <p>{idea.how}</p>
      <p>{idea.effect}</p>
      <p className="dim">
        {idea.why} {idea.caveat}
      </p>
      <OfferLinks id={idea.id} name={idea.name} budget={budget} />
    </li>
  );
}

function PaidItems({ items, budget }: { items: PlanItem[]; budget: number }) {
  return items.map((item) => {
    switch (item.kind) {
      case "window":
        return (
          <WindowCard
            key={item.solution.id}
            solution={item.solution}
            biggest={item.biggest}
            budget={budget}
          />
        );
      case "extra":
        return <ExtraCard key={item.extra.id} extra={item.extra} budget={budget} />;
      case "idea":
        return <IdeaCard key={item.idea.id} idea={item.idea} budget={budget} />;
    }
  });
}

type GroupId = "free" | "affordable" | "investment";

type GroupProps = {
  id: GroupId;
  title: string;
  entered: GroupId[];
  onEntered: (id: GroupId) => void;
  children: ReactNode;
};

/** A entrada toca uma vez por grupo: filtro ou tecla que o traga de volta não a repete. */
function Group({ id, title, entered, onEntered, children }: GroupProps) {
  const entering = entered.includes(id) ? "" : " sug-enter";
  return (
    <section
      className={`sug-group sug-${id}${entering}`}
      aria-labelledby={`sug-${id}-title`}
      onAnimationEnd={(e) => e.target === e.currentTarget && onEntered(id)}
    >
      <h2 id={`sug-${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

const TOGGLES = [
  ["noFacade", "Não posso mexer na fachada"],
  ["keepLight", "Quero manter luz e vista"],
  ["rented", "Imóvel alugado"],
  ["noDrill", "Não posso furar"],
] as const;

type Props = { room: Room; form: Form; update: (changes: Partial<Form>) => void };

function Filters({ form, update }: Omit<Props, "room">) {
  return (
    <fieldset className="group">
      <legend>Seu caso</legend>
      {TOGGLES.map(([key, label]) => (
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
    </fieldset>
  );
}

export function SuggestionsScreen({ room, form, update }: Props) {
  const [entered, setEntered] = useState<GroupId[]>([]);

  const budget = parseMoney(form.budget);
  const result = plan(room, {
    budget,
    noFacade: form.noFacade,
    keepLight: form.keepLight,
    rented: form.rented,
    noDrill: form.noDrill,
    air: form.air,
    wall: form.wall,
  });
  if (result.kind === "outOfScope") {
    return <p>Este caso está fora do que o app calcula. Veja a aba RESULTADO.</p>;
  }

  const invalid = budget === null && form.budget.trim() !== "";
  const group = {
    entered,
    onEntered: (id: GroupId) => setEntered((ids) => (ids.includes(id) ? ids : [...ids, id])),
  };

  return (
    <section className="split sug-split">
      <div className="questions">
        <div className="sug-budget">
          <label className="field">
            <span>Quanto você pode gastar? (R$)</span>
            <input
              inputMode="decimal"
              value={form.budget}
              aria-invalid={invalid}
              aria-describedby={invalid ? "sug-budget-error sug-budget-hint" : "sug-budget-hint"}
              onChange={(e) => update({ budget: e.target.value })}
            />
          </label>
          {invalid && (
            <p id="sug-budget-error" className="error" role="alert">
              Valor inválido. Digite só números, como 500 ou 1.500.
            </p>
          )}
          <p id="sug-budget-hint" className="dim">
            As opções aparecem a partir desse valor. Com 0, só o que é grátis.
          </p>
        </div>
        {budget !== null && <Filters form={form} update={update} />}
      </div>

      {result.kind === "plan" && budget !== null && (
        <div className="sug-results">
          <Group {...group} id="free" title="Grátis, hoje">
            <p>
              Feche cortina ou veneziana antes de o sol bater. Abra à noite se estiver mais fresco
              lá fora.
            </p>
            <ul className="sug-plain">
              {result.free.map((idea) => (
                <li key={idea.id}>
                  <h3>{idea.name}</h3>
                  <p>
                    {idea.how} {idea.effect}
                  </p>
                  <p className="dim">{idea.caveat}</p>
                </li>
              ))}
            </ul>
          </Group>

          {result.nothingPaid && <p>Nenhuma opção paga cabe nesse orçamento.</p>}

          {result.affordable.length > 0 && (
            <Group {...group} id="affordable" title="Cabe no seu orçamento">
              <p className="dim">Cada opção cabe sozinha; a soma de várias pode passar.</p>
              {result.windowGap === "lowShare" && (
                <p>A janela pesa pouco neste quarto: película ou toldo não compensam.</p>
              )}
              {result.windowGap === "nothingFits" && (
                <p>Na janela, nada a acrescentar com essas restrições e esse orçamento.</p>
              )}
              <ul className="cards">
                <PaidItems items={result.affordable} budget={budget} />
              </ul>
              {result.beyondBudget && (
                <>
                  <p>Passa do valor, mas é o que mais reduz o calor:</p>
                  <ul className="cards">
                    <WindowCard solution={result.beyondBudget} biggest budget={null} />
                  </ul>
                </>
              )}
              {result.evaporativeNotice === "askAir" && (
                <p className="dim">
                  Responda como é o ar na sua cidade para saber se um climatizador serve.
                </p>
              )}
              {result.evaporativeNotice === "blockedHumid" && (
                <p className="dim">
                  Climatizador ficou de fora: em ar úmido ou no litoral ele quase não esfria.
                </p>
              )}
            </Group>
          )}

          {result.investment.length > 0 && (
            <Group {...group} id="investment" title="Investimento">
              <ul className="cards">
                <PaidItems items={result.investment} budget={budget} />
              </ul>
            </Group>
          )}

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
          <p className="dim">
            Preços são faixas de referência e variam por cidade. Peça orçamento.
          </p>
        </div>
      )}
    </section>
  );
}
