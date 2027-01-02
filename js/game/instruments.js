/*! OpLord (c) 2026 littleapp.link */
export const RATE = 32000;
const TAU = Math.PI * 2, hz = (midi ) => 440 * 2 ** ((midi - 69) / 12), bump = (f , at , wide ) => Math.exp(-(((f - at) / wide) ** 2));
const dice = (seed ) => { let s = seed; return () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };
const level = (d , top = 0.9) => { let m = 1e-9; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= top / m; return d; };
function steady(d , f , a , phase ) { const w = (TAU * f) / RATE, k = 2 * Math.cos(w); let y1 = Math.sin(phase - w), y2 = Math.sin(phase - 2 * w); for (let i = 0; i < d.length; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; d[i] += a * y; } }
function dying(d , f , a , fall , phase = 0) { const w = (TAU * f) / RATE, r = Math.exp(-fall / RATE), k = 2 * r * Math.cos(w), r2 = r * r; let y1 = Math.sin(phase - w) / r, y2 = Math.sin(phase - 2 * w) / r2; for (let i = 0; i < d.length; i++) { const y = k * y1 - r2 * y2; y2 = y1; y1 = y; d[i] += a * y; } }
function* section(midi , cents , shape , top , seed ) {
const secs = 2, d = new Float32Array(RATE * secs), r = dice(seed), f0 = hz(midi);
for (const c of cents) for (let n = 1; n * f0 < top; n++) { if (n % 6 === 0) yield; const f = Math.round(n * f0 * 2 ** (c / 1200) * secs) / secs, a = shape(n, f) * (0.8 + r() * 0.4); if (a > 0.0015) steady(d, f, a, r() * TAU); }
return { data: level(d), midi, loop: true };
}
const strings = (n , f ) => n ** -1.5 * (0.7 + 0.5 * bump(f, 320, 160)) * (f > 1200 ? (1200 / f) ** 2 : 1);
const brassy = (n , f ) => Math.exp(-n * 0.5) * (0.6 + 0.6 * bump(f, 480, 260)) * (f > 1600 ? (1600 / f) ** 2 : 1);
const singing = (n , f ) => n ** -1.4 * (0.2 + bump(f, 420, 200)) * (f > 1300 ? 0.2 : 1) + (n === 1 ? 0.4 : 0);
const piped = (n ) => [0, 1, 0.32, 0.14, 0.05, 0.02][n] ?? 0;
function lute(midi ) { const d = new Float32Array(Math.round(RATE * 2.4)), f0 = hz(midi); for (let n = 1; n < 26; n++) { const f = n * f0 * Math.sqrt(1 + 0.00018 * n * n); if (f > 9000) break; dying(d, f, (Math.abs(Math.sin(n * Math.PI * 0.19)) / n) * (0.7 + bump(f, 420, 250)), 1.3 + n * 1.5, 0.4 * n); } rampOut(d); return level(d); }
function skin(secs , f0 , drop , fall , side , knock ) {
const d = new Float32Array(Math.round(RATE * secs)); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / RATE; ph += (TAU * f0 * (1 + drop * Math.exp(-t * 26))) / RATE; d[i] += Math.sin(ph) * Math.exp(-t * fall); }
for (const [m, a, k] of [[1.59, 0.34, 3], [2.14, 0.16, 4.5]] ) dying(d, f0 * m * 1.12, a * side, fall * k); for (const [f, a, k] of [[420, 0.22, 90]] ) dying(d, f, a * knock, k); rampOut(d); return level(d);
}
const rampOut = (d ) => { const n = Math.min(d.length, Math.round(RATE * 0.05)); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; };
function* blow(d , from , secs , f0 , loud , seed ) {
const r = dice(seed), a0 = Math.round(from * RATE), n = Math.min(d.length - a0, Math.round(secs * RATE)), most = 14, step = 32, amp = new Float64Array(most + 1), next = new Float64Array(most + 1), shape = Array.from({ length: most + 1 }, (_, k) => (k ? k ** -0.9 * (0.5 + bump(k * f0, 430, 260) + 0.3 * bump(k * f0, 950, 400)) : 0));
const env = (t ) => Math.max(0, Math.min(1, t / 0.09)) * (0.72 + 0.28 * Math.min(1, t / (secs * 0.55))) * Math.min(1, Math.max(0, (secs - t) / 0.28)), wob = r() * TAU; let ph = r() * TAU;
const fill = (t , to ) => { const e = env(t) , l = Math.log(Math.max(1e-6, e)); for (let k = 1; k <= most; k++) to[k] = k * f0 > 7000 ? 0 : shape[k] * Math.exp(l * (1 + 0.2 * (k - 1))); };
fill(0, amp);
for (let i = 0; i < n; i += step) { if (i % 8192 === 0) yield; fill((i + step) / RATE, next); for (let j = 0; j < step && i + j < n; j++) { const t = (i + j) / RATE, slide = 1 - 0.09 * Math.exp(-t * 17) - (t > secs - 0.3 ? 0.03 * ((t - secs + 0.3) / 0.3) ** 2 : 0), vib = 1 + 0.004 * Math.min(1, t / 0.9) * Math.sin(TAU * 5.1 * t + wob); ph += (TAU * f0 * slide * vib) / RATE; const mix = j / step, c = 2 * Math.cos(ph); let s1 = 0, s2 = 0; for (let k = most; k > 0; k--) { const s0 = amp[k] + (next[k] - amp[k] ) * mix + c * s1 - s2; s2 = s1; s1 = s0; } d[a0 + i + j] += loud * s1 * Math.sin(ph); } amp.set(next); }
}
function* warHorn() { const d = new Float32Array(Math.round(RATE * 3.5)), f = hz(50); for (const [lag, cents, loud, seed] of [[0, 0, 1, 3], [0.05, 2, 0.35, 8]] ) { const q = f * 2 ** (cents / 1200); yield* blow(d, lag, 0.62, q, loud, seed); yield* blow(d, 0.78 + lag, 2.5, q, loud, seed + 20); } rampOut(d); return { data: level(d), midi: 50, loop: false }; }
function* once(make ) { return make(); }
const BUILD = {
horn: warHorn, taiko: () => once(() => ({ data: skin(1.3, 62, 0.7, 4.6, 0.8, 0.5), midi: 36, loop: false })), drum: () => once(() => ({ data: skin(0.5, 128, 0.45, 11, 0.9, 0.9), midi: 48, loop: false })), rim: () => once(() => { const d = new Float32Array(Math.round(RATE * 0.14)); for (const [f, a, k] of [[760, 1, 42], [1330, 0.6, 60], [2280, 0.3, 90]] ) dying(d, f, a, k); rampOut(d); return { data: level(d), midi: 60, loop: false }; }),
low: () => section(43, [-3, 0, 3], strings, 2600, 1), high: () => section(64, [-4, 0, 4], strings, 3800, 2), brass: () => section(55, [-1.5, 1.5], brassy, 3200, 3),
choir: () => section(62, [-5, 0, 5], singing, 2600, 4), lute: () => once(() => ({ data: lute(57), midi: 57, loop: false })), whistle: () => section(74, [0], piped, 4500, 6),
gong: () => once(() => { const d = new Float32Array(Math.round(RATE * 3.2)); for (const [f, a, k] of [[92, 1, 1.1], [184, 0.4, 1.7], [276, 0.18, 2.6]] ) dying(d, f, a, k); rampOut(d); return { data: level(d), midi: 48, loop: false }; }),
};
export const VOICES = Object.keys(BUILD) ;
export const build = (v ) => BUILD[v]();
export function make(v ) { const g = build(v); for (;;) { const q = g.next(); if (q.done) return q.value; } }
