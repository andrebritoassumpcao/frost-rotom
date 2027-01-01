# Design

Este é o design system do Frost Rotom. Vale para o **aplicativo inteiro**: todas as telas e módulos,
inclusive as calculadoras futuras da v2.

Implementação a partir da Fase 3; polimento na Fase 5.

## Personalidade
Terminal retrô gamificado, inspirado no clima do Pip-Boy do Fallout 4: retrô, legível, lúdico.
Não é: painel SaaS genérico, cópia do jogo, enfeite que atrapalha a conta.

Uso pessoal. Inspiração no clima, **sem copiar assets do jogo** (imagens, fontes, sons, ícones, Vault Boy).

## Estrutura de tela
- Tela CRT verde fósforo sobre preto, com scanlines e brilho suave.
- Moldura escura arredondada.
- Abas no topo, no lugar de STAT/INV/DATA/MAP/RADIO. Na v1: **QUARTO / RESULTADO / SUGESTÕES / DADOS**.
- Listas como os atributos S.P.E.C.I.A.L. Barra verde cheia = item escolhido, em foco ou a resposta
  principal da tela.
- Cabeçalho, com nome do módulo, voltar ao menu e som, e rodapé iguais em todas as telas.
- Telas de trabalho em duas colunas, entrada à esquerda. Próximo passo é botão contornado com "›".
- Erro = "!" + borda tracejada + texto, nunca só cor.
- Rodapé como a barra HP/LEVEL/AP, com conteúdo adaptado a cada tela.

## Tempo agora
Uma linha acima do rodapé; leitura antiga em `fosforo-fraco` e marcada em texto.

## Som
Bipes próprios de onda quadrada, gerados no app, até 120 ms e volume baixo: trocar (curto), confirmar
(sobe), voltar (desce), digitar (20 ms, metade do volume). Nenhum áudio de jogo. Botão de som sempre visível.

## Modelo do quarto (tela QUARTO)
À direita, onde no jogo fica o Vault Boy: modelo 3D básico do quarto em wireframe verde, girando
devagar e construído conforme o usuário preenche.
- Piso e paredes pelas dimensões.
- Janela na parede certa e sol conforme a orientação.
- Cama, pessoas e eletrônicos reconhecíveis (TV, PC, videogame, frigobar), em linhas simples e
  desenhos próprios; pessoas sem rosto.

3D simples e leve: decidido na Fase 3 usar SVG com projeção própria, sem dependência (Three.js só
se um dia precisar de luz, sombra ou câmera livre).
Moldura e desenhos são próprios.
Nenhuma dependência pesada sem aprovação do André.

## Ícone e logo
Mascote próprio, o **Geadinho**: cubo de gelo isométrico com um floco no alto e rosto simples, em
fósforo verde sobre o fundo da tela. Desenho em `src-tauri/icon.svg`; os tamanhos saem dele com
`pnpm tauri icon`. Aparece no ícone do app e ao lado do nome no cabeçalho.

## Tokens (valores iniciais, a ajustar na Fase 3)
- Cores: `fundo` #050a06 (tela), `fosforo` #3dff7a (texto, linhas, seleção), `fosforo-fraco` #27b058
  (secundário, divisórias), `moldura` #161a17 (carcaça). Texto sobre a barra selecionada usa `fundo`.
- Tipografia: VT323 (OFL), embutida no app via `@fontsource/vt323`, só o subconjunto latino, com
  `font-size-adjust` para ficar legível; negrito nos títulos.
- Títulos: 28/24/20/16 px.
- Espaçamento: base 4 px. Raio por hierarquia, não um só para tudo.

## Movimento
- Só anima o que explica mudança ou responde a uma ação.
- Micro interação 120-200 ms; entrada de painel 200-300 ms; saída mais rápida.
- Ação feita dezenas de vezes por dia não tem animação.
- Um único momento marcante por tela: na tela QUARTO, é o modelo girando.
- Sugestões: os grupos entram em sequência uma vez, ao informar o orçamento.
- Com prefers-reduced-motion: modelo parado, sem cintilação.

## Legibilidade
- Scanlines e brilho nunca reduzem o contraste abaixo de AA.
- Teclado, foco visível e rótulos em tudo, inclusive nas abas.
- O modelo 3D é ilustração: toda informação dele também aparece em texto.

## Proibido (marcas de tela genérica)
- Gradiente roxo decorativo e vidro fosco.
- Brilho fora do efeito de fósforo descrito acima.
- Grade de cartões iguais com ícone, título e frase.
- Rótulo em caixa alta acima de todo título.
- Fade com subida em todas as seções ao rolar.
- Texto vago, números inventados, depoimentos falsos.
- Emoji como ícone.
