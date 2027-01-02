/*! OpLord (c) 2026 littleapp.link */
import { build as working, make as whole, RATE, } from './instruments.js';
import { BEATS, CALLS, PIECES, bar, } from './score.js';
import { heard, levelOf, loudness, Takes, vary, Voices, volumeOf } from './mix.js';
const KEY = 'OpLord.sound', VOL = 'OpLord.soundVol', TUNE_VOL = 'OpLord.musicVol';
const get = (k ) => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k , v ) => { try { localStorage.setItem(k, v); } catch { } };
let q = null, on = get(KEY) !== '0', asleep = false, soundVol = volumeOf(get(VOL)), tuneVol = volumeOf(get(TUNE_VOL)), dipTill = 0;
const voices = new Voices(), takes = new Takes(), CEILING = 0.8, PUSH = 1.8, TUNE = 0.42;
export const soundOn = () => on;
export function setSound(b ) { on = b; put(KEY, b ? '1' : '0'); if (q) { if (!b) voices.clear(); q.mute.gain.cancelScheduledValues(0); q.mute.gain.value = b ? 1 : 0; } if (b) wake(); }
export const volumes = () => ({ sound: soundVol, music: tuneVol });
export function setVolume(which , v ) {
const n = volumeOf(String(v)); if (which === 'sound') { soundVol = n; put(VOL, String(n)); } else { tuneVol = n; put(TUNE_VOL, String(n)); }
if (q) (which === 'sound' ? q.effects : q.songs).gain.setTargetAtTime(loudness(n), q.ac.currentTime, 0.02);
}
const curve = () => { const c = new Float32Array(2049); for (let i = 0; i < c.length; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.5 ? a : 0.5 + (CEILING - 0.5) * Math.tanh((a - 0.5) / (CEILING - 0.5))); } return c; };
function build() {
const ac = new AudioContext(), gain = (v , to ) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
const mute = gain(on ? 1 : 0, ac.destination), ceiling = ac.createWaveShaper(); ceiling.curve = curve(); ceiling.connect(mute);
const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 8; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.2; lim.connect(gain(0.5, ceiling));
const push = gain(PUSH, lim), effects = gain(loudness(soundVol), push), songs = gain(loudness(tuneVol), push), dip = gain(1, songs), tune = gain(tunes ? TUNE : 0, dip);
const noise = ac.createBuffer(1, Math.round(ac.sampleRate * 2.7), ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
return { ac, mute, effects, tune, dip, songs, noise };
}
export function wake() {
if (!on) return;
try { q ??= build(); gather(); if (asleep || q.ac.state !== 'running') { asleep = false; void q.ac.resume().catch(() => { }); } } catch { q = null; }
}
export const sleep = () => { if (q && !asleep) { asleep = true; void q.ac.suspend().catch(() => { }); } };
const ready = () => on && q !== null && !asleep && q.ac.state === 'running';
let into , ch = { pitch: 1, loud: 1, tone: 1 }, ends = 0, parts = [];
function hiss(t , dur , vol , type , f0 , f1 = f0, Q = 1) {
const { ac, noise } = q , s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.playbackRate.value = 0.85 + Math.random() * 0.3; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0 * ch.tone, t); f.frequency.exponentialRampToValueAtTime(f1 * ch.tone, t + dur);
g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(into); s.start(t, Math.random() * 1.6); s.stop(t + dur + 0.02); ends = Math.max(ends, t + dur + 0.02); parts.push(s);
}
function tone(t , f0 , f1 , dur , vol , type = 'triangle', to = into, rise = 0.01, bend = ch.pitch) {
const { ac } = q , o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0 * bend, t); o.frequency.exponentialRampToValueAtTime(f1 * bend, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + 0.02); if (to !== q .tune) { ends = Math.max(ends, t + dur + 0.02); parts.push(o); }
}
const last = new Map (), GAP = { shot: 0.05, far: 0.07, hit: 0.05, swing: 0.07, block: 0.06, gate: 0.12, hoof: 0.05, cheer: 4, win: 4 };
const LIVE = new Set (['swing', 'hit', 'big', 'block', 'parry', 'shot', 'far', 'hoof', 'gate', 'bomb', 'reload', 'down']);
const WORLD = new Set (['swing', 'hit', 'big', 'block', 'shot', 'far', 'hoof', 'gate', 'engine']);
const DIPS = { horn: 1.5, gateDown: 1.4, taken: 1.6, win: 2 };
export function play(k , vol = 1, how = {}) {
if (!ready()) return; const { ac, effects } = q , t = ac.currentTime, place = how.at ? heard(...how.at) : null, loud = vol * (place?.gain ?? 1); if (loud < 0.012) return;
const gap = how.mine ? `${k}!` : k; if (t - (last.get(gap) ?? -9) < (how.mine ? 0.03 : GAP[k] ?? 0.03)) return;
if (DIPS[k]) dipMusic(DIPS[k] ); if (soundVol === 0) return;
const weight = (how.mine ? 2 : WORLD.has(k) ? 0 : 3) + Math.min(0.99, loud); if (!voices.room(t, weight)) return; last.set(gap, t); last.set(k, t);
const door = ac.createGain(); ch = LIVE.has(k) ? vary() : { pitch: 1, loud: 1, tone: 1 }; door.gain.value = loud * ch.loud; let end = door;
if (place && place.tone < 12000) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = place.tone; end.connect(f); end = f; }
if (place && Math.abs(place.pan) > 0.04 && typeof ac.createStereoPanner === 'function') { const s = ac.createStereoPanner(); s.pan.value = place.pan; end.connect(s); end = s; }
end.connect(effects); into = door; ends = t; parts = []; make(k, t, how.body ?? 0.5);
const mine = parts, tail = end; let left = mine.length; for (const s of mine) s.onended = () => { if (--left <= 0) tail.disconnect(); };
voices.add({ end: ends, weight, stop: () => { const n = ac.currentTime; door.gain.cancelScheduledValues(n); door.gain.setTargetAtTime(0, n, 0.008); for (const s of mine) try { s.stop(n + 0.05); } catch { } } });
}
function make(k , t , body ) {
switch (k) {
case 'swing': if (takes.next(k, 2)) hiss(t, 0.13, 0.13, 'bandpass', 900, 2600, 1.4); else hiss(t, 0.17, 0.12, 'bandpass', 2300, 700, 1.1); break;
case 'hit': { const i = takes.next(k, 4); hiss(t, 0.09, 0.4, 'lowpass', i === 1 ? 2600 : 1800, 300); tone(t, i === 2 ? 118 : 150, i === 2 ? 48 : 60, 0.12, 0.35); if (i === 1) hiss(t + 0.02, 0.06, 0.12, 'highpass', 2600); if (i === 3) { hiss(t + 0.035, 0.1, 0.2, 'lowpass', 900, 200); tone(t, 420, 210, 0.05, 0.09, 'square'); } break; }
case 'big': { const i = takes.next(k, 2); hiss(t, 0.18, 0.55, 'lowpass', i ? 1700 : 1300, 160); tone(t, i ? 98 : 116, 38, 0.3, 0.55); break; }
case 'block': { const i = takes.next(k, 3); if (i < 2) { tone(t, i ? 1480 : 1900, i ? 1120 : 1300, 0.12, 0.09, 'square'); tone(t, i ? 3170 : 2740, 2400, 0.08, 0.05); } else tone(t, 340, 180, 0.07, 0.25); hiss(t, 0.07, 0.2, i < 2 ? 'highpass' : 'bandpass', i < 2 ? 2500 : 1100); break; }
case 'parry': tone(t, 2300, 2250, 0.35, 0.16, 'triangle'); tone(t, 3450, 3400, 0.25, 0.08); hiss(t, 0.05, 0.25, 'highpass', 3000); break;
case 'shot': {
const i = takes.next(k, 3); hiss(t, (i === 1 ? 0.1 : 0.14) + body * 0.14, [0.62, 0.5, 0.68][i] , 'lowpass', ([4600, 7600, 2700][i] ) * (1 - body * 0.4), [260, 700, 170][i] ); if (i === 1) hiss(t, 0.035, 0.3, 'highpass', 3600);
tone(t, ([210, 260, 165][i] ) - body * 80, 45, 0.1 + body * 0.08, [0.38, 0.26, 0.46][i] ); hiss(t + 0.04 + Math.random() * 0.06, 0.25 + body * 0.3, 0.07, 'bandpass', 500 + Math.random() * 500, 300, 0.7); break; }
case 'far': { const i = takes.next(k, 3); hiss(t, [0.16, 0.11, 0.24][i] + body * 0.1, 0.5, 'lowpass', [2400, 3600, 1500][i] , 260); tone(t, [150, 190, 120][i] - body * 50, 50, 0.12, 0.25); break; }
case 'reload': hiss(t, 0.03, 0.2, 'highpass', 2600); hiss(t + 0.16, 0.04, 0.24, 'highpass', 1900); break;
case 'hoof': { const i = takes.next(k, 3); hiss(t, 0.05, 0.15, 'lowpass', [420, 520, 360][i] , 130); tone(t, [92, 118, 80][i] , 52, 0.05, 0.1); break; }
case 'engine': tone(t, 58 + 70 * body, 50 + 62 * body, 0.12, 0.06, 'sawtooth'); hiss(t, 0.1, 0.03, 'lowpass', 500, 300); break;
case 'horn': notes([{ v: 'horn', at: 0, len: 9, midi: 50, vol: 0.4 }], 60, t); break;
case 'bomb': hiss(t, 0.7, 0.9, 'lowpass', 1100, 60); tone(t, 90, 26, 0.6, 0.8, 'sine'); break;
case 'gate': hiss(t, 0.1, 0.3, 'lowpass', 700, 180); tone(t, 95, 60, 0.12, 0.3); if (takes.next(k, 2)) tone(t + 0.02, 240, 150, 0.08, 0.12, 'square'); break;
case 'gateDown': hiss(t, 0.9, 0.8, 'lowpass', 900, 70); tone(t, 70, 28, 0.8, 0.7, 'sine'); break;
case 'coin': tone(t, 1560, 1560, 0.12, 0.12); tone(t + 0.07, 2090, 2090, 0.22, 0.12); break;
case 'level': notes(CALLS.level.notes, CALLS.level.bpm, t); break;
case 'taken': case 'win': notes(CALLS.taken.notes, CALLS.taken.bpm, t); break;
case 'down': tone(t, 220, 55, 0.9, 0.4); hiss(t, 0.5, 0.2, 'lowpass', 500, 80); break;
case 'gong': notes([{ v: 'gong', at: 0, len: 6, midi: 48, vol: 0.55 }, { v: 'taiko', at: 0, len: 2, midi: 36, vol: 0.7 }], 60, t); break;
case 'tap': tone(t, 620, 540, 0.05, 0.07); break;
case 'cheer': notes([0, 0.5, 0.75, 1.25].map((at) => ({ v: 'taiko' , at, len: 1, midi: 38, vol: 0.55 })), 120, t); break;
}
}
export function dipMusic(secs ) {
if (!q) return; const g = q.dip.gain, t = q.ac.currentTime; dipTill = Math.max(dipTill, t + secs); g.cancelScheduledValues(t); g.setTargetAtTime(0.25, t, 0.05); g.setTargetAtTime(1, dipTill, 0.45);
}
const PLAY = {
low: { up: 0.06, off: 0.12, hall: 0.12, tone: [500, 1100], mix: 0.62 }, high: { up: 0.05, off: 0.2, hall: 0.2, tone: [2200, 4600], mix: 0.6 }, brass: { up: 0.07, off: 0.18, hall: 0.22, tone: [500, 1400], mix: 0.72 }, choir: { up: 0.35, off: 0.5, hall: 0.3, tone: [2400, 3400], mix: 0.7 },
whistle: { up: 0.06, off: 0.14, hall: 0.25, tone: [3000, 5000], mix: 0.55 }, lute: { up: 0.002, off: 0.3, hall: 0.15, tone: [5200, 5200], mix: 0.75 }, taiko: { up: 0.001, off: 0.3, hall: 0.12, tone: [6000, 6000], mix: 0.85 }, drum: { up: 0.001, off: 0.2, hall: 0.1, tone: [7000, 7000], mix: 0.7 }, rim: { up: 0.001, off: 0.05, hall: 0.1, tone: [7000, 7000], mix: 0.6 }, gong: { up: 0.004, off: 1, hall: 0.15, tone: [5000, 5000], mix: 0.7 }, horn: { up: 0.004, off: 0.2, hall: 0.3, tone: [7000, 7000], mix: 1 },
};
const echoes = new WeakMap ();
export function stage(ac , out ) {
const n = Math.round(ac.sampleRate * 1.3), ready0 = echoes.get(ac), echo = ready0 ?? ac.createBuffer(2, n, ac.sampleRate), wet = ac.createConvolver(), cut = ac.createBiquadFilter(); cut.type = 'lowpass'; cut.frequency.value = 1500;
if (!ready0) echoes.set(ac, echo); for (let c = 0; c < 2 && !ready0; c++) { const d = echo.getChannelData(c); let soft = 0; for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; soft += (Math.random() * 2 - 1 - soft) * 0.35; d[i] = t < 0.012 ? 0 : soft * Math.exp(-t * 5); } }
wet.buffer = echo; cut.connect(wet); wet.connect(out); return { ac, tones: new Map(), hall: cut, out, desks: new Map() };
}
export function tuneUp(st , v ) { if (st.tones.has(v)) return; put1(st, v, whole(v)); }
const put1 = (st , v , tone ) => { const buf = st.ac.createBuffer(1, tone.data.length, RATE); buf.copyToChannel(tone.data, 0); st.tones.set(v, { buf, tone }); };
const desk = (st , v ) => { let d = st.desks.get(v); if (!d) { const g = st.ac.createGain(), send = st.ac.createGain(); send.gain.value = PLAY[v].hall; g.connect(st.out); g.connect(send); send.connect(st.hall); st.desks.set(v, d = g); } return d; };
export function playNote(st , n , t , secs , out = desk(st, n.v)) {
const q = st.tones.get(n.v); if (!q) return null; const { ac } = st, p = PLAY[n.v], src = ac.createBufferSource(), g = ac.createGain(), vol = n.vol * p.mix, end = q.tone.loop ? t + Math.max(secs, p.up + 0.02) : t + Math.min(secs + 1.2, q.buf.duration);
src.buffer = q.buf; src.loop = q.tone.loop; src.playbackRate.value = 2 ** ((n.midi - q.tone.midi) / 12); if (p.tone[1] === p.tone[0]) src.connect(g); else {
const f = ac.createBiquadFilter(), bright = p.tone[0] + (p.tone[1] - p.tone[0]) * Math.min(1, n.vol * 2.2); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.setValueAtTime(p.tone[0], t); f.frequency.linearRampToValueAtTime(bright, t + p.up * 2 + 0.03); if (secs > 1) f.frequency.setTargetAtTime(p.tone[0] + (bright - p.tone[0]) * 0.55, t + secs * 0.5, secs * 0.3); src.connect(f); f.connect(g);
}
g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + p.up); g.gain.setTargetAtTime(0, end, p.off / 3);
g.connect(out); src.start(t, q.tone.loop ? Math.random() * 1.5 : 0); src.stop(end + p.off * 1.6); src.onended = () => g.disconnect(); return src;
}
export function perform(st , piece , from , bars , strength , t0 ) { const beat = 60 / PIECES[piece].bpm; for (let i = 0; i < bars; i++) for (const n of bar(piece, from + i, strength(from + i))) playNote(st, n, t0 + (i * BEATS + n.at) * beat, n.len * beat); return t0 + bars * BEATS * beat; }
let band = null;
const ORDER = ['horn', 'taiko', 'low', 'lute', 'drum', 'brass', 'gong', 'rim', 'high', 'choir', 'whistle'];
function gather() {
if (!q || band) return; const songs = stage(q.ac, q.tune), signals = { ...stage(q.ac, q.effects), tones: songs.tones }; band = { songs, signals };
const next = (i , g = ORDER[i] && working(ORDER[i])) => { if (!g || !band) return; const t = performance.now(); let r = g.next(); while (!r.done && performance.now() - t < 4) r = g.next(); if (r.done) { put1(songs, ORDER[i] , r.value); setTimeout(() => next(i + 1), 20); } else setTimeout(() => next(i, g), 12); }; setTimeout(() => next(0), 60);
}
function notes(list , bpm , t ) { if (!band) return; const beat = 60 / bpm; for (const n of list) { const s = playNote(band.signals, n, t + n.at * beat, n.len * beat, into); if (s) { parts.push(s); ends = Math.max(ends, t + (n.at + n.len) * beat + 0.4); } } }
const MUSIC = 'OpLord.music';
let tunes = get(MUSIC) !== '0', piece = 'rest', strength = 0, count = 0, due = 0, feast = 0;
export const musicOn = () => tunes;
export function setMusic(b ) { tunes = b; put(MUSIC, b ? '1' : '0'); if (q) q.tune.gain.setTargetAtTime(b ? TUNE : 0, q.ac.currentTime, 0.1); }
export function victory(secs ) { feast = q && secs ? q.ac.currentTime + secs : 0; if (secs) { piece = 'win'; count = 0; due = 0; } }
export function music(want , heat = 0) {
if (!ready() || !tunes) return; const { ac } = q ; gather(); const st = band .songs; if (!st.tones.has('brass')) return; if (due < ac.currentTime) due = ac.currentTime + 0.08;
while (due < ac.currentTime + 0.45) { const go = feast > ac.currentTime ? 'win' : want; if (go !== piece) { piece = go; count = 0; } strength = piece === 'fight' || piece === 'siege' ? levelOf(heat, strength) : 0; const s = strength; due = perform(st, piece, count, 1, () => s, due); count++; }
}
