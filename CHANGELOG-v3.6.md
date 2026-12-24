# Arena Tenkaichi — Changelog v3.6 (correcao de bugs de estado)

Auditoria completa do motor: 3.939 combinacoes golpe x estado varridas
procurando pares de estados impossiveis e contradicoes entre a narracao
e o estado resultante, + 300 partidas simuladas (9.354 turnos).

## O bug do print (Aproximar em Velocidade x Guarda)
- A secao de aproximacao do motor tinha um ramo generico que DIZIA
  "a distancia foi fechada, volta ao Neutro" mas nao mudava estado
  nenhum — o jogo continuava em Distancia e os sprites nao se moviam.
- Corrigido nao so esse caso: TODOS os ramos da aproximacao agora
  definem o estado explicitamente:
  * Aprox. em velocidade x Defesa -> Neutro (era o caso do print)
  * Aprox. x Aprox. (qualquer mistura) -> Neutro
  * Aprox. em velocidade x Fisico -> Ofensiva/Cambaleando
  * Aprox. em velocidade x Recuar -> Neutro (rapido demais, colou)
  * Aprox. lenta x Recuar -> continua Distancia, com narracao honesta
  * Aprox. x Zanzoken -> Neutro
  * Aprox. x Subir/Descer aos Ceus -> quem resolve e a secao aerea

## Outros bugs da mesma familia, achados na auditoria
- Agarrao Brutal gerava pares impossiveis (um em Neutro e o outro em
  Distancia ao mesmo tempo). Agora usa OfensivaDist/CambaleandoDist.
- Explosao de Aura mudava o estado so da vitima; com a aplicacao antiga
  do main, metade das vezes o lancamento era descartado. Agora a
  explosao separa os dois (Distancia/Distancia).
- Genki Dama: o retorno da funcao descartava os estados do
  cancelamento por feixe (Ofensiva/Cambaleando nao aconteciam).
- Reversal: a narracao prometia "a Ofensiva e sua" sem mudar o estado.
  Agora muda. E Reversal errado nao congela mais quem se aproximava.
- Genki Dama (preparo): quem se aproximava durante os turnos de preparo
  nunca chegava. Agora fecha a distancia e fica em cima de quem carrega.
- main.js: estados do motor agora sao aplicados por lado,
  independentemente (um estado unilateral nao e mais descartado).

## Resultado da auditoria pos-correcao
- Pares de estados incoerentes: 0 (antes: familia inteira do Agarrao
  + Aura). Contradicoes narracao x estado: 0.
- 300 partidas simuladas, 9.354 turnos: nenhuma incoerencia.
- Restou por DESIGN: aproximacao LENTA contra golpe de Ki continua a
  distancia (voce toma o Ki no caminho e nao chega — a narracao diz isso).
