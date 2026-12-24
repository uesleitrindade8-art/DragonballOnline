# Arena Tenkaichi — Changelog v3.18

## 1. Linhas de impacto dentro da tela de batalha
- O palco ganhou uma MOLDURA que recorta o zoom: a cena de impacto
  (zoom + linhas) vive so dentro da tela de batalha, nao vaza mais
  pelo layout inteiro. As linhas voltaram a irradiar do centro ate
  as bordas do palco (sem a mascara da v3.17, que as apagava).

## 2. Camera: rebate a cada acerto fisico
- Antes a camera aproximava no primeiro acerto e ficava; se o
  oponente revidasse e acertasse, nada acontecia. Agora TODA
  resolucao com acerto fisico REARMA a camera: ela afasta rapido
  (0,13s) e aproxima de novo (0,4s), com a camera lenta e as linhas
  reiniciando — vale pros dois lados, em qualquer sequencia de
  acertos. Medido em partida: escala 1,55 -> 1,39 -> 1,55 num
  revide e 1,55 -> 1,00 -> 1,55 noutro.

## 3. Animacao de carregar Ki (poses classicas + aura)
- Cada personagem ganhou sua pose classica de carga (sprite novo,
  altura padrao 288): Goku de punhos cerrados gritando com o cabelo
  subindo; Vegeta flexionado com o cabelo em chama pra cima; Piccolo
  com a capa esvoacando aberta e garras; Gohan de punhos cerrados e
  cabelo subindo; Trunks concentrando com as maos no peito e cabelo
  ao vento; Cell de bracos abertos, asas e cauda erguida; Freeza na
  pose classica da referencia (bracos abertos pra baixo, palmas
  abertas, cauda enrolada, flutuando sereno); Buu flexionando com
  vapor saindo da cabeca (Super Buu, igual ao sprite dele).
- Aura viva em volta do corpo, na cor de cada um (azul-branco pros
  saiyajins, violeta Piccolo, verde Cell, roxo Freeza, rosa Buu):
  linguas de chama serrilhadas individuais tremulando (padrao da
  referencia do FighterZ que o Ueslei mandou), fagulhas subindo e o
  sprite vibrando com o poder. Na camera lenta do impacto, a aura
  tambem desacelera.
- A pose aparece quando a carga tem sucesso (o Ki subiu de verdade),
  fica durante a decisao — em qualquer posicao do mapa — e, ao
  resolver o proximo turno, a aura se ESPALHA em volta do personagem
  e some (0,55s), inclusive se ele apanhar nesse turno.
- Verificado em partida real: carga do Goku/Trunks/Freeza, aura
  dissipando capturada, rebate de camera medido, linhas no quadro.
