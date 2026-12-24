// js/sprites.js — v2: sprites simples em SVG, gerados por codigo.
// Um corpo base para todos; cada personagem muda paleta, cabelo e detalhes.
// Os estados visuais (cambaleando, atordoado, lancado, carregando...) sao
// classes CSS aplicadas pelo main.js conforme o estado da batalha.

const PALETAS = {
    goku:    { pele: "#f2c49b", cabelo: "#1b1b1b", roupa: "#f58220", roupa2: "#2456c8", faixa: "#2456c8", bota: "#2456c8", detalhe: null },
    vegeta:  { pele: "#f2c49b", cabelo: "#1b1b1b", roupa: "#2456c8", roupa2: "#f5f5f5", faixa: "#e8b93c", bota: "#f5f5f5", detalhe: "armadura" },
    piccolo: { pele: "#79c14f", cabelo: "#f5f5f5", roupa: "#6a3fb5", roupa2: "#6a3fb5", faixa: "#3f7fd1", bota: "#7a4a21", detalhe: "antenas" },
    freeza:  { pele: "#e8e4f2", cabelo: "#7a4fa3", roupa: "#e8e4f2", roupa2: "#7a4fa3", faixa: "#7a4fa3", bota: "#7a4fa3", detalhe: "cauda" },
    gohan:   { pele: "#f2c49b", cabelo: "#1b1b1b", roupa: "#6a3fb5", roupa2: "#6a3fb5", faixa: "#c0392b", bota: "#7a4a21", detalhe: null },
    trunks:  { pele: "#f2c49b", cabelo: "#b9a7e6", roupa: "#2c3e70", roupa2: "#f5f5f5", faixa: "#c0392b", bota: "#5b2a86", detalhe: "espada" },
    cell:    { pele: "#5b8c3e", cabelo: "#23202b", roupa: "#2f2438", roupa2: "#5b2a86", faixa: "#5b2a86", bota: "#23202b", detalhe: "asas" },
    buu:     { pele: "#f2a0c4", cabelo: "#f2a0c4", roupa: "#5b2a86", roupa2: "#f5f5f5", faixa: "#e8b93c", bota: "#5b2a86", detalhe: "antena" }
};

function cabeloSVG(id, cor) {
    if (id === "goku") return `<polygon points="38,34 30,8 44,22 48,2 56,20 66,4 68,24 80,12 76,36 66,26 54,30 44,28" fill="${cor}"/>`;
    if (id === "vegeta") return `<polygon points="40,32 44,4 54,18 60,0 66,18 74,6 76,34 64,24 52,26 44,26" fill="${cor}"/>`;
    if (id === "piccolo") return `<path d="M36 30 Q60 6 84 30 L84 22 Q60 -2 36 22 Z" fill="#f5f5f5"/><circle cx="60" cy="14" r="5" fill="#e05575"/><path d="M48 22 q-4 -12 -8 -14 M72 22 q4 -12 8 -14" stroke="#79c14f" stroke-width="3" fill="none"/>`;
    if (id === "freeza") return `<ellipse cx="60" cy="24" rx="17" ry="13" fill="#7a4fa3" opacity="0.85"/>`;
    if (id === "gohan") return `<polygon points="40,32 38,10 48,20 54,4 62,18 72,6 74,30 64,22 50,26 44,26" fill="${cor}"/>`;
    if (id === "trunks") return `<path d="M40 34 Q42 12 60 12 Q78 12 80 34 L70 30 Q70 20 61 18 L61 30 L58 30 L58 18 Q50 20 50 30 Z" fill="${cor}"/>`;
    if (id === "cell") return `<path d="M42 30 L34 4 L52 20 L60 2 L68 20 L86 4 L78 30 Q60 20 42 30 Z" fill="${cor}"/><ellipse cx="60" cy="30" rx="16" ry="7" fill="${cor}"/>`;
    if (id === "buu") return `<path d="M60 24 Q66 6 82 8 Q70 14 66 26 Z" fill="${cor}"/>`;
    return "";
}

// v3.7+: personagens com sprite em imagem (pixel art). O mapa guarda a
// LARGURA do quadro (altura padrao 288) de cada folha idle de 6 frames.
const SPRITES_IMAGEM = {"goku": 168, "vegeta": 141, "piccolo": 247, "gohan": 157, "trunks": 173, "cell": 166, "freeza": 194, "buu": 158};

// Largura do quadro da pose de impacto de cada personagem (altura 288).
const SPRITES_HIT = { goku: 171, vegeta: 180, piccolo: 240, gohan: 165, trunks: 163, cell: 160, freeza: 219, buu: 151 };

// v3.18: pose classica de carregar Ki de cada personagem (largura @288)
// e a cor da aura de cada um.
const SPRITES_CARGA = { goku: 196, vegeta: 182, piccolo: 371, gohan: 177, trunks: 173, cell: 236, freeza: 252, buu: 144 };
const AURA_COR = { goku: "#8fd4ff", vegeta: "#8fd4ff", gohan: "#8fd4ff", trunks: "#8fd4ff", piccolo: "#c9a7ff", cell: "#a4ff9e", freeza: "#e3a7ff", buu: "#ffb3e2" };

function raiosHTML() {
    // v3.19: 4 raios por aura (8 na cena) quando OS DOIS carregam
    // juntos — eletricidade estourando em volta dos dois corpos.
    const posicoes = [
        { left: "-6%", top: "-30%", dur: "0.34s", delay: "0s" },
        { left: "82%", top: "-38%", dur: "0.42s", delay: "-0.15s" },
        { left: "-14%", top: "18%", dur: "0.29s", delay: "-0.22s" },
        { left: "92%", top: "10%", dur: "0.38s", delay: "-0.07s" }
    ];
    return posicoes.map(p => `<svg class="raio" style="left:${p.left};top:${p.top};animation-duration:${p.dur};animation-delay:${p.delay}" viewBox="0 0 20 44"><polyline points="13,1 5,19 10,19 3,43" fill="none" stroke="#7ce8ff" stroke-width="3.4" stroke-linejoin="round"/><polyline points="13,1 5,19 10,19 3,43" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/></svg>`).join("");
}

function auraHTML(id, dissipando, comRaios = false) {
    const cor = AURA_COR[id] || "#8fd4ff";
    const fagulhas = [8, 26, 44, 60, 76, 90].map((l, i) =>
        `<span class="fagulha" style="left:${l}%;animation-delay:${(i * 0.17).toFixed(2)}s;animation-duration:${(0.9 + (i % 3) * 0.22).toFixed(2)}s"></span>`).join("");
    // v3.18c: linguas de chama INDIVIDUAIS, com vaos entre elas (na
    // referencia do FighterZ a aura e feita de espigas separadas
    // subindo, nao um bloco solido). Cada lingua tem altura, inclinacao
    // e ritmo proprios; o nucleo central e branco quente.
    const linguas = [
        [4, 58, -7, "c2", 0.5], [14, 78, -4, "c1", 0.7], [24, 96, -2, "c2", 0.55],
        [36, 108, 0, "c1", 0.8], [48, 116, 0, "c3", 0.6], [60, 106, 1, "c1", 0.8],
        [71, 94, 3, "c2", 0.55], [82, 76, 5, "c1", 0.7], [91, 56, 8, "c2", 0.5]
    ].map(([x, h, incl, cls, op], i) => {
        const w = 9, base = 120, meio = x + w / 2;
        return `<path class="chama ${cls}" fill="${cls === "c3" ? "#ffffff" : cor}" opacity="${op}" style="animation-delay:${(-i * 0.13).toFixed(2)}s" d="M${x} ${base} Q ${x + 1} ${base - h * 0.55} ${meio + incl} ${base - h} Q ${x + w - 1} ${base - h * 0.55} ${x + w} ${base} Z"/>`;
    }).join("");
    return `<div class="aura-ki${dissipando ? " dissipando" : ""}" style="--aura:${cor}">
        <svg viewBox="0 0 100 120" preserveAspectRatio="none">${linguas}</svg>${fagulhas}${comRaios ? raiosHTML() : ""}</div>`;
}

export function spriteHTML(id, { transformado = false, ferido = false, atingido = false, carregando = false, dissipando = false, cargaDupla = false } = {}) {
    if (SPRITES_IMAGEM[id]) {
        const extras = `${transformado ? " ssj" : ""}${ferido ? " ferido" : ""}`;
        const auraSaindo = dissipando ? auraHTML(id, true) : "";
        if (carregando && SPRITES_CARGA[id]) {
            // v3.18: pose classica de carga + aura viva em volta do corpo.
            const pct = Math.round(SPRITES_CARGA[id] / SPRITES_IMAGEM[id] * 100);
            return `<div class="sprite-img ${id}${extras}" style="--aura:${AURA_COR[id] || "#8fd4ff"}">${auraHTML(id, false, cargaDupla)}<img class="carga-img" style="width: ${pct}%" src="img/sprite-${id}-carga.png" alt=""></div>`;
        }
        if (atingido && SPRITES_HIT[id]) {
            // v3.13: a pose de impacto SUBSTITUI o sprite (sem overlay) e
            // fica ate o proximo turno. A largura compensa a proporcao da
            // pose para a ALTURA em cena ser a mesma do idle.
            const pct = Math.round(SPRITES_HIT[id] / SPRITES_IMAGEM[id] * 100);
            return `<div class="sprite-img ${id}${extras}">${auraSaindo}<img class="hit-solo" style="width: ${pct}%" src="img/sprite-${id}-hit.png" alt=""></div>`;
        }
        return `<div class="sprite-img ${id}${extras}">${auraSaindo}<div class="sprite-sheet" style="aspect-ratio: ${SPRITES_IMAGEM[id]} / 288"><img class="sheet-img" data-frames="6" src="img/sprite-${id}-idle-6f.png" alt=""></div></div>`;
    }
    const p = PALETAS[id] || PALETAS.goku;
    const cabelo = transformado && (id === "goku" || id === "vegeta") ? "#ffd83d" : p.cabelo;
    const olho = ferido ? "M46 44 l8 3 M74 44 l-8 3" : "";
    return `
<svg class="sprite-svg" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" aria-label="${id}">
  ${p.detalhe === "cauda" ? '<path d="M84 108 q26 10 18 30 q-3 8 -10 6 q8 -16 -8 -24 Z" fill="#e8e4f2"/>' : ""}
  ${p.detalhe === "asas" ? '<path d="M38 62 Q6 44 10 84 Q24 76 36 84 Z" fill="#23202b" opacity="0.9"/><path d="M82 62 Q114 44 110 84 Q96 76 84 84 Z" fill="#23202b" opacity="0.9"/>' : ""}
  <polygon points="46,96 38,138 52,138 58,104" fill="${p.roupa}"/>
  <polygon points="74,96 82,138 68,138 62,104" fill="${p.roupa}"/>
  <rect x="34" y="132" width="20" height="8" rx="3" fill="${p.bota}"/>
  <rect x="66" y="132" width="20" height="8" rx="3" fill="${p.bota}"/>
  <rect x="40" y="58" width="40" height="42" rx="8" fill="${p.roupa}"/>
  <rect x="40" y="80" width="40" height="7" fill="${p.faixa}"/>
  ${p.detalhe === "armadura" ? '<path d="M40 58 h40 v16 q-20 10 -40 0 Z" fill="#f5f5f5" stroke="#e8b93c" stroke-width="2"/>' : ""}
  ${id === "piccolo" ? '<rect x="40" y="58" width="40" height="10" fill="#e88ca0" opacity="0.8"/>' : ""}
  ${id === "trunks" ? '<path d="M42 60 L78 96 L72 102 L38 66 Z" fill="#8a5a2b"/><rect x="76" y="50" width="6" height="14" rx="2" transform="rotate(24 79 57)" fill="#c0c0c0"/>' : ""}
  ${id === "cell" ? '<rect x="52" y="58" width="16" height="42" fill="#5b2a86" opacity="0.85"/>' : ""}
  ${id === "buu" ? '<rect x="40" y="58" width="40" height="12" fill="#2b2b2b"/>' : ""}
  <polygon points="40,64 22,84 30,90 44,76" fill="${p.pele}"/>
  <polygon points="80,64 98,84 90,90 76,76" fill="${p.pele}"/>
  <circle cx="26" cy="88" r="6" fill="${p.pele}"/>
  <circle cx="94" cy="88" r="6" fill="${p.pele}"/>
  ${id === "piccolo" ? '<polygon points="38,34 28,26 40,44 Z" fill="#79c14f"/><polygon points="82,34 92,26 80,44 Z" fill="#79c14f"/>' : ""}
  <circle cx="60" cy="40" r="17" fill="${p.pele}"/>
  ${cabeloSVG(id, cabelo)}
  <circle cx="53" cy="42" r="2.4" fill="#1b1b1b"/>
  <circle cx="67" cy="42" r="2.4" fill="#1b1b1b"/>
  ${olho ? `<path d="${olho}" stroke="#1b1b1b" stroke-width="1.6"/>` : ""}
  <path d="M54 52 q6 3 12 0" stroke="#1b1b1b" stroke-width="1.8" fill="none"/>
  ${ferido ? '<path d="M44 34 l7 5 M76 34 l-7 5" stroke="#c0392b" stroke-width="1.6"/>' : ""}
</svg>`;
}

// Classe visual a partir do estado logico do lutador
export function classeVisual(estado, { preparando = false, transformado = false } = {}) {
    if (preparando) return "visual-carregando";
    if (transformado) return "visual-ssj";
    switch (estado) {
        case "Cambaleando": case "CambaleandoDist": return "visual-cambaleando";
        case "Atordoado": return "visual-atordoado";
        case "Voando": case "AereoVoando": return "visual-lancado";
        case "Perseguicao": case "AereoPerseguicao": return "visual-perseguindo";
        case "SofrendoCombo": return "visual-cambaleando";
        case "FinalizarCombo": case "Ofensiva": case "OfensivaDist": return "visual-ofensiva";
        default: return "visual-idle";
    }
}

// Posicao no palco a partir do estado (x espelhado para o oponente no main)
export function posicaoPalco(estado) {
    const mapa = {
        "Neutro": [0, 0, 0], "Ofensiva": [26, 0, 0], "OfensivaDist": [10, 0, 0],
        "Cambaleando": [-14, 0, -7], "CambaleandoDist": [-30, 0, -5],
        "Distancia": [-64, 0, 0], "Perseguicao": [54, -14, 6], "Voando": [96, -34, 22],
        "Aereo": [0, -52, 0], "AereoSolo": [0, -52, 0], "SoloAereo": [0, 0, 0],
        "AereoPerseguicao": [54, -60, 6], "AereoVoando": [96, -70, 22],
        "Atordoado": [-8, 4, -4], "FinalizarCombo": [40, 0, 0], "SofrendoCombo": [-24, 0, -10]
    };
    const [x, y, r] = mapa[estado] || [0, 0, 0];
    return { x, y, r };
}

// Animacao das folhas de sprite via JS (v3.10): o deslocamento e calculado
// em pixels a partir da largura real do quadro — impossivel desalinhar,
// ao contrario das tecnicas de %/steps que quebraram nas v3.7-v3.9.
let _frameSprite = 0;
let _tickSprite = 0;
let _divisorImpacto = 1;

// v3.13: camera lenta do impacto — o idle anda 4x mais devagar.
export function setModoImpacto(ativo) { _divisorImpacto = ativo ? 4 : 1; }

export function iniciarAnimacaoSprites() {
    if (window.__animSprites) return;
    window.__animSprites = setInterval(() => {
        _tickSprite++;
        if (_tickSprite % _divisorImpacto !== 0) return;
        _frameSprite++;
        document.querySelectorAll('.sheet-img').forEach(img => {
            const total = parseInt(img.dataset.frames || '6', 10);
            const quadro = img.parentElement ? img.parentElement.clientWidth : 0;
            if (quadro > 0) img.style.transform = `translateX(${(-(_frameSprite % total)) * quadro}px)`;
        });
    }, 300);
}

// v3.17: meio-gap (distancia do centro ate cada lutador) conforme o PAR
// de estados. Quem manda e a leitura da cena: estados de Distancia
// separam de verdade; estados corpo a corpo aproximam de verdade.
// (Antes os offsets eram de 14-64px num palco de ~700px: o jogo dizia
// "colou no oponente" e o palco mostrava os dois nas pontas.)
const ESTADOS_LONGE = ["Distancia", "CambaleandoDist", "OfensivaDist"];
export function meioGapPar(estadoA, estadoB, larguraPalco) {
    if (ESTADOS_LONGE.includes(estadoA) || ESTADOS_LONGE.includes(estadoB)) {
        return Math.max(120, Math.round(larguraPalco * 0.31));
    }
    let metade = 80;
    if (estadoA === "Perseguicao" || estadoB === "Perseguicao") metade = 66;
    if (estadoA === "FinalizarCombo" || estadoB === "FinalizarCombo") metade = 62;
    if (estadoA === "Ofensiva" || estadoB === "Ofensiva") metade -= 16;
    if (estadoA === "Cambaleando" || estadoB === "Cambaleando") metade += 14;
    if (estadoA === "SofrendoCombo" || estadoB === "SofrendoCombo") metade -= 6;
    return metade;
}
