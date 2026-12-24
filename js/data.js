// js/data.js
// Fonte única de verdade para personagens, movimentos e regras (Baseado no GDD v1.0)

const movimentosPadrao = [
    { id: "seq_socos", nome: "Sequência de socos", familia: "Fisico", subTipo: "Verde", categoria: "Leve", dano: 8, ki: 0, efeito: null },
    { id: "chute_giratorio", nome: "Chute giratório", familia: "Fisico", subTipo: "Vermelho", categoria: "Media", dano: 12, ki: 0, efeito: null },
    { id: "golpe_cabeca", nome: "Golpe na cabeça", familia: "Fisico", subTipo: "Azul", categoria: "Media", dano: 12, ki: 0, efeito: "Atordoamento" },
    { id: "martelo", nome: "Martelo descendente", familia: "Fisico", subTipo: "Azul", categoria: "Forte", dano: 15, ki: 5, efeito: "LancaParede" },
    { id: "chute_ascendente", nome: "Chute ascendente", familia: "Fisico", subTipo: "Vermelho", categoria: "Forte", dano: 15, ki: 5, efeito: "LancaCeu" },
    { id: "rajada_ki", nome: "Rajada de Ki blast", familia: "Ki", subTipo: "Verde", categoria: "Leve", dano: 8, ki: 5, efeito: null },
    { id: "onda_ampla", nome: "Onda ampla", familia: "Ki", subTipo: "Vermelho", categoria: "Media", dano: 12, ki: 15, efeito: null },
    { id: "kamehameha", nome: "Kamehameha", familia: "Ki", subTipo: "Azul", categoria: "Especial", dano: 35, ki: 50, efeito: "Especial2Turnos" },
    { id: "guarda_alta", nome: "Guarda alta", familia: "Defesa", subTipo: "Azul", categoria: "Nula", dano: 0, ki: 0, efeito: null },
    { id: "bloqueio_pernas", nome: "Bloqueio de pernas", familia: "Defesa", subTipo: "Vermelho", categoria: "Nula", dano: 0, ki: 0, efeito: null },
    { id: "postura_fechada", nome: "Postura fechada", familia: "Defesa", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: null },
    { id: "genki_dama", nome: "Genki Dama", familia: "Ki", subTipo: "Verde", categoria: "Ultimate", dano: 40, ki: 0, efeito: "PrepararGenki" },
    { id: "carregar_ki", nome: "Carregar Ki", familia: "Neutro", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: "Carregar" },
    { id: "reversal", nome: "Reversal de desespero", familia: "Fisico", subTipo: "Vermelho", categoria: "Media", dano: 15, ki: 25, efeito: "Reversal" },
    { id: "esperar", nome: "Esperar/Recuar", familia: "Neutro", subTipo: "Neutro", categoria: "Nula", dano: 0, ki: 0, efeito: "Esperar" },
    { id: "teleporte_golpe", nome: "Teleporte + golpe", familia: "Fisico", subTipo: "Azul", categoria: "Media", dano: 10, ki: 20, efeito: "Teleporte" },
    { id: "deixar_recuperar", nome: "Deixar recuperar", familia: "Neutro", subTipo: "Neutro", categoria: "Nula", dano: 0, ki: 0, efeito: "DeixarRecuperar" },
    { id: "forcar_estab", nome: "Forçar estabilidade", familia: "Defesa", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: "Estabilidade" },
    { id: "contra_furioso", nome: "Contra-furioso", familia: "Fisico", subTipo: "Vermelho", categoria: "Forte", dano: 20, ki: 30, efeito: "ContraFurioso" },
    { id: "fugir", nome: "Fugir", familia: "Defesa", subTipo: "Azul", categoria: "Nula", dano: 0, ki: 0, efeito: "Fugir" },
    { id: "explosao_aura", nome: "Explosão de aura", familia: "Ki", subTipo: "Vermelho", categoria: "Forte", dano: 6, ki: 30, efeito: "Aura" },
    { id: "zanzoken", nome: "Zanzoken", familia: "Defesa", subTipo: "Azul", categoria: "Nula", dano: 0, ki: 20, efeito: "Zanzoken" },
    { id: "sacudir_cabeca", nome: "Sacudir a cabeça", familia: "Neutro", subTipo: "Neutro", categoria: "Nula", dano: 0, ki: 0, efeito: "Sacudir" },
    { id: "aguentar_firme", nome: "Aguentar firme", familia: "Defesa", subTipo: "Neutro", categoria: "Nula", dano: 0, ki: 0, efeito: "Aguentar" },
    { id: "aproximar", nome: "Aproximar", familia: "Neutro", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: "Aproximar" },
    { id: "aproximar_vel", nome: "Aproximar em velocidade", familia: "Neutro", subTipo: "Vermelho", categoria: "Nula", dano: 0, ki: 10, efeito: "AproximarVel" },
    { id: "super_kamehameha", nome: "Super Kamehameha", familia: "Ki", subTipo: "Azul", categoria: "Especial", dano: 45, ki: 60, efeito: "Especial2Turnos" },
    { id: "subir_ceus", nome: "Subir aos Céus", familia: "Neutro", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 5, efeito: "SubirCeus" },
    { id: "descer_ceus", nome: "Descer ao Solo", familia: "Neutro", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: "DescerCeus" },
    { id: "agarrao", nome: "Agarrão Brutal", familia: "Fisico", subTipo: "Verde", categoria: "Media", dano: 12, ki: 5, efeito: "Agarrao" },
    { id: "leitura_golpe", nome: "Leitura de Golpe", familia: "Neutro", subTipo: "Neutro", categoria: "Media", dano: 15, ki: 5, efeito: "LeituraGolpe" },
    { id: "finalizar_fisico", nome: "Finalização Física", familia: "Fisico", subTipo: "Verde", categoria: "Forte", dano: 20, ki: 0, efeito: null },
    { id: "finalizar_ki", nome: "Finalização de Ki", familia: "Ki", subTipo: "Azul", categoria: "Forte", dano: 20, ki: 10, efeito: null },
    { id: "finalizar_super", nome: "Finalização Super", familia: "Ki", subTipo: "Vermelho", categoria: "Especial", dano: 30, ki: 25, efeito: null },
    { id: "galick_ho", nome: "Galick Ho", familia: "Ki", subTipo: "Vermelho", categoria: "Especial", dano: 35, ki: 50, efeito: "Especial2Turnos" },
    { id: "makankosappo", nome: "Makankosappo", familia: "Ki", subTipo: "Azul", categoria: "Especial", dano: 32, ki: 45, efeito: "Especial2Turnos", perfurante: true },
    { id: "death_beam", nome: "Death Beam", familia: "Ki", subTipo: "Vermelho", categoria: "Media", dano: 18, ki: 30, efeito: null },
    { id: "masenko", nome: "Masenko", familia: "Ki", subTipo: "Azul", categoria: "Especial", dano: 33, ki: 45, efeito: "Especial2Turnos" },
    { id: "burning_attack", nome: "Burning Attack", familia: "Ki", subTipo: "Vermelho", categoria: "Media", dano: 22, ki: 35, efeito: null },
    { id: "explosao_buu", nome: "Explosão de Fúria", familia: "Ki", subTipo: "Vermelho", categoria: "Forte", dano: 20, ki: 35, efeito: "Aura" }
];

// v2: cada personagem troca o especial generico pelo seu golpe-assinatura.
// Goku mantem Kamehameha/Super Kamehameha; os demais nao recebem o Super.
const IDS_ESPECIAIS = ["kamehameha", "super_kamehameha", "galick_ho", "makankosappo", "death_beam", "masenko", "burning_attack", "explosao_buu"];
function movesPara(assinaturaId) {
    const base = movimentosPadrao.filter(m => !IDS_ESPECIAIS.includes(m.id));
    if (!assinaturaId) {
        return [...base, ...movimentosPadrao.filter(m => m.id === "kamehameha" || m.id === "super_kamehameha")];
    }
    const sig = movimentosPadrao.find(m => m.id === assinaturaId);
    return sig ? [...base, sig] : base;
}

// v3.2: retratos locais gerados no estilo do anime (pasta img/).
// Variacoes de estado (ferido/SSJ) virao depois; por ora o mesmo retrato.
const imgPerfil = id => `img/perfil-${id}.png`;

export const PERSONAGENS = {
    goku: {
        id: "goku",
        nome: "Goku",
        passiva: "Zenkai: +20% de dano com HP < 30%",
        imgNormal: imgPerfil("goku"),
        imgFerido: imgPerfil("goku"),
        imgSSJ: imgPerfil("goku"),
        movimentos: movesPara(null)
    },
    vegeta: {
        id: "vegeta",
        nome: "Vegeta",
        passiva: "Orgulho: ganha o dobro de Ki ao apanhar",
        imgNormal: imgPerfil("vegeta"), // Placeholder
        imgFerido: imgPerfil("vegeta"),
        movimentos: movesPara("galick_ho")
    },
    piccolo: {
        id: "piccolo",
        nome: "Piccolo",
        passiva: "Regeneração: +3 HP por rodada vencida",
        imgNormal: imgPerfil("piccolo"),
        imgFerido: imgPerfil("piccolo"),
        movimentos: movesPara("makankosappo")
    },
    freeza: {
        id: "freeza",
        nome: "Freeza",
        passiva: "Sobrevivência: aguenta 1 golpe fatal com 1 HP (1x por partida)",
        imgNormal: imgPerfil("freeza"),
        imgFerido: imgPerfil("freeza"),
        movimentos: movesPara("death_beam")
    },
    gohan: {
        id: "gohan",
        nome: "Gohan",
        passiva: "Potencial Oculto: +15% de dano com HP < 40%",
        imgNormal: imgPerfil("gohan"),
        imgFerido: imgPerfil("gohan"),
        movimentos: movesPara("masenko")
    },
    trunks: {
        id: "trunks",
        nome: "Trunks",
        passiva: "Lâmina: golpes Físicos causam +3 de dano",
        imgNormal: imgPerfil("trunks"),
        imgFerido: imgPerfil("trunks"),
        movimentos: movesPara("burning_attack")
    },
    cell: {
        id: "cell",
        nome: "Cell",
        passiva: "Regeneração Perfeita: +3 HP no turno em que não sofre dano",
        imgNormal: imgPerfil("cell"),
        imgFerido: imgPerfil("cell"),
        movimentos: movesPara("kamehameha")
    },
    buu: {
        id: "buu",
        nome: "Majin Buu",
        passiva: "Corpo Elástico: recebe -20% de dano de golpes Físicos",
        imgNormal: imgPerfil("buu"),
        imgFerido: imgPerfil("buu"),
        movimentos: movesPara("explosao_buu")
    }
};