# Arena Tenkaichi — Changelog v3.17

## Auditoria roteiro x gameplay, parte 2: narracao x POSICAO no palco
- O problema da foto do Ueslei: o Goku usou Aproximar em Velocidade,
  "cruzou a arena e colou" (ele [Ofensiva], Vegeta [Cambaleando]) —
  mas no palco os dois continuavam nas pontas. Causa: os offsets de
  posicao por estado eram de 14-64px num palco de ~700px; a base do
  flex (space-around) mandava na cena e o estado quase nao movia
  ninguem. A auditoria da v3.6 cobriu narracao x estado; a camada
  visual de posicao nunca tinha sido auditada.
- Correcao estrutural: o posicionamento horizontal agora e calculado
  pelo PAR de estados (funcao pura meioGapPar em sprites.js):
  * estados de Distancia (qualquer lado): separacao larga de verdade
    (62% do palco);
  * corpo a corpo (Neutro/Ofensiva/Cambaleando/etc.): lutadores
    proximos no centro (meio-gap 62-96px conforme o par);
  * Ofensiva encurta, Cambaleando afasta um pouco, Perseguicao e
    FinalizarCombo colam, SofrendoCombo mantem o agressor em cima.
  Alturas e rotacoes por estado (Aereo, Voando...) nao mudaram.
- Auditoria rodada: 256 pares de estados, 0 falhas de separacao;
  caso da foto (Ofensiva x Cambaleando) = 156px de separacao num
  palco de 740 (antes ~370px nas pontas); regressao da v3.6 ok
  (AproxVel x Guarda -> Neutro/Neutro) e varredura do motor com
  295.936 combinacoes e 0 erros.
- Linhas de impacto: agora vivem nas BORDAS — nascem longe do centro
  (raio inicial 105-150) e ganharam mascara radial que apaga o centro
  da cena; os personagens ficam limpos no meio.
