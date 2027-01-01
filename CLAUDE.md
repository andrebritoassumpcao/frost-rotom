# Projeto: Frost Rotom

App desktop (Tauri, Windows primeiro), que funciona offline, que estima os BTUs de um quarto e sugere como refrescar, para o André e o primo.

## Comandos

- Instalar: pnpm install
- Desenvolver: pnpm dev
- Verificar tipos: pnpm typecheck
- Lint: pnpm lint
- Um teste só: pnpm vitest run caminho/arquivo.test.ts
- Testes: pnpm test
- App no Windows: pnpm tauri dev

## Decisões que o código não mostra

- Regra de negócio fica em src/modules (TypeScript puro), nunca em componente.
- Fatores e preços ficam num único arquivo de constantes por módulo.
- Sem servidor próprio, login ou banco. Rede do app: só Open-Meteo, para exibir o tempo; ofertas abrem no navegador. Rust só a casca do Tauri.
- Dependência nova: explicar o motivo e pedir aprovação antes.
- Mudou regra de negócio ou comportamento do app: atualizar na mesma entrega o doc em docs/ (PRODUCT, DESIGN ou SECURITY), curto, só o que mudou. Mudança só interna não precisa.

## Economia

- Ler só os arquivos necessários. Não varrer o repositório sem pedido.
- Respostas curtas: o que mudou, como foi verificado, o que falta.
- Subagentes somente quando eu pedir.

## Ao compactar

Preservar: tarefa atual, arquivos alterados, comandos de teste e pendências.

## Antes de dizer que terminou

- Rode a skill verify e mostre o comando executado e a saída.
- Diga o que não foi possível testar.

## Documentos (ler quando o assunto pedir)

- Produto: docs/PRODUCT.md
- Design e animação: docs/DESIGN.md
- Segurança: docs/SECURITY.md
