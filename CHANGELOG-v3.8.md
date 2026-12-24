# Arena Tenkaichi — Changelog v3.8

## Correcao da animacao idle do Goku
- Problema: os 4 frames gerados tinham proporcoes ligeiramente
  diferentes entre si; tocados em loop, o Goku parecia mudar de tamanho
  e pular pra cima/pra baixo. Alem disso a classe visual-idle aplicava
  o "flutuar" (sobe/desce) POR CIMA da folha, dobrando o movimento.
- Correcao:
  * Frames normalizados: todos redimensionados exatamente para a mesma
    celula (mediana das dimensoes) — tamanho constante no loop.
  * Removido o flutuar dos sprites em imagem (a folha ja respira).
  * Loop mais calmo: 0,88s -> 1,32s.
