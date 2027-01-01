# Produto
## Para quem e que problema resolve
## Três tarefas principais do usuário
## Papéis e o que cada um pode fazer
## Regras que nunca mudam
Exemplo: nada é excluído sem caminho para desfazer.
## Cálculo (src/modules/cooling)
- Faixa de ±10% e parcelas; estimativa arredondada a centenas, nunca o total exato.
- NE, L e SE: sol da manhã (valor menor se o quarto só é usado à noite). Sul ou sem sol: 0.
- Fronteira: carga até 10% acima do degrau inferior, ou, com sol oeste/noroeste, fabricantes
  (800 × área + pessoas extras + aparelhos) apontando outro degrau.
- Sem número, só aviso de procurar técnico: cozinha aberta, vidro do chão ao teto, pé-direito
  acima de 4 m ou carga acima de 24.000 BTU/h.

## Telas
- QUARTO (perguntas e modelo), RESULTADO, SUGESTÕES (próxima fase) e DADOS (como calculamos).
- Um só campo de lugar: UF e cidade. O clima do cálculo vem da UF (Teresina e Cuiabá: calor
  extremo) e aparece abaixo do campo.
- Orçamento e restrições entram junto com as sugestões.

## Tempo agora
- Escolhe-se a UF e depois a cidade, numa lista filtrada ao digitar (municípios do IBGE, embutidos).
- A mesma cidade mostra temperatura, sensação e umidade (Open-Meteo, uso não comercial).
- A temperatura é só exibição: não entra no cálculo, que usa o clima de projeto.
- Sem rede: última leitura marcada como antiga, ou nada. Leitura reaproveitada por 15 minutos.

## Fora do escopo
