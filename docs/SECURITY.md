# Modelo de ameaças

## Dados sensíveis que guardamos

## Quem pode atacar

Visitante anônimo, usuário autenticado de outra conta, bot, dependência maliciosa.

## Fronteiras de confiança

Toda entrada do navegador, webhook, arquivo e resposta de IA é não confiável.

## Controles obrigatórios

- CSP: só o próprio app e `geocoding-api.open-meteo.com` e `api.open-meteo.com`; sem plugins nem
  comandos Rust expostos. Respostas da API são validadas antes do uso.
- Saem do PC apenas o nome da cidade, as coordenadas dela e, como em qualquer acesso, o IP.
- Dependências npm: `minimumReleaseAge`, `trustPolicy: no-downgrade` e `blockExoticSubdeps`, sem exceções.

## Do que não nos defendemos (decisão consciente)
