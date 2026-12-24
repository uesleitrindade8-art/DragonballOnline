# Arena Tenkaichi — Changelog v3.11

## Todos os personagens em pixel art (idle animado)
- Os 7 restantes (Vegeta, Piccolo, Gohan, Trunks, Cell, Freeza e Buu)
  ganharam sprite standby em pixel art no MESMO estilo do Goku,
  gerados a partir dos retratos oficiais do jogo (arte do Ueslei).
- Idle de cada um: 6 frames por squash & stretch do proprio sprite
  (regra permanente), folha com nome versionado
  (sprite-<personagem>-idle-6f.png) e animacao por JS em pixels.
- sprites.js generalizado: o mapa guarda a largura do quadro de cada
  personagem; a largura no palco e calculada para todos terem a MESMA
  altura em cena (Piccolo e mais largo por causa da capa, Freeza por
  causa da cauda — a altura e que manda).
- Verificado com capturas em sequencia: Piccolo e Freeza inteiros e
  enquadrados em todos os frames.
- Detalhe: a faixa do Gohan saiu avermelhada na geracao (no retrato
  parece azul) — veto do Ueslei pode pedir regeneracao.
