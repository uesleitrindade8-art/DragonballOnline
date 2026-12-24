# Arena Tenkaichi — Changelog v3.15

## Linhas de impacto corrigidas (feedback do Ueslei)
- So UM efeito por vez: saem as linhas horizontais (reservadas para
  outra ocasiao); impactos comuns usam so as linhas radiais.
- As linhas NAO sao mais um fundo que gira/desliza: cada uma das 54
  linhas tem animacao propria, pulsando a partir do centro com ritmo
  e fase diferentes (escala 0,78->1,08 + opacidade), irradiando e
  cintilando como nas referencias animadas enviadas.
- Duracao: as linhas sao um estouro breve — aparecem no instante do
  impacto e somem em ~2,4s (reinicia a cada novo impacto). O zoom, a
  camera lenta e a pose de impacto continuam durante a decisao, sem
  as linhas.
- Verificado em partida: t0 linhas estourando, t+0,9s padrao das
  linhas ja outro (pulso individual), t+3s palco limpo com zoom e
  pose ainda ativos.
