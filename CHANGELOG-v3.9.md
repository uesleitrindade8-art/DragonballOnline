# Arena Tenkaichi — Changelog v3.9

## Idle do Goku refeito para ficar fluido
- Problema: folhas geradas por IA redesenham o personagem a cada frame
  (proporcao, cabelo e pose mudam um pouco), e isso vira uma "travadinha"
  no meio do loop por mais que os frames sejam normalizados.
- Solucao definitiva: os 6 frames do idle agora sao derivados do PROPRIO
  sprite aprovado, por squash & stretch (respiracao): pe ancorado e a
  altura varia em onda suave (100% -> 99,2% -> 97,8% -> 99,2% -> 100%
  -> 100,7%). Zero redesenho entre frames = loop perfeitamente fluido.
- Loop de 6 frames a 300ms (1,8s o ciclo).
- REGRA PERMANENTE para todos os sprites futuros: folha gerada serve
  para POSES diferentes; animacao continua (idle/respiracao) se faz por
  transformacao do sprite aprovado, nunca por frames redesenhados.
