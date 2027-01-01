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
- QUARTO (perguntas e modelo), RESULTADO, SUGESTÕES e DADOS (como calculamos).
- Um só campo de lugar: UF e cidade. O clima do cálculo vem da UF (Teresina e Cuiabá: calor
  extremo) e aparece abaixo do campo.
- Orçamento e restrições são opcionais e ficam na aba SUGESTÕES.

## Tempo agora
- Escolhe-se a UF e depois a cidade, numa lista filtrada ao digitar (municípios do IBGE, embutidos).
- A mesma cidade mostra temperatura, sensação e umidade (Open-Meteo, uso não comercial).
- A temperatura é só exibição: não entra no cálculo, que usa o clima de projeto.
- Sem rede: última leitura marcada como antiga, ou nada. Leitura reaproveitada por 15 minutos.

## Sugestões (aba SUGESTÕES)
- Proteções de janela: BTU/h evitado, novo total, aparelho e faixa de preço; ordem por BTU/h
  evitado por real. A de maior efeito aparece mesmo fora do orçamento.
- Sem fachada: saem externos e película refletiva. Luz e vista: tela solar e película clara sobem.
  Aluguel: o removível sobe.
- Janela abaixo de 10% da carga: não sugere proteção. Rotina, ventilador e ar sempre aparecem.

## Catálogo ("Mais ideias")
- Três trilhas: grátis, sem obra, obra ou investimento; cada ideia diz por que apareceu. Mitos com
  veredito.
- Climatizador só se a pessoa responder que o ar é seco. Telhado só sob laje ou telhado. Pintura
  externa só com parede escura ao sol. Sem fachada: sem pintura nem ar de janela. Sem furo: sem
  split, ventilador de teto, toldo, tela solar
  nem veneziana.

## Ofertas por orçamento
- "ver ofertas" em cada sugestão abre no navegador padrão uma busca pronta em Mercado Livre,
  Amazon, Zoom e Buscapé. O orçamento filtra o preço só no Mercado Livre e na Amazon.
- O app não consulta preço: a estimativa continua nas faixas do catálogo. API do Mercado Livre
  (OAuth, preço de terceiros restrito), afiliados (cadastro e chave) e raspagem ficaram fora.
- Para preço ao vivo no futuro, avaliar primeiro um app pessoal no DevCenter do Mercado Livre.

## Fora do escopo
