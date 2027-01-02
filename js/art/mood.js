/*! OpLord (c) 2026 littleapp.link */
import { line, shade, sprite } from './paint.js';
import { BONE, BONED, CONC, CONCD, CONCL, DARK, DAYLIGHT, DUST, DUSTL, FIRE, GLASS, GLOW, LEAFL, LENS, REGION, RUST, RUSTD, RUSTL, SACKD, SALTD, SALTL, SCRUB, SCRUBD, SCRUBL, SHADE, SHARD, SHARDD, SHARDL, SMOKE, SMOKED, SPARK, SPARKD, SPARKL, ST, STD, STEP, STK, STORMLIGHT, STRAW, TOWN, TYRE, WHITE, WOOD, WOODD, WOODL } from './palette.js';
import { PROPS } from './props.js';
const rgb = (c ) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const SKY = DAYLIGHT.map(([h, c]) => [h, rgb(c)] ), SAND = rgb(STORMLIGHT);
export function daylight(hour , storm = false) {
const h = ((hour % 24) + 24) % 24; let i = 1; while (i < SKY.length - 1 && SKY[i] [0] < h) i++;
const [a, p] = SKY[i - 1] , [b, q] = SKY[i] , t = Math.max(0, Math.min(1, (h - a) / (b - a)));
return [0, 1, 2].map((k) => Math.round((p[k] + (q[k] - p[k] ) * t) * (storm ? SAND[k] / 255 : 1))) ;
}
export const lamps = ([r, g, b] ) => Math.max(0, Math.min(1, (200 - (r * 0.3 + g * 0.59 + b * 0.11)) / 70));
const quick = (make ) => { const all = []; return (n) => (all[n] ??= make(n)); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x , y ) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const raw = (w , h , ax , ay , paint ) => ({ w, h, ax, ay, paint, raw: true });
export const glow = quick((r) => sprite(`m|g|${r}`, () => { const R = Math.round(r * 0.74); return raw(r * 2, R * 2, r, R, (p) => { for (let y = 0; y < R * 2; y++) for (let x = 0; x < r * 2; x++) { const v = (1 - Math.hypot((x - r + 0.5) / r, (y - R + 0.5) / R)) * 5.4 + bay(x, y) - 0.5; if (v >= 1) p(x, y, 1, 1, GLOW[Math.min(4, Math.floor(v) - 1)] ); } }); }));
const panes = new Map ();
export function windowsOf(name ) {
let out = panes.get(name); if (out) return out; out = []; let last = [0, 0, 0, 0, ''];
if (/^(hut|house|hall|tavern|shop|stable)/.test(name)) PROPS[name].paint((x, y, w, h, c) => { if (w === 2 && h === 2 && x === last[0] && y === last[1] && ((c === GLASS && last[4] === DARK) || (c === SPARKL && last[4] === LENS)) && last[2] >= 5 && last[3] >= 5) out .push([x, y, last[2], last[3]]); last = [x, y, w, h, c]; });
panes.set(name, out); return out;
}
export const litProp = (name ) => sprite('m|l|' + name, () => { const o = PROPS[name]; return { ...o, paint: (p) => { o.paint(p); for (const [x, y, w, h] of windowsOf(name)) { p(x, y, w, h, LENS); p(x, y, w, 2, SPARK); p(x + 1, y + 1, 2, 2, SPARKL); p(x + (w >> 1), y, 1, h, WOODD); } } }; });
export const FIRES = {
campfire: { x: 0, y: -5, r: 74, flame: true }, lamp: { x: 3, y: -26, r: 52, flame: false }, 'wall-tower': { x: 0, y: -58, r: 58, flame: true }, stall: { x: 0, y: -12, r: 34, flame: false },
'gate-open-h': { x: 0, y: -46, r: 50, flame: true }, 'gate-shut-h': { x: 0, y: -46, r: 50, flame: true },
};
export const SMOKES = { campfire: [0, -13], hut0: [20, -53], hut2: [8, -53], house0: [17, -57], house2: [-19, -57], tavern: [19, -57] };
export const flame = quick((i) => sprite(`m|f|${i % 3}`, () => raw(9, 13, 4, 12, (p) => { const l = [0, -1, 1][i % 3] , t = [1, 3, 0][i % 3] ; for (let y = t; y < 13; y++) { const k = (y - t) / (13 - t), w = Math.round(1 + Math.sin(Math.min(1, k * 1.25) * 2.2) * 2.6), o = Math.round(l * (1 - k)); p(4 + o - w, y, w * 2 + 1, 1, k < 0.25 ? FIRE : SPARKD); if (w > 1 && k > 0.3) p(4 + o - w + 1, y, w * 2 - 1, 1, SPARK); if (w > 2 && k > 0.6) p(4 + o - 1, y, 3, 1, SPARKL); } })));
export const torch = quick((i) => sprite(`m|t|${i % 2}`, () => ({ w: 9, h: 18, ax: 4, ay: 16, paint: (p) => { p(4, 8, 2, 8, WOOD); p(4, 8, 1, 8, WOODL); const o = i % 2; p(3, 3 + o, 4, 5 - o, SPARKD); p(3 + o, 2, 2, 2, FIRE); p(4, 4, 2, 4, SPARK); p(4, 6, 2, 1, SPARKL); } })));
export const smoke = quick((i) => sprite(`m|s|${i & 3}`, () => { const r = [2, 3, 4, 5][i & 3] , n = r * 2 + 3; return raw(n, n, n >> 1, n >> 1, (p) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - (n >> 1), y - (n >> 1)); if (d <= r && bay(x, y) < [0.85, 0.65, 0.45, 0.25][i & 3] ) p(x, y, 1, 1, x + y < n - 1 ? SMOKE : SMOKED); } }); }));
const AIR = { dust: [DUSTL, DUST], rust: [REGION.rust.markL, REGION.rust.peb[1]], dune: [REGION.dune.peb[1], REGION.dune.markL], salt: [SALTL, SALTD], glass: [SHARDL, SHARD], green: [LEAFL, STRAW], sea: [REGION.sea.markL, REGION.sea.mark] };
export const wisp = (k , i ) => sprite(`m|w|${k}|${i % 3}`, () => { const [a, b] = AIR[k] , few = k === 'green' || k === 'glass', w = few ? 14 : 34; return raw(w, 6, w >> 1, 3, (p) => { if (few) { p(2 + i % 3, 3 - (i % 3 === 1 ? 1 : 0), 2, 1, a); p(9, 1 + (i % 3), 1, 1, b); return; } for (let y = 0; y < 5; y++) for (let x = 0; x < w; x++) { const t = Math.sin((x / w) * Math.PI) * (1 - Math.abs(y - 2 - Math.sin(x / 6 + i * 2)) / 2.4); if (t * 0.62 > bay(x + i, y)) p(x, y, 1, 1, y < 2 ? a : b); } }); });
const tufts = {};
export function tuft(k , v , bend ) {
if (k === 'sea' || k === 'salt' || k === 'glass') return null; return ((tufts[k] ??= [])[(v & 3) * 3 + bend] ??= grow(k, v, bend));
}
function grow(k , v , bend ) {
const [d, c, l] = k === 'dust' ? [SCRUBD, SCRUB, SCRUBL] : REGION[k].tuft, bloom = k === 'green' && v % 4 === 0;
return sprite(`m|u|${k}|${v & 3}|${bend}`, () => raw(16, 13, 7, 12, (p) => { const n = 4 + (v & 1); for (let i = 0; i < n; i++) { const x = 3 + i * 2, h = 5 + ((v * 5 + i * 3) % 5), o = Math.round((i - n / 2) * 0.6) + bend; line(p, x, 12, x + Math.round(o * 0.4), 12 - (h >> 1), i & 1 ? c : d); line(p, x + Math.round(o * 0.4), 12 - (h >> 1), x + o, 12 - h, i & 1 ? l : c); if (bloom && i % 2) p(x + o, 11 - h, 2, 2, i === 1 ? WHITE : TOWN[2] ); } p(2, 12, n * 2, 1, d); }));
}
export const sandsheet = (i ) => sprite(`m|b|${i}`, () => raw(96, 96, 0, 0, (p) => { for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const u = (x / 96) * Math.PI * 2, v = (y / 96) * Math.PI * 2, t = Math.sin(v * 5 + Math.sin(u + i) * 1.6 + i * 2) * 0.5 + Math.sin(v * 11 - u * 2 + i) * 0.35 + Math.sin(u * 2 + v * 3) * 0.4; if (t - 0.62 > bay(x >> 1, y)) p(x, y, 1, 1, (x + y) % 5 ? DUSTL : DUST); } }));
const MARKS = {
scorch: raw(42, 28, 21, 14, (p) => { for (let y = 0; y < 28; y++) for (let x = 0; x < 42; x++) { const a = Math.atan2(y - 14, x - 21), t = 1 - Math.hypot((x - 21) / 21, (y - 14) / 14) / (0.82 + Math.sin(a * 7) * 0.12 + Math.sin(a * 3 + 1) * 0.08); if (t * 1.5 > bay(x, y)) p(x, y, 1, 1, t > 0.55 ? DARK : TYRE); } p(18, 12, 2, 1, RUSTD); p(24, 16, 1, 1, RUST); p(21, 14, 1, 1, SPARKD); }),
shield0: raw(15, 11, 7, 6, (p) => { p(1, 2, 6, 7, STD); p(1, 2, 6, 1, ST); p(2, 9, 4, 1, STK); p(3, 4, 2, 2, RUST); p(7, 3, 1, 3, STD); p(9, 4, 5, 5, STD); p(9, 4, 4, 1, ST); p(10, 9, 3, 1, STK); p(8, 7, 1, 2, STK); }),
shield1: raw(15, 11, 7, 6, (p) => { p(1, 4, 6, 5, WOODL); p(1, 6, 6, 1, WOOD); p(2, 9, 5, 1, WOODD); p(8, 1, 5, 7, WOOD); p(10, 1, 1, 7, WOODD); p(9, 8, 3, 1, WOODD); p(9, 3, 2, 2, STD); }),
shaft0: raw(19, 7, 9, 4, (p) => { line(p, 1, 5, 8, 3, WOOD); line(p, 1, 6, 8, 4, WOODD); line(p, 11, 4, 16, 2, WOODL); p(16, 1, 3, 1, ST); p(17, 2, 1, 1, STD); }),
shaft1: raw(17, 9, 8, 5, (p) => { line(p, 2, 1, 7, 5, WOODL); line(p, 9, 6, 15, 7, WOOD); line(p, 9, 7, 15, 8, WOODD); p(1, 0, 2, 1, STD); }),
stuck: raw(7, 14, 2, 13, (p) => { line(p, 2, 13, 5, 1, WOODL); line(p, 3, 13, 6, 1, WOODD); p(1, 13, 4, 1, STEP); p(4, 0, 2, 1, WOOD); }),
gun: raw(14, 6, 7, 3, (p) => { p(1, 2, 8, 1, STK); p(1, 1, 5, 1, STD); p(8, 2, 5, 2, WOOD); p(10, 4, 3, 1, WOODD); p(6, 3, 1, 1, STK); }),
cloth: raw(12, 7, 6, 4, (p) => { p(1, 3, 9, 3, SACKD); p(3, 2, 5, 1, shade(SACKD, 1.25)); p(2, 5, 3, 1, shade(SACKD, 0.7)); p(8, 4, 3, 1, shade(SACKD, 0.7)); }),
splinters: raw(34, 18, 17, 9, (p) => { for (const [a, b, c, d, i] of [[2, 4, 11, 7, 0], [14, 2, 22, 1, 1], [20, 8, 31, 12, 0], [6, 13, 14, 11, 1], [16, 15, 25, 16, 0]] ) { line(p, a, b, c, d, i ? RUST : WOOD, 1, 2); line(p, a, b, c, d, i ? RUSTL : WOODL); } }),
};
export const mark = (n ) => sprite('m|k|' + n, () => MARKS[n]);
export const dent = (k ) => (k === 'dust' ? STEP : REGION[k].crack);
const stones = (p , a , b , c ) => { for (const [x, y, w] of [[1, 4, 5], [8, 1, 4], [14, 5, 6], [6, 9, 5], [22, 2, 3], [19, 11, 4]] ) { p(x, y, w, 3, a); p(x, y, w - 1, 1, b); p(x + 1, y + 3, w, 1, c); } };
const pit = (p , d , l ) => { for (let y = 0; y < 14; y++) for (let x = 0; x < 34; x++) { const t = 1 - Math.hypot((x - 17) / 17, (y - 7) / 7); if (t * 1.7 > bay(x, y)) p(x, y, 1, 1, d); } p(8, 13, 17, 1, l); p(5, 12, 4, 1, l); };
const ribs = (p , a , b ) => { p(2, 8, 24, 1, b); for (let i = 0; i < 6; i++) { line(p, 6 + i * 3, 8, 8 + i * 3, 3 + Math.abs(i - 2), a); line(p, 6 + i * 3, 9, 7 + i * 3, 13 - Math.abs(i - 2), b); } p(26, 7, 5, 3, a); p(27, 6, 3, 1, a); p(31, 8, 2, 1, a); p(27, 10, 3, 1, b); p(28, 8, 1, 1, SHADE); p(1, 7, 2, 1, a); };
const slab = (p ) => { p(1, 2, 13, 8, CONC); p(1, 2, 13, 1, CONCL); p(1, 10, 13, 1, CONCD); p(16, 4, 9, 8, CONC); p(16, 4, 9, 1, CONCL); p(16, 12, 9, 1, CONCD); line(p, 4, 3, 9, 9, CONCD); p(27, 9, 4, 3, CONCD); p(24, 2, 3, 1, STD); };
export const LYING = {
dust: [slab, (p) => ribs(p, BONE, BONED), (p) => pit(p, STEP, DUSTL), (p) => stones(p, CONC, CONCL, CONCD), (p) => { for (let y = 0; y < 9; y++) { const w = [5, 9, 11, 13, 13, 13, 11, 9, 5][y] ; p(9 - (w >> 1), 4 + y, w, 1, STK); } p(6, 7, 7, 3, STEP); p(7, 6, 5, 1, STEP); p(7, 4, 5, 1, STD); p(21, 10, 9, 1, WOODL); p(21, 11, 9, 1, WOOD); }],
rust: [(p) => { p(2, 3, 14, 9, RUST); for (let x = 3; x < 16; x += 3) p(x, 3, 1, 9, RUSTD); p(2, 3, 14, 1, RUSTL); p(19, 8, 9, 5, RUSTD); p(19, 8, 9, 1, RUST); }, (p) => pit(p, REGION.rust.crack, REGION.rust.markL), (p) => { for (let i = 0; i < 5; i++) { p(3 + i * 6, 2, 1, 13, RUSTD); p(2, 3 + i * 3, 27, 1, RUST); } }, slab, (p) => stones(p, REGION.rust.peb[0], REGION.rust.peb[1], REGION.rust.peb[2])],
dune: [(p) => ribs(p, BONE, REGION.dune.peb[1]), (p) => { for (let x = 0; x < 34; x++) { const y = 6 + Math.round(Math.sin(x / 11) * 4); p(x, y, 1, 2, REGION.dune.markL); p(x, y + 2, 1, 3 + (x % 3), REGION.dune.mark); } }, (p) => stones(p, REGION.dune.peb[0], REGION.dune.peb[1], REGION.dune.peb[2]), slab],
salt: [(p) => pit(p, REGION.salt.crack, REGION.salt.peb[1]), (p) => stones(p, REGION.salt.peb[0], REGION.salt.peb[1], REGION.salt.peb[2]), (p) => ribs(p, REGION.salt.peb[2], REGION.salt.crack), (p) => { for (const [x, y, r] of [[8, 8, 6], [21, 6, 5], [27, 12, 4]] ) { p(x - r, y, r * 2, 1, REGION.salt.mark); p(x - r + 2, y - 2, r * 2 - 4, 2, REGION.salt.markL); p(x - r + 1, y + 1, r * 2 - 2, 1, REGION.salt.peb[2]); } }],
glass: [(p) => { for (const [x, y, w] of [[3, 9, 6], [11, 5, 4], [17, 11, 7], [26, 7, 4]] ) { line(p, x, y, x + w, y - 4, SHARD); line(p, x, y + 1, x + w, y - 3, SHARDD); p(x + w - 1, y - 4, 1, 1, SHARDL); } }, (p) => pit(p, REGION.glass.peb[0], REGION.glass.markL), (p) => stones(p, REGION.glass.g[3] , REGION.glass.peb[1], REGION.glass.crack), slab],
green: [(p) => { for (let i = 0; i < 13; i++) { const x = (i * 11) % 31, y = 2 + ((i * 7) % 13); p(x, y + 1, 1, 2, REGION.green.tuft[0]); p(x, y, 2, 1, i % 3 ? WHITE : TOWN[2] ); } }, (p) => pit(p, REGION.green.crack, REGION.green.markL), (p) => stones(p, REGION.green.peb[0], REGION.green.peb[1], REGION.green.peb[2]), (p) => { p(4, 6, 18, 5, WOOD); p(4, 6, 18, 1, WOODL); p(4, 11, 18, 1, WOODD); p(22, 6, 3, 5, SACKD); p(10, 5, 5, 1, REGION.green.tuft[1]); p(27, 10, 3, 2, REGION.green.tuft[0]); }, (p) => { for (let i = 0; i < 9; i++) { const x = (i * 13) % 30, y = 3 + ((i * 5) % 11); p(x, y, 3, 1, REGION.green.tuft[1]); p(x + 1, y - 1, 1, 3, REGION.green.tuft[0]); } }],
sea: [],
};
