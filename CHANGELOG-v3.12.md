# Arena Tenkaichi — Changelog v3.12

## Pose de impacto para todos os personagens
- Os 8 personagens ganharam sprite de "levando um golpe comum":
  corpo e cabeca inclinados para tras, expressao de dor e o elemento
  solto (cabelo/capa/faixa/espada/rabo/tentaculo) fluindo para tras
  com o impacto — gerados a partir do standby aprovado de cada um.
- A pose aparece sempre que o personagem perde HP no turno (mesma
  deteccao do flash de dano que ja existia): entra como overlay sobre
  o idle com oscilacao amortecida (inclina -6°, volta +2,5°, -1,2°,
  assenta) em 0,75s e some sozinha, sem travar o fluxo do turno.
- No lado do oponente a pose espelha junto com o personagem.
- Verificado em partida real (bot): sequencia de capturas mostra o
  Goku atingido na pose de impacto e voltando ao idle; Buu intacto.
- Variacoes (golpe forte, Ki, quebra de guarda...) ficam para depois,
  como combinado.
