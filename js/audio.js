// js/audio.js — v2: sons sintetizados via WebAudio (nenhum arquivo externo).
let ctx = null;
let somAtivo = true;

export function alternarSom() {
    somAtivo = !somAtivo;
    return somAtivo;
}

function garantirCtx() {
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
}

function tom(freqIni, freqFim, dur, tipo = "square", vol = 0.05) {
    const ac = garantirCtx();
    if (!ac || !somAtivo) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freqIni, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, freqFim), ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
}

export function tocarSom(tipo) {
    if (!somAtivo) return;
    if (tipo === "dano") tom(220, 60, 0.15, "square", 0.06);
    else if (tipo === "explosao") { tom(120, 30, 0.6, "sawtooth", 0.09); tom(60, 25, 0.7, "triangle", 0.08); }
    else if (tipo === "carregar") tom(180, 720, 0.5, "sine", 0.05);
    else if (tipo === "defesa") tom(500, 300, 0.12, "triangle", 0.05);
    else if (tipo === "clash") { tom(300, 900, 0.4, "sawtooth", 0.06); tom(900, 300, 0.4, "sawtooth", 0.06); }
}
