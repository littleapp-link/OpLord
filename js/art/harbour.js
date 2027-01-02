/*! OpLord (c) 2026 littleapp.link */
import { line, shade } from './paint.js';
import { BRICK, DARK, FOAMD, LENS, RUST, RUSTD, RUSTL, ROPE, SACK, SEAD, ST, STD, STK, STL, TARP, TYRE, WHITE, WOOD, WOODD, WOODL } from './palette.js';
import { afloat } from './ships.js';
import { box } from './vehicles.js';
const PLANKS = { w: 50, h: 126, ax: 25, ay: 1, paint: (p) => {
for (const x of [5, 22, 39]) { p(x, 110, 6, 14, WOODD); p(x, 110, 2, 14, WOOD); p(x, 121, 6, 1, FOAMD); }
p(5, 1, 40, 112, WOODD);
for (let i = 0; i < 22; i++) {
const y = 1 + i * 5, c = i === 9 ? SACK : [WOODL, WOOD, WOODL, shade(WOODL, 0.88), WOOD][(i * 7) % 5] , l = i % 6 === 4 ? 2 : 0, r = i % 7 === 2 ? 3 : 0;
p(5 + l, y, 40 - l - r, 4, c); p(5 + l, y, 40 - l - r, 1, shade(c, 1.25)); p(9 + ((i * 17 + 6) % 30), y, 1, 4, shade(c, 0.65)); p(8, y + 2, 1, 1, STK); p(41, y + 2, 1, 1, STK);
if (i === 15) p(17, y, 13, 4, SEAD);
}
p(5, 111, 40, 4, WOOD); p(5, 111, 40, 1, WOODL); p(5, 114, 40, 1, WOODD);
for (const x of [2, 43]) { for (let y = 3; y < 78; y += 26) line(p, x + 2, y + 5, x + 2, y + 28, ROPE); for (let y = 1; y < 110; y += 26) { p(x, y, 5, 11, WOOD); p(x, y, 2, 11, shade(WOODL, 1.15)); p(x, y, 5, 2, shade(WOODL, 1.35)); p(x, y + 6, 5, 2, ROPE); p(x, y + 10, 5, 1, WOODD); } }
p(34, 98, 7, 6, TYRE); p(36, 100, 3, 2, STD);
} };
const turned = (d ) => ({ ...(d === 'n' ? { w: 50, h: 126, ax: 25, ay: 125 } : { w: 126, h: 50, ax: d === 'e' ? 1 : 125, ay: 25 }), paint: (p) => PLANKS.paint((x, y, w, h, c) => (d === 'n' ? p(x, 126 - y - h, w, h, c) : d === 'e' ? p(y, x, h, w, c) : p(126 - y - h, x, h, w, c))) });
export const HARBOUR = {
jetty: PLANKS, 'jetty-n': turned('n'), 'jetty-e': turned('e'), 'jetty-w': turned('w'),
'sunk-tanker': { w: 86, h: 74, ax: 43, ay: 66, raw: true, paint: (p) => afloat(p, 86, 74, (_, y) => y > 66, (q) => {
const top = (x ) => Math.round(48 - (x - 8) * 0.6), low = (x ) => (x < 56 ? 72 : Math.round(72 - (x - 56) * 2.6));
for (let x = 6; x < 78; x++) {
const t = top(x), b = low(x), s = (x - 6) % 18, m = t + Math.round((b - t) * 0.55); if (b <= t) continue;
q(x, t, 1, b - t, s === 0 ? RUSTL : s === 17 ? RUSTD : RUST); q(x, m, 1, b - m, shade(RUST, 0.8)); if (b > 58) q(x, Math.max(t, 58 + (x % 5 ? 0 : 1)), 1, b - 58, RUSTD); q(x, t, 1, 2, RUSTL); q(x, t + 2, 1, 1, RUSTD);
if ((x * 7) % 11 < 2) q(x, t + 5, 1, Math.max(1, Math.min(b - t - 5, 5 + (x % 6))), RUSTD);
}
for (let x = 12; x < 72; x += 10) q(x, top(x) - 7, 1, 8, STK); line(q, 12, top(12) - 7, 50, top(50) - 7, ST); line(q, 62, top(62) - 7, 74, top(74) - 4, STK);
q(60, 22, 6, 6, STD); q(61, 23, 4, 4, DARK); for (let y = 28; y < 68; y += 4) { q(62, y, 2, 3, STK); q(62, y, 1, 1, ST); }
for (const [x, y] of [[36, 38], [44, 34]] ) { q(x, y, 6, 9, WHITE); q(x, y + 6, 6, 3, shade(WHITE, 0.75)); q(x + 2, y + 2, 2, 5, RUST); }
q(18, 50, 15, 13, STK); q(19, 51, 13, 12, DARK); line(q, 19, 50, 32, 49, STL); q(27, 47, 2, 20, WOODL); q(33, 47, 2, 20, WOODL); for (let y = 50; y < 67; y += 4) q(27, y, 8, 1, WOOD);
q(49, 48, 9, 7, ST); q(49, 48, 9, 1, STL); q(49, 54, 9, 1, STD); q(50, 49, 1, 1, STK); q(56, 49, 1, 1, STK);
}) },
buoy: { w: 18, h: 30, ax: 9, ay: 24, raw: true, paint: (p) => afloat(p, 18, 30, (_, y) => y > 24, (q) => {
line(q, 5, 16, 8, 7, STK); line(q, 12, 16, 9, 7, STK); q(6, 11, 6, 1, STD); q(7, 2, 4, 5, LENS); q(7, 2, 2, 3, shade(LENS, 1.6)); q(6, 7, 6, 1, STK); q(7, 1, 4, 1, STK);
q(3, 16, 12, 12, BRICK); q(3, 16, 3, 12, shade(BRICK, 1.35)); q(12, 16, 3, 12, shade(BRICK)); q(3, 19, 12, 3, WHITE); q(12, 19, 3, 3, shade(WHITE, 0.75)); q(3, 16, 12, 1, shade(BRICK, 1.5)); q(9, 22, 4, 2, RUSTD);
}) },
'net-rack': { w: 60, h: 36, ax: 30, ay: 34, paint: (p) => {
for (const x of [6, 50]) { p(x, 3, 3, 32, WOOD); p(x, 3, 1, 32, WOODL); line(p, x - 2, 1, x, 5, WOODL, 2, 1); line(p, x + 3, 1, x + 2, 5, WOOD, 2, 1); }
for (let x = 9; x < 50; x++) { const d = 24 + Math.round(Math.sin(x * 0.42) * 3); for (let y = 6; y < d; y++) p(x, y, 1, 1, (x + y) % 5 === 0 || (x - y + 60) % 5 === 0 ? ROPE : shade(TARP, x % 12 < 5 ? 0.72 : 0.58)); p(x, d, 1, 1, SACK); if (x % 6 === 0) p(x, d, 3, 3, x % 12 ? BRICK : WHITE); }
line(p, 4, 5, 55, 5, WOODL, 1, 2); p(4, 7, 52, 1, WOODD); box(p, 33, 25, 13, 9, WOODL);
} },
};
