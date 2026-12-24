# Arena Tenkaichi — Changelog v3.13

## Impacto redesenhado: substituicao, persistencia e camera lenta
- Fim da duplicacao: a pose de impacto nao e mais um overlay sobre o
  idle — ela SUBSTITUI o sprite do personagem.
- Persistencia: quem tomou dano fica na pose de impacto durante toda
  a fase de decisao, ate o proximo turno resolver (a pose e definida
  no resultado do turno, nao mais num flash temporario).
- Camera de impacto: quando um golpe FISICO conecta (os dois estao
  corpo a corpo), o palco da zoom de 1,55x focado nos lutadores e o
  tempo desacelera — o idle anda 4x mais devagar e o balanco da pose
  de impacto fica em 10,4s. Dura ate a resolucao do proximo turno:
  se nao houver novo impacto fisico, a camera volta e os sprites
  retornam ao idle.
- A largura da pose compensa a proporcao de cada personagem para a
  altura em cena ser identica a do idle.
- Verificado em partida real: REPIQUE (ambos acertaram) deixou os
  dois na pose com zoom ativo por toda a decisao; no turno seguinte
  sem dano fisico, camera e poses limparam sozinhas.
