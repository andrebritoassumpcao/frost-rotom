---
name: nova-feature
description: Fluxo para começar uma funcionalidade nova, da entrevista à especificação.
disable-model-invocation: true
---
Funcionalidade: $ARGUMENTS

1. Leia docs/PRODUCT.md e o código relacionado.
2. Entreviste-me até não restar ambiguidade: usuários, permissões, erros,
   estados vazios e o que fica fora do escopo.
3. Escreva docs/specs/<nome>.md com critérios de aceite verificáveis,
   modelo de dados, contratos de API, riscos de segurança e telas.
4. Pare e espere minha aprovação. Não escreva código nesta etapa.
