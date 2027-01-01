# Modelo de ameaças

## Dados sensíveis que guardamos

## Quem pode atacar

Visitante anônimo, usuário autenticado de outra conta, bot, dependência maliciosa.

## Fronteiras de confiança

Toda entrada do navegador, webhook, arquivo e resposta de IA é não confiável.

## Controles obrigatórios

- App offline: CSP restrita ao próprio app, sem plugins nem comandos Rust expostos.
- Dependências npm: `minimumReleaseAge`, `trustPolicy: no-downgrade` e `blockExoticSubdeps`, sem exceções.

## Do que não nos defendemos (decisão consciente)
