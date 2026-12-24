# Arena Tenkaichi — Changelog v3.10

## Animacao do sprite refeita via JS (fim do fatiamento)
- O video do Ueslei mostrou o Goku FATIADO no site: so uma fatia
  vertical dele aparecia, mudando a cada instante. Causa: a imagem da
  folha e o CSS foram trocados nas v3.7-v3.9 SEMPRE com o mesmo nome de
  arquivo (sprite-goku-idle.png) — o navegador/CDN entregou a folha
  antiga (4 frames) com o CSS novo (6 frames), e cada passo da animacao
  caia no meio de dois frames.
- Correcao estrutural:
  * A folha agora tem nome versionado: sprite-goku-idle-6f.png.
  * A animacao NAO e mais CSS (%/steps): um driver em JS desloca a
    folha em PIXELS, medindo a largura real do quadro na tela a cada
    tick (300ms). Com os arquivos combinando, o desalinhamento e
    impossivel por construcao.
  * Verificado localmente com 4 capturas em sequencia: Goku inteiro e
    enquadrado em todos os frames.
- REGRA PERMANENTE: asset de sprite nunca reutiliza o mesmo nome de
  arquivo entre versoes (sempre sufixo novo), e animacao de folha se
  dirige por JS em pixels, nao por % de CSS.
