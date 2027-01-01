---
name: verify
description: Testa uma mudança de ponta a ponta antes de reportar como pronta. Use depois de qualquer alteração de UI, API ou banco.
---
1. Rode pnpm typecheck, pnpm lint e os testes da área alterada.
2. Só se a mudança for visível na tela: suba o app e abra a página afetada.
   Sem mudança visual, pare nos testes e vá ao relatório.
3. Use como um usuário real, com pelo menos uma entrada inválida.
4. Em rota protegida, tente sem sessão e com a sessão de outro usuário.
5. Verifique console e log do servidor.
6. Tire capturas em 375 px e 1440 px e compare com docs/DESIGN.md.
7. Relate o que testou, o que passou e o que não foi testado.
