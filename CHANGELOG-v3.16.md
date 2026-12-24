# Arena Tenkaichi — Changelog v3.16

## Linhas de impacto: finas, pretas e dinamicas (feedback do Ueslei)
- Espessura: de 2-6 para 0,8-2,2 (68 linhas) — textura fina como a
  referencia, sem pesar na cena mesmo com o zoom de 1,55x.
- Cor/presenca: preto solido (#000) e opacidade do pulso entre
  0,55 e 1,0 — acabou o aspecto lavado/transparente.
- Dinamismo em dois comportamentos misturados:
  * pulsantes (~55%): crescem/encolhem do centro, rapido (0,32-0,8s),
    com amplitude maior (escala 0,6 -> 1,16);
  * de disparo (~45%): um segmento da linha corre pra fora em loop
    (dash animado), como as linhas dos GIFs de referencia.
- O ciclo de vida continua: estouro de ~2,4s no impacto e some;
  zoom/camera lenta/pose seguem a fase de decisao.
