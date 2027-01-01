type Props = { missing: string[]; onFix: (item: string) => void };

/** RESULTADO e SUGESTÕES com o quarto incompleto: cada item leva ao campo. */
export function MissingScreen({ missing, onFix }: Props) {
  return (
    <section>
      <h2>Falta preencher ou corrigir</h2>
      <p>Escolha um item para ir direto ao campo na aba QUARTO.</p>
      <ul className="list">
        {missing.map((item) => (
          <li key={item}>
            <button type="button" className="menu-item" onClick={() => onFix(item)}>
              <span className="capitalize-first">{item}</span>
              <span aria-hidden="true">›</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
