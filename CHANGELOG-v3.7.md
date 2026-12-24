# Arena Tenkaichi — Changelog v3.7

## Novo padrao de sprite: pixel art (comeca pelo Goku)
- Goku ganhou sprite em pixel art no nivel dos sprites da Blizzard:
  pose standby fiel ao design (gi laranja, kanji, faixa/pulseiras/botas
  azuis), gerado com as referencias do jogo, recortado de fundo magenta
  para PNG transparente.
- Folha de idle com 4 frames (respiracao: neutro, desce, neutro, sobe),
  alinhados pelos pes, animada em loop no palco.
- sprites.js: personagens com sprite em imagem usam a folha; os outros
  7 continuam no SVG ate ganharem os deles (mesma troca, um a um).
- As classes visuais (cambaleando, atordoado, carregando, lancado...)
  valem tambem para o sprite em imagem; SSJ usa filtro dourado
  provisorio e "ferido" escurece, ate existirem sprites proprios.
- Correcao tecnica: a animacao da folha usa translateX em keyframes
  explicitos (o steps() em background-position cortava entre frames).
