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

## Ideia para depois: ofertas por orçamento (não implementada)
- Botão "ver ofertas" em cada sugestão (ventilador de teto, split inverter no degrau recomendado,
  blackout, película etc.), abrindo no navegador padrão uma busca pronta em Mercado Livre, Amazon e
  Zoom/Buscapé, com o termo certo e o orçamento máximo informado.
- Sem API de preços na v1: a do Mercado Livre exige app com OAuth e restringe preço de anúncio de
  terceiros; as de afiliados (Lomadee) exigem cadastro, chave e aprovação; raspagem é frágil e pode
  violar termos.
- A estimativa no app continua nas faixas do catálogo, filtradas pelo orçamento.
- Para preço ao vivo no futuro, avaliar primeiro um app pessoal no DevCenter do Mercado Livre.
- Ao implementar: confirmar o filtro de preço na busca de cada site; abrir o navegador pede um
  plugin do Tauri (dependência nova, com aprovação).

## Fora do escopo
