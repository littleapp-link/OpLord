/*! OpLord (c) 2026 littleapp.link */
import { BUILT } from './buildings.js';
import { HARBOUR } from './harbour.js';
import { planks, sheet, tyre } from './parts.js';
import { line, shade } from './paint.js';
import {
BONE, BONED, BRICK, CONC, CONCD, CONCL, CRUST, DARK, FIRE, GLASS, LEATHER, MUD, MUDD, MUDL, PAINT, ROPE, RUST, RUSTD, RUSTL, SACK, SCARFD, SCRUB, SCRUBD, SCRUBL,
SHADE, SPARK, SPARKD, SPARKL, ST, STD, STK, STL, TARP, TOWN, TYRE, WATER, WATERD, WATERL, WHITE, WOOD, WOODD, WOODL,
} from './palette.js';
const pic = (w , h , paint , ay = h - 2) => ({ w, h, ax: w >> 1, ay, paint });
function door(p , x , y , h , c ) {
p(x - 1, y - 1, 15, h + 1, DARK); p(x, y, 13, h, c); p(x, y, 13, 1, shade(c, 1.25)); p(x, y, 1, h, shade(c, 1.25));
p(x + 4, y + 1, 1, h - 1, shade(c, 0.72)); p(x + 8, y + 1, 1, h - 1, shade(c, 0.72)); p(x + 10, y + (h >> 1), 2, 2, SPARK);
}
function windowAt(p , x , y , w ) { p(x, y, w, 7, WOODD); p(x + 1, y + 1, w - 2, 5, DARK); p(x + 1, y + 1, 2, 2, GLASS); p(x + (w >> 1), y + 1, 1, 5, WOODD); p(x - 1, y + 7, w + 2, 1, WOODL); }
function rock(p , w , h ) {
for (let y = 0; y < h; y++) { const s = Math.round((1 - y / h) ** 2 * w * 0.33); p(1 + s, 1 + y, w - s * 1.6 | 0, 1, CONC); }
p(1 + (w * 0.33 | 0), 1, w * 0.4 | 0, 2, CONCL); p(1 + (w * 0.22 | 0), 3, w * 0.25 | 0, h * 0.35 | 0, CONCL);
for (let y = 3; y < h; y++) { const e = Math.round((1 - y / h) ** 2 * w * 0.33); const r = 1 + e + (w - e * 1.6 | 0); p(r - (w * 0.28 | 0), 1 + y, w * 0.28 | 0, 1, CONCD); }
line(p, w * 0.5 | 0, 4, w * 0.6 | 0, h - 2, CONCD); p(3, h, w - 4, 1, CONCD);
}
export const PROPS = {
...BUILT,
...HARBOUR,
hut0: pic(64, 56, (p) => {
p(50, 1, 4, 10, STD); p(50, 1, 1, 10, ST); p(49, 1, 6, 2, STK);
planks(p, 5, 29, 54, 25, WOOD); p(5, 29, 54, 3, WOODD); p(5, 29, 2, 25, WOODL); p(57, 29, 2, 25, WOODD);
sheet(p, 2, 6, 33, 25, RUST); sheet(p, 32, 8, 30, 23, CRUST); p(14, 12, 12, 9, RUSTL); p(14, 20, 12, 1, RUSTD); p(15, 13, 1, 1, RUSTD); p(24, 13, 1, 1, RUSTD); p(40, 24, 8, 1, RUST); p(41, 25, 5, 2, RUST);
tyre(p, 7, 23); tyre(p, 47, 12);
door(p, 24, 34, 20, shade(TARP, 0.9)); windowAt(p, 43, 36, 11); sheet(p, 7, 40, 12, 14, ST); p(9, 45, 3, 2, RUST);
}),
hut1: pic(64, 56, (p) => {
p(4, 4, 56, 28, MUDL); p(4, 4, 56, 2, shade(MUDL, 1.35)); p(8, 9, 48, 18, MUD); p(8, 9, 48, 3, MUDD); p(8, 9, 3, 18, MUDD); p(20, 16, 8, 1, MUDD); p(24, 17, 1, 4, MUDD); p(38, 21, 7, 1, MUDL);
p(4, 31, 56, 23, MUD); p(4, 31, 56, 1, MUDL); p(4, 32, 2, 22, MUDL); p(57, 32, 3, 22, MUDD); p(4, 51, 56, 3, MUDD);
for (const [x, y] of [[9, 37], [14, 46], [50, 48], [44, 35], [10, 49]] ) { p(x, y, 5, 3, BRICK); p(x + 2, y, 1, 3, MUDD); p(x, y, 5, 1, shade(BRICK, 1.25)); }
for (let x = 10; x < 58; x += 9) { p(x, 30, 3, 3, WOODD); p(x, 30, 2, 1, WOODL); }
door(p, 24, 35, 19, WOOD); windowAt(p, 44, 38, 11);
for (let i = 0; i < 21; i++) { const c = (i >> 2) % 2 ? WHITE : TOWN[0] ; p(20 + i, 31, 1, 6, c); p(20 + i, 36, 1, 1 + (i % 4 < 2 ? 1 : 0), shade(c, 0.75)); }
p(38, 45, 6, 8, RUSTL); p(37, 47, 8, 5, RUSTL); p(39, 44, 4, 1, DARK); p(37, 47, 2, 4, shade(RUSTL, 1.3)); p(43, 48, 2, 5, RUST);
p(46, 12, 9, 7, WOOD); p(46, 12, 9, 1, WOODL); p(47, 14, 7, 4, SCRUB); p(48, 14, 2, 1, SCRUBL); p(52, 15, 2, 2, SCRUBL);
}),
hut2: pic(64, 56, (p) => {
sheet(p, 3, 5, 58, 22, shade(TARP, 1.12)); p(3, 5, 58, 2, shade(TARP, 1.5)); p(9, 11, 9, 8, RUST); p(10, 11, 6, 1, RUSTL); p(11, 19, 4, 1, RUST);
p(3, 27, 58, 27, TARP); for (let x = 5; x < 60; x += 4) { p(x, 29, 1, 23, shade(TARP, 1.25)); p(x + 2, 29, 1, 23, shade(TARP, 0.72)); }
p(3, 27, 58, 2, shade(TARP, 0.6)); p(3, 52, 58, 2, STK); p(3, 27, 2, 27, STD); p(59, 27, 2, 27, STK);
p(37, 1, 6, 9, STD); p(37, 1, 2, 9, ST); p(36, 3, 8, 1, STK);
door(p, 38, 34, 19, RUSTL); windowAt(p, 9, 35, 13); p(8, 44, 15, 7, WHITE); p(9, 45, 6, 5, PAINT); p(17, 46, 4, 1, BRICK); p(17, 48, 3, 1, BRICK);
p(33, 34, 1, 20, WOODL); p(57, 34, 1, 20, WOOD); for (let y = 0; y < 7; y++) p(32 - (y >> 1), 26 + y, 27 + (y >> 1) * 2 - 1, 1, y === 0 ? shade(SACK, 1.3) : y === 6 ? shade(SACK, 0.65) : SACK);
p(44, 28, 5, 3, PAINT); p(4, 40, 3, 1, RUST); p(26, 32, 3, 9, RUST); p(27, 41, 1, 5, RUST);
}),
pump: pic(26, 26, (p) => {
p(5, 4, 5, 15, STD); p(5, 4, 2, 15, ST); p(9, 5, 1, 14, STK); p(4, 3, 7, 2, ST); p(6, 1, 3, 2, STD); line(p, 6, 3, 1, 9, RUSTL, 2, 1);
p(10, 7, 5, 3, ST); p(10, 9, 5, 1, STD); p(13, 10, 2, 1, STD); p(13, 11, 2, 6, WATERL); p(14, 11, 1, 6, WATER);
p(3, 19, 8, 3, CONCD); p(3, 19, 8, 1, CONCL);
p(8, 16, 16, 8, WOOD); p(8, 16, 16, 1, WOODL); p(9, 17, 14, 4, WATERD); p(9, 17, 14, 3, WATER); p(12, 17, 5, 1, WATERL); p(18, 19, 3, 1, WATERL); p(8, 21, 16, 1, WOODL); p(8, 23, 16, 1, WOODD); p(10, 21, 1, 3, STK); p(21, 21, 1, 3, STK);
}),
'water-tower': pic(40, 62, (p) => {
line(p, 9, 28, 5, 59, WOODD, 3, 1); line(p, 28, 28, 32, 59, WOODD, 3, 1); line(p, 13, 28, 12, 54, WOOD, 2, 1); line(p, 25, 28, 26, 54, WOOD, 2, 1);
line(p, 9, 32, 31, 50, STD); line(p, 30, 32, 8, 50, STD); p(7, 43, 26, 2, WOODL); p(7, 44, 26, 1, WOODD);
p(4, 26, 32, 3, WOODL); p(4, 28, 32, 1, WOODD);
p(7, 9, 26, 17, ST); p(7, 9, 6, 17, STL); p(27, 9, 6, 17, STD); for (const y of [13, 20]) p(7, y, 26, 1, STK); p(15, 14, 7, 6, RUSTL); p(16, 20, 1, 4, RUSTL); p(20, 20, 1, 3, RUST);
p(10, 6, 20, 3, RUST); p(14, 3, 12, 3, RUST); p(18, 1, 4, 2, RUSTL); p(10, 6, 9, 1, RUSTL); p(14, 3, 6, 1, RUSTL); p(24, 4, 2, 5, RUSTD); p(7, 8, 26, 1, RUSTD);
p(24, 11, 3, 13, WHITE); p(25, 14, 1, 9, WATER); p(19, 28, 2, 20, STD); p(19, 28, 1, 20, ST); p(19, 48, 5, 2, ST); p(22, 50, 1, 2, WATER); p(22, 54, 1, 2, WATERL); p(18, 58, 9, 2, WATER); p(20, 58, 3, 1, WATERL);
}),
well: pic(30, 34, (p) => {
p(4, 8, 2, 18, WOODL); p(24, 8, 2, 18, WOOD); for (let i = 0; i < 6; i++) p(9 - i * 1.4 | 0, 1 + i, 12 + i * 3, 1, i === 0 ? RUSTL : i === 5 ? RUSTD : RUST);
p(6, 11, 18, 2, WOOD); p(6, 11, 18, 1, WOODL); p(12, 10, 4, 4, ROPE); p(13, 14, 1, 5, ROPE);
p(4, 20, 22, 4, CONCL); p(3, 22, 24, 9, CONC); p(5, 31, 20, 1, CONCD); p(7, 21, 16, 4, DARK); p(7, 22, 16, 3, WATER); p(9, 22, 6, 1, WATERL); p(17, 23, 4, 1, WATERL); p(7, 24, 16, 1, WATERD);
p(3, 25, 24, 1, CONCL); p(22, 26, 5, 5, CONCD); p(3, 28, 24, 1, CONCD); for (const [x, y] of [[8, 26], [15, 26], [21, 26], [5, 29], [12, 29], [18, 29]] ) p(x, y, 1, 2, CONCD);
p(11, 17, 5, 4, ST); p(11, 17, 5, 1, WATERL); p(15, 18, 1, 3, STD);
}),
'fence-h': pic(34, 16, (p) => { sheet(p, 1, 4, 11, 9, RUST); sheet(p, 12, 3, 9, 10, ST); planks(p, 21, 5, 12, 8, WOOD); p(1, 6, 32, 1, WOODL); p(1, 7, 32, 1, WOODD); for (const x of [2, 17, 30]) { p(x, 1, 2, 14, WOOD); p(x, 1, 1, 14, WOODL); } p(24, 3, 3, 4, SACK); }),
'fence-v': pic(8, 43, (p) => { for (const y of [1, 16, 31]) { p(2, y + 2, 4, 9, WOOD); p(3, y, 2, 10, WOODL); p(5, y + 1, 1, 9, WOODD); } p(2, 9, 4, 8, RUST); p(2, 9, 1, 8, RUSTL); p(2, 24, 4, 8, ST); p(2, 24, 1, 8, STL); p(3, 38, 2, 2, WOOD); }),
crates: pic(28, 26, (p) => {
const box = (x , y , w , h , c ) => { p(x, y, w, 4, shade(c, 1.25)); p(x, y + 4, w, h - 4, c); p(x, y + 4, w, 1, shade(c, 0.65)); p(x, y + 4, 1, h - 4, shade(c, 1.2)); p(x + w - 2, y + 4, 2, h - 4, shade(c, 0.72)); line(p, x + 2, y + h - 2, x + w - 4, y + 6, shade(c, 0.7), 2, 1); p(x, y + h - 1, w, 1, shade(c, 0.65)); };
box(14, 9, 13, 14, WOOD); box(1, 10, 14, 15, WOODL); box(5, 1, 12, 12, WOOD); p(20, 17, 5, 5, SACK); p(21, 16, 3, 1, ROPE);
}),
wreck: pic(48, 28, (p) => {
p(12, 2, 20, 9, RUST); p(12, 2, 20, 2, RUSTL); p(10, 5, 2, 6, RUST); p(32, 5, 2, 6, RUSTD); p(13, 5, 8, 6, DARK); p(23, 5, 8, 6, DARK); p(14, 6, 3, 1, GLASS); p(14, 7, 1, 2, GLASS); p(29, 5, 2, 3, GLASS);
p(2, 10, 44, 10, RUST); p(2, 10, 44, 2, RUSTL); p(1, 13, 1, 6, RUST); p(2, 18, 44, 3, RUSTD); p(22, 11, 1, 8, RUSTD); p(33, 11, 1, 8, RUSTD); p(24, 13, 3, 1, DARK);
p(12, 13, 9, 5, CRUST); p(12, 13, 9, 1, shade(CRUST, 1.3)); p(36, 11, 8, 2, DARK); p(35, 8, 9, 2, RUSTD); p(35, 8, 9, 1, RUST); p(44, 14, 2, 3, WHITE);
p(5, 15, 11, 4, DARK); for (const [x, y] of [[6, 16], [33, 17]] ) { p(x + 2, y, 5, 9, TYRE); p(x + 1, y + 1, 7, 7, TYRE); p(x, y + 2, 9, 5, TYRE); p(x + 3, y + 2, 3, 5, STD); p(x + 2, y + 3, 5, 3, STD); p(x + 3, y + 3, 2, 2, ST); } p(33, 23, 9, 3, RUSTD); p(35, 24, 5, 1, TYRE); p(3, 24, 6, 1, SHADE);
p(4, 8, 3, 2, SCRUB); p(5, 6, 1, 3, SCRUBL); p(7, 7, 1, 3, SCRUBD);
}),
barrel: pic(14, 18, (p) => { p(2, 2, 10, 14, RUST); p(3, 1, 8, 3, RUSTD); p(4, 1, 6, 1, STD); p(4, 2, 6, 1, DARK); p(2, 4, 2, 11, RUSTL); p(10, 4, 2, 12, RUSTD); p(2, 7, 10, 1, RUSTD); p(2, 12, 10, 1, RUSTD); p(5, 8, 4, 3, PAINT); p(3, 16, 8, 1, RUSTD); }),
rock0: pic(26, 18, (p) => { rock(p, 24, 15); p(2, 10, 6, 6, CONCL); p(1, 12, 5, 4, CONC); p(4, 15, 5, 1, CONCD); p(17, 9, 6, 7, CONC); p(17, 9, 5, 1, CONCL); p(21, 10, 3, 6, CONCD); p(9, 2, 2, 1, CONC); }),
rock1: pic(14, 11, (p) => rock(p, 12, 8)),
'dead-tree': pic(36, 44, (p) => {
const b = WOODD, m = WOOD, l = WOODL; p(15, 20, 5, 21, m); p(15, 20, 2, 21, l); p(19, 22, 2, 19, b); p(12, 39, 4, 3, m); p(20, 38, 5, 3, b); p(16, 41, 5, 1, b);
line(p, 16, 21, 8, 10, m, 3, 2); line(p, 8, 10, 7, 3, l, 2, 1); line(p, 10, 13, 3, 12, m, 1, 2); line(p, 18, 21, 26, 11, b, 3, 2); line(p, 26, 11, 32, 8, m, 1, 2); line(p, 26, 12, 27, 3, m, 2, 1); line(p, 17, 20, 18, 7, m, 2, 1); line(p, 18, 9, 21, 4, l);
line(p, 21, 27, 28, 24, b, 2, 1); p(17, 28, 2, 3, DARK); p(3, 10, 1, 2, l);
}),
scrub: pic(20, 14, (p) => { p(3, 7, 14, 5, SCRUBD); p(5, 5, 10, 5, SCRUB); for (const [x, y, h] of [[2, 5, 5], [5, 2, 6], [8, 1, 7], [11, 3, 5], [14, 2, 6], [17, 6, 4]] ) { p(x, y, 1, h, SCRUBL); p(x + 1, y + 1, 1, h, SCRUB); } p(7, 10, 6, 2, SHADE); p(9, 4, 1, 1, SPARK); p(15, 5, 1, 1, SPARK); }),
bones: pic(24, 14, (p) => {
p(2, 5, 6, 5, BONE); p(1, 6, 1, 2, BONE); p(3, 10, 4, 2, BONED); p(3, 6, 2, 2, DARK); p(6, 7, 1, 2, DARK); line(p, 6, 4, 9, 1, BONE, 1, 1); line(p, 3, 4, 1, 1, BONE);
p(9, 9, 13, 1, BONED); for (let x = 11; x < 21; x += 3) { p(x, 4 + (x > 17 ? 1 : 0), 1, 6, BONE); p(x + 1, 3 + (x > 17 ? 1 : 0), 1, 1, BONE); p(x + 1, 10, 1, 1, BONED); }
}),
sign: pic(26, 30, (p) => { p(12, 8, 3, 20, WOOD); p(12, 8, 1, 20, WOODL); p(2, 3, 18, 7, WOODL); p(20, 4, 2, 5, WOODL); p(22, 5, 1, 3, WOODL); p(2, 3, 18, 1, shade(WOODL, 1.3)); p(2, 9, 18, 1, WOOD); p(5, 6, 9, 1, WOODD); p(16, 5, 2, 3, SCARFD); p(5, 13, 16, 6, WOOD); p(3, 14, 2, 4, WOOD); p(5, 13, 16, 1, WOODL); p(10, 16, 8, 1, WOODD); p(9, 27, 3, 1, CONC); p(15, 26, 3, 2, CONCD); }),
campfire: pic(22, 20, (p) => {
for (const [x, y] of [[2, 13], [5, 16], [10, 17], [15, 16], [18, 13]] ) { p(x - 1, y - 1, 4, 3, CONC); p(x - 1, y - 1, 3, 1, CONCL); p(x + 1, y + 1, 2, 1, CONCD); }
line(p, 5, 14, 15, 11, WOOD, 2, 2); line(p, 15, 14, 5, 11, WOODD, 2, 2); p(5, 14, 2, 2, LEATHER);
p(7, 7, 8, 7, FIRE); p(6, 9, 10, 4, FIRE); p(9, 3, 3, 5, FIRE); p(13, 5, 1, 3, FIRE); p(8, 8, 6, 6, SPARKD); p(10, 5, 2, 4, SPARKD); p(9, 10, 4, 4, SPARK); p(10, 11, 2, 3, SPARKL);
}, 17),
};
