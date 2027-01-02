/*! OpLord (c) 2026 littleapp.link */
import { rand } from './ground.js';
import { line, moved, shade } from './paint.js';
import { BRICK, CONCD, CRUST, DARK, EYE, FOAM, FOAMD, GLASS, K, PAINT, ROPE, RUST, RUSTD, RUSTL, SACK, SACKD, SHADE, ST, STD, STK, STL, TARP, TYRE, WOOD, WOODD, WOODL } from './palette.js';
import { sheet } from './parts.js';
import { box, burn, lamp, pipe, plate, tarp } from './vehicles.js';
export function afloat(p , w , h , under , body , f = 0) {
const g = [];
body((x, y, ww, hh, c) => { for (let j = Math.max(1, y); j < Math.min(h, y + hh); j++) for (let i = Math.max(1, x); i < Math.min(w - 1, x + ww); i++) g[j * w + i] = c; });
const on = (x , y ) => x >= 0 && x < w && y >= 0 && y < h && g[y * w + x] !== undefined && !under(x, y);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
let c ;
if (on(x, y)) c = g[y * w + x];
else if (under(x, y)) {
if (on(x, y - 1) || on(x - 1, y - 1) || on(x + 1, y - 1)) c = (x * 3 + f * 5) % 11 < 8 ? FOAM : FOAMD;
else if (on(x, y - 2) && (x + f * 3) % 7 < 4) c = FOAMD;
} else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) c = K;
if (c) p(x, y, 1, 1, c);
}
}
const mast = (q , x , y , h ) => { q(x, y, 2, h, WOOD); q(x, y, 1, h, WOODL); };
const drum = (q , x , y , w , h , c ) => { q(x, y, w, h, c); q(x, y, w, 2, shade(c, 1.35)); q(x, y + h - 2, w, 2, shade(c, 0.65)); q(x + 3, y, 1, h, shade(c, 0.7)); q(x + w - 4, y, 1, h, shade(c, 0.7)); };
const can = (q , x , y , c ) => { q(x, y, 8, 11, c); q(x, y, 2, 11, shade(c, 1.3)); q(x + 6, y, 2, 11, shade(c)); q(x, y, 8, 2, shade(c, 0.6)); q(x + 1, y, 6, 1, STD); q(x, y + 6, 8, 1, shade(c, 0.7)); };
const bumper = (q , x , y ) => { q(x + 1, y, 5, 7, TYRE); q(x, y + 1, 7, 5, TYRE); q(x + 1, y, 3, 1, STD); q(x + 2, y + 2, 3, 3, DARK); q(x + 3, y - 4, 1, 4, ROPE); };
const bag = (q , x , y ) => { q(x, y, 8, 5, SACK); q(x, y, 7, 1, shade(SACK, 1.4)); q(x, y + 4, 8, 1, SACKD); q(x + 7, y, 1, 5, SACKD); };
function sail(q , y0 , n , row ) {
for (let r = 0; r < n; r++) {
const [x, w] = row(r), y = y0 + r; q(x, y, w, 1, r > n - 3 || r % 7 === 6 ? SACKD : SACK); q(x, y, Math.min(2, w), 1, shade(SACK, 1.35)); if (w > 6) q(x + w - 3, y, 3, 1, SACKD);
if (r > n * 0.62 && r < n * 0.9 && w > 12) q(x + 3, y, 6, 1, TARP);
if (r > n * 0.34 && r < n * 0.6 && w > 8) q(x + w - 7, y, 4, 1, BRICK);
}
}
function deck(q , y0 , y1 , half , face , c , top , rim , low ) {
for (let y = y0; y <= y1; y++) { const h = half(y); q(-h, y, h * 2, face, c); q(-h, y, 2, face, shade(c, 1.25)); q(h - 3, y, 3, face, shade(c)); q(-h, y + face, h * 2, 2, low); }
for (let y = y0; y <= y1; y++) { const h = half(y); q(-h, y, h * 2, 1, y === y0 ? shade(rim, 1.3) : rim); if (y > y0 + 1 && y < y1 - 1 && h > 3) { q(2 - h, y, h * 2 - 4, 1, (y - y0) % 5 ? top : shade(top, 0.72)); q(2 - h, y, 1, 1, shade(top, 0.6)); } }
}
const rails = (q , x , y0 , y1 ) => { for (const s of [-x, x - 1]) { for (let y = y0; y <= y1; y += 10) q(s, y - 6, 1, 7, STK); line(q, s, y0 - 6, s, y1 - 6, ST); } };
const raftEnd = (q , cs ) => { cs.forEach((c, i) => { const x = i * 8 - 12; q(x + 1, 16, 6, 8, c); q(x, 17, 8, 6, c); q(x + 1, 16, 4, 1, shade(c, 1.4)); q(x + 2, 18, 4, 4, shade(c, 0.72)); q(x + 3, 19, 1, 1, STK); }); q(-12, 14, 24, 2, WOOD); q(-4, 14, 1, 8, ROPE); q(4, 14, 1, 8, ROPE); };
const skiff = {
right: (q, flag) => {
q(1, -13, 46, 7, WOOD); for (let x = 1; x < 47; x += 6) { q(x, -13, 5, 7, WOODL); q(x, -13, 5, 1, shade(WOODL, 1.3)); }
[RUST, TARP, BRICK, CRUST].forEach((c, i) => drum(q, i * 12, -6, 12, 9, c)); q(0, -7, 48, 2, WOODD); for (const x of [11, 23, 35]) q(x, -7, 2, 7, ROPE);
line(q, 10, -19, -4, 1, WOODL, 2, 1); q(-6, -2, 4, 5, WOOD);
box(q, 36, -20, 9, 10, WOOD); q(33, -14, 3, 4, BRICK); q(33, -15, 2, 1, STK);
mast(q, 29, -44, 35); sail(q, -37, 22, (r) => { const w = Math.round(3 + r * 1.02); return [28 - w - (r > 6 && r < 17 ? 1 : 0), w]; }); line(q, 4, -15, 30, -16, WOOD, 1, 2); line(q, 31, -42, 46, -11, ROPE); flag(28, -45, -1);
},
front: (q, flag) => {
deck(q, -17, 15, () => 12, 3, WOODD, WOODL, WOOD, WOODD); flag(2, -45, 1); mast(q, -1, -45, 42); raftEnd(q, [RUST, TARP, CRUST]);
sail(q, -36, 27, (r) => [1 - (r >> 1), 3 + Math.round(r * 0.75)]); line(q, -13, -9, 9, -9, WOOD, 2, 2); box(q, 1, 1, 9, 10, WOOD); q(-9, 5, 6, 5, TYRE); q(-7, 6, 2, 2, STD);
},
back: (q, flag) => {
deck(q, -17, 15, () => 12, 3, WOODD, WOODL, WOOD, WOODD); box(q, -9, -17, 9, 9, WOOD); raftEnd(q, [BRICK, RUST, TARP]);
flag(-2, -45, -1); mast(q, -1, -45, 42); sail(q, -36, 27, (r) => [-1 - (r >> 2), 3 + Math.round(r * 0.75)]); line(q, -9, -9, 13, -9, WOOD, 2, 2); line(q, -3, 6, 2, 21, WOODL, 2, 1); q(1, 21, 4, 6, WOOD);
},
};
const cargoEnd = (q , y ) => { box(q, -13, y, 13, 14, WOODL); box(q, 1, y - 3, 12, 14, WOOD); box(q, -8, y - 9, 12, 12, WOOD); tarp(q, -13, y + 16, 21, 12); can(q, 8, y + 14, RUST); };
const cabinEnd = (q , y , front ) => {
sheet(q, -13, y, 26, 17, CRUST); q(-15, y - 8, 30, 9, RUST); q(-15, y - 8, 30, 2, RUSTL); q(-15, y, 30, 1, RUSTD); q(-8, y - 6, 9, 4, RUSTL);
if (front) { q(-10, y + 4, 11, 6, STK); q(-9, y + 5, 9, 4, GLASS); q(-8, y + 5, 2, 1, STL); q(4, y + 3, 7, 14, DARK); q(5, y + 4, 5, 13, TARP); } else { plate(q, -9, y + 4, 10, 8, PAINT); q(5, y + 5, 5, 4, DARK); }
};
const barge = {
right: (q, flag) => {
for (let x = 26; x < 86; x += 12) q(x, -25, 1, 9, STK); q(26, -25, 61, 1, ST); q(26, -21, 61, 1, STK);
q(1, -17, 86, 7, CONCD); q(1, -17, 86, 1, shade(CONCD, 1.3)); for (let x = 9; x < 86; x += 9) q(x, -16, 1, 6, shade(CONCD, 0.8));
for (let j = 0; j < 13; j++) q(j >> 2, j - 9, 88 - Math.round(j * 0.8) - (j >> 2), 1, RUST);
for (const [x, c] of [[12, CRUST], [54, RUSTL], [66, CRUST]] ) plate(q, x, -7, 11, 6, c); for (let x = 5; x < 80; x += 9) q(x, -7, 1, 5, RUSTD); q(2, -2, 80, 1, RUSTD);
q(0, -10, 88, 2, RUSTL); q(0, -8, 88, 1, RUSTD); bumper(q, 28, -8); bumper(q, 45, -8); bumper(q, 79, -8);
q(3, -52, 1, 16, STK); flag(2, -52, -1); sheet(q, 4, -33, 20, 20, CRUST); q(2, -38, 24, 5, RUST); q(2, -38, 24, 1, RUSTL); q(2, -34, 24, 1, RUSTD); q(15, -30, 7, 5, STK); q(16, -29, 5, 3, GLASS); q(6, -28, 7, 15, DARK); q(7, -27, 5, 14, TARP);
box(q, 30, -26, 13, 13, WOOD); box(q, 43, -28, 13, 15, WOODL); box(q, 36, -38, 12, 12, WOOD); tarp(q, 58, -26, 16, 13); can(q, 76, -23, RUST);
},
front: (q, flag) => { deck(q, -30, 30, () => 18, 9, RUST, CONCD, RUSTL, RUSTD); q(-13, -55, 1, 12, STK); flag(-12, -55, 1); cabinEnd(q, -36, true); rails(q, 18, -14, 26); cargoEnd(q, -8); for (const x of [-14, -4, 7]) bumper(q, x, 32); },
back: (q, flag) => { deck(q, -30, 30, () => 18, 9, RUST, CONCD, RUSTL, RUSTD); rails(q, 18, -22, 28); cargoEnd(q, -24); q(12, -12, 1, 18, STK); flag(11, -12, -1); cabinEnd(q, 11, false); plate(q, -11, 32, 12, 6, CRUST); bumper(q, 6, 32); },
};
const bridgeEnd = (q , y , front , flag ) => {
q(8, y - 26, 2, 16, STK); flag(10, y - 26, 1);
q(-13, y, 26, 19, STD); q(-13, y, 2, 19, ST); q(10, y, 3, 19, shade(STD)); q(-15, y - 11, 30, 12, ST); q(-15, y - 11, 30, 2, STL); q(-15, y, 30, 1, STK); q(-11, y - 7, 9, 5, STD); q(-9, y - 6, 5, 3, STK);
if (front) { q(-11, y + 3, 22, 6, STK); for (const x of [-10, -3, 4]) { q(x, y + 4, 6, 4, GLASS); q(x, y + 4, 2, 1, STL); } plate(q, -11, y + 11, 10, 7, RUST); plate(q, 1, y + 11, 9, 7, CRUST); lamp(q, -2, y - 13, 4, 4); }
else { q(-4, y + 5, 9, 14, STK); q(-3, y + 6, 7, 13, RUST); q(2, y + 12, 1, 2, STL); plate(q, 6, y + 4, 6, 7, CRUST); q(-12, y - 20, 7, 17, RUST); q(-12, y - 20, 2, 17, RUSTL); q(-12, y - 20, 7, 2, STK); }
};
const bow = (t ) => (t < 0 ? 19 : Math.max(2, Math.round(19 * Math.sqrt(Math.max(0, 1 - (t / 26) ** 2)))));
const gunboat = {
right: (q, flag) => {
const top = (x ) => -12 - Math.round(Math.max(0, x - 66) * 0.12), low = (x ) => (x < 98 ? 3 : 3 - Math.round((x - 97) * 1.1)), P = [ST, STD, RUST, STD, CRUST, STD, ST, RUST];
for (let x = 2; x < 108; x++) { q(x, top(x) - 6, 1, 6, x % 6 ? WOOD : WOODD); q(x, top(x) - 6, 1, 1, WOODL); }
for (let x = 0; x < 112; x++) {
const t = top(x), b = low(x), c = P[Math.floor(x / 14)] , s = x % 14; q(x, t, 1, Math.max(1, b - t), s === 0 ? shade(c, 1.25) : s === 13 ? shade(c, 0.6) : c);
if (s === 2 || s === 11) { q(x, t + 4, 1, 1, STK); q(x, Math.min(b, -4), 1, 1, STK); } if (b > -2) q(x, -2, 1, 5, BRICK); q(x, t, 1, 2, STL); q(x, t + 2, 1, 1, shade(c, 0.6));
}
pipe(q, 104, -7, 114, -9, ST);
for (const x of [4, 12, 20]) q(x, -27, 1, 10, STK); q(4, -27, 17, 1, ST); can(q, 5, -25, RUST); can(q, 14, -25, TARP);
q(26, -41, 7, 25, RUST); q(26, -41, 2, 25, RUSTL); q(31, -41, 2, 25, RUSTD); q(25, -42, 9, 3, STK); q(26, -34, 7, 2, STK);
q(44, -61, 2, 22, STK); q(44, -61, 1, 22, ST); flag(43, -61, -1); q(37, -38, 31, 24, STD); q(37, -38, 2, 24, ST); q(65, -38, 3, 24, shade(STD)); q(35, -42, 35, 5, ST); q(35, -42, 35, 1, STL); q(35, -38, 35, 1, STK);
q(46, -35, 22, 6, STK); for (const x of [47, 54, 61]) { q(x, -34, 6, 4, GLASS); q(x, -34, 2, 1, STL); } plate(q, 48, -27, 9, 9, RUST); plate(q, 58, -26, 8, 8, CRUST); q(39, -31, 6, 15, STK); q(40, -30, 4, 14, RUSTD); q(60, -44, 3, 2, STK); lamp(q, 61, -47, 5, 4);
q(84, -25, 8, 9, STK); q(86, -25, 2, 9, STD); pipe(q, 90, -30, 109, -32, ST); q(107, -34, 4, 5, STK); q(107, -34, 4, 1, STD);
q(81, -36, 11, 14, PAINT); q(81, -36, 11, 2, shade(PAINT, 1.4)); q(89, -34, 3, 12, shade(PAINT)); q(83, -31, 4, 1, STK); q(82, -23, 10, 1, shade(PAINT, 0.6));
for (const [x, y] of [[74, -20], [82, -21], [90, -22], [78, -24]] ) bag(q, x, y);
},
front: (q, flag) => {
deck(q, -39, 38, (y) => bow(y - 12), 11, STD, WOOD, STL, BRICK); rails(q, 19, -30, 8); can(q, 6, -40, TARP); q(-12, -46, 7, 20, RUST); q(-12, -46, 2, 20, RUSTL); q(-12, -46, 7, 2, STK); bridgeEnd(q, -20, true, flag);
for (const [x, y] of [[-14, 8], [6, 8], [-14, 13], [6, 13]] ) bag(q, x, y);
q(-9, 3, 18, 13, PAINT); q(-9, 3, 18, 2, shade(PAINT, 1.4)); q(6, 5, 3, 11, shade(PAINT)); q(-9, 15, 18, 1, shade(PAINT, 0.6)); q(-3, 8, 6, 5, STK); q(-2, 11, 4, 17, STD); q(-2, 11, 1, 17, STL); q(-3, 27, 6, 4, STK); q(-1, 28, 2, 2, EYE);
q(-1, 39, 2, 12, STL); q(1, 39, 1, 12, STK);
},
back: (q, flag) => {
deck(q, -39, 36, (y) => bow(-14 - y), 12, STD, WOOD, STL, BRICK); rails(q, 19, -6, 32); q(-2, -52, 4, 20, STD); q(-2, -52, 1, 20, STL); q(-3, -54, 6, 4, STK); q(-9, -36, 18, 13, PAINT); q(-9, -36, 18, 2, shade(PAINT, 1.4)); q(-5, -30, 10, 7, STK); q(-4, -29, 4, 3, STD);
bridgeEnd(q, -5, false, flag); can(q, -14, 21, TARP); can(q, -5, 22, RUST); q(5, 24, 9, 8, SHADE); q(6, 25, 7, 5, ROPE); q(8, 26, 3, 3, SHADE); plate(q, -15, 39, 14, 7, RUST); plate(q, 2, 39, 12, 7, CRUST);
},
};
const SHIPS = { skiff, barge, gunboat };
const SIZE = { skiff: [48, 47, 12, 47, 16, 8], barge: [88, 54, 18, 57, 30, 10], gunboat: [112, 63, 19, 56, 38, 13] };
export function shipPic(kind , view , frame , flagColour , wreck ) {
const [len, up, hw, upE, hl, face] = SIZE[kind], side = view === 'right', f = wreck ? 0 : frame;
const w = side ? len + 18 : hw * 2 + 18, ax = w >> 1, ay = side ? up : upE, h = side ? up + 4 : upE + hl + face + 10, ox = side ? 9 : ax;
return { w, h, ax, ay, raw: true, paint: (p) => {
const cloth = (q ) => (x , y , dir ) => { const c = wreck ? SHADE : flagColour; for (let i = 0; i < (wreck ? 5 : 10); i++) { const d = (i + f * 3) % 6 < 3 ? 0 : 1; q(x + dir * i, y + d, 1, 6, i % 6 < 3 ? c : shade(c, 0.85)); q(x + dir * i, y + d, 1, 1, shade(c, 1.3)); } };
const paint = (q ) => SHIPS[kind][view](q, cloth(q));
if (wreck) {
const lean = side ? Math.round(len * 0.17) : 7, sink = side ? 2 : 3;
afloat(p, w, h, (_, y) => y > ay + (side ? 0 : 5), (q) => paint((x, y, ww, hh, c) => { for (let i = x; i < x + ww; i++) q(i + ox, y + ay + sink + Math.floor(((i + (side ? 0 : hw)) * lean) / (side ? len : hw * 2)), 1, hh, burn(c)); }));
return;
}
if (side) {
p(w - 11 - f, ay - 1, 5, 2, FOAM); p(w - 13, ay + 1, 10 + f, 1, FOAM); p(w - 9, ay + 2, 7, 1, FOAMD); p(2 - f, ay, 8, 1, FOAM); p(1 + f, ay + 2, 10, 1, FOAMD);
} else {
const s = view === 'front' ? 1 : -1, hh = (y ) => (kind === 'gunboat' ? bow(s * y - (s > 0 ? 12 : 14)) : hw);
for (let y = 4 - hl; y <= hl; y++) { const a = hh(y), l = Math.floor(rand(y >> 1, f, 31) * 4), r = Math.floor(rand(y >> 1, f, 32) * 4), t = ay + y + face; p(ax - a - 1 - l, t, a * 2 + 2 + l + r, 1, FOAMD); if (l + r > 2) p(ax - a - (l >> 1) - 1, t, a * 2 + 2 + (l >> 1) + (r >> 1), 2, FOAM); }
if (s < 0) for (const [k, n] of [[4, hw + 1], [6, hw - 3], [8, hw - 8]] ) p(ax - n + f, ay + hl + face + k, n * 2 - f * 2, 1, k > 5 ? FOAMD : FOAM);
}
afloat(p, w, h, side ? (_, y) => y > ay : () => false, (q) => paint(moved(q, ox, ay - f)), f);
} };
}
