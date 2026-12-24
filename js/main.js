// js/main.js
import { PERSONAGENS } from './data.js';
import { mostrarTela, renderizarPersonagens } from './ui.js';
import { resolverTurno, resolverClash } from './engine.js';
import { firebaseConfig } from './firebase-config.js';
import { spriteHTML, classeVisual, posicaoPalco, iniciarAnimacaoSprites, setModoImpacto, meioGapPar } from './sprites.js';

iniciarAnimacaoSprites();
import { tocarSom, alternarSom } from './audio.js';

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Estado local do jogo
let meuPersonagem = null;
let oponentePersonagem = null;
let estado = {
    meuHP: 100, meuKi: 30, meuStun: 0,
    oponenteHP: 100, oponenteKi: 30, oponStun: 0,
    meuEstado: "Neutro",
    oponenteEstado: "Neutro"
};

// Flags de Especial e Transformação
let meuPreparando = false;
let oponentePreparando = false;
let turnoAtual = 0;
let meuTransformado = false;
// v3.13: pose de impacto persistente (ate o proximo turno) e camera lenta
let poseImpactoJog = false;
let poseImpactoOpon = false;
let impactoFisicoAtivo = false;
// v3.18: pose de carga de Ki (persiste na decisao) e aura dissipando
let poseCargaJog = false;
let poseCargaOpon = false;
let dissipandoJog = false;
let dissipandoOpon = false;
let cameraTimer = null;

function definirCameraImpacto(ativo) {
    impactoFisicoAtivo = ativo;
    const palco = document.getElementById('palco');
    const fx = document.getElementById('efeito-impacto');
    if (!ativo) {
        clearTimeout(cameraTimer);
        if (palco) palco.classList.remove('camera-impacto', 'camera-rapida');
        setModoImpacto(false);
        if (fx) fx.classList.remove('ativo');
        return;
    }
    setModoImpacto(true);
    // as linhas sao um estouro breve: reiniciam a cada impacto
    if (fx) { fx.classList.remove('ativo'); void fx.offsetWidth; fx.classList.add('ativo'); }
    if (!palco) return;
    if (palco.classList.contains('camera-impacto')) {
        // v3.18: rebate — a cada novo acerto fisico a camera afasta
        // RAPIDO e aproxima de novo (impacto + camera lenta), nao
        // importa quem acertou quem.
        palco.classList.add('camera-rapida');
        palco.classList.remove('camera-impacto');
        clearTimeout(cameraTimer);
        cameraTimer = setTimeout(() => {
            palco.classList.remove('camera-rapida');
            if (impactoFisicoAtivo) palco.classList.add('camera-impacto');
        }, 140);
    } else {
        palco.classList.add('camera-impacto');
    }
}
let oponenteTransformado = false;
let jaTransformou = false;
let meuFreezaSurvived = false;
let oponenteFreezaSurvived = false;

// Flags Genki Dama (3 turnos)
let meuGenkiTurno = 0;
let oponenteGenkiTurno = 0;

// GDD 9: Timer e Histórico de Combos
let timerTurno = null;
let tempoRestante = 20;

// Arrays para rastrear os últimos movimentos bem-sucedidos
let comboJogador = []; // Rastreia o ID do movimento (Nerf)
let comboBot = [];
let comboFisicoJogador = []; // Rastreia golpes físicos diferentes (Buff)
let comboFisicoBot = [];
let comboFinalizarAtivoJogador = false;
let comboFinalizarAtivoBot = false;

// Stats Finais
let statTurnos = 0;
let statMaiorDano = 0;

// Variáveis Online e Modo Bot
let meuUid = null;
let codigoSalaAtual = null;
let unsubscribeSala = null;
let jaFuiParaSelecao = false;
let jaInicieiBatalha = false;
let jaResolviTurno = false;
let isModoBot = false;
let isBotPassivo = false;
let botDificuldade = 'normal'; // 'facil' | 'normal' | 'dificil'
let historicoJogador = []; // ultimas jogadas do jogador (familias) p/ o bot dificil ler
let ultimaJogadaBot = null;
let modoArcade = false;
let arcadeEtapa = 0;
let arcadeOponentes = [];
const ARCADE_DIFICULDADES = ['facil', 'facil', 'normal', 'normal', 'dificil'];

// Controle de Hesitação e Tensão Máxima
let hesitouVezesJogador = 0;
let tensaoMaximaAtiva = false;
const HESITAR = { nome: "Hesitação", familia: "Neutro", subTipo: "Neutro", dano: 0, ki: 0, efeito: "Hesitar", id: "hesitar" };

// Controle de Colisão de Auras
let carregarKiContagemJogador = 0;
let carregarKiContagemBot = 0;

// Controle de Quebra de Guarda e Rivalidade
let guardaQuebradaJogador = 0;
let guardaQuebradaBot = 0;
let rivalidadeContagem = 0;

// Controle de Imagens e Dano
let imgJogadorAtual = "";
let imgOponenteAtual = "";
let hpJogadorAnterior = 100;
let hpOponenteAnterior = 100;
let oponenteTransformadoAnterior = false;
let ativarAnimacaoSSJ = false;

// Movimentos especiais mockados
const PREPARAR_KAME = { nome: "Kamehameha (Preparo)", familia: "Neutro", subTipo: "Neutro", efeito: "Preparar" };
const IDS_ESPECIAL_PREPARO = ["kamehameha", "super_kamehameha", "galick_ho", "makankosappo"];
let meuEspecialPendente = { nome: "Kamehameha", dano: 35, perfurante: false };
let oponenteEspecialPendente = { nome: "Kamehameha", dano: 35, perfurante: false };
function montarDisparo(pend) {
    return { nome: pend.nome, familia: "Ki", subTipo: "Pedra", dano: pend.dano, perfurante: !!pend.perfurante, efeito: "Disparar" };
}
const PREPARAR_GENKI = { nome: "Genki Dama (Preparo)", familia: "Neutro", subTipo: "Neutro", efeito: "PrepararGenki" };
const DISPARAR_GENKI = { nome: "Genki Dama", familia: "Ki", subTipo: "Verde", dano: 40, ki: 50, efeito: "DispararGenki", id: "genki_dama" };
const TRANSFORMAR_SSJ = { nome: "Transformar SSJ", familia: "Neutro", subTipo: "Neutro", dano: 0, ki: 0, efeito: "Transformar", id: "transformar" };

const btnSom = document.getElementById('btn-som');
if (btnSom) btnSom.addEventListener('click', () => {
    const ativo = alternarSom();
    btnSom.innerText = ativo ? '🔊 Som: ligado' : '🔇 Som: desligado';
});

// --- AUTENTICAÇÃO E SALAS ONLINE ---
auth.signInAnonymously().catch((error) => console.error("Erro no Auth:", error));
auth.onAuthStateChanged((user) => {
    if (user) {
        meuUid = user.uid;
        document.getElementById('status-sala').innerText = "Conectado! Pronto para batalhar.";
    }
});

function gerarCodigoSala() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let codigo = "KAME-";
    for (let i = 0; i < 4; i++) {
        codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return codigo;
}

// --- LISTENERS DOS BOTÕES INICIAIS ---
function iniciarTreinoBot(dificuldade) {
    isModoBot = true;
    modoArcade = false;
    botDificuldade = dificuldade;
    isBotPassivo = document.getElementById('chk-bot-passivo').checked;
    renderizarPersonagens(PERSONAGENS);
    mostrarTela('tela-selecao');
}
document.getElementById('btn-bot-facil').addEventListener('click', () => iniciarTreinoBot('facil'));
document.getElementById('btn-bot-normal').addEventListener('click', () => iniciarTreinoBot('normal'));
document.getElementById('btn-bot-dificil').addEventListener('click', () => iniciarTreinoBot('dificil'));
document.getElementById('btn-arcade').addEventListener('click', () => {
    isModoBot = true;
    modoArcade = true;
    arcadeEtapa = 0;
    isBotPassivo = false;
    renderizarPersonagens(PERSONAGENS);
    mostrarTela('tela-selecao');
});

document.getElementById('btn-criar-sala').addEventListener('click', async () => {
    isModoBot = false;
    modoArcade = false;
    if (!meuUid) {
        document.getElementById('status-sala').innerText = "Conectando ao servidor... aguarde.";
        return;
    }

    codigoSalaAtual = gerarCodigoSala();
    document.getElementById('codigo-sala-display').innerText = codigoSalaAtual;
    document.getElementById('menu-botoes').style.display = 'none';
    document.getElementById('tela-aguardando').style.display = 'block';

    try {
        await db.collection('salas').doc(codigoSalaAtual).set({
            status: "aguardando",
            criadoEm: firebase.firestore.FieldValue.serverTimestamp(),
            jogadores: { [meuUid]: true }
        });
        escutarSala(codigoSalaAtual);
    } catch (e) {
        console.error("Erro ao criar sala:", e);
        alert("Erro ao criar sala.");
        document.getElementById('menu-botoes').style.display = 'flex';
        document.getElementById('tela-aguardando').style.display = 'none';
    }
});

document.getElementById('btn-cancelar-sala').addEventListener('click', async () => {
    if (unsubscribeSala) unsubscribeSala();
    if (codigoSalaAtual) {
        try { await db.collection('salas').doc(codigoSalaAtual).delete(); } catch(e) {}
    }
    codigoSalaAtual = null;
    jaFuiParaSelecao = false;
    jaInicieiBatalha = false;
    document.getElementById('menu-botoes').style.display = 'flex';
    document.getElementById('tela-aguardando').style.display = 'none';
});

document.getElementById('btn-entrar-sala').addEventListener('click', async () => {
    isModoBot = false;
    if (!meuUid) {
        document.getElementById('status-sala').innerText = "Conectando ao servidor... aguarde.";
        return;
    }

    codigoSalaAtual = document.getElementById('input-codigo-sala').value.toUpperCase();
    if (!codigoSalaAtual) return alert("Digite o código da sala.");

    try {
        const salaRef = db.collection('salas').doc(codigoSalaAtual);
        const salaDoc = await salaRef.get();

        if (!salaDoc.exists) return alert("Sala não encontrada. Verifique o código.");
        if (salaDoc.data().status !== "aguardando") return alert("Sala fechada ou cheia.");

        await salaRef.update({
            [`jogadores.${meuUid}`]: true,
            status: "selecao"
        });

        document.getElementById('status-sala').innerText = `Entrou na sala ${codigoSalaAtual}!`;
        escutarSala(codigoSalaAtual);
    } catch (e) {
        console.error("Erro ao entrar na sala:", e);
        alert("Erro ao entrar na sala. Veja o console (F12) para detalhes.");
    }
});

// Listener do Modal Como Jogar
document.getElementById('btn-como-jogar').addEventListener('click', () => {
    document.getElementById('modal-como-jogar').style.display = 'flex';
});
document.getElementById('btn-fechar-manual').addEventListener('click', () => {
    document.getElementById('modal-como-jogar').style.display = 'none';
});

function escutarSala(codigo) {
    if (unsubscribeSala) unsubscribeSala();
    unsubscribeSala = db.collection('salas').doc(codigo).onSnapshot((doc) => {
        if (!doc.exists) {
            if (jaInicieiBatalha && !isModoBot) {
                jaInicieiBatalha = false;
                alert("A sala foi encerrada (o oponente saiu). Voltando ao menu.");
                mostrarTela('tela-inicial');
            }
            return;
        }
        const data = doc.data();

        if (data.revanche && Object.keys(data.revanche).length === 2 && jaInicieiBatalha) {
            db.collection('salas').doc(codigo).set({ revanche: {}, escolhasTurno: {}, clashKi: {} }, { merge: true });
            jaResolviTurno = false;
            iniciarBatalhaLocal();
            return;
        }

        const numJogadores = data.jogadores ? Object.keys(data.jogadores).length : 0;

        if (data.status === "selecao" && numJogadores === 2 && !jaFuiParaSelecao) {
            jaFuiParaSelecao = true;
            renderizarPersonagens(PERSONAGENS);
            mostrarTela('tela-selecao');
        }

        if (data.personagens && Object.keys(data.personagens).length === 2 && meuPersonagem && !jaInicieiBatalha) {
            const uids = Object.keys(data.jogadores);
            const opUid = uids.find(uid => uid !== meuUid);
            oponentePersonagem = PERSONAGENS[data.personagens[opUid]];

            jaInicieiBatalha = true;
            iniciarBatalhaLocal();
        }

        if (data.escolhasTurno && Object.keys(data.escolhasTurno).length === 2 && meuPersonagem && !jaResolviTurno) {
            const uids = Object.keys(data.jogadores);
            const opUid = uids.find(uid => uid !== meuUid);
            const minhaEscolha = data.escolhasTurno[meuUid];
            const escolhaOponente = data.escolhasTurno[opUid];

            jaResolviTurno = true;
            resolverTurnoAtual(minhaEscolha.mov, minhaEscolha.custoKi, escolhaOponente.mov, escolhaOponente.custoKi);
        }

        if (data.clashKi && Object.keys(data.clashKi).length === 2 && meuPersonagem && !jaResolviTurno) {
            const uids = Object.keys(data.jogadores);
            const opUid = uids.find(uid => uid !== meuUid);
            const injectA = data.clashKi[meuUid];
            const injectB = data.clashKi[opUid];

            const resClash = resolverClash(meuEspecialPendente.dano, injectA, injectB);
            estado.meuKi = Math.max(0, estado.meuKi - injectA);
            estado.oponenteKi = Math.max(0, estado.oponenteKi - injectB);

            document.getElementById('area-gifs').innerHTML = '<span id="texto-narracao"></span>';
            jaResolviTurno = true;
            aplicarResultadoTurno(
                { nome: "Kamehameha", efeito: "Disparar", subTipo: "Pedra", familia: "Ki" },
                { nome: "Kamehameha", efeito: "Disparar", subTipo: "Pedra", familia: "Ki" },
                resClash
            );
            db.collection('salas').doc(codigoSalaAtual).set({ escolhasTurno: {}, clashKi: {} }, { merge: true });
        }
    });
}

document.getElementById('lista-personagens').addEventListener('click', async (evento) => {
    if (evento.target.classList.contains('btn-escolher')) {
        const idPersonagem = evento.target.dataset.id;
        meuPersonagem = PERSONAGENS[idPersonagem];

        if (isModoBot) {
            if (modoArcade) {
                const disp = Object.keys(PERSONAGENS).filter(k => k !== meuPersonagem.id);
                arcadeOponentes = disp.sort(() => Math.random() - 0.5).slice(0, 5);
                arcadeEtapa = 0;
                oponentePersonagem = PERSONAGENS[arcadeOponentes[0]];
                botDificuldade = ARCADE_DIFICULDADES[0];
                iniciarBatalhaLocal();
                adicionarLog(`🏆 MODO ARCADE — Luta 1/5 contra ${oponentePersonagem.nome} (${botDificuldade}). Vença as 5!`);
            } else {
                const keys = Object.keys(PERSONAGENS);
                const randomKey = keys[Math.floor(Math.random() * keys.length)];
                oponentePersonagem = PERSONAGENS[randomKey];
                iniciarBatalhaLocal();
            }
        } else {
            await db.collection('salas').doc(codigoSalaAtual).update({
                [`personagens.${meuUid}`]: idPersonagem
            });
            document.getElementById('tela-selecao').innerHTML = `<h2>Você escolheu ${meuPersonagem.nome}!</h2><p>Aguardando oponente...</p>`;
        }
    }
});

    const MOVIMENTOS_POR_ESTADO = {
        "Neutro": ["seq_socos", "chute_giratorio", "golpe_cabeca", "martelo", "chute_ascendente", "rajada_ki", "onda_ampla", "kamehameha", "guarda_alta", "bloqueio_pernas", "postura_fechada", "carregar_ki", "esperar", "zanzoken", "subir_ceus", "agarrao", "leitura_golpe"],
        "Ofensiva": ["seq_socos", "chute_giratorio", "golpe_cabeca", "martelo", "chute_ascendente", "rajada_ki", "onda_ampla", "kamehameha", "carregar_ki", "esperar", "agarrao", "leitura_golpe"],
        "Cambaleando": ["seq_socos", "chute_giratorio", "golpe_cabeca", "martelo", "chute_ascendente", "rajada_ki", "onda_ampla", "kamehameha", "guarda_alta", "bloqueio_pernas", "postura_fechada", "carregar_ki", "esperar", "reversal", "zanzoken", "leitura_golpe"],
        "Distancia": ["rajada_ki", "onda_ampla", "kamehameha", "genki_dama", "guarda_alta", "bloqueio_pernas", "postura_fechada", "carregar_ki", "aproximar", "aproximar_vel", "zanzoken", "subir_ceus"],
        "OfensivaDist": ["rajada_ki", "onda_ampla", "kamehameha", "carregar_ki", "esperar", "aproximar", "aproximar_vel"],
        "CambaleandoDist": ["rajada_ki", "onda_ampla", "guarda_alta", "bloqueio_pernas", "postura_fechada", "carregar_ki", "aproximar", "aproximar_vel", "reversal"],
        "Perseguicao": ["teleporte_golpe", "carregar_ki", "kamehameha", "deixar_recuperar"],
        "Voando": ["forcar_estab", "contra_furioso", "fugir", "explosao_aura"],
        "Atordoado": ["sacudir_cabeca", "aguentar_firme", "explosao_aura"],
        "FinalizarCombo": ["finalizar_fisico", "finalizar_ki", "finalizar_super"],
        "SofrendoCombo": [],
        "Aereo": ["seq_socos", "chute_giratorio", "golpe_cabeca", "martelo", "chute_ascendente", "rajada_ki", "onda_ampla", "kamehameha", "carregar_ki", "descer_ceus"],
        "AereoSolo": ["rajada_ki", "onda_ampla", "kamehameha", "guarda_alta", "bloqueio_pernas", "postura_fechada", "carregar_ki", "descer_ceus"],
        "SoloAereo": ["rajada_ki", "onda_ampla", "kamehameha", "guarda_alta", "bloqueio_pernas", "postura_fechada", "carregar_ki", "subir_ceus"],
        "AereoPerseguicao": ["teleporte_golpe", "carregar_ki", "kamehameha", "deixar_recuperar", "descer_ceus"],
        "AereoVoando": ["forcar_estab", "contra_furioso", "fugir", "explosao_aura", "descer_ceus"]
    };

// --- LÓGICA DE BATALHA ---
function iniciarBatalhaLocal() {
    poseImpactoJog = false;
    poseImpactoOpon = false;
    poseCargaJog = false;
    poseCargaOpon = false;
    dissipandoJog = false;
    dissipandoOpon = false;
    definirCameraImpacto(false);
    mostrarTela('tela-batalha');
    estado = {
        meuHP: 100, meuKi: 30, meuStun: 0,
        oponenteHP: 100, oponenteKi: 30, oponStun: 0,
        meuEstado: "Neutro",
        oponenteEstado: "Neutro"
    };
    meuPreparando = false;
    oponentePreparando = false;
    turnoAtual = 0;
    meuTransformado = false;
    oponenteTransformado = false;
    jaTransformou = false;
    meuFreezaSurvived = false;
    oponenteFreezaSurvived = false;
    meuGenkiTurno = 0;
    oponenteGenkiTurno = 0;
    comboJogador = [];
    comboBot = [];
    comboFisicoJogador = [];
    comboFisicoBot = [];
    comboFinalizarAtivoJogador = false;
    comboFinalizarAtivoBot = false;
    hesitouVezesJogador = 0;
    tensaoMaximaAtiva = false;
    carregarKiContagemJogador = 0;
    carregarKiContagemBot = 0;
    guardaQuebradaJogador = 0;
    guardaQuebradaBot = 0;
    rivalidadeContagem = 0;
    imgJogadorAtual = "";
    imgOponenteAtual = "";
    hpJogadorAnterior = 100;
    hpOponenteAnterior = 100;
    oponenteTransformadoAnterior = false;
    ativarAnimacaoSSJ = false;
    statTurnos = 0;
    statMaiorDano = 0;
    jaResolviTurno = false;
    historicoJogador = [];
    ultimaJogadaBot = null;

    document.getElementById('log-narracao').innerHTML = '<p>A luta vai começar!</p>';

    atualizarStatusUI();
    iniciarTurno();
}

function iniciarTurno() {
    if (estado.meuHP <= 0 || estado.oponenteHP <= 0) {
        fimDeJogo();
        return;
    }

    if (meuPreparando) {
        atualizarArena(`Você está disparando o ${meuEspecialPendente.nome}...`);
        document.getElementById('menu-acoes').innerHTML = '<p style="grid-column: span 2; text-align: center;">DISPARANDO!</p>';
        clearInterval(timerTurno);
        esconderRelogio();
        setTimeout(() => {
            if (isModoBot) {
                resolverTurnoAtual(montarDisparo(meuEspecialPendente), 0, null, null);
            } else {
                db.collection('salas').doc(codigoSalaAtual).update({
                    [`escolhasTurno.${meuUid}`]: { mov: montarDisparo(meuEspecialPendente), custoKi: 0 }
                });
            }
        }, 1500);
    } else if (meuGenkiTurno > 0) {
        let turno = meuGenkiTurno;
        if (turno === 3) {
            atualizarArena("A Genki Dama está pronta! Concentre 50 de Ki para arremessá-la!");
            const menu = document.getElementById('menu-acoes');
            menu.innerHTML = '';
            const btn = document.createElement('button');
            btn.className = 'btn-acao btn-cor-verde';
            btn.style.gridColumn = 'span 2';
            btn.innerHTML = conteudoBotaoGolpe("Lançar Genki Dama", 40, 50, 'energia');
            btn.onclick = () => escolherMovimento(DISPARAR_GENKI);

            if (estado.meuKi < 50) {
                btn.disabled = true;
                btn.style.opacity = 0.5;
                btn.style.cursor = 'not-allowed';
                btn.innerText = 'Ki insuficiente para arremessar...';
            }
            menu.appendChild(btn);
            iniciarTimer();
        } else {
            atualizarArena(`Você concentra energia para a Genki Dama... (${turno}/3)`);
            document.getElementById('menu-acoes').innerHTML = `<p style="grid-column: span 2; text-align: center;">CONCENTRANDO ENERGIA... (${turno}/3)</p>`;
            clearInterval(timerTurno);
            esconderRelogio();
            setTimeout(() => {
                if (isModoBot) {
                    resolverTurnoAtual(PREPARAR_GENKI, 0, null, null);
                } else {
                    db.collection('salas').doc(codigoSalaAtual).update({
                        [`escolhasTurno.${meuUid}`]: { mov: PREPARAR_GENKI, custoKi: 0 }
                    });
                }
            }, 1500);
        }
    } else {
        if (tensaoMaximaAtiva) {
            estado.meuKi = Math.max(0, estado.meuKi - 10);
            adicionarLog("TENSÃO MÁXIMA: -10 de Ki por hesitação!");
            tensaoMaximaAtiva = false;
            atualizarStatusUI();
        }

        let contexto = "Escolha sua ação.";
        if (estado.meuEstado === "AereoSolo") contexto = "Você está voando e o oponente está no chão! Use 'Descer ao Solo' para se aproximar.";
        else if (estado.meuEstado === "SoloAereo") contexto = "Você está no chão e o oponente está voando! Use 'Subir aos Céus' para se aproximar.";
        else if (estado.meuEstado === "Aereo") contexto = "Vocês dois estão voando no ar! Corpo a corpo nas nuvens!";
        else if (estado.meuEstado === "AereoPerseguicao") contexto = "Você persegue o oponente no ar! Ele está fugindo!";
        else if (estado.meuEstado === "AereoVoando") contexto = "Você foi lançado e está voando! O oponente te persegue!";
        else if (estado.meuEstado === "Distancia") contexto = "Vocês estão no solo, porém distantes um do outro!";
        else if (estado.meuEstado === "Neutro") contexto = "Vocês estão no solo, corpo a corpo!";
        else if (estado.meuEstado === "OfensivaDist") contexto = "Você acertou um golpe à distância! Continue a pressão!";
        else if (estado.meuEstado === "CambaleandoDist") contexto = "Você levou um golpe à distância! Reaja!";
        else if (estado.meuEstado === "Perseguicao") contexto = "Você persegue o oponente! Ele foi lançado!";
        else if (estado.meuEstado === "Voando") contexto = "Você foi lançado! O oponente te persegue!";

        if (estado.meuEstado === "FinalizarCombo") contexto = "VOCÊ ACHOU UMA BRECHA! O oponente não consegue reagir. FINALIZE O COMBO!";
        else if (estado.meuEstado === "SofrendoCombo") contexto = "VOCÊ FOI PEGO NUM COMBO! Apanhando e sem reação...";

        atualizarArena(contexto);

        if (estado.meuEstado === "FinalizarCombo") {
            renderizarBotoes();
            iniciarTimer();
        } else if (estado.meuEstado === "SofrendoCombo") {
            document.getElementById('menu-acoes').innerHTML = '<p style="grid-column: span 2; text-align: center; color: #e74c3c; font-weight: bold; font-size: 1.2rem;">APANHANDO...</p>';
            clearInterval(timerTurno);
            esconderRelogio();
            let dummyMov = { nome: "Apanhando", familia: "Neutro", subTipo: "Neutro", dano: 0, ki: 0, efeito: "ApanharCombo", id: "apanhar_combo" };
            setTimeout(() => {
                if (isModoBot) {
                    resolverTurnoAtual(dummyMov, 0, null, null);
                } else {
                    db.collection('salas').doc(codigoSalaAtual).update({
                        [`escolhasTurno.${meuUid}`]: { mov: dummyMov, custoKi: 0 }
                    });
                }
            }, 1500);
        } else {
            renderizarBotoes();
            verificarTransformacao();
            iniciarTimer();
        }
    }
}

function fimDeJogo() {
    clearInterval(timerTurno);
    esconderRelogio();
    document.getElementById('btn-revanche').innerText = 'REMATCH 🔁';
    const venceu = estado.oponenteHP <= 0;

    const logBatalha = document.getElementById('log-narracao').innerHTML;
    document.getElementById('log-completo-fim').innerHTML = logBatalha;

    const titulo = document.getElementById('titulo-fim');
    titulo.innerText = venceu ? "VITÓRIA!" : "DERROTA...";
    titulo.style.color = venceu ? "#2ecc71" : "#e74c3c";

    document.getElementById('resumo-arena').innerHTML = `
        <div class="stat-linha"><span>Turnos Jogados:</span> <span>${statTurnos}</span></div>
        <div class="stat-linha"><span>Maior Dano Causado:</span> <span>${statMaiorDano}</span></div>
        <div class="stat-linha"><span>Seu HP Final:</span> <span>${estado.meuHP}</span></div>
    `;

    mostrarTela('tela-fim-jogo');

    if (modoArcade) {
        const btnA = document.getElementById('btn-revanche');
        if (venceu && arcadeEtapa < 4) {
            titulo.innerText = `VITÓRIA! Luta ${arcadeEtapa + 1}/5 🏆`;
            const prox = PERSONAGENS[arcadeOponentes[arcadeEtapa + 1]];
            document.getElementById('resumo-arena').innerHTML += `
                <div class="stat-linha"><span>Próximo oponente:</span> <span>${prox.nome} (${ARCADE_DIFICULDADES[arcadeEtapa + 1]})</span></div>
                <div class="stat-linha"><span>Recuperação:</span> <span>+30 HP</span></div>`;
            btnA.innerText = 'PRÓXIMA LUTA ▶';
            btnA.onclick = () => {
                arcadeEtapa++;
                oponentePersonagem = PERSONAGENS[arcadeOponentes[arcadeEtapa]];
                botDificuldade = ARCADE_DIFICULDADES[arcadeEtapa];
                const hpGuardado = Math.min(100, estado.meuHP + 30);
                iniciarBatalhaLocal();
                estado.meuHP = hpGuardado;
                atualizarStatusUI();
                adicionarLog(`🏆 ARCADE — Luta ${arcadeEtapa + 1}/5 contra ${oponentePersonagem.nome} (${botDificuldade}). Você recuperou +30 HP.`);
            };
        } else {
            titulo.innerText = venceu ? "🏆 CAMPEÃO DO ARCADE!" : `FIM DO ARCADE — Luta ${arcadeEtapa + 1}/5`;
            titulo.style.color = venceu ? "#f1c40f" : "#e74c3c";
            btnA.innerText = 'JOGAR ARCADE DE NOVO 🔁';
            btnA.onclick = () => {
                const disp = Object.keys(PERSONAGENS).filter(k => k !== meuPersonagem.id);
                arcadeOponentes = disp.sort(() => Math.random() - 0.5).slice(0, 5);
                arcadeEtapa = 0;
                oponentePersonagem = PERSONAGENS[arcadeOponentes[0]];
                botDificuldade = ARCADE_DIFICULDADES[0];
                iniciarBatalhaLocal();
                adicionarLog(`🏆 MODO ARCADE — Luta 1/5 contra ${oponentePersonagem.nome} (${botDificuldade}).`);
            };
        }
        document.getElementById('btn-menu-inicial').onclick = () => { modoArcade = false; mostrarTela('tela-inicial'); };
        document.getElementById('btn-ver-log').onclick = () => { document.getElementById('modal-log').style.display = 'flex'; };
        document.getElementById('btn-fechar-log').onclick = () => { document.getElementById('modal-log').style.display = 'none'; };
        return;
    }

    document.getElementById('btn-revanche').onclick = async () => {
        if (isModoBot || !codigoSalaAtual) { iniciarBatalhaLocal(); return; }
        document.getElementById('btn-revanche').innerText = 'AGUARDANDO O OPONENTE ACEITAR...';
        await db.collection('salas').doc(codigoSalaAtual).set({ [`revanche.${meuUid}`]: true }, { merge: true });
    };
    document.getElementById('btn-menu-inicial').onclick = () => {
        mostrarTela('tela-inicial');
    };

    document.getElementById('btn-ver-log').onclick = () => {
        document.getElementById('modal-log').style.display = 'flex';
    };
    document.getElementById('btn-fechar-log').onclick = () => {
        document.getElementById('modal-log').style.display = 'none';
    };
}

// === RELOGIO DO TURNO (v3.1): fixo no centro do palco, nunca some na rolagem ===
const TIMER_TOTAL = 20;
const TIMER_CIRC = 2 * Math.PI * 27; // circunferencia do anel (r=27)

function atualizarRelogio() {
    const numero = document.getElementById('timer-numero');
    const anel = document.getElementById('timer-progresso');
    const relogio = document.getElementById('timer-relogio');
    if (!numero || !anel || !relogio) return;
    numero.innerText = tempoRestante;
    const fracao = Math.max(0, tempoRestante / TIMER_TOTAL);
    anel.style.strokeDashoffset = (TIMER_CIRC * (1 - fracao)).toFixed(1);
    relogio.classList.toggle('timer-urgente', tempoRestante <= 5);
}

function mostrarRelogio() {
    const relogio = document.getElementById('timer-relogio');
    if (relogio) relogio.style.display = 'flex';
    atualizarRelogio();
}

function esconderRelogio() {
    const relogio = document.getElementById('timer-relogio');
    if (relogio) relogio.style.display = 'none';
}

function iniciarTimer() {
    clearInterval(timerTurno);
    tempoRestante = TIMER_TOTAL;
    mostrarRelogio();

    timerTurno = setInterval(() => {
        tempoRestante--;
        atualizarRelogio();
        if (tempoRestante <= 0) {
            clearInterval(timerTurno);
            esconderRelogio();
            jogarAleatorio();
        }
    }, 1000);
}

function jogarAleatorio() {
    hesitouVezesJogador++;
    adicionarLog("Você hesitou demais! O tempo esgotou.");

    if (hesitouVezesJogador >= 2) {
        tensaoMaximaAtiva = true;
        adicionarLog("TENSÃO MÁXIMA! No próximo turno você perderá 10 de Ki.");
    }

    escolherMovimento(HESITAR);
}

function verificarTransformacao() {
    const btnTrans = document.getElementById('btn-transformar');
    if (btnTrans) btnTrans.remove();

    if (!jaTransformou && estado.meuKi === 100 && estado.meuHP < 50) {
        const menu = document.getElementById('menu-acoes');
        const btn = document.createElement('button');
        btn.id = 'btn-transformar';
        btn.className = 'btn-acao';
        btn.style.gridColumn = 'span 2';
        btn.style.background = '#f1c40f';
        btn.style.color = '#000';
        btn.innerHTML = conteudoBotaoGolpe("Transformar — Super Saiyajin", 0, null, 'carregar');
        btn.onclick = () => escolherMovimento(TRANSFORMAR_SSJ);
        menu.appendChild(btn);
    }
}

function atualizarStatusUI() {
    // v3.19: carga dupla = intensidade — a moldura (players + ambiente)
    // treme enquanto os dois estao carregando juntos.
    const moldura = document.querySelector('.palco-moldura');
    if (moldura) moldura.classList.toggle('carga-dupla', poseCargaJog && poseCargaOpon);
    let stunJogador = estado.meuStun > 0 ? ` 💫${estado.meuStun}` : '';
    let stunBot = estado.oponStun > 0 ? ` 💫${estado.oponStun}` : '';

    // Lógica Imagem Jogador
    let imgJogNormal = meuPersonagem.imgNormal;
    let imgJogFerido = meuPersonagem.imgFerido;
    let imgJogSSJ = meuPersonagem.imgSSJ;

    let novaImgJog = estado.meuHP < 50 ? imgJogFerido : imgJogNormal;
    if (meuTransformado && imgJogSSJ) novaImgJog = imgJogSSJ;

    let classeTrocaJog = "";
    let classeSSJ_Jog = "";
    if (ativarAnimacaoSSJ) {
        classeSSJ_Jog = "anim-ssj";
        ativarAnimacaoSSJ = false; // Reseta a flag
    }
    if (novaImgJog !== imgJogadorAtual) {
        if (classeSSJ_Jog === "") classeTrocaJog = "anim-troca"; // Não usa animação de troca normal se for SSJ
        imgJogadorAtual = novaImgJog;
    }
    let classeDanoJog = "";
    if (estado.meuHP < hpJogadorAnterior) {
        classeDanoJog = "anim-dano";
    }
    hpJogadorAnterior = estado.meuHP;

    // Lógica Imagem Oponente
    let imgOponNormal = oponentePersonagem.imgNormal;
    let imgOponFerido = oponentePersonagem.imgFerido;
    let imgOponSSJ = oponentePersonagem.imgSSJ;

    let novaImgOpon = estado.oponenteHP < 50 ? imgOponFerido : imgOponNormal;
    if (oponenteTransformado && imgOponSSJ) novaImgOpon = imgOponSSJ;

    let classeTrocaOpon = "";
    let classeSSJ_Opon = "";
    if (oponenteTransformado && !oponenteTransformadoAnterior) {
        classeSSJ_Opon = "anim-ssj";
    }
    oponenteTransformadoAnterior = oponenteTransformado;

    if (novaImgOpon !== imgOponenteAtual) {
        if (classeSSJ_Opon === "") classeTrocaOpon = "anim-troca";
        imgOponenteAtual = novaImgOpon;
    }
    let classeDanoOpon = "";
    if (estado.oponenteHP < hpOponenteAnterior) {
        classeDanoOpon = "anim-dano";
    }
    hpOponenteAnterior = estado.oponenteHP;

    const palcoJog = document.getElementById('palco-jogador');
    if (palcoJog) {
        const posJ = posicaoPalco(estado.meuEstado);
        palcoJog.style.transform = `translate(0px, ${posJ.y}px) rotate(${posJ.r}deg)`;
        palcoJog.innerHTML = `<div class="sprite-wrap ${classeVisual(estado.meuEstado, { preparando: meuPreparando, transformado: meuTransformado })} ${classeDanoJog}"><span class="sprite-nome">${meuPersonagem.nome}</span>${spriteHTML(meuPersonagem.id, { transformado: meuTransformado, ferido: estado.meuHP < 50, atingido: poseImpactoJog && !poseCargaJog, carregando: poseCargaJog, dissipando: dissipandoJog && !poseCargaJog, cargaDupla: poseCargaJog && poseCargaOpon })}</div>`;
    }
    document.getElementById('info-jogador').innerHTML = `
        <div class="avatar-wrapper"><img id="avatar-jog" class="avatar-lutador" src="${meuPersonagem.imgNormal}" alt="${meuPersonagem.nome}"></div>
        <div class="status-texto">
            <div class="nome-personagem">${meuPersonagem.nome} ${meuTransformado ? '✨(SSJ)' : ''} (Você) ${meuPreparando ? '⚡' : ''} [${estado.meuEstado}]${stunJogador}</div>
            <div class="barra-container"><div class="barra-titulo"><span>HP</span><span>${estado.meuHP}/100</span></div><div class="barra-fundo"><div class="barra-preenchimento barra-hp" style="width: ${estado.meuHP}%"></div></div></div>
            <div class="barra-container"><div class="barra-titulo"><span>Ki</span><span>${estado.meuKi}/100</span></div><div class="barra-fundo"><div class="barra-preenchimento barra-ki" style="width: ${estado.meuKi}%"></div></div></div>
        </div>
    `;
    const palcoOp = document.getElementById('palco-oponente');
    if (palcoOp) {
        const posO = posicaoPalco(estado.oponenteEstado);
        palcoOp.style.transform = `translate(0px, ${posO.y}px) rotate(${-posO.r}deg)`;
        palcoOp.innerHTML = `<div class="sprite-wrap sprite-flip ${classeVisual(estado.oponenteEstado, { preparando: oponentePreparando, transformado: oponenteTransformado })} ${classeDanoOpon}"><span class="sprite-nome">${oponentePersonagem.nome}</span>${spriteHTML(oponentePersonagem.id, { transformado: oponenteTransformado, ferido: estado.oponenteHP < 50, atingido: poseImpactoOpon && !poseCargaOpon, carregando: poseCargaOpon, dissipando: dissipandoOpon && !poseCargaOpon, cargaDupla: poseCargaJog && poseCargaOpon })}</div>`;
    }
    // v3.17: posicionamento horizontal pelo PAR de estados (a cena tem
    // que mostrar o que a narracao diz: aproximou = colou; distancia =
    // longe de verdade). O impacto fisico (abaixo) sobrescreve.
    {
        const palcoEl = document.getElementById('palco');
        const pj = document.getElementById('palco-jogador');
        const po = document.getElementById('palco-oponente');
        if (palcoEl && pj && po) {
            const w = palcoEl.clientWidth;
            const metade = meioGapPar(estado.meuEstado, estado.oponenteEstado, w);
            const centroJ = pj.offsetLeft + pj.offsetWidth / 2;
            const centroO = po.offsetLeft + po.offsetWidth / 2;
            const posJ = posicaoPalco(estado.meuEstado);
            const posO = posicaoPalco(estado.oponenteEstado);
            pj.style.transform = `translate(${Math.round(w / 2 - metade - centroJ)}px, ${posJ.y}px) rotate(${posJ.r}deg)`;
            po.style.transform = `translate(${Math.round(w / 2 + metade - centroO)}px, ${posO.y}px) rotate(${-posO.r}deg)`;
        }
    }
    // v3.14: no impacto fisico os dois estao corpo a corpo — o palco
    // ignora os offsets de estado e gruda os lutadores no centro,
    // que e onde a camera esta focada.
    if (impactoFisicoAtivo) {
        const palcoEl = document.getElementById('palco');
        const pj = document.getElementById('palco-jogador');
        const po = document.getElementById('palco-oponente');
        if (palcoEl && pj && po) {
            const w = palcoEl.clientWidth;
            const centroJ = pj.offsetLeft + pj.offsetWidth / 2;
            const centroO = po.offsetLeft + po.offsetWidth / 2;
            pj.style.transform = `translate(${Math.round(w / 2 - 42 - centroJ)}px, 0px)`;
            po.style.transform = `translate(${Math.round(w / 2 + 42 - centroO)}px, 0px)`;
        }
    }
    document.getElementById('info-oponente').innerHTML = `
        <div class="avatar-wrapper direita-avatar"><img id="avatar-opon" class="avatar-lutador" src="${oponentePersonagem.imgNormal}" alt="${oponentePersonagem.nome}"></div>
        <div class="status-texto">
            <div class="nome-personagem">${oponentePersonagem.nome} ${oponenteTransformado ? '✨(SSJ)' : ''} (Oponente) ${oponentePreparando ? '⚡' : ''} [${estado.oponenteEstado}]${stunBot}</div>
            <div class="barra-container"><div class="barra-titulo"><span>HP</span><span>${estado.oponenteHP}/100</span></div><div class="barra-fundo"><div class="barra-preenchimento barra-hp" style="width: ${estado.oponenteHP}%"></div></div></div>
            <div class="barra-container"><div class="barra-titulo"><span>Ki</span><span>${estado.oponenteKi}/100</span></div><div class="barra-fundo"><div class="barra-preenchimento barra-ki" style="width: ${estado.oponenteKi}%"></div></div></div>
        </div>
    `;
}

// === Botoes estilo jogo (v3.5): icones ilustrados por golpe (img/icones/) ===
const ICONE_POR_GOLPE = {
    seq_socos: 'soco', golpe_cabeca: 'soco', martelo: 'soco',
    chute_giratorio: 'chute', chute_ascendente: 'chute',
    agarrao: 'agarrao', leitura_golpe: 'agarrao',
    rajada_ki: 'energia', onda_ampla: 'energia', genki_dama: 'energia',
    kamehameha: 'feixe', super_kamehameha: 'feixe', galick_ho: 'feixe',
    makankosappo: 'feixe', death_beam: 'feixe', masenko: 'feixe', burning_attack: 'feixe',
    guarda_alta: 'defesa', bloqueio_pernas: 'defesa', postura_fechada: 'defesa',
    aguentar_firme: 'defesa', sacudir_cabeca: 'defesa',
    carregar_ki: 'carregar',
    zanzoken: 'velocidade', teleporte_golpe: 'velocidade', aproximar: 'velocidade', aproximar_vel: 'velocidade',
    subir_ceus: 'voo', descer_ceus: 'voo', fugir: 'voo', forcar_estab: 'voo',
    explosao_aura: 'explosao', explosao_buu: 'explosao', contra_furioso: 'explosao', reversal: 'explosao',
    esperar: 'espera', deixar_recuperar: 'espera',
    finalizar_fisico: 'finalizar', finalizar_ki: 'finalizar', finalizar_super: 'finalizar'
};
function iconeDoGolpe(mov) {
    if (!mov) return 'espera';
    if (mov.id && ICONE_POR_GOLPE[mov.id]) return ICONE_POR_GOLPE[mov.id];
    if (mov.efeito === 'Carregar') return 'carregar';
    if (mov.familia === 'Fisico') return 'soco';
    if (mov.familia === 'Ki') return 'energia';
    if (mov.familia === 'Defesa') return 'defesa';
    return 'espera';
}
function conteudoBotaoGolpe(nome, dano, ki, icone) {
    const chipDano = dano > 0 ? `<span class="stat-dano">💥 ${dano} DANO</span>` : '';
    const chipKi = (ki !== null && ki !== undefined) ? `<span class="stat-ki">💧 ${ki} KI</span>` : '';
    return `<span class="btn-icone"><img class="icone-img" src="img/icones/${icone}.png" alt=""></span><span class="btn-texto"><span class="btn-nome">${nome}</span><span class="btn-stats">${chipDano}${chipKi}</span></span>`;
}

function renderizarBotoes() {
    const menu = document.getElementById('menu-acoes');
    menu.innerHTML = '';

    const movimentosPorEstado = MOVIMENTOS_POR_ESTADO;

    const permitidos = movimentosPorEstado[estado.meuEstado] || [];
    const permitidosExp = permitidos.includes("kamehameha")
        ? [...permitidos, "galick_ho", "makankosappo", "death_beam", "super_kamehameha", "masenko", "burning_attack", "explosao_buu"] : permitidos;
    let movimentosDisponiveis = meuPersonagem.movimentos.filter(mov => permitidosExp.includes(mov.id));

    // Lógica do Super Kamehameha (Goku SSJ)
    if (meuTransformado && meuPersonagem.id === 'goku') {
        movimentosDisponiveis = movimentosDisponiveis.filter(m => m.id !== 'kamehameha');
        const superKame = meuPersonagem.movimentos.find(m => m.id === 'super_kamehameha');
        if (superKame) movimentosDisponiveis.push(superKame);
    }

    movimentosDisponiveis.forEach(mov => {
        const btn = document.createElement('button');
        btn.className = `btn-acao btn-cor-${mov.subTipo.toLowerCase()}`;
        btn.innerHTML = conteudoBotaoGolpe(mov.nome, mov.dano, mov.ki, iconeDoGolpe(mov));
        if (estado.meuKi < mov.ki) {
            btn.disabled = true;
            btn.style.opacity = 0.5;
            btn.style.cursor = 'not-allowed';
        }
        btn.onclick = () => escolherMovimento(mov);
        menu.appendChild(btn);
    });
}

function escolherMovimento(mov) {
    if (mov.efeito === "Carregar") tocarSom('carregar');
    clearInterval(timerTurno);
    esconderRelogio();
    document.querySelectorAll('.btn-acao').forEach(b => {
        b.disabled = true;
        b.style.opacity = '0.5';
        b.style.cursor = 'not-allowed';
    });
    let movA = mov;
    let custoKiA = mov.ki;

    if (IDS_ESPECIAL_PREPARO.includes(mov.id)) {
        meuEspecialPendente = { nome: mov.nome, dano: mov.dano, perfurante: !!mov.perfurante };
        movA = PREPARAR_KAME;
        meuPreparando = true;
    } else if (mov.id === "genki_dama") {
        movA = PREPARAR_GENKI;
        meuGenkiTurno = 1;
    }

    atualizarArena(`Você prepara: ${mov.nome}... Aguardando oponente.`);

    if (isModoBot) {
        setTimeout(() => resolverTurnoAtual(movA, custoKiA, null, null), 1000);
    } else {
        db.collection('salas').doc(codigoSalaAtual).update({
            [`escolhasTurno.${meuUid}`]: { mov: movA, custoKi: custoKiA }
        });
    }
}

// === BOT INTELIGENTE (v3) ===
// Facil: aleatorio sem especiais planejados. Normal: heuristica com ruido.
// Dificil: heuristica precisa + leitura da familia que o jogador mais usa.
function escolherJogadaBot(movsValidos) {
    const dif = botDificuldade;
    const estadoBot = estado.oponenteEstado;
    const kiBot = estado.oponenteKi;
    const aleatorio = arr => arr[Math.floor(Math.random() * arr.length)];
    const porId = id => movsValidos.find(m => m.id === id);

    if (estadoBot === "FinalizarCombo") {
        const m = (kiBot >= 25 && porId('finalizar_super')) || porId('finalizar_ki') || porId('finalizar_fisico');
        if (m) return m;
    }

    if (dif === 'facil') {
        const simples = movsValidos.filter(m => !IDS_ESPECIAL_PREPARO.includes(m.id) && m.id !== 'genki_dama');
        return aleatorio(simples.length ? simples : movsValidos);
    }

    let contraFamilia = null;
    if (dif === 'dificil' && historicoJogador.length >= 2) {
        const vence = { 'Ki': 'Defesa', 'Fisico': 'Ki', 'Defesa': 'Fisico' };
        const cont = {};
        historicoJogador.slice(-4).forEach(m => { cont[m.familia] = (cont[m.familia] || 0) + 1; });
        const fam = Object.entries(cont).sort((a, b) => b[1] - a[1])[0][0];
        contraFamilia = vence[fam] || null;
    }

    let melhor = null, melhorScore = -Infinity;
    for (const m of movsValidos) {
        let s = Math.random() * (dif === 'dificil' ? 2 : 7);
        if (ultimaJogadaBot && m.id === ultimaJogadaBot.id) s -= 14; // nao repetir: evita o nerf de 3x
        if (m.dano > 0) s += m.dano * 0.55;
        if (contraFamilia && m.familia === contraFamilia) s += 9;
        if (meuPreparando) { // jogador vai disparar especial: dano rapido ou defesa
            if (m.familia === 'Defesa') s += 8;
            if (m.dano >= 12) s += 6;
        }
        if (estadoBot === 'Cambaleando' || estadoBot === 'CambaleandoDist') {
            if (m.familia === 'Defesa') s += 7;
            if (m.id === 'reversal') s += 8;
        }
        if (estado.oponenteHP <= 30 && m.familia === 'Defesa') s += 4;
        if (m.efeito === 'Carregar') {
            if (kiBot < 30 && (estadoBot === 'Distancia' || estadoBot === 'Neutro')) s += 10;
            else if (kiBot >= 50) s -= 12;
            else s -= 2;
        }
        if (IDS_ESPECIAL_PREPARO.includes(m.id)) {
            if (kiBot >= m.ki && estado.meuHP <= 60) s += 16;
            else if (kiBot >= m.ki && dif === 'dificil') s += 9;
            else s -= 20;
        }
        if (m.id === 'genki_dama') s += (dif === 'dificil' && estado.meuHP > 50 && kiBot < 20) ? 7 : -14;
        if (m.id === 'death_beam' || m.id === 'burning_attack' || m.id === 'explosao_buu') {
            s += (estado.meuEstado === 'Cambaleando' || estado.meuEstado === 'CambaleandoDist') ? 10 : 3;
        }
        if (m.efeito === 'Esperar' || m.efeito === 'DeixarRecuperar') s -= 8;
        if (s > melhorScore) { melhorScore = s; melhor = m; }
    }
    return melhor || aleatorio(movsValidos);
}

function resolverTurnoAtual(movA, custoKiA, movB_param, custoKiB_param) {
    let movB = movB_param;
    let custoKiB = custoKiB_param;

    // Gera jogada do Bot se for modo local
    if (!movB) {
        if (isBotPassivo) {
            movB = { nome: "Carregar Ki", familia: "Neutro", subTipo: "Verde", dano: 0, ki: 0, efeito: "Carregar", id: "carregar_ki" };
            custoKiB = 0;
        } else if (estado.oponenteEstado === "SofrendoCombo") {
            movB = { nome: "Apanhando", familia: "Neutro", subTipo: "Neutro", dano: 0, ki: 0, efeito: "ApanharCombo", id: "apanhar_combo" };
            custoKiB = 0;
        } else if (oponentePreparando) {
            movB = montarDisparo(oponenteEspecialPendente);
        } else if (oponenteGenkiTurno === 2) {
            movB = PREPARAR_GENKI;
        } else if (oponenteGenkiTurno === 3) {
            movB = DISPARAR_GENKI;
        } else {
            const movsPorEstadoBot = MOVIMENTOS_POR_ESTADO;
            const permitidosBot = movsPorEstadoBot[estado.oponenteEstado] || [];
            const permitidosBotExp = permitidosBot.includes("kamehameha")
                ? [...permitidosBot, "galick_ho", "makankosappo", "death_beam", "super_kamehameha", "masenko", "burning_attack", "explosao_buu"] : permitidosBot;
            const movsValidosBot = oponentePersonagem.movimentos.filter(m => {
                if (estado.oponenteKi < m.ki) return false;
                return permitidosBotExp.includes(m.id);
            });

            if (movsValidosBot.length === 0) {
                movB = PREPARAR_GENKI;
                custoKiB = 0;
            } else {
                let movBot = escolherJogadaBot(movsValidosBot);
                ultimaJogadaBot = movBot;
                if (IDS_ESPECIAL_PREPARO.includes(movBot.id)) {
                    oponenteEspecialPendente = { nome: movBot.nome, dano: movBot.dano, perfurante: !!movBot.perfurante };
                    movB = PREPARAR_KAME; custoKiB = movBot.ki; oponentePreparando = true;
                } else if (movBot.id === "genki_dama") {
                    movB = PREPARAR_GENKI; custoKiB = 0; oponenteGenkiTurno = 1;
                } else {
                    movB = movBot; custoKiB = movBot.ki;
                }
            }
        }
    }

    if (isModoBot && movA) historicoJogador.push({ familia: movA.familia, id: movA.id });
    turnoAtual++;
    const resultado = resolverTurno(movA, movB, custoKiA, custoKiB, estado.meuEstado, estado.oponenteEstado);

    if (resultado.clashDetectado) {
        meuPreparando = false;
        oponentePreparando = false;
        estado.meuKi = Math.max(0, estado.meuKi - custoKiA);
        estado.oponenteKi = Math.max(0, estado.oponenteKi - custoKiB);
        atualizarStatusUI();
        atualizarArena("CLASH DE FEIXES! As energias colidem no ar!");
        adicionarLog("CLASH DE FEIXES DETECTADO!");
        abrirJanelaLeilaoKi();

        if (!isModoBot) db.collection('salas').doc(codigoSalaAtual).set({ escolhasTurno: {} }, { merge: true });
        return;
    }

    aplicarResultadoTurno(movA, movB, resultado);
    if (!isModoBot) db.collection('salas').doc(codigoSalaAtual).set({ escolhasTurno: {} }, { merge: true });
}

function aplicarResultadoTurno(movA, movB, resultado) {
    let meuEstadoAnterior = estado.meuEstado;
    let oponEstadoAnterior = estado.oponenteEstado;

    let multDanoJogador = 1.0;
    let multDanoBot = 1.0;

    if (meuTransformado) multDanoJogador += 0.30;
    if (meuPersonagem.id === "goku" && estado.meuHP < 30) multDanoJogador += 0.20;
    if (meuPersonagem.id === "gohan" && estado.meuHP < 40) multDanoJogador += 0.15;
    if (oponentePersonagem.id === "buu" && movA.familia === "Fisico") multDanoJogador *= 0.8;
    if (meuPersonagem.id === "vegeta") resultado.kiA = Math.floor(resultado.kiA * 2);

    if (oponenteTransformado) multDanoBot += 0.30;
    if (oponentePersonagem.id === "goku" && estado.oponenteHP < 30) multDanoBot += 0.20;
    if (oponentePersonagem.id === "gohan" && estado.oponenteHP < 40) multDanoBot += 0.15;
    if (meuPersonagem.id === "buu" && movB.familia === "Fisico") multDanoBot *= 0.8;
    if (oponentePersonagem.id === "vegeta") resultado.kiB = Math.floor(resultado.kiB * 2);

    // === LÓGICA DE TRANSFORMAÇÃO SSJ (Síncrona) ===
    if (resultado.transformouA) {
        meuTransformado = true;
        jaTransformou = true;
        estado.meuKi = 100; // Recupera 100 Ki
        ativarAnimacaoSSJ = true;
    }
    if (resultado.transformouB) {
        oponenteTransformado = true;
        estado.oponenteKi = 100;
    }

    // === MECÂNICA DE NERF (Mesmo golpe 3x seguidas com sucesso) ===
    let nerfJogadorAtivo = false;
    let nerfBotAtivo = false;

    if (resultado.danoB > 0 && resultado.danoA === 0) {
        comboJogador.push(movA.id);
        if (comboJogador.length > 3) comboJogador.shift();

        if (comboJogador.length === 3 && comboJogador[0] === comboJogador[1] && comboJogador[1] === comboJogador[2]) {
            multDanoJogador = 0;
            resultado.danoB = 0;
            comboJogador = [];
            resultado.danoA = Math.floor(15 * multDanoBot);
            nerfJogadorAtivo = true;
            estado.meuEstado = "CambaleandoDist";
            estado.oponenteEstado = "OfensivaDist";
            resultado.narracao = `OPONENTE DECIFROU SEU ESTILO! ${movA.nome} falhou. Você sofreu um contra-ataque de ${resultado.danoA} de dano!`;
        }
    } else {
        comboJogador = [];
    }

    if (resultado.danoA > 0 && resultado.danoB === 0) {
        comboBot.push(movB.id);
        if (comboBot.length > 3) comboBot.shift();

        if (comboBot.length === 3 && comboBot[0] === comboBot[1] && comboBot[1] === comboBot[2]) {
            multDanoBot = 0;
            resultado.danoA = 0;
            comboBot = [];
            resultado.danoB = Math.floor(15 * multDanoJogador);
            nerfBotAtivo = true;
            estado.oponenteEstado = "CambaleandoDist";
            estado.meuEstado = "OfensivaDist";
            resultado.narracao = `VOCÊ DECIFROU O ESTILO DO OPONENTE! ${movB.nome} falhou. O oponente sofreu um contra-ataque de ${resultado.danoB} de dano!`;
        }
    } else {
        comboBot = [];
    }

    // === MECÂNICA DE BUFF (Combo Físico de 3 golpes diferentes seguidos) ===
    if (!nerfJogadorAtivo && resultado.danoB > 0 && resultado.danoA === 0 && movA.familia === "Fisico") {
        if (!comboFisicoJogador.includes(movA.id)) {
            comboFisicoJogador.push(movA.id);
            if (comboFisicoJogador.length === 3) {
                adicionarLog("COMBO REALIZADO! O oponente está vulnerável. FINALIZE AGORA!");
                comboFinalizarAtivoJogador = true;
                comboFisicoJogador = [];
            }
        } else {
            comboFisicoJogador = [movA.id];
        }
    } else if (!nerfJogadorAtivo) {
        comboFisicoJogador = [];
    }

    if (!nerfBotAtivo && resultado.danoA > 0 && resultado.danoB === 0 && movB.familia === "Fisico") {
        if (!comboFisicoBot.includes(movB.id)) {
            comboFisicoBot.push(movB.id);
            if (comboFisicoBot.length === 3) {
                adicionarLog("OPONENTE FEZ UM COMBO! Cuidado com o Finalizador!");
                comboFinalizarAtivoBot = true;
                comboFisicoBot = [];
            }
        } else {
            comboFisicoBot = [movB.id];
        }
    } else if (!nerfBotAtivo) {
        comboFisicoBot = [];
    }

    if (resultado.danoB > 0) resultado.danoB = Math.floor(resultado.danoB * multDanoJogador);
    if (resultado.danoA > 0) resultado.danoA = Math.floor(resultado.danoA * multDanoBot);

    // === COLISÃO DE AURAS ===
    if (movA.efeito === "Carregar") carregarKiContagemJogador++; else carregarKiContagemJogador = 0;
    if (movB.efeito === "Carregar") carregarKiContagemBot++; else carregarKiContagemBot = 0;

    if (carregarKiContagemJogador === 3 && carregarKiContagemBot === 3) {
        resultado.danoA = 5; resultado.danoB = 5;
        estado.meuKi = Math.max(0, estado.meuKi - 10);
        estado.oponenteKi = Math.max(0, estado.oponenteKi - 10);
        estado.meuEstado = "Neutro"; estado.oponenteEstado = "Neutro";
        resultado.narracao = "As auras são tão intensas que o ar explode! Ambos tomam dano e perdem Ki. Volta ao Neutro!";
        carregarKiContagemJogador = 0; carregarKiContagemBot = 0;
    }

    // === BÔNUS DE QUEIMA-ROUPA (Super Kamehameha / Kamehameha) ===
    const estadosCorpoACorpo = ["Neutro", "Ofensiva", "Cambaleando"];
    if (movA.efeito === "Disparar" && resultado.danoB > 0 && estadosCorpoACorpo.includes(meuEstadoAnterior) && estadosCorpoACorpo.includes(oponEstadoAnterior)) {
        resultado.danoB = Math.floor(resultado.danoB * 1.5);
        resultado.narracao += " A QUEIMA-ROUPA! O dano é massivo!";
    }
    if (movB.efeito === "Disparar" && resultado.danoA > 0 && estadosCorpoACorpo.includes(meuEstadoAnterior) && estadosCorpoACorpo.includes(oponEstadoAnterior)) {
        resultado.danoA = Math.floor(resultado.danoA * 1.5);
        resultado.narracao += " A QUEIMA-ROUPA! O dano é massivo!";
    }

    // === MECÂNICA DE RIVALIDADE ===
    if (resultado.danoA > 0 && resultado.danoB > 0) {
        rivalidadeContagem++;
        if (rivalidadeContagem >= 3) {
            estado.meuKi = Math.min(100, estado.meuKi + 10);
            estado.oponenteKi = Math.min(100, estado.oponenteKi + 10);
            resultado.narracao += " RIVALIDADE! A tensão é enorme! Ambos recuperam 10 de Ki.";
            rivalidadeContagem = 0;
        }
    } else if (resultado.danoA !== resultado.danoB) {
        rivalidadeContagem = 0;
    }

    statTurnos++;

    // ADIÇÃO DE NARRAÇÃO DE EXPLOSÃO PARA GOLPES FORTES
    const danoMaximoTurno = Math.max(resultado.danoA, resultado.danoB);
    if (danoMaximoTurno >= 25) {
        const fracoesExplosao = [
            " UMA GRANDE EXPLOSÃO ECLODE!",
            " O IMPACTO FAZ A TERRA TREMER!",
            " UMA ONDA DE CHOQUE VARRE A ARENA!",
            " A ENERGIA EXPLODE COM FORÇA TOTAL!",
            " UMA EXPLOSÃO COLOSAL DEVASTA O CENÁRIO!"
        ];
        if (!resultado.narracao.includes("FINALIZA O COMBO")) {
            resultado.narracao += fracoesExplosao[Math.floor(Math.random() * fracoesExplosao.length)];
        }
    }

    if (resultado.danoB > statMaiorDano) statMaiorDano = resultado.danoB;

    if (meuPersonagem.id === "trunks" && movA.familia === "Fisico" && resultado.danoB > 0) {
        resultado.danoB += 3;
        adicionarLog("A lâmina de Trunks cortou fundo: +3 de dano!");
    }
    if (oponentePersonagem.id === "trunks" && movB.familia === "Fisico" && resultado.danoA > 0) {
        resultado.danoA += 3;
        adicionarLog("A lâmina de Trunks (Oponente) cortou fundo: +3 de dano!");
    }
    if (meuPersonagem.id === "cell" && resultado.danoA === 0 && estado.meuHP > 0) {
        estado.meuHP = Math.min(100, estado.meuHP + 3);
        adicionarLog("Cell se regenerou: +3 HP!");
    }
    if (oponentePersonagem.id === "cell" && resultado.danoB === 0 && estado.oponenteHP > 0) {
        estado.oponenteHP = Math.min(100, estado.oponenteHP + 3);
        adicionarLog("Cell (Oponente) se regenerou: +3 HP!");
    }

    if (meuPersonagem.id === "piccolo" && resultado.danoB > 0 && resultado.danoA === 0) {
        estado.meuHP = Math.min(100, estado.meuHP + 3);
        adicionarLog("Piccolo regenerou +3 HP!");
    }
    if (oponentePersonagem.id === "piccolo" && resultado.danoA > 0 && resultado.danoB === 0) {
        estado.oponenteHP = Math.min(100, estado.oponenteHP + 3);
        adicionarLog("Piccolo (Oponente) regenerou +3 HP!");
    }

    if (meuPersonagem.id === "freeza" && (estado.meuHP - resultado.danoA <= 0) && !meuFreezaSurvived) {
        estado.meuHP = 1;
        meuFreezaSurvived = true;
        adicionarLog("FREEZA SOBREVIVEU ao golpe fatal com 1 HP!");
    } else {
        estado.meuHP = Math.max(0, estado.meuHP - resultado.danoA);
    }

    if (oponentePersonagem.id === "freeza" && (estado.oponenteHP - resultado.danoB <= 0) && !oponenteFreezaSurvived) {
        estado.oponenteHP = 1;
        oponenteFreezaSurvived = true;
        adicionarLog("FREEZA (Oponente) SOBREVIVEU ao golpe fatal com 1 HP!");
    } else {
        estado.oponenteHP = Math.max(0, estado.oponenteHP - resultado.danoB);
    }

    // === v3.13: POSE DE IMPACTO + CAMERA (golpe fisico que conecta) ===
    poseImpactoJog = resultado.danoA > 0;
    poseImpactoOpon = resultado.danoB > 0;
    // === v3.18: POSE DE CARGA — carregar com sucesso (Ki subiu de
    // verdade) poe o personagem na pose classica com aura ate o
    // proximo turno; ao sair, a aura se espalha (dissipando). ===
    const carregouJog = movA.id === "carregar_ki" && resultado.kiA > 0;
    const carregouOpon = movB.id === "carregar_ki" && resultado.kiB > 0;
    dissipandoJog = poseCargaJog && !carregouJog;
    dissipandoOpon = poseCargaOpon && !carregouOpon;
    poseCargaJog = carregouJog;
    poseCargaOpon = carregouOpon;
    if (dissipandoJog || dissipandoOpon) {
        // a aura que se espalha fica em cena ~0,65s de verdade,
        // mesmo que outra renderizacao aconteca no meio
        setTimeout(() => { dissipandoJog = false; dissipandoOpon = false; atualizarStatusUI(); }, 650);
    }
    definirCameraImpacto(
        (resultado.danoB > 0 && movA.familia === "Fisico") ||
        (resultado.danoA > 0 && movB.familia === "Fisico")
    );

    estado.meuKi = Math.min(100, Math.max(0, estado.meuKi + resultado.kiA));
    estado.oponenteKi = Math.min(100, Math.max(0, estado.oponenteKi + resultado.kiB));

    if (resultado.cancelarA) meuPreparando = false;
    if (resultado.cancelarB) oponentePreparando = false;
    if (movA.efeito === "Disparar") meuPreparando = false;
    if (movB.efeito === "Disparar") oponentePreparando = false;

    if (movA.efeito === "PrepararGenki" && !resultado.cancelarA) {
        if (estado.meuHP < 50) {
            meuGenkiTurno = 0;
            resultado.narracao += " Você está muito fraco e perde a concentração! A Genki Dama se desfaz!";
        } else {
            meuGenkiTurno++;
        }
    } else if (movA.efeito === "DispararGenki" || resultado.cancelarA) {
        meuGenkiTurno = 0;
    }

    if (movB.efeito === "PrepararGenki" && !resultado.cancelarB) {
        if (estado.oponenteHP < 50) {
            oponenteGenkiTurno = 0;
            resultado.narracao += " O oponente está muito fraco e perde a concentração! A Genki Dama se desfaz!";
        } else {
            oponenteGenkiTurno++;
        }
    } else if (movB.efeito === "DispararGenki" || resultado.cancelarB) {
        oponenteGenkiTurno = 0;
    }

    if (resultado.danoB > 0 && movA.subTipo === "Azul" && movA.familia !== "Defesa") estado.oponStun += 1;
    if (resultado.danoA > 0 && movB.subTipo === "Azul" && movB.familia !== "Defesa") estado.meuStun += 1;

    if (meuEstadoAnterior === "Atordoado") estado.meuStun = 0;
    if (oponEstadoAnterior === "Atordoado") estado.oponStun = 0;

    // === MECÂNICA DE COMBO E QUEBRA DE GUARDA (Prioridade Máxima) ===
    let pularTransicoes = false;
    if (comboFinalizarAtivoJogador) {
        estado.meuEstado = "FinalizarCombo";
        estado.oponenteEstado = "SofrendoCombo";
        comboFinalizarAtivoJogador = false;
        pularTransicoes = true;
    } else if (comboFinalizarAtivoBot) {
        estado.oponenteEstado = "FinalizarCombo";
        estado.meuEstado = "SofrendoCombo";
        comboFinalizarAtivoBot = false;
        pularTransicoes = true;
    }

    let quebraDeGuardaAtiva = false;
    if (movA.familia === "Defesa" && movB.subTipo === "Azul" && resultado.danoA === 0) {
        guardaQuebradaJogador++;
        if (guardaQuebradaJogador >= 3) {
            resultado.narracao = "QUEBRA DE GUARDA! Você bloqueou muitos golpes pesados e o impacto te atordoa!";
            estado.meuEstado = "Atordoado";
            estado.oponenteEstado = "Neutro";
            guardaQuebradaJogador = 0;
            quebraDeGuardaAtiva = true;
        }
    } else if (movA.familia !== "Defesa") {
        guardaQuebradaJogador = 0;
    }

    if (movB.familia === "Defesa" && movA.subTipo === "Azul" && resultado.danoB === 0) {
        guardaQuebradaBot++;
        if (guardaQuebradaBot >= 3) {
            resultado.narracao = "QUEBRA DE GUARDA! O oponente bloqueou muitos golpes pesados e fica atordoado!";
            estado.oponenteEstado = "Atordoado";
            estado.meuEstado = "Neutro";
            guardaQuebradaBot = 0;
            quebraDeGuardaAtiva = true;
        }
    } else if (movB.familia !== "Defesa") {
        guardaQuebradaBot = 0;
    }

    if (pularTransicoes || quebraDeGuardaAtiva) {
        // Pula as transições normais (Combo e Quebra de Guarda já foram aplicados acima)
    } else if (resultado.proximoEstadoA || resultado.proximoEstadoB) {
        // v3.6: aplica cada lado de forma independente — antes, um estado
        // unilateral do motor (ex.: so o oponente lancado) era descartado.
        if (resultado.proximoEstadoA) estado.meuEstado = resultado.proximoEstadoA;
        if (resultado.proximoEstadoB) estado.oponenteEstado = resultado.proximoEstadoB;
    } else if (estado.oponStun >= 3) {
        estado.oponenteEstado = "Atordoado";
        estado.meuEstado = "Neutro";
        estado.oponStun = 0;
        adicionarLog("OPONENTE ATORDOADO!");
    } else if (estado.meuStun >= 3) {
        estado.meuEstado = "Atordoado";
        estado.oponenteEstado = "Neutro";
        estado.meuStun = 0;
        adicionarLog("VOCÊ ESTÁ ATORDOADO!");
    } else if (movA.efeito === "Esperar" || movB.efeito === "Esperar" || movA.efeito === "Fugir" || movB.efeito === "Fugir") {
        estado.meuEstado = "Distancia";
        estado.oponenteEstado = "Distancia";
    } else if (estado.meuEstado === "Perseguicao" || estado.meuEstado === "Voando") {
        estado.meuEstado = "Neutro";
        estado.oponenteEstado = "Neutro";
    } else if (resultado.danoB > 0 && resultado.danoA === 0) {
        if (movA.efeito === "LancaParede" || movA.efeito === "LancaCeu") {
            let chanceColisao = (turnoAtual % 2 === 0); // Sincronizado
            let isAereo = meuEstadoAnterior === "Aereo" || meuEstadoAnterior === "AereoPerseguicao" || meuEstadoAnterior === "AereoVoando" || meuEstadoAnterior === "AereoSolo";

            if (movA.efeito === "LancaCeu" && isAereo) {
                if (chanceColisao) {
                    resultado.danoB += 10;
                    resultado.narracao += " O oponente despencou e COLIDE com o solo! (+10 Dano de Impacto) O combo é interrompido!";
                    estado.meuEstado = "Neutro";
                    estado.oponenteEstado = "Cambaleando";
                } else {
                    resultado.narracao += " O oponente despencou, mas aterrissa em pé!";
                    estado.meuEstado = "Neutro";
                    estado.oponenteEstado = "Cambaleando";
                }
            } else if (movA.efeito === "LancaParede") {
                if (chanceColisao) {
                    resultado.danoB += 10;
                    resultado.narracao += " O oponente colide com uma MONTANHA! (+10 Dano de Impacto) O combo é interrompido!";
                    estado.meuEstado = isAereo ? "Aereo" : "Distancia";
                    estado.oponenteEstado = isAereo ? "Aereo" : "CambaleandoDist";
                } else {
                    resultado.narracao += " O oponente é lançado ao longe!";
                    estado.meuEstado = isAereo ? "AereoPerseguicao" : "Perseguicao";
                    estado.oponenteEstado = isAereo ? "AereoVoando" : "Voando";
                }
            } else {
                resultado.narracao += " O oponente é arremessado aos CÉUS!";
                estado.meuEstado = "AereoPerseguicao";
                estado.oponenteEstado = "AereoVoando";
            }
        } else if (meuEstadoAnterior === "Distancia" || meuEstadoAnterior === "OfensivaDist" || meuEstadoAnterior === "CambaleandoDist") {
            estado.meuEstado = "OfensivaDist";
            estado.oponenteEstado = "CambaleandoDist";
        } else if (meuEstadoAnterior === "AereoSolo" || oponEstadoAnterior === "SoloAereo") {
            estado.meuEstado = "AereoSolo";
            estado.oponenteEstado = "SoloAereo";
        } else if (meuEstadoAnterior === "Aereo" || oponEstadoAnterior === "Aereo") {
            estado.meuEstado = "Aereo";
            estado.oponenteEstado = "Aereo";
        } else {
            estado.meuEstado = "Ofensiva";
            estado.oponenteEstado = "Cambaleando";
        }
    } else if (resultado.danoA > 0 && resultado.danoB === 0) {
        if (movB.efeito === "LancaParede" || movB.efeito === "LancaCeu") {
            let chanceColisao = (turnoAtual % 2 === 0); // Sincronizado
            let isAereo = oponEstadoAnterior === "Aereo" || oponEstadoAnterior === "AereoPerseguicao" || oponEstadoAnterior === "AereoVoando" || oponEstadoAnterior === "AereoSolo";

            if (movB.efeito === "LancaCeu" && isAereo) {
                if (chanceColisao) {
                    resultado.danoA += 10;
                    resultado.narracao += " Você despencou e COLIDE com o solo! (+10 Dano de Impacto) O combo é interrompido!";
                    estado.oponenteEstado = "Neutro";
                    estado.meuEstado = "Cambaleando";
                } else {
                    resultado.narracao += " Você despencou, mas aterrissa em pé!";
                    estado.oponenteEstado = "Neutro";
                    estado.meuEstado = "Cambaleando";
                }
            } else if (movB.efeito === "LancaParede") {
                if (chanceColisao) {
                    resultado.danoA += 10;
                    resultado.narracao += " Você colide com uma MONTANHA! (+10 Dano de Impacto) O combo é interrompido!";
                    estado.oponenteEstado = isAereo ? "Aereo" : "Distancia";
                    estado.meuEstado = isAereo ? "Aereo" : "CambaleandoDist";
                } else {
                    resultado.narracao += " Você é lançado ao longe!";
                    estado.oponenteEstado = isAereo ? "AereoPerseguicao" : "Perseguicao";
                    estado.meuEstado = isAereo ? "AereoVoando" : "Voando";
                }
            } else {
                resultado.narracao += " Você é arremessado aos CÉUS!";
                estado.oponenteEstado = "AereoPerseguicao";
                estado.meuEstado = "AereoVoando";
            }
        } else if (oponEstadoAnterior === "Distancia" || oponEstadoAnterior === "OfensivaDist" || oponEstadoAnterior === "CambaleandoDist") {
            estado.oponenteEstado = "OfensivaDist";
            estado.meuEstado = "CambaleandoDist";
        } else if (meuEstadoAnterior === "SoloAereo" || oponEstadoAnterior === "AereoSolo") {
            estado.meuEstado = "SoloAereo";
            estado.oponenteEstado = "AereoSolo";
        } else if (oponEstadoAnterior === "Aereo" || meuEstadoAnterior === "Aereo") {
            estado.oponenteEstado = "Aereo";
            estado.meuEstado = "Aereo";
        } else {
            estado.oponenteEstado = "Ofensiva";
            estado.meuEstado = "Cambaleando";
        }
    } else if (resultado.danoA > 0 && resultado.danoB > 0) {
        let isAereo = meuEstadoAnterior === "Aereo" || meuEstadoAnterior === "AereoPerseguicao" || meuEstadoAnterior === "AereoVoando";
        let isAereoSep = meuEstadoAnterior === "AereoSolo" || meuEstadoAnterior === "SoloAereo";
        if (isAereo) {
            estado.meuEstado = "Aereo"; estado.oponenteEstado = "Aereo";
        } else if (isAereoSep) {
            estado.meuEstado = meuEstadoAnterior; estado.oponenteEstado = oponEstadoAnterior;
        } else {
            estado.meuEstado = "Neutro"; estado.oponenteEstado = "Neutro";
        }
    } else {
        estado.meuEstado = meuEstadoAnterior;
        estado.oponenteEstado = oponEstadoAnterior;
    }

    animarArena(resultado);
    adicionarLog(`Turno: Você [${movA.nome}] vs Oponente [${movB.nome}]`);
    adicionarLog(`Resultado: ${resultado.narracao}`);
    atualizarStatusUI();

    document.querySelectorAll('.btn-acao').forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
    });

    jaResolviTurno = false;
    setTimeout(() => iniciarTurno(), 5000);
}

function abrirJanelaLeilaoKi() {
    jaResolviTurno = false;

    const area = document.getElementById('area-gifs');
    const maxKi = Math.min(50, estado.meuKi);

    if (maxKi < 10) {
        area.innerHTML = `
            <div style="width: 100%; text-align: center;">
                <h2 style="color: #ffcc00; margin-bottom: 10px;">⚔️ CLASH DE FEIXES! ⚔️</h2>
                <p style="font-size: 1.2rem; margin-top: 15px;">Você não tem Ki suficiente para injetar (0 Ki).</p>
                <p style="font-size: 0.9rem; color: #aaa; margin-top: 10px;">Aguardando oponente...</p>
            </div>
        `;
        setTimeout(async () => {
            if (isModoBot) {
                finalizarClashBot(0);
            } else {
                await db.collection('salas').doc(codigoSalaAtual).update({ [`clashKi.${meuUid}`]: 0 });
            }
        }, 1500);
        return;
    }

    area.innerHTML = `
        <div style="width: 100%; text-align: center;">
            <h2 style="color: #ffcc00; margin-bottom: 10px;">⚔️ CLASH DE FEIXES! ⚔️</h2>
            <p style="font-size: 1rem; margin-bottom: 15px;">Vocês usaram o ataque ao mesmo tempo! Quanto de Ki injetar na disputa?</p>
            <input type="range" id="input-clash-ki" min="10" max="${maxKi}" value="10" oninput="document.getElementById('valor-clash-ki').innerText = this.value" style="width: 80%;">
            <div style="font-size: 2rem; font-weight: bold; color: #3498db; margin: 10px 0;"><span id="valor-clash-ki">10</span> Ki</div>
            <button id="btn-injetar-ki" class="btn-acao" style="background: #e74c3c; color: white; border: none; padding: 10px 20px; font-size: 1.1rem;">INJETAR!</button>
        </div>
    `;

    document.getElementById('btn-injetar-ki').onclick = async () => {
        const injectA = parseInt(document.getElementById('input-clash-ki').value);
        document.getElementById('btn-injetar-ki').disabled = true;
        document.getElementById('btn-injetar-ki').innerText = "AGUARDANDO OPONENTE...";

        if (isModoBot) {
            const maxBot = Math.min(50, estado.oponenteKi);
            const injectB = Math.floor(Math.random() * (maxBot - 9)) + 10;
            finalizarClashBot(injectA, injectB);
        } else {
            await db.collection('salas').doc(codigoSalaAtual).update({ [`clashKi.${meuUid}`]: injectA });
        }
    };
}

function finalizarClashBot(injectA, injectB) {
    const resClash = resolverClash(meuEspecialPendente.dano, injectA, injectB);
    estado.meuKi = Math.max(0, estado.meuKi - injectA);
    estado.oponenteKi = Math.max(0, estado.oponenteKi - injectB);
    document.getElementById('area-gifs').innerHTML = '<span id="texto-narracao"></span>';
    aplicarResultadoTurno(
        { nome: "Kamehameha", efeito: "Disparar", subTipo: "Pedra", familia: "Ki" },
        { nome: "Kamehameha", efeito: "Disparar", subTipo: "Pedra", familia: "Ki" },
        resClash
    );
}

function atualizarArena(texto) {
    const area = document.getElementById('texto-narracao');
    if (area) area.innerText = texto;
}

function animarArena(resultado) {
    const app = document.getElementById('app');
    const jog = document.getElementById('avatar-jog');
    const opon = document.getElementById('avatar-opon');
    const texto = document.getElementById('texto-narracao');

    if (texto) {
        texto.innerText = resultado.narracao;
        if (resultado.danoB > 0 && resultado.danoA === 0) {
            texto.style.color = '#2ecc71';
        } else if (resultado.danoA > 0 && resultado.danoB === 0) {
            texto.style.color = '#e74c3c';
        } else if (resultado.danoA > 0 && resultado.danoB > 0) {
            texto.style.color = '#f1c40f';
        } else {
            texto.style.color = '#fff';
        }
    }

    if (jog) jog.className = 'avatar-lutador esquerda';
    if (opon) opon.className = 'avatar-lutador direita-avatar';

    if (resultado.danoB > 0 && opon) opon.classList.add('anim-dano');
    if (resultado.danoA > 0 && jog) jog.classList.add('anim-dano');

    const danoMaximoAnim = Math.max(resultado.danoA, resultado.danoB);
    if (danoMaximoAnim >= 25) tocarSom('explosao'); else if (danoMaximoAnim > 0) tocarSom('dano');
    if (danoMaximoAnim > 0) {
        if (danoMaximoAnim >= 25) {
            app.classList.add('tremor-tela-forte');
            setTimeout(() => app.classList.remove('tremor-tela-forte'), 4500);
        } else {
            app.classList.add('tremor-tela');
            setTimeout(() => app.classList.remove('tremor-tela'), 400);
        }
    }
}

function adicionarLog(texto) {
    const log = document.getElementById('log-narracao');
    const p = document.createElement('p');
    p.innerText = texto;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
}