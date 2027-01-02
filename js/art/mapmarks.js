/*! OpLord (c) 2026 littleapp.link */
import { BONE, CACT, CACTD, CONC, CONCD, CONCL, DARK, DUNED, DUNEL, LEAF, LEAFD, LEAFL, PEBBLED, RUSTD, RUSTL, SALTD, SCRUB, SCRUBD, SHARDD, SHARDL, SPARK, WALLD, WALLL, WOODD, WOODL } from './palette.js';
import { shade, sprite, } from './paint.js';
const roof = (p , x , y , w , c ) => { p(x + 1, y, w - 2, 1, shade(c, 1.35)); p(x, y + 1, w, 2, c); p(x, y + 2, w, 1, shade(c, 0.7)); };
const house = (p , x , y , w , hh , c ) => { p(x, y, w, hh, CONCL); p(x + w - 1, y, 1, hh, CONC); roof(p, x - 1, y - 3, w + 2, c); p(x + (w >> 1), y + hh - 3, 2, 3, DARK); };
const wall = (p , x , y , w ) => { p(x, y, w, 5, WALLL); p(x, y + 4, w, 1, WALLD); for (let i = 0; i < w; i += 3) p(x + i, y - 1, 2, 1, WALLL); };
const DRAW = {
citadel: [29, 26, (c) => (p) => { p(11, 4, 7, 12, CONC); p(17, 4, 1, 12, CONCD); roof(p, 10, 2, 9, c); p(13, 8, 3, 2, SPARK); house(p, 4, 12, 6, 7, c); house(p, 19, 12, 6, 7, c); p(1, 13, 4, 11, WALLL); p(24, 13, 4, 11, WALLL); p(1, 12, 4, 1, c); p(24, 12, 4, 1, c); wall(p, 5, 19, 19); p(12, 18, 5, 6, DARK); p(12, 17, 5, 1, WOODL); }],
city: [25, 20, (c) => (p) => { house(p, 4, 7, 7, 6, c); house(p, 13, 5, 7, 8, c); p(1, 9, 3, 9, WALLL); p(21, 9, 3, 9, WALLL); wall(p, 4, 13, 17); p(10, 12, 5, 6, DARK); p(10, 11, 5, 1, WOODL); }],
town: [19, 15, (c) => (p) => { house(p, 2, 6, 6, 7, c); house(p, 10, 5, 7, 8, c); p(8, 11, 2, 2, WOODD); }],
outpost: [13, 17, (c) => (p) => { p(4, 6, 5, 9, WALLL); p(8, 6, 1, 9, WALLD); p(3, 4, 7, 2, WALLD); roof(p, 3, 1, 7, c); p(6, 8, 1, 3, DARK); p(1, 13, 3, 2, WOODD); p(9, 13, 3, 2, WOODD); }],
settlement: [15, 11, (c) => (p) => { p(2, 6, 5, 3, BONE); roof(p, 1, 3, 7, c); p(4, 7, 1, 2, DARK); p(9, 7, 4, 2, BONE); roof(p, 8, 4, 6, c); }],
};
const tiles = (p , x , y , w , h , c ) => { for (let i = 0; i < h; i++) { const in_ = Math.max(0, h - 1 - i) >> 1; p(x + in_, y + i, w - 2 * in_, 1, i % 3 === 2 ? shade(c, 0.74) : i < 2 ? shade(c, 1.3) : c); for (let k = x + in_ + (i % 2 ? 2 : 0); k < x + w - in_; k += 5) p(k, y + i, 1, 1, shade(c, 0.86)); } p(x, y + h, w, 1, shade(c, 0.5)); };
const home = (p , x , y , w , h , c , lit = false) => { p(x, y, w, h, CONCL); p(x + w - 2, y, 2, h, CONC); p(x, y + h - 1, w, 1, CONCD); for (let i = x + 2; i < x + w - 4; i += 5) { p(i, y + 3, 3, 3, DARK); p(i, y + 3, 3, 1, lit ? SPARK : SHARDL); } p(x + (w >> 1) - 1, y + h - 5, 4, 5, WOODD); p(x + (w >> 1) - 1, y + h - 5, 4, 1, WOODL); tiles(p, x - 2, y - 6, w + 4, 6, c); };
const rampart = (p , x , y , w ) => { p(x, y, w, 9, WALLL); p(x, y + 7, w, 2, WALLD); p(x, y, w, 1, shade(WALLL, 1.3)); for (let i = 0; i < w; i += 4) { p(x + i, y - 2, 3, 2, WALLL); p(x + i, y - 2, 3, 1, shade(WALLL, 1.3)); } for (let i = 3; i < w - 3; i += 7) { p(x + i, y + 3, 3, 1, WALLD); p(x + i + 2, y + 5, 3, 1, WALLD); } };
const keep = (p , x , y , w , h , c ) => { p(x, y, w, h, WALLL); p(x, y, 2, h, shade(WALLL, 1.25)); p(x + w - 2, y, 2, h, WALLD); for (let i = 0; i < w; i += 3) p(x - 1 + i, y - 2, 2, 2, WALLL); p(x + (w >> 1) - 1, y + 5, 2, 4, DARK); p(x, y + 1, w, 2, c); p(x, y + 2, w, 1, shade(c, 0.7)); };
const portal = (p , x , y ) => { p(x, y, 10, 11, WOODD); p(x + 1, y + 1, 3, 10, DARK); p(x + 6, y + 1, 3, 10, DARK); p(x + 4, y + 1, 2, 10, WOODL); p(x - 1, y - 2, 12, 2, WOODL); p(x - 1, y - 1, 12, 1, RUSTD); };
const DRAWN = {
citadel: [62, 54, (c) => (p) => { p(23, 9, 16, 26, CONC); p(23, 9, 2, 26, CONCL); p(36, 9, 3, 26, CONCD); for (const [x, y] of [[27, 13], [32, 13], [27, 20], [32, 20]] ) { p(x, y, 3, 4, DARK); p(x, y, 3, 1, SPARK); } tiles(p, 20, 2, 22, 7, c); home(p, 9, 24, 13, 14, c, true); home(p, 41, 24, 13, 14, c); keep(p, 2, 24, 9, 24, c); keep(p, 51, 24, 9, 24, c); rampart(p, 11, 38, 40); portal(p, 26, 37); }],
city: [54, 44, (c) => (p) => { home(p, 8, 13, 16, 14, c, true); home(p, 29, 10, 17, 17, c); p(24, 4, 5, 22, CONC); p(24, 4, 1, 22, CONCL); tiles(p, 22, 1, 9, 4, c); keep(p, 2, 17, 8, 21, c); keep(p, 44, 17, 8, 21, c); rampart(p, 10, 28, 34); portal(p, 22, 27); }],
town: [42, 32, (c) => (p) => { home(p, 4, 13, 14, 14, c); home(p, 22, 10, 16, 17, c, true); p(18, 23, 5, 5, WOODD); p(18, 23, 5, 1, WOODL); p(18, 25, 5, 1, WOODL); p(33, 3, 3, 5, CONCD); p(33, 2, 3, 1, CONC); }],
outpost: [28, 38, (c) => (p) => { p(8, 14, 11, 20, WALLL); p(8, 14, 2, 20, shade(WALLL, 1.25)); p(17, 14, 2, 20, WALLD); p(6, 10, 15, 4, WALLD); p(6, 10, 15, 1, WALLL); for (let i = 0; i < 15; i += 4) p(6 + i, 8, 2, 2, WALLL); tiles(p, 5, 2, 17, 5, c); p(9, 7, 1, 3, WOODD); p(17, 7, 1, 3, WOODD); p(12, 18, 3, 5, DARK); p(11, 28, 5, 6, WOODD); p(1, 30, 6, 4, WOODL); p(1, 32, 6, 1, WOODD); p(21, 30, 6, 4, WOODL); p(21, 32, 6, 1, WOODD); }],
settlement: [34, 25, (c) => (p) => { p(5, 12, 11, 8, BONE); p(14, 12, 2, 8, shade(BONE, 0.8)); p(9, 15, 4, 5, DARK); tiles(p, 3, 6, 15, 6, c); p(20, 14, 9, 6, BONE); p(27, 14, 2, 6, shade(BONE, 0.8)); p(23, 16, 3, 4, DARK); tiles(p, 18, 9, 13, 5, c); p(2, 19, 2, 2, WOODD); p(30, 17, 2, 4, WOODD); p(30, 17, 3, 1, WOODL); }],
};
export const mapMark = (k , col , near = false) => sprite(`mm|${k}|${col}|${near ? 1 : 0}`, () => { const [w, h, f] = (near ? DRAWN : DRAW)[k]; return { w, h, ax: w >> 1, ay: h - (near ? 6 : 4), paint: f(col) }; });
export function wild(p , k , x , y , n ) {
if (k === 'green') { p(x + 1, y, 3, 1, LEAFL); p(x, y + 1, 5, 2, LEAF); p(x, y + 3, 5, 1, LEAFD); p(x + 2, y + 4, 1, 1, WOODD); if (n % 3 === 0) { p(x + 6, y + 2, 3, 2, LEAF); p(x + 6, y + 4, 3, 1, LEAFD); } }
else if (k === 'dune') { p(x + 2, y, 4, 1, DUNEL); p(x, y + 1, 3, 1, DUNEL); p(x + 5, y + 1, 4, 1, DUNED); p(x + 1, y + 2, 9, 1, DUNED); }
else if (k === 'dust') { if (n % 2) { p(x + 1, y, 1, 4, CACT); p(x, y + 1, 1, 1, CACT); p(x + 2, y + 2, 1, 1, CACTD); } else { p(x, y + 1, 4, 1, SCRUB); p(x + 1, y, 2, 1, SCRUB); p(x, y + 2, 4, 1, SCRUBD); } }
else if (k === 'rust') { p(x + 1, y, 4, 1, RUSTL); p(x, y + 1, 7, 2, RUSTL); p(x, y + 3, 8, 1, RUSTD); p(x + 5, y + 1, 2, 2, RUSTD); }
else if (k === 'salt') { p(x, y, 3, 1, SALTD); p(x + 3, y + 1, 1, 2, SALTD); p(x + 4, y + 3, 3, 1, SALTD); }
else if (k === 'glass') { p(x + 1, y, 1, 4, SHARDL); p(x + 2, y + 1, 1, 3, SHARDD); p(x + 4, y + 2, 1, 2, SHARDL); p(x, y + 4, 6, 1, PEBBLED); }
}
