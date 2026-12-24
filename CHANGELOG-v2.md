# Arena Tenkaichi — v2.0

Base: projeto original de Ueslei e amigos (arenatenkaichi.netlify.app).
A ideia original foi preservada: turnos simultâneos, famílias/cores, distância e
altitude mudando os golpes, Ki, hesitação, cambaleio e lançamentos.

## Correções de código
- Golpes `finalizar_fisico`, `finalizar_ki` e `finalizar_super` criados no `data.js`
  (eram referenciados pelos estados FinalizarCombo/SofrendoCombo e não existiam).
- ID `forcor_estab` corrigido para `forcar_estab` (ações do estado Voando nunca apareciam).
- Dano do especial não é mais fixo em 28 no `main.js`: o disparo carrega nome, dano e
  propriedades do golpe escolhido no `data.js` (Kamehameha 35, Super 45, Galick Ho 35,
  Makankosappo 32 perfurante).
- Tabela de golpes por estado unificada (`MOVIMENTOS_POR_ESTADO`): jogador e bot usam
  a mesma fonte, sem risco de divergirem.
- Clash de feixes usa o dano real do especial de cada um, não mais base fixa 28.

## Balanceamento (aprovado)
- Ki inicial: 100 -> 30. Carregar Ki, defender e apanhar voltam a ter valor econômico.
- Golpes-assinatura: Goku = Kamehameha/Super Kamehameha; Vegeta = Galick Ho;
  Piccolo = Makankosappo (contra defesa causa 50% em vez de 20%, por ser perfurante);
  Freeza = Death Beam (instantâneo, 18 de dano, 30 de Ki, sem preparo).

## Online
- Revanche agora é combinada: os dois precisam aceitar (campo `revanche` na sala);
  antes o REMATCH reiniciava só a tela de quem clicava e dessincronizava a partida.
- Se a sala é encerrada no meio da batalha, o outro jogador é avisado e volta ao menu.

## Visual e som
- Novo palco de batalha: os lutadores se posicionam conforme o estado real
  (corpo a corpo, distância, aéreo, perseguição, lançado para longe, cambaleando,
  atordoado com estrelas, carregando Ki com aura, SSJ com aura dourada).
- Sprites simples em SVG gerados por código (`js/sprites.js`), um por personagem
  (Goku, Vegeta, Piccolo, Freeza), com versão ferida (HP < 50) e SSJ (Goku/Vegeta).
- Botões de ação mostram também o dano do golpe.
- Sons sintetizados via WebAudio (`js/audio.js`): dano, explosão, carregar Ki,
  com botão de ligar/desligar na tela de batalha. Nenhum arquivo externo.

## Testes feitos
- Sintaxe de todos os arquivos JS conferida.
- Simulação do motor: 102.105 combinações de golpes x estados resolvidas sem
  nenhum erro e sem dano inválido; IDs da tabela de estados conferidos contra
  os dados (nenhum faltando); assinaturas conferidas por personagem.

## Como rodar
Abrir `index.html` num servidor estático (ex.: Netlify, ou `python -m http.server`
na pasta) — os scripts são módulos ES e o online usa o Firebase do projeto original.
