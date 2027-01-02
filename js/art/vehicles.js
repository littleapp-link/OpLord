/*! OpLord (c) 2026 littleapp.link */
import { specOf } from './looks.js';
import { line, moved, shade } from './paint.js';
import { BRICK, CRUST, DARK, EYE, GLASS, LEATHER, LENS, PAINT, ROPE, RUST, RUSTD, RUSTL, SACK, SCARF, SHADE, SPARKL, ST, STD, STK, STL, TARP, TYRE, WOOD, WOODL } from './palette.js';
import { sheet } from './parts.js';
import { head, upper } from './people.js';
const DRIVER = specOf({ side: 'you', cls: 'rookie', weapon: null, variant: 0, mine: true });
const SIZE = { buggy: { side: [46, 36, 23], end: [28, 40, 14] }, truck: { side: [78, 43, 39], end: [34, 52, 17] }, bike: { side: [36, 35, 18], end: [24, 38, 12] } };
export const burn = (c ) => { const n = parseInt(c.slice(1), 16), v = ((n >> 16) * 2 + ((n >> 8) & 255) * 3 + (n & 255)) / 6; return v < 45 ? EYE : v < 80 ? DARK : v < 115 ? SHADE : v < 145 ? RUSTD : v < 175 ? shade(RUST, 0.85) : v < 210 ? RUST : STD; };
function wheel(p , x , y , r , f , flat , k = r - 3) {
const s = flat ? 2 : 0, disc = (q , c ) => { for (let j = -q; j <= Math.min(q, r - s); j++) { const h = Math.round(Math.sqrt((q + 0.3) ** 2 - j * j)); p(x - h, y + j + s, h * 2 + 1, 1, c); } };
disc(r, flat ? STD : TYRE);
if (flat) { p(x - r, y + r, r * 2 + 1, 1, STD); disc(r - 3, PAINT); p(x - 1, y + 1, 3, 3, DARK); return; }
for (let i = 0; i < 8; i++) { const a = ((i + f * 0.5) * Math.PI) / 4; p(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r), 1, 1, STD); }
disc(k, STD); p(x - k + 1, y - 1, 1, 2, ST);
if (f) { line(p, x - k + 1, y - k + 1, x + k - 1, y + k - 1, STK); line(p, x + k - 1, y - k + 1, x - k + 1, y + k - 1, STK); } else { p(x - k, y, k * 2 + 1, 1, STK); p(x, y - k, 1, k * 2 + 1, STK); }
p(x, y, 1, 1, STL);
}
function tread(p , x , y , w , h , f , flat ) {
if (flat) { p(x, y + 4, w, h - 4, STD); p(x - 1, y + h - 2, w + 2, 2, STD); p(x + 1, y + 6, w - 2, 1, STK); return; }
p(x, y, w, h, TYRE); for (let j = 1 + f * 2; j < h - 1; j += 4) p(x, y + j, w, 1, STD);
}
const bolts = (p , x , y , w , h ) => { for (const [i, j] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]] ) p(x + i, y + j, 1, 1, STK); };
export const plate = (p , x , y , w , h , c ) => { p(x, y, w, h, c); p(x, y, w, 1, shade(c, 1.4)); p(x, y + h - 1, w, 1, shade(c)); bolts(p, x + 1, y + 1, w - 2, h - 2); };
export const lamp = (p , x , y , w , h ) => { p(x, y, w, h, LENS); p(x, y, w - 1, h - 1, SPARKL); };
export const pipe = (p , x0 , y0 , x1 , y1 , c = RUST) => { line(p, x0, y0, x1, y1, shade(c, 0.75), 2, 2); line(p, x0, y0, x1, y1, c === RUST ? RUSTL : shade(c, 1.3)); };
export function box(p , x , y , w , h , c ) { p(x, y, w, h, c); p(x, y, w, 3, shade(c, 1.3)); p(x, y + 3, w, 1, shade(c, 0.6)); p(x + w - 2, y + 3, 2, h - 3, shade(c)); line(p, x + 2, y + h - 2, x + w - 4, y + 5, shade(c, 0.7), 2, 1); }
export function tarp(p , x , y , w , h ) {
const l = shade(TARP, 1.3), d = shade(TARP);
p(x + 3, y, w - 7, 1, l); p(x + 1, y + 1, w - 3, 2, l); p(x, y + 3, w, h - 3, TARP); p(x, y + 3, 2, h - 3, l); p(x + w - 3, y + 3, 3, h - 3, d);
for (let i = 6; i < w - 3; i += 7) { line(p, x + i, y, x + i + 1, y + h - 1, ROPE); line(p, x + i + 3, y + 5, x + i + 2, y + h - 1, d); }
}
const buggy = (p, q, view, f, driven, w, D) => {
if (view === 'right') {
const man = moved(q, 11, 8);
pipe(q, 13, 24, 13, 5); pipe(q, 13, 8, 5, 19); pipe(q, 13, 5, 28, 5); pipe(q, 28, 5, 33, 19);
q(4, 18, 9, 6, STD); q(4, 18, 9, 1, ST); for (const x of [6, 8, 10]) q(x, 20, 1, 4, STK); line(q, 4, 17, 1, 13, STK, 2, 2);
q(16, 15, 2, 9, LEATHER); q(16, 22, 9, 3, LEATHER); q(16, 15, 1, 8, shade(LEATHER, 1.3));
if (driven) { upper(man, D, view, { h: [15, 14], o: [15, 13], d: 0 }, f + 1); line(q, 20, 24, 27, 24, shade(D.pants), 2, 2); }
line(q, 29, 18, 27, 23, STK, 1, 1); line(q, 27, 19, 30, 23, STK, 2, 1);
pipe(q, 30, 18, 41, 23); pipe(q, 6, 25, 41, 26); pipe(q, 14, 19, 24, 24);
plate(q, 30, 20, 10, 7, ST); q(33, 23, 4, 2, RUSTL);
q(38, 18, 2, 3, STK); q(36, 14, 4, 5, STK); lamp(q, 38, 15, 3, 3);
wheel(p, 9, 27, 7, f, w, 3); wheel(p, 37, 28, 6, f, w, 2);
return;
}
const F = view === 'front', man = moved(q, 4, 10);
const hoop = () => { pipe(q, 4, 27, 6, 6); pipe(q, 22, 27, 20, 6); pipe(q, 6, 5, 20, 5); };
const seat = () => { q(9, 17, 10, 11, LEATHER); q(9, 17, 10, 1, shade(LEATHER, 1.3)); q(17, 18, 2, 10, shade(LEATHER)); };
if (F) {
tread(p, 2, 19, 5, 14, f, w); tread(p, 21, 19, 5, 14, f, w); hoop(); seat();
if (driven) upper(man, D, view, { h: [6, 14], o: [12, 14], d: 2 }, f + 1);
q(11, 25, 6, 1, STK); q(10, 26, 8, 1, STK); pipe(q, 6, 26, 9, 34); pipe(q, 20, 26, 17, 34); q(6, 34, 16, 2, STK);
plate(q, 9, 27, 10, 8, ST); q(16, 31, 2, 3, RUSTL); q(11, 27, 5, 5, STK); lamp(q, 12, 28, 3, 3);
tread(p, 2, 27, 5, 12, f, w); tread(p, 21, 27, 5, 12, f, w);
} else {
tread(p, 4, 20, 3, 9, f, w); tread(p, 21, 20, 3, 9, f, w); plate(q, 9, 16, 10, 7, ST);
if (driven) upper(man, D, view, { h: [15, 14], o: [4, 14], d: 0 }, f + 1);
q(9, 21, 10, 7, LEATHER); q(9, 21, 10, 1, shade(LEATHER, 1.3)); hoop();
q(7, 34, 14, 2, STK); q(8, 26, 12, 8, STD); q(8, 26, 12, 1, ST); for (const x of [10, 12, 15, 17]) q(x, 28, 1, 5, STK); q(13, 27, 2, 7, RUST); q(18, 32, 2, 4, EYE);
tread(p, 2, 24, 5, 15, f, w); tread(p, 21, 24, 5, 15, f, w);
}
};
const BODY = STD, truck = (p, q, view, f, driven, w, D) => {
const glass = (x , y , ww , h ) => { q(x - 1, y - 1, ww + 2, h + 2, STK); q(x, y, ww, h, w ? EYE : driven ? DARK : GLASS); if (!driven) { line(q, x + 5, y, x + 1, y + h - 1, CRUST, 2); } };
if (view === 'right') {
q(3, 30, 68, 3, STK);
box(q, 4, 13, 13, 12, WOOD); box(q, 16, 16, 11, 10, WOODL); q(19, 12, 6, 4, SACK); q(20, 11, 3, 1, ROPE);
if (!w) tarp(q, 25, 9, 20, 16); else { pipe(q, 27, 24, 27, 13, ST); pipe(q, 27, 12, 35, 11, ST); pipe(q, 41, 24, 40, 16, ST); }
sheet(q, 2, 23, 43, 7, CRUST); plate(q, 9, 23, 9, 6, RUST); plate(q, 31, 24, 7, 5, PAINT); q(2, 22, 43, 1, STL); for (const x of [2, 23, 43]) q(x, 21, 2, 10, STK);
q(46, 2, 2, 23, STK); q(46, 2, 1, 23, ST); q(45, 4, 1, 1, STK);
q(49, 5, 17, 3, shade(BODY, 1.45)); q(48, 7, 19, 24, BODY); q(48, 7, 19, 1, ST); q(48, 8, 1, 22, ST);
glass(52, 10, 14, 11); if (driven) head(moved(q, 48, 10), D, view);
if (driven) q(55, 20, 7, 1, D.scarf ? SCARF : D.cloth);
q(50, 21, 17, 10, BRICK); q(50, 21, 17, 1, shade(BRICK, 1.3)); q(50, 21, 1, 10, shade(BRICK, 1.3)); q(66, 21, 1, 10, shade(BRICK)); q(52, 24, 3, 1, STL); plate(q, 57, 24, 7, 5, ST);
q(67, 20, 5, 12, BODY); q(67, 20, 5, 1, ST); q(70, 22, 2, 4, STK); lamp(q, 70, 22, 3, 3);
q(68, 29, 6, 2, STK); pipe(q, 74, 18, 74, 34); pipe(q, 70, 33, 75, 33);
q(53, 31, 15, 2, STK); wheel(p, 12, 35, 6, f, w); wheel(p, 27, 35, 6, f, w); wheel(p, 60, 35, 6, f, w);
return;
}
if (view === 'front') {
if (!w) tarp(q, 5, 2, 24, 14); else { pipe(q, 6, 14, 7, 4, ST); pipe(q, 7, 4, 20, 3, ST); }
q(3, 13, 2, 6, CRUST); q(29, 13, 2, 6, CRUST); q(28, 6, 2, 12, STK);
tread(p, 4, 38, 6, 13, f, w); tread(p, 24, 38, 6, 13, f, w);
q(5, 11, 24, 5, shade(BODY, 1.45)); q(4, 15, 26, 25, BODY); q(4, 15, 26, 1, ST); q(4, 16, 1, 22, ST); q(28, 16, 2, 24, shade(BODY));
glass(6, 18, 22, 10); if (driven) { head(moved(q, 3, 17), D, view); q(10, 27, 6, 1, D.scarf ? SCARF : D.cloth); } q(18, 18, 1, 10, STK);
q(1, 20, 2, 5, ST); q(31, 20, 2, 5, ST); q(3, 21, 1, 1, STK); q(30, 21, 1, 1, STK);
q(4, 29, 26, 9, BRICK); q(4, 29, 26, 1, shade(BRICK, 1.3)); q(28, 30, 2, 8, shade(BRICK)); q(11, 31, 12, 7, STK); for (let y = 32; y < 38; y += 2) q(12, y, 10, 1, ST);
q(5, 31, 5, 5, STK); lamp(q, 6, 32, 3, 3); q(24, 31, 5, 5, STK); lamp(q, 25, 32, 3, 3);
pipe(q, 2, 38, 30, 38); pipe(q, 3, 43, 29, 43); for (const x of [8, 16, 24]) pipe(q, x, 34, x, 45);
return;
}
q(5, 2, 24, 3, shade(BODY, 1.45)); q(4, 4, 26, 16, BODY); q(4, 4, 26, 1, ST); q(28, 5, 2, 14, shade(BODY)); q(28, 2, 2, 12, STK);
glass(8, 6, 16, 10); if (driven) head(moved(q, 6, 5), D, view);
if (!w) tarp(q, 5, 16, 25, 14); else pipe(q, 27, 28, 26, 12, ST);
box(q, 5, 20, 11, 11, WOOD); box(q, 15, 23, 8, 8, WOODL);
tread(p, 4, 37, 7, 14, f, w); tread(p, 23, 37, 7, 14, f, w); q(10, 40, 14, 6, STK); q(14, 43, 6, 4, STD); q(14, 43, 6, 1, ST);
sheet(q, 3, 29, 28, 11, CRUST); q(3, 28, 28, 1, STL); plate(q, 6, 31, 9, 7, RUST); plate(q, 20, 32, 7, 5, PAINT); q(3, 28, 2, 13, STK); q(29, 28, 2, 13, STK);
q(4, 41, 4, 2, BRICK); q(26, 41, 4, 2, BRICK);
};
const bike = (p, q, view, f, driven, w, D) => {
const F = view === 'front', trouser = D.pants, foot = shade(trouser, 0.4);
if (view === 'right') {
line(q, 28, 26, 23, 15, STK, 2, 1); line(q, 29, 26, 24, 15, ST); q(19, 14, 5, 1, STK); q(18, 14, 2, 2, LEATHER);
pipe(q, 8, 27, 12, 21, STD); pipe(q, 12, 21, 23, 20, STD); pipe(q, 14, 29, 22, 21, STD);
q(14, 23, 7, 6, STD); q(14, 23, 7, 1, STL); for (const y of [25, 27]) q(14, y, 7, 1, STK); q(16, 28, 4, 2, STK);
q(15, 18, 8, 4, PAINT); q(15, 18, 7, 1, shade(PAINT, 1.4)); q(15, 21, 8, 1, shade(PAINT)); q(18, 19, 2, 2, RUST);
q(8, 20, 8, 2, LEATHER); q(8, 20, 7, 1, shade(LEATHER, 1.3)); q(6, 19, 2, 2, LEATHER);
q(2, 16, 5, 6, BRICK); q(2, 16, 5, 1, shade(BRICK, 1.35)); q(3, 15, 2, 1, STK); q(3, 22, 7, 1, STK);
wheel(p, 8, 27, 6, f, false, 3); if (w) { p(20, 31, 14, 3, TYRE); p(22, 30, 10, 1, STD); p(24, 31, 6, 1, EYE); } else wheel(p, 28, 27, 6, f, w, 3);
q(24, 20, 8, 1, RUSTL); pipe(q, 16, 29, 4, 30, RUST); q(25, 15, 2, 4, STK); lamp(q, 26, 15, 3, 3);
if (driven) { upper(moved(q, 5, 4), D, view, { h: [13, 11], o: [14, 11], d: 0 }, f + 1); line(q, 12, 21, 18, 22, trouser, 3, 2); line(q, 18, 23, 16, 28, trouser, 2, 2); q(16, 29, 4, 2, foot); }
return;
}
const bars = () => { q(4, 19, 16, 1, STK); q(3, 19, 3, 2, LEATHER); q(18, 19, 3, 2, LEATHER); q(5, 26, 4, 3, STK); q(15, 26, 4, 3, STK); };
const man = () => { upper(moved(q, 2, 4), D, view, { h: [F ? 2 : 16, 14], o: [F ? 16 : 2, 14], d: 0 }, f + 1); for (const [x, d] of [[5, 1], [16, 0.8]] ) { q(x, 21, 3, 7, shade(trouser, d)); q(x - (d < 1 ? 0 : 1), 28, 4, 2, foot); } };
if (F) {
q(8, 22, 8, 6, STD); q(8, 22, 8, 1, ST); if (driven) man(); else { q(8, 17, 8, 5, PAINT); q(8, 17, 7, 1, shade(PAINT, 1.4)); }
bars(); tread(p, 10, 24, 4, 13, f, w); pipe(q, 8, 20, 8, 31, ST); pipe(q, 14, 20, 14, 31, ST); q(9, 24, 6, 1, RUSTL); q(9, 23, 6, 1, RUST); q(9, 18, 6, 5, STK); lamp(q, 10, 19, 4, 3);
} else {
bars(); q(8, 18, 8, 4, PAINT); if (driven) man();
q(8, 20, 8, 3, LEATHER); q(8, 20, 7, 1, shade(LEATHER, 1.3)); tread(p, 10, 25, 4, 12, f, w);
q(8, 22, 8, 7, BRICK); q(8, 22, 8, 1, shade(BRICK, 1.35)); line(q, 9, 24, 13, 27, shade(BRICK)); q(9, 21, 3, 1, STK); q(10, 29, 4, 1, LENS); pipe(q, 17, 27, 17, 32);
}
};
const driverOf = (l ) => { const s = specOf({ ...l, weapon: null }); return { ...s, arm: 'none', cls: s.cls === 'shieldman' ? 'fighter' : s.cls }; };
export function vehiclePic(kind , view , frame , driven , wreck , look ) {
const [w, h, ax] = SIZE[kind][view === 'right' ? 'side' : 'end'], f = wreck ? 0 : frame;
const m = look && driven && !wreck ? 5 : 0, D = m ? driverOf(look ) : DRIVER;
return { w: w + m * 2, h: h + m, ax: ax + m, ay: h - 2 + m, paint: (p0) => {
const p = moved(p0, m, m);
const lean = view === 'right' ? 5 : 6;
const sunk = (x, y, ww, hh, c) => { for (let i = x; i < x + ww; i++) { const t = y + Math.floor((i * lean) / w), n = Math.min(hh, h - 1 - t); if (n > 0) p(i, t, 1, n, burn(c)); } };
const char = (x, y, ww, hh, c) => p(x, y, ww, hh, burn(c));
(kind === 'buggy' ? buggy : kind === 'bike' ? bike : truck)(wreck ? char : p, wreck ? sunk : moved(p, 0, -f), view, f, driven && !wreck, wreck, D);
} };
}
