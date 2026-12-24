// js/data.js
// Fonte única de verdade para personagens, movimentos e regras (Baseado no GDD v1.0)

const movimentosPadrao = [
    { id: "seq_socos", nome: "Sequência de socos", familia: "Fisico", subTipo: "Verde", categoria: "Leve", dano: 8, ki: 0, efeito: null },
    { id: "chute_giratorio", nome: "Chute giratório", familia: "Fisico", subTipo: "Vermelho", categoria: "Media", dano: 12, ki: 0, efeito: null },
    { id: "golpe_cabeca", nome: "Golpe na cabeça", familia: "Fisico", subTipo: "Azul", categoria: "Media", dano: 12, ki: 0, efeito: "Atordoamento" },
    { id: "martelo", nome: "Martelo descendente", familia: "Fisico", subTipo: "Azul", categoria: "Forte", dano: 15, ki: 5, efeito: "LancaParede" },
    { id: "chute_ascendente", nome: "Chute ascendente", familia: "Fisico", subTipo: "Vermelho", categoria: "Forte", dano: 15, ki: 5, efeito: "LancaCeu" },
    { id: "rajada_ki", nome: "Rajada de Ki blast", familia: "Ki", subTipo: "Verde", categoria: "Leve", dano: 8, ki: 5, efeito: null },
    { id: "onda_ampla", nome: "Onda ampla", familia: "Ki", subTipo: "Vermelho", categoria: "Media", dano: 12, ki: 10, efeito: null },
    { id: "kamehameha", nome: "Kamehameha", familia: "Ki", subTipo: "Azul", categoria: "Especial", dano: 35, ki: 50, efeito: "Especial2Turnos" },
    { id: "guarda_alta", nome: "Guarda alta", familia: "Defesa", subTipo: "Azul", categoria: "Nula", dano: 0, ki: 0, efeito: null },
    { id: "bloqueio_pernas", nome: "Bloqueio de pernas", familia: "Defesa", subTipo: "Vermelho", categoria: "Nula", dano: 0, ki: 0, efeito: null },
    { id: "postura_fechada", nome: "Postura fechada", familia: "Defesa", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: null },
    { id: "genki_dama", nome: "Genki Dama", familia: "Ki", subTipo: "Verde", categoria: "Ultimate", dano: 40, ki: 0, efeito: "PrepararGenki" },
    { id: "carregar_ki", nome: "Carregar Ki", familia: "Neutro", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: "Carregar" },
    { id: "reversal", nome: "Reversal de desespero", familia: "Fisico", subTipo: "Vermelho", categoria: "Media", dano: 15, ki: 35, efeito: "Reversal" },
    { id: "esperar", nome: "Esperar/Recuar", familia: "Neutro", subTipo: "Neutro", categoria: "Nula", dano: 0, ki: 0, efeito: "Esperar" },
    { id: "teleporte_golpe", nome: "Teleporte + golpe", familia: "Fisico", subTipo: "Azul", categoria: "Media", dano: 10, ki: 25, efeito: "Teleporte" },
    { id: "deixar_recuperar", nome: "Deixar recuperar", familia: "Neutro", subTipo: "Neutro", categoria: "Nula", dano: 0, ki: 0, efeito: "DeixarRecuperar" },
    { id: "forcar_estab", nome: "Forçar estabilidade", familia: "Defesa", subTipo: "Verde", categoria: "Nula", dano: 0, ki: 0, efeito: "Estabilidade" },
    { id: "contra_furioso", nome: "Contra-furioso", familia: "Fisico", subTipo: "Vermelho", categoria: "Forte", dano: 20, ki: 40, efeito: "ContraFurioso" },
    { id: "fugir", nome: "Fugir", familia: "Defesa", subTipo: "Azul", categoria: "Nula", dano: 0, ki: 0, efeito: "Fugir" },
    { id: "explosao_aura", nome: "Explosão de aura", familia: "Ki", subTipo: "Vermelho", categoria: "Forte", dano: 8, ki: 40, efeito: "Aura" },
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
    { id: "death_beam", nome: "Death Beam", familia: "Ki", subTipo: "Vermelho", categoria: "Media", dano: 18, ki: 30, efeito: null }
];

// v2: cada personagem troca o especial generico pelo seu golpe-assinatura.
// Goku mantem Kamehameha/Super Kamehameha; os demais nao recebem o Super.
const IDS_ESPECIAIS = ["kamehameha", "super_kamehameha", "galick_ho", "makankosappo", "death_beam"];
function movesPara(assinaturaId) {
    const base = movimentosPadrao.filter(m => !IDS_ESPECIAIS.includes(m.id));
    if (!assinaturaId) {
        return [...base, ...movimentosPadrao.filter(m => m.id === "kamehameha" || m.id === "super_kamehameha")];
    }
    const sig = movimentosPadrao.find(m => m.id === assinaturaId);
    return sig ? [...base, sig] : base;
}

const IMG_GOKU_NORMAL = "https://z-cdn-media.chatglm.cn/files/845f2650-707e-4636-90a8-b09af79b0332.png?auth_key=1891319084-7c512ca0de3d439da5299c74330b33e6-0-ae16b4088e4f8fba6b4ce0ef72696ce2";
const IMG_GOKU_FERIDO = "https://z-cdn-media.chatglm.cn/files/3c8b118d-0231-4a9e-8f54-0f65677b270d.png?auth_key=1891319084-d9900afedcdb45578981dde41e15840a-0-f1e1f8c78ef82c16d33c62072cd8922b";
const IMG_GOKU_SSJ = "https://z-cdn-media.chatglm.cn/files/f5e93aeb-86e8-4e0e-a833-af835fd834a9.png?auth_key=1891319699-716c3984dd8348b6ab20458fe44ff97e-0-fe020c2fb98d19e199d401afc481291a";

export const PERSONAGENS = {
    goku: {
        id: "goku",
        nome: "Goku",
        passiva: "Zenkai: +20% de dano com HP < 30%",
        imgNormal: IMG_GOKU_NORMAL,
        imgFerido: IMG_GOKU_FERIDO,
        imgSSJ: IMG_GOKU_SSJ,
        movimentos: movesPara(null)
    },
    vegeta: {
        id: "vegeta",
        nome: "Vegeta",
        passiva: "Orgulho: ganha o dobro de Ki ao apanhar",
        imgNormal: IMG_GOKU_NORMAL, // Placeholder
        imgFerido: IMG_GOKU_FERIDO,
        movimentos: movesPara("galick_ho")
    },
    piccolo: {
        id: "piccolo",
        nome: "Piccolo",
        passiva: "Regeneração: +3 HP por rodada vencida",
        imgNormal: IMG_GOKU_NORMAL,
        imgFerido: IMG_GOKU_FERIDO,
        movimentos: movesPara("makankosappo")
    },
    freeza: {
        id: "freeza",
        nome: "Freeza",
        passiva: "Sobrevivência: aguenta 1 golpe fatal com 1 HP (1x por partida)",
        imgNormal: IMG_GOKU_NORMAL,
        imgFerido: IMG_GOKU_FERIDO,
        movimentos: movesPara("death_beam")
    }
};