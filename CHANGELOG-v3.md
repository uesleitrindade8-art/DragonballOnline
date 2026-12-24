# Arena Tenkaichi — Changelog v3.0

## Layout refeito (PC e celular)
- Tela de batalha reorganizada: barras, palco, narração, log e botões com tamanhos
  que NÃO encolhem mais. O log (caixa de texto que ficava cortada) tem altura fixa
  garantida e rolagem própria; o menu de ações ocupa o espaço restante com rolagem
  própria — os botões nunca somem.
- Palco com altura proporcional à tela (clamp), sprites e textos ajustados,
  regras extras para telas baixas (notebooks) e celular.
- Seleção de personagens em grade (comporta os 8 guerreiros).
- Medido em navegador real: 1366×768, 1280×720, 1920×1080 e 390×844 (celular) —
  log 100% visível e menu de ações entre 156px e 305px em todos.

## Bot inteligente com dificuldade
- Menu solo agora tem Fácil / Normal / Difícil (o Bot Passivo de treino continua).
- Fácil: aleatório, sem planejar especiais. Normal: heurística (gerencia Ki,
  defende cambaleando, não repete golpe à toa, prepara especial com cenário
  favorável). Difícil: heurística precisa + lê a família que você mais usou
  nas últimas jogadas e joga o contra dela.

## Balanceamento medido (simulação do motor, saldo médio por golpe)
- Onda ampla: Ki 10 → 15 (maior saldo entre os golpes comuns: +5,6).
- Explosão de aura: dano 8 → 6, Ki 40 → 30 (acertava quase sempre: saldo +7,6).
- Contra-furioso: Ki 40 → 30 (pior custo-benefício: só ~5 de dano médio).
- Reversal de desespero: Ki 35 → 25. Teleporte + golpe: Ki 25 → 20.

## Novos personagens (8 no total)
- Gohan — Masenko (especial de 2 turnos, 33) · Potencial Oculto: +15% dano com HP < 40%
- Trunks — Burning Attack (instantâneo, 22) · Lâmina: golpes Físicos +3 de dano
- Cell — Kamehameha · Regeneração Perfeita: +3 HP no turno sem sofrer dano
- Majin Buu — Explosão de Fúria (instantânea, 20) · Corpo Elástico: −20% de dano Físico recebido
- Sprites novos no mesmo estilo (Cell com asas e crista, Buu rosa com antena,
  Trunks de cabelo lilás e espada, Gohan de gi roxo). Assinaturas isoladas por
  personagem, conferidas automaticamente.

## Modo Arcade
- Botão no menu: 5 lutas seguidas (Fácil, Fácil, Normal, Normal, Difícil),
  oponentes sorteados sem repetir o seu personagem.
- Entre as lutas, recupera só +30 HP. Tela de vitória mostra o próximo oponente;
  ao vencer as 5: "CAMPEÃO DO ARCADE!".

## Manual "Como Jogar" expandido
- Novas seções: estados da luta, golpe-assinatura de cada guerreiro,
  clash/transformação e como funciona o Arcade.

## Testes
- Sintaxe de todos os JS; simulação do motor: 5.964 combinações golpe×estado
  com os 8 personagens, zero erros; layout medido em 4 tamanhos de tela;
  partida real contra o bot no navegador (Arcade, Gohan) por 3 turnos, sem erros.
- Ficou para depois (alinhamento): poses de ação dos sprites (item 5) e
  projéteis animados no palco (item 7).
