/*! OpLord (c) 2026 littleapp.link */
import { line, shade } from './paint.js';
import { bricks, planks, sheet, tyre } from './parts.js';
import {
BONE, BRICK, CACT, CACTD, CACTL, CONC, CONCD, CONCL, CRIMSON, CRUST, DARK, DUNE, DUNED, DUNEL, GLASS, K, LEAF, LEAFD, LEAFL, LENS, MUD, MUDD, MUDL, PAINT, PANEL, PANELL, PLASTER,
ROPE, RUST, RUSTD, RUSTL, SACK, SACKD, SALT, SALTD, SALTL, SHARD, SHARDD, SHARDL, SLATE, SPARK, SPARKL, ST, STD, STK, STL, STRAW, TARP, THATCH, TILE, TOWN, WALK, WALL, WALLD, WALLL,
WHITE, WOOD, WOODD, WOODL,
} from './palette.js';
const pic = (w , h , paint ) => ({ w, h, ax: w >> 1, ay: h - 2, paint });
const FACE = 24, DEEP = 14;
function face(p , x , y , w , h ) {
bricks(p, x, y, w, h, WALL, 8); p(x, y, w, 2, WALLD); p(x, y + h - 2, w, 2, WALLD);
}
const wallH = {
w: 32, h: DEEP + FACE + 5, ax: 16, ay: DEEP + FACE + 3, raw: true, paint: (p) => {
p(0, 4, 32, DEEP, WALK); p(0, 3, 32, 1, K); p(0, 4, 32, 2, WALLL); p(0, 6, 32, 1, WALLD);
for (let x = 3; x < 32; x += 8) p(x, 8, 1, 7, WALL);
face(p, 0, 4 + DEEP, 32, FACE);
for (const [x, c] of [[1, WALLL], [12, WALLL], [23, CRUST]] ) { p(x - 1, 12, 9, 7, K); p(x, 13, 7, 7, c); p(x, 13, 7, 1, shade(c, 1.3)); p(x + 5, 14, 2, 6, shade(c, 0.8)); }
p(0, 42, 32, 1, K);
},
};
const wallV = {
w: DEEP + 2, h: 32 + FACE + 1, ax: 8, ay: 32 + FACE - 1, raw: true, paint: (p) => {
p(0, 0, 16, 56, K); p(1, 0, 14, 32, WALK);
for (let y = 4; y < 32; y += 8) p(5, y, 6, 1, WALL);
for (const x of [1, 12]) for (let y = 0; y < 32; y += 11) { const c = x === 1 && y === 11 ? CRUST : WALLL; p(x, y, 3, 8, c); p(x, y, 3, 1, shade(c, 1.3)); p(x, y + 7, 3, 1, WALLD); p(x, y + 8, 3, 3, WALL); }
face(p, 1, 32, 14, FACE); p(0, 56, 16, 1, K);
},
};
function post(p , x , foot , h , w = 8, rim = -1) {
if (rim >= 0) p(rim, foot - h, 1, h, K); else p(x, foot - h - 1, w, 1, K);
bricks(p, x, foot - h, w, h, WALLL, 6); p(x, foot - h, w, 3, shade(WALLL, 1.3)); p(x + w - 2, foot - h + 3, 2, h - 3, WALLD); p(x, foot - 2, w, 2, WALLD);
}
function leaf(p , x , y , w , h ) {
p(x, y, w, h, RUST); for (let i = 0; i < w; i += 4) { p(x + i, y, 1, h, RUSTL); p(x + i + 3, y, 1, h, RUSTD); }
for (const j of [3, h - 6]) { p(x, y + j, w, 3, STD); p(x, y + j, w, 1, ST); for (let i = 2; i < w; i += 6) p(x + i, y + j + 1, 1, 1, STL); }
}
const gateH = (state ) => pic(66, 58, (p) => {
if (state === 'shut') { leaf(p, 9, 24, 24, 33); leaf(p, 33, 24, 24, 33); p(32, 24, 2, 33, K); p(24, 38, 18, 4, WOODL); p(24, 41, 18, 1, WOODD); }
if (state === 'open') { leaf(p, 9, 26, 6, 31); leaf(p, 51, 26, 6, 31); p(15, 26, 1, 31, K); p(50, 26, 1, 31, K); }
if (state === 'broken') {
leaf(p, 9, 24, 7, 33); p(14, 24, 3, 9, RUSTD); p(13, 45, 4, 12, RUST); line(p, 57, 26, 46, 44, RUST, 5, 3); line(p, 57, 26, 46, 44, RUSTL, 5, 1);
line(p, 18, 54, 34, 51, WOOD, 3, 2); line(p, 30, 55, 44, 53, RUST, 3, 2); p(22, 50, 6, 2, STD); p(40, 49, 5, 2, STD); p(36, 55, 3, 2, WALLL); p(47, 54, 4, 3, WALL);
}
post(p, 1, 57, 44, 8, 9); post(p, 57, 57, 44, 8, 56);
if (state === 'broken') { p(9, 12, 14, 7, WALL); p(9, 12, 14, 2, WALLL); p(23, 13, 3, 4, WALL); p(47, 12, 10, 8, WALL); p(47, 12, 10, 2, WALLL); p(26, 14, 2, 2, WALLD); return; }
p(1, 4, 64, 9, WALK); p(1, 4, 64, 2, WALLL); p(8, 11, 50, 1, K); sheet(p, 8, 12, 50, 10, CRUST); p(8, 22, 50, 2, WOODD); p(8, 21, 50, 1, WOODL);
for (const x of [1, 57]) { p(x, 6, 8, 8, WALLL); p(x, 6, 8, 1, shade(WALLL, 1.3)); p(x + 6, 7, 2, 7, WALLD); }
p(28, 13, 10, 8, K); p(29, 14, 8, 6, PAINT); p(29, 14, 8, 1, shade(PAINT, 1.4)); p(31, 16, 4, 2, DARK);
});
const gateV = (state ) => ({
w: 46, h: 98, ax: 12, ay: 96, paint: (p) => {
const back = 41, front = 97;
post(p, 6, back, 30, 12);
if (state === 'shut') {
p(8, 24, 8, 42, K); p(9, 24, 6, 42, RUST); p(9, 24, 2, 42, RUSTL); p(14, 24, 1, 42, RUSTD); for (let y = 28; y < 66; y += 8) p(9, y, 6, 2, STD); p(9, 44, 6, 1, K); p(16, 38, 3, 14, WOODL); p(18, 38, 1, 14, WOODD);
}
if (state === 'open') { leaf(p, 19, 16, 23, 26); p(18, 16, 1, 26, K); }
if (state === 'broken') { leaf(p, 19, 22, 9, 20); p(24, 20, 4, 9, RUSTD); line(p, 14, 58, 26, 64, RUST, 4, 3); line(p, 14, 58, 26, 64, RUSTL, 4, 1); line(p, 8, 50, 18, 53, WOOD, 3, 2); p(24, 52, 5, 2, STD); p(10, 62, 4, 3, WALL); p(20, 70, 3, 2, WALLL); }
post(p, 6, front, 30, 12);
if (state === 'open') { leaf(p, 19, 70, 23, 26); p(18, 70, 1, 26, K); }
for (const y of [back - 30, front - 30]) { p(8, y - 5, 8, 6, CRUST); p(8, y - 5, 8, 1, shade(CRUST, 1.3)); p(14, y - 4, 2, 5, STD); }
},
});
function skinned(p , k , x , y , w , h , c ) {
if (k === 'planks') planks(p, x, y, w, h, c);
else if (k === 'brick') bricks(p, x, y, w, h, c, 6);
else if (k === 'block') bricks(p, x, y, w, h, c, 12);
else if (k === 'ribs') { p(x, y, w, h, c); for (let i = 1; i < w; i += 4) { p(x + i, y, 1, h, shade(c, 1.22)); if (i + 2 < w) p(x + i + 2, y, 1, h, shade(c, 0.75)); } }
else { p(x, y, w, h, c); p(x, y + h - 4, w, 4, shade(c, 0.84)); for (const [a, b] of [[7, 5], [21, 13], [44, 8], [52, 17], [33, 4]] ) if (a + 5 < w && b + 1 < h) { p(x + a, y + b, 5, 1, shade(c, 0.82)); p(x + a + 2, y + b + 1, 1, 2, shade(c, 0.82)); } }
p(x, y, w, 3, shade(c, 0.55)); p(x, y + 3, 1, h - 3, shade(c, 1.25)); p(x + w - 2, y + 3, 2, h - 3, shade(c, 0.66)); p(x, y + h - 1, w, 1, shade(c, 0.55));
}
function roofed(p , k , x , y , w , h , c ) {
const l = shade(c, 1.24), d = shade(c, 0.76);
if (k === 'sheet') { sheet(p, x, y, w, h, c); p(x, y + (h >> 1), w, 1, d); }
else if (k === 'flat') { p(x, y, w, h, l); p(x, y, w, 2, shade(c, 1.45)); p(x + 4, y + 5, w - 8, h - 9, c); p(x + 4, y + 5, w - 8, 3, d); p(x + 4, y + 5, 3, h - 9, d); }
else if (k === 'tarp') { p(x, y, w, h, c); for (let i = 0; i < w - 4; i += 9) line(p, x + i, y, x + i + 3, y + h - 1, i % 2 ? l : d); p(x, y, w, 1, l); for (let i = 1; i < w; i += 8) p(x + i, y + h - 1, 4, 2, d); p(x, y + (h >> 1), w, 1, d); }
else {
p(x, y, w, h, c);
for (let j = 0, r = 0; j < h; j += 4, r++) { p(x, y + j, w, 1, j < h / 2 ? l : shade(c, 1.1)); if (j + 3 < h) p(x, y + j + 3, w, 1, d); for (let i = (r & 1) * 3; i < w; i += k === 'tile' ? 6 : 5) p(x + i, y + j + 1, 1, Math.min(k === 'tile' ? 3 : 2, h - j - 1), d); }
p(x, y, w, 2, shade(c, 1.4)); p(x, y + h - 1, w, 1, shade(c, 0.55));
}
}
function opening(p , x , foot , w , h , c ) {
p(x - 1, foot - h - 1, w + 2, h + 1, DARK); p(x, foot - h, w, h, c); p(x, foot - h, w, 1, shade(c, 1.3)); p(x, foot - h, 1, h, shade(c, 1.3));
for (let i = 4; i < w - 1; i += 4) p(x + i, foot - h + 1, 1, h - 1, shade(c, 0.72)); p(x + w - 3, foot - (h >> 1), 2, 2, SPARK); p(x - 1, foot - 1, w + 2, 1, CONCL);
}
function pane(p , x , y , lit ) {
p(x, y, 9, 8, WOODD); p(x + 1, y + 1, 7, 6, lit ? LENS : DARK); p(x + 1, y + 1, 2, 2, lit ? SPARKL : GLASS); p(x + 4, y + 1, 1, 6, WOODD); p(x - 1, y + 8, 11, 1, WOODL);
}
const house = (o ) => pic(o.w + 2, o.roofH + o.wallH + 8, (p) => {
const y = 6 + o.roofH, foot = y + o.wallH + 1;
skinned(p, o.skin, 3, y, o.w - 4, o.wallH + 1, o.wc);
roofed(p, o.roof, 1, 6, o.w, o.roofH, o.rc);
for (const x of o.win ?? []) pane(p, x, y + 6, o.lit ?? false);
if (o.door !== undefined) opening(p, o.door, foot, o.dw ?? 12, Math.min(19, o.wallH - 3), o.dc ?? WOOD);
o.more?.(p, y, foot);
});
function chimney(p , x , h , c ) { p(x, 1, 6, h, c); p(x, 1, 2, h, shade(c, 1.3)); p(x - 1, 1, 8, 2, shade(c, 0.6)); }
function plate(p , x , y , art ) {
p(x - 2, y - 3, 17, 1, STK); p(x + 2, y - 2, 1, 2, STK); p(x + 10, y - 2, 1, 2, STK); p(x - 1, y - 1, 15, 14, K); p(x, y, 13, 12, WOODL); p(x, y, 13, 1, shade(WOODL, 1.35)); p(x, y + 11, 13, 1, WOOD); art((a, b, w, h, c) => p(x + a, y + b, w, h, c));
}
function blob(p , cx , cy , r , c ) {
for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r + r * 0.7 - y * y)); p(cx - w, cy + y, w * 2 + 1, 1, c); }
}
export const BUILT = {
'wall-h': wallH,
'wall-v': wallV,
'wall-tower': pic(38, 74, (p) => {
bricks(p, 3, 30, 32, 43, WALL, 8); p(3, 30, 4, 43, WALLL); p(29, 30, 6, 43, WALLD); p(3, 69, 32, 4, WALLD); p(3, 30, 32, 3, K);
p(15, 42, 7, 10, K); p(16, 43, 5, 8, DARK); p(14, 52, 9, 1, WALLL); sheet(p, 23, 56, 9, 9, RUST);
planks(p, 1, 20, 36, 11, WOOD); p(1, 20, 2, 11, WOODL); p(6, 23, 5, 3, DARK); p(16, 23, 5, 3, DARK); p(26, 23, 5, 3, DARK);
for (const x of [2, 34]) p(x, 9, 2, 12, WOODL); p(4, 12, 30, 8, K); p(17, 8, 2, 12, WOOD);
for (let i = 0; i < 9; i++) p(14 - i * 1.6 | 0, 1 + i, 9 + i * 3.2 | 0, 1, i === 0 ? RUSTL : i > 6 ? RUSTD : i % 2 ? RUST : shade(RUST, 1.12));
}),
'gate-shut-h': gateH('shut'), 'gate-open-h': gateH('open'), 'gate-broken-h': gateH('broken'),
'gate-shut-v': gateV('shut'), 'gate-open-v': gateV('open'), 'gate-broken-v': gateV('broken'),
stairs: pic(30, 40, (p) => { for (let i = 0; i < 7; i++) { const y = 1 + (i * (i + 9)) / 2.6 | 0, z = i === 6 ? 39 : 1 + ((i + 1) * (i + 10)) / 2.6 | 0, m = 7 - i; p(m, y, 30 - m * 2, z - y, WALLD); p(m, y, 30 - m * 2, Math.ceil((z - y) * 0.55), shade(WALLL, 1.3)); p(m, y, 2, z - y, WALLL); p(28 - m, y, 2, z - y, shade(WALLD, 0.8)); } p(10, 9, 2, 1, WALL); p(18, 21, 4, 1, WALL); }),
house0: house({ w: 64, roofH: 32, wallH: 26, roof: 'tile', rc: TILE, skin: 'brick', wc: BRICK, door: 12, dc: TARP, win: [32, 47], more: (p) => { chimney(p, 46, 12, SLATE); p(24, 19, 11, 8, shade(TILE, 0.7)); p(25, 20, 9, 6, WOODL); p(25, 22, 9, 1, WOOD); } }),
house1: house({ w: 64, roofH: 34, wallH: 24, roof: 'flat', rc: PLASTER, skin: 'plaster', wc: PLASTER, door: 40, dc: RUST, win: [10, 23], more: (p, y) => { for (let x = 6; x < 62; x += 9) p(x, y - 1, 3, 3, WOODD); p(12, 17, 14, 9, TARP); p(12, 17, 14, 1, shade(TARP, 1.4)); p(16, 19, 2, 5, WHITE); p(20, 19, 3, 4, TOWN[0] ); p(42, 14, 8, 11, STD); p(42, 14, 3, 11, ST); p(41, 13, 10, 2, STK); } }),
house2: house({ w: 64, roofH: 32, wallH: 26, roof: 'sheet', rc: CRUST, skin: 'planks', wc: WOOD, door: 27, dc: MUDD, win: [9, 48], more: (p, y) => { chimney(p, 10, 14, STD); sheet(p, 38, 12, 18, 12, RUST); tyre(p, 26, 28); p(23, y + 1, 21, 4, SACK); p(23, y + 5, 21, 1, SACKD); p(24, y + 6, 1, 5, WOODL); p(42, y + 6, 1, 5, WOODL); } }),
house3: house({ w: 64, roofH: 30, wallH: 28, roof: 'tarp', rc: TOWN[1] , skin: 'ribs', wc: SLATE, door: 45, dc: WOODL, win: [9], more: (p, y, f) => { p(22, y + 7, 16, 9, K); p(23, y + 8, 14, 7, WHITE); p(23, y + 8, 14, 2, TOWN[5] ); p(26, y + 11, 8, 2, SACKD); p(7, f - 7, 12, 7, WOOD); p(7, f - 7, 12, 1, WOODL); p(8, f - 10, 3, 3, LEAFL); p(12, f - 11, 3, 4, LEAF); p(16, f - 9, 2, 2, LEAFL); p(30, 10, 12, 8, shade(TOWN[2] , 0.95)); p(30, 10, 12, 1, SPARKL); } }),
house4: house({ w: 64, roofH: 34, wallH: 24, roof: 'thatch', rc: THATCH, skin: 'mud', wc: MUDL, door: 26, dc: WOOD, win: [8, 46], more: (p, y, f) => { p(20, 11, 24, 2, WOOD); p(20, 11, 24, 1, WOODL); p(42, f - 7, 7, 7, RUSTL); p(41, f - 5, 9, 4, RUSTL); p(43, f - 8, 5, 1, DARK); p(48, f - 4, 2, 4, RUST); p(44, y - 1, 1, 4, ROPE); p(43, y + 3, 3, 3, BRICK); } }),
house5: house({ w: 64, roofH: 30, wallH: 28, roof: 'flat', rc: CONC, skin: 'block', wc: CONC, door: 10, dc: STD, win: [29, 46], more: (p, y) => { sheet(p, 34, 12, 22, 14, PANEL); for (let i = 34; i < 56; i += 7) p(i, 12, 1, 14, ST); p(34, 18, 22, 1, ST); p(35, 13, 4, 1, PANELL); p(12, 13, 1, 12, STK); p(9, 14, 7, 1, STK); p(10, 17, 5, 1, STK); p(27, y + 16, 30, 2, RUST); p(44, y + 18, 2, 5, RUST); } }),
hall: pic(98, 98, (p) => {
skinned(p, 'block', 4, 52, 90, 42, PLASTER); roofed(p, 'tile', 1, 20, 96, 34, SLATE);
skinned(p, 'plaster', 28, 28, 42, 50, PLASTER); for (let i = 0; i < 17; i++) p(48 - i * 1.5 | 0, 12 + i, 2 + i * 3, 1, i < 2 ? RUSTL : i > 14 ? RUSTD : i % 4 === 3 ? shade(RUST, 0.8) : RUST);
p(47, 1, 4, 12, STD); p(47, 1, 1, 12, ST); p(45, 4, 8, 2, SPARK);
p(43, 33, 12, 12, K); p(44, 34, 10, 10, LENS); p(46, 36, 3, 3, SPARKL); p(48, 34, 2, 10, WOODD); p(44, 38, 10, 2, WOODD);
for (const x of [29, 37, 56, 64]) { p(x - 1, 50, 7, 40, K); p(x, 50, 5, 39, CONCL); p(x, 50, 2, 39, WHITE); p(x + 4, 50, 1, 39, CONCD); p(x - 1, 49, 7, 3, CONC); p(x - 1, 87, 7, 3, CONC); }
p(42, 56, 14, 34, K); p(43, 57, 12, 33, WOOD); p(43, 57, 1, 33, WOODL); p(48, 57, 2, 33, WOODD); for (const y of [62, 74]) p(43, y, 12, 2, SPARK); p(46, 69, 1, 2, SPARK); p(51, 69, 1, 2, SPARK);
for (const x of [9, 19, 74, 84]) pane(p, x, 62, true); for (const x of [13, 79]) { p(x, 75, 6, 12, CRIMSON); p(x, 75, 6, 1, shade(CRIMSON, 1.3)); p(x + 2, 78, 2, 3, SPARK); p(x + 1, 87, 1, 1, CRIMSON); p(x + 4, 87, 1, 1, CRIMSON); }
p(24, 90, 50, 3, CONCL); p(20, 93, 58, 3, CONC); p(24, 92, 50, 1, CONCD); p(20, 96, 58, 1, CONCD); p(4, 94, 16, 3, WALLD); p(78, 94, 16, 3, WALLD);
}),
tavern: house({ w: 64, roofH: 32, wallH: 26, roof: 'tile', rc: shade(RUST, 0.85), skin: 'planks', wc: WOODL, door: 9, dc: RUSTD, win: [26], lit: true, more: (p, y, f) => {
chimney(p, 48, 12, BRICK); plate(p, 43, y + 2, (q) => { q(3, 3, 6, 8, STRAW); q(3, 3, 2, 8, SPARK); q(3, 1, 6, 3, WHITE); q(2, 2, 2, 2, WHITE); q(9, 5, 2, 1, STRAW); q(10, 5, 1, 4, STRAW); q(9, 8, 2, 1, STRAW); });
p(40, f - 8, 8, 8, WOOD); p(40, f - 8, 8, 1, WOODL); p(40, f - 6, 8, 1, STD); p(40, f - 2, 8, 1, STD); p(50, f - 6, 11, 2, WOODL); p(51, f - 4, 2, 4, WOODD); p(58, f - 4, 2, 4, WOODD); p(53, f - 8, 2, 2, STRAW);
} }),
shop: house({ w: 64, roofH: 30, wallH: 28, roof: 'flat', rc: TOWN[1] , skin: 'plaster', wc: PLASTER, door: 45, dc: TARP, more: (p, y, f) => {
p(5, y + 9, 34, 11, K); p(6, y + 10, 32, 9, DARK); for (const [x, c] of [[8, RUSTL], [14, LEAFL], [20, STL], [26, STRAW], [32, TOWN[5] ]] ) { p(x, y + 13, 4, 5, c); p(x, y + 13, 4, 1, shade(c, 1.35)); } p(5, y + 19, 34, 2, WOODL); p(5, y + 21, 34, f - y - 21, WOOD);
for (let i = 0; i < 38; i++) { const c = (i >> 2) & 1 ? WHITE : TOWN[1] ; p(3 + i, y + 1, 1, 7, c); p(3 + i, y + 8, 1, i % 4 === 1 || i % 4 === 2 ? 2 : 1, shade(c, 0.75)); }
plate(p, 25, y - 21, (q) => { q(3, 4, 7, 7, SACK); q(4, 2, 5, 1, SACK); q(4, 3, 5, 1, ROPE); q(3, 4, 2, 7, shade(SACK, 1.4)); q(5, 6, 3, 3, SPARK); q(6, 7, 1, 1, SPARKL); });
} }),
stable: house({ w: 64, roofH: 32, wallH: 26, roof: 'sheet', rc: RUST, skin: 'planks', wc: WOOD, more: (p, y, f) => {
p(5, y + 4, 28, 23, K); p(6, y + 5, 26, 22, DARK); p(8, y + 13, 5, 10, RUSTL); p(10, y + 9, 5, 6, RUSTL); p(13, y + 10, 5, 4, RUSTL); p(9, y + 9, 2, 6, K); p(15, y + 10, 1, 1, K); p(11, y + 7, 1, 2, RUSTL); p(17, y + 11, 1, 2, shade(RUSTL, 0.6));
p(20, f - 8, 11, 8, STRAW); p(22, f - 10, 7, 3, STRAW); p(20, f - 5, 11, 1, THATCH); p(23, f - 9, 3, 1, SPARKL); p(6, f - 9, 14, 2, WOODL); p(6, f - 4, 14, 2, WOODL); p(19, f - 11, 2, 11, WOODL);
plate(p, 42, y + 2, (q) => { q(3, 2, 2, 7, ST); q(8, 2, 2, 7, STD); q(4, 8, 5, 2, ST); q(3, 2, 1, 6, STL); q(5, 9, 3, 1, STL); });
p(38, f - 6, 22, 6, STD); p(38, f - 6, 22, 1, ST); p(39, f - 5, 20, 2, STRAW);
} }),
flagpole: pic(14, 64, (p) => { p(5, 3, 3, 56, WOOD); p(5, 3, 1, 56, WOODL); p(4, 1, 5, 3, SPARK); p(4, 1, 2, 1, SPARKL); p(1, 58, 12, 5, CONC); p(1, 58, 12, 2, CONCL); p(3, 55, 7, 3, STD); p(8, 45, 2, 3, ROPE); }),
stall: pic(44, 38, (p) => {
for (const x of [3, 39]) p(x, 10, 2, 27, WOODL); p(5, 14, 34, 9, DARK); for (let i = 0; i < 42; i++) { const c = Math.floor(i / 5) & 1 ? WHITE : TOWN[0] ; p(1 + i, 2, 1, 9, c); p(1 + i, 2, 1, 1, shade(c, 1.3)); p(1 + i, 11, 1, i % 5 === 0 || i % 5 === 4 ? 1 : 3, shade(c, 0.76)); }
planks(p, 2, 25, 40, 11, WOOD); p(2, 22, 40, 3, WOODL); for (const [x, c] of [[5, RUSTL], [13, LEAFL], [21, STRAW], [30, BRICK]] ) { p(x, 19, 7, 4, c); p(x + 1, 18, 5, 1, shade(c, 1.35)); p(x + 5, 20, 2, 3, shade(c, 0.75)); p(x + 2, 20, 1, 1, shade(c, 1.35)); }
p(16, 13, 1, 4, ROPE); p(15, 14, 3, 3, RUST); p(28, 13, 1, 3, ROPE); p(27, 14, 3, 4, ST);
}),
lamp: pic(16, 40, (p) => { p(6, 8, 3, 29, STD); p(6, 8, 1, 29, ST); p(6, 5, 7, 2, STD); p(9, 7, 5, 6, K); p(10, 8, 3, 4, LENS); p(10, 8, 2, 2, SPARKL); p(9, 6, 5, 1, STK); p(4, 35, 7, 4, CONCD); p(4, 35, 7, 1, CONCL); }),
tent: pic(50, 38, (p) => {
for (let y = 0; y < 34; y++) { const w = 4 + y * 1.25 | 0; p(Math.max(1, 24 - w * 0.5 - y * 0.1 | 0), 3 + y, w, 1, SACK); p(Math.max(1, 24 - w * 0.5 - y * 0.1 | 0), 3 + y, w * 0.4 | 0, 1, shade(SACK, 1.28)); p(24 + w * 0.22 | 0, 3 + y, w * 0.26 | 0, 1, SACKD); }
for (let y = 0; y < 21; y++) p(23 - y * 0.32 | 0, 16 + y, 1 + y * 0.62 | 0, 1, DARK); p(23, 1, 2, 4, WOODL); p(10, 22, 6, 6, TARP); p(10, 22, 6, 1, shade(TARP, 1.4)); line(p, 40, 20, 46, 35, ROPE); line(p, 9, 20, 3, 35, ROPE); p(1, 35, 2, 2, WOOD); p(46, 35, 2, 2, WOOD); p(4, 36, 38, 1, SACKD);
}),
ladder: pic(20, 58, (p) => { for (const x of [4, 13]) { p(x, 4, 3, 52, WOOD); p(x, 4, 1, 52, WOODL); p(x, 3, 3, 2, STL); } for (let y = 9; y < 55; y += 6) { p(6, y, 8, 2, WOODL); p(6, y + 1, 8, 1, WOODD); } p(3, 8, 5, 2, ROPE); p(12, 8, 5, 2, ROPE); }),
'siege-tower': pic(46, 84, (p) => {
p(6, 12, 34, 64, WOOD); for (let y = 12; y < 76; y += 8) { p(6, y, 34, 1, WOODL); p(6, y + 7, 34, 1, WOODD); } p(6, 12, 3, 64, WOODL); p(37, 12, 3, 64, WOODD);
p(9, 30, 13, 17, RUST); p(9, 30, 13, 2, RUSTL); p(24, 44, 13, 17, CRUST); p(24, 44, 13, 2, shade(CRUST, 1.35)); p(12, 58, 10, 13, STD); p(12, 58, 10, 1, ST); p(15, 14, 16, 13, DARK); p(13, 26, 20, 4, WOODL); p(13, 29, 20, 1, WOODD);
for (const x of [6, 14, 22, 30, 36]) p(x, 6, 4, 7, x & 2 ? RUST : WOODL); p(33, 1, 1, 8, ST); p(34, 1, 7, 4, CRIMSON); for (const x of [5, 32]) { p(x, 72, 9, 9, STK); p(x + 1, 73, 7, 7, WOODD); p(x + 3, 75, 3, 3, STL); }
}),
catapult: pic(54, 40, (p) => { p(4, 28, 44, 4, WOOD); p(4, 28, 44, 1, WOODL); for (const x of [6, 36]) { p(x, 29, 9, 9, STK); p(x + 1, 30, 7, 7, WOODD); p(x + 3, 32, 3, 3, STL); } line(p, 18, 28, 26, 10, WOODL, 3, 2); line(p, 36, 28, 27, 10, WOODD, 3, 2); line(p, 44, 26, 12, 6, WOOD, 3, 2); p(6, 2, 9, 7, RUST); p(6, 2, 9, 2, RUSTL); p(8, 1, 5, 2, CONC); p(42, 24, 7, 6, ST); }),
sandbags: pic(34, 18, (p) => { const bag = (x , y ) => { p(x, y, 9, 5, SACK); p(x + 1, y, 6, 1, shade(SACK, 1.35)); p(x, y + 4, 9, 1, SACKD); p(x + 8, y + 1, 1, 4, SACKD); }; for (const x of [1, 11, 21]) bag(x + 1, 12); p(1, 13, 1, 3, SACK); for (const x of [2, 12, 22]) bag(x + 2, 7); for (const x of [7, 17]) bag(x + 1, 2); }),
barricade: pic(44, 28, (p) => {
p(3, 14, 13, 13, WOODL); p(3, 14, 13, 1, shade(WOODL, 1.3)); line(p, 4, 25, 14, 16, WOOD, 2, 1); p(3, 26, 13, 1, WOOD); p(14, 8, 14, 19, RUST); p(14, 8, 14, 2, RUSTL); p(14, 17, 14, 1, RUSTD); p(24, 10, 4, 17, RUSTD); p(17, 12, 5, 3, PAINT);
for (const y of [22, 18, 14]) tyre(p, 31 - (y === 18 ? 1 : 0), y); p(31, 26, 8, 1, STK); line(p, 1, 20, 41, 9, WOODL, 2, 3); line(p, 1, 22, 41, 11, WOODD, 2, 1); line(p, 4, 5, 39, 23, WOOD, 2, 2); for (const x of [9, 19, 36]) { p(x, 2, 2, 8, ST); p(x, 1, 1, 2, STL); }
}),
spikes: pic(36, 22, (p) => { p(1, 14, 34, 3, WOOD); p(1, 14, 34, 1, WOODL); for (let i = 0; i < 6; i++) { const x = 3 + i * 5.4 | 0; line(p, x + 3, 20, x, 5, i & 1 ? WOOD : WOODL, 2, 1); p(x, 2, 1, 4, STL); p(x + 1, 4, 1, 3, ST); p(x + 1, 14, 3, 2, ROPE); } }),
tank: pic(46, 38, (p) => {
p(6, 28, 4, 9, WOOD); p(34, 28, 4, 9, WOOD); p(3, 32, 40, 2, WOODD); p(3, 8, 39, 21, CRUST); p(1, 11, 2, 15, CRUST); p(42, 11, 2, 15, STD); p(5, 5, 35, 3, shade(CRUST, 1.3)); p(3, 8, 39, 4, shade(CRUST, 1.45)); p(3, 22, 39, 7, shade(CRUST, 0.72)); for (const x of [11, 31]) { p(x, 5, 2, 24, RUST); p(x, 5, 1, 24, RUSTL); }
p(17, 13, 10, 8, PAINT); p(17, 13, 10, 1, shade(PAINT, 1.4)); p(19, 15, 6, 4, DARK); p(20, 1, 7, 4, STD); p(20, 1, 7, 1, ST); p(37, 24, 6, 3, ST); p(41, 26, 2, 3, STD); p(5, 20, 5, 4, RUST); p(6, 24, 1, 4, RUST);
}),
solar: pic(42, 32, (p) => { p(9, 20, 2, 11, STD); p(30, 20, 2, 11, STD); p(9, 27, 23, 1, STK); for (let y = 0; y < 20; y++) { const x = 6 - (y * 0.25 | 0); p(x, 2 + y, 32, 1, y === 0 || y === 19 ? STL : PANEL); if (y > 0 && y < 19) { for (let i = 0; i <= 31; i += 8) p(x + (i > 31 ? 31 : i), 2 + y, 1, 1, ST); p(x + 31, 2 + y, 1, 1, ST); if (y % 6 === 0) p(x, 2 + y, 32, 1, ST); if (y % 6 < 4 && y % 6 > 0) p(x + 5 - (y % 6), 2 + y, 2, 1, PANELL); } } p(20, 10, 5, 4, RUSTL); }),
cactus: pic(24, 34, (p) => { p(9, 2, 6, 31, CACT); p(9, 2, 2, 31, CACTL); p(13, 3, 2, 30, CACTD); p(10, 1, 4, 1, CACTL); p(2, 9, 4, 10, CACT); p(2, 9, 1, 9, CACTL); p(3, 17, 7, 4, CACT); p(3, 20, 6, 1, CACTD); p(18, 6, 4, 11, CACT); p(18, 6, 1, 10, CACTL); p(14, 14, 7, 4, CACT); p(14, 17, 6, 1, CACTD); p(21, 7, 1, 10, CACTD); for (const [x, y] of [[11, 7], [12, 13], [11, 20], [12, 26], [4, 12], [20, 10]] ) p(x, y, 1, 1, BONE); p(10, 1, 3, 1, TOWN[5] ); p(3, 7, 2, 2, TOWN[5] ); }),
dune: { w: 72, h: 24, ax: 36, ay: 22, raw: true, paint: (p) => { for (let x = 0; x < 72; x++) { const t = x / 71, h = Math.round(20 * (t < 0.62 ? Math.sin((t / 0.62) * Math.PI / 2) ** 1.7 : Math.cos(((t - 0.62) / 0.38) * Math.PI / 2) ** 1.3)); if (h < 1) continue; const y = 23 - h, lee = Math.round(Math.max(0, h * (t - 0.5) * 1.9)); p(x, y, 1, h, DUNE); p(x, y, 1, Math.min(h, 2), DUNEL); if (lee > 0) p(x, y + (t > 0.62 ? 0 : h - lee), 1, Math.min(h, lee), DUNED); for (let j = 5; j < h - 1; j += 5) if (t < 0.6 && (x + j) % 11 < 7) p(x, y + j + ((x >> 3) & 1), 1, 1, DUNEL); } } },
'salt-rock': pic(30, 26, (p) => { for (const [x, y, w, h] of [[2, 13, 9, 12], [10, 3, 9, 22], [18, 9, 9, 16]] ) { p(x, y, w, h, SALT); p(x + 1, y - 2, w - 4, 2, SALTL); p(x, y, 3, h, SALTL); p(x + w - 3, y + 1, 3, h - 1, SALTD); } p(5, 20, 9, 5, SALT); p(5, 20, 7, 1, SALTL); p(16, 21, 7, 4, SALTL); p(21, 22, 3, 3, SALTD); p(13, 9, 1, 6, SALTD); }),
'glass-shard': pic(28, 38, (p) => { const shard = (x , tip , foot , w , lean ) => { for (let y = tip; y <= foot; y++) { const t = (y - tip) / (foot - tip), ww = Math.max(1, Math.round(w * Math.min(1, t * 1.7))), xx = Math.round(x + lean * (1 - t) - ww / 2); p(xx, y, ww, 1, SHARD); p(xx, y, Math.max(1, ww >> 2), 1, SHARDL); if (ww > 2) p(xx + ww - Math.ceil(ww * 0.35), y, Math.ceil(ww * 0.35), 1, SHARDD); } }; shard(8, 14, 36, 8, -3); shard(20, 9, 36, 9, 4); shard(14, 1, 36, 10, 1); p(13, 8, 1, 8, SHARDL); p(3, 34, 5, 3, SHARDD); p(22, 34, 4, 3, SHARD); }),
'green-tree': pic(46, 54, (p) => {
p(19, 32, 7, 20, WOOD); p(19, 32, 2, 20, WOODL); p(24, 32, 2, 20, WOODD); p(16, 50, 4, 3, WOOD); p(25, 50, 5, 3, WOODD); line(p, 20, 36, 13, 28, WOOD, 2, 2); line(p, 24, 36, 32, 28, WOODD, 2, 2);
for (const [x, y, r] of [[12, 25, 9], [33, 24, 9], [22, 28, 9], [22, 13, 11], [12, 17, 8], [32, 15, 8]] ) blob(p, x, y, r, LEAFD); for (const [x, y, r] of [[11, 22, 7], [32, 21, 7], [21, 24, 7], [21, 11, 9], [12, 15, 6], [31, 13, 6]] ) blob(p, x, y, r, LEAF); for (const [x, y, r] of [[8, 19, 3], [29, 18, 3], [18, 8, 4], [19, 22, 3], [28, 10, 2]] ) blob(p, x, y, r, LEAFL);
for (const [x, y] of [[16, 19], [27, 26], [35, 23], [9, 26], [25, 6], [24, 16]] ) { p(x, y, 2, 2, TOWN[0] ); p(x, y, 1, 1, SPARKL); }
}),
crop: pic(34, 18, (p) => { p(1, 13, 32, 4, MUDD); p(1, 13, 32, 1, MUD); for (let i = 0; i < 6; i++) { const x = 3 + i * 5; p(x + 1, 5, 1, 9, LEAFD); p(x, 7, 1, 4, LEAF); p(x + 2, 6, 1, 5, LEAFL); p(x - 1, 9, 1, 3, LEAFL); p(x + 3, 9, 1, 3, LEAF); p(x + 1, 2 + (i & 1), 1, 4, STRAW); p(x + 2, 3 + (i & 1), 1, 2, SPARK); } }),
};
