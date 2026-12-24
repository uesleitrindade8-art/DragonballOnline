# Arena Tenkaichi — Changelog v3.14

## Impacto fisico: proximidade real + linhas de manga animadas
- Correcao de coerencia visual: no impacto fisico os lutadores agora
  ficam CORPO A CORPO de verdade. Durante a camera de impacto, os
  offsets de estado sao ignorados e os dois sao posicionados grudados
  no centro do palco (transicao suave de 0,6s), que e onde a camera
  esta focada. Antes eles trocavam socos "de longe" nas pontas.
- Linhas de impacto estilo manga (referencias enviadas pelo Ueslei):
  camada nova no palco com linhas radiais explodindo do centro +
  linhas horizontais de velocidade, em SVG (nitido em qualquer tela).
  A camada so aparece na camera de impacto e se move DEVAGAR
  (rotacao/escala em 9s, fluxo lateral em 5s) — coerente com a
  camera lenta da cena.
- Verificado em partida: Goku acertou o Trunks, os dois grudados no
  centro, Trunks na pose de impacto, zoom 1,55x e linhas ativas.
