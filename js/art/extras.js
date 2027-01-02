/*! OpLord (c) 2026 littleapp.link */
import { line, shade } from './paint.js';
import { BONE, CRIMSON, DARK, K, LEAFL, LEATHER, LENS, PAINT, ROPE, RUST, RUSTL, SPARK, SPARKL, ST, STD, STK, STL, WHITE, WOOD, WOODL } from './palette.js';
function box(p , x , y , w , h , c ) { p(x, y, w, h, c); p(x, y, w, 1, shade(c, 1.35)); p(x, y, 1, h, shade(c, 1.2)); p(x + w - 1, y + 1, 1, h - 1, shade(c, 0.7)); }
export function onBack(p , s , view , wind ) {
const F = view === 'front', R = view === 'right', c = s.cloth, t = s.trim, x = R ? 4 : 7, w = R ? 4 : 6;
if (s.cls === 'officer') {
const rod = R ? 4 : F ? 15 : 4;
p(rod, -4, 1, 16, WOODL); p(R || !F ? rod - 4 : rod + 1, -4 + (wind & 1), 4, 6, t); p(R || !F ? rod - 4 : rod + 1, -4 + (wind & 1), 4, 1, shade(t, 1.3)); p(R || !F ? rod - 3 : rod + 2, -2 + (wind & 1), 2, 2, c);
const k = shade(c, 0.62), b = wind ? 2 : 0;
if (R) { p(4 - b, 11, 4 + b, 10 - b, k); p(4 - b, 19 - b, 4, 2, t); p(4 - b, 12, 1, 7, shade(k, 1.3)); } else { p(4, 11, 12, 10, k); p(4, 11, 2, 9, shade(k, 1.3)); p(4, 20, 12, 1, t); if (!F) { p(9, 12, 1, 8, shade(k, 0.75)); p(12, 13, 1, 7, shade(k, 0.75)); } }
return;
}
switch (s.extra) {
case 'panel': if (s.cls === 'shieldman') break; if (F) { box(p, 4, 7, 12, 11, t); } else if (R) box(p, 3, 7, 4, 12, t); else { box(p, 5, 8, 10, 12, t); p(7, 10, 6, 3, shade(c, 0.8)); p(7, 15, 6, 1, shade(t, 0.7)); p(12, 14, 2, 1, STK); } break;
case 'can': if (F) { box(p, 12, 7, 4, 6, t); p(13, 6, 2, 1, STK); } else { box(p, x, 9, w, 8, t); p(x + 1, 8, 2, 1, STK); line(p, x + 1, 11, x + w - 2, 15, shade(t, 0.65)); line(p, x + w - 2, 11, x + 1, 15, shade(t, 0.65)); } break;
case 'roll': { const y = 9; if (R) { p(2, y, 5, 5, t); p(3, y - 1, 3, 7, t); p(3, y, 2, 2, shade(t, 1.4)); p(4, y + 2, 1, 1, K); } else { p(3, y, 14, 4, t); p(3, y, 14, 1, shade(t, 1.35)); for (const i of [5, 13]) p(i, y, 1, 4, BONE); } break; }
case 'aerial': box(p, x, 10, w, 7, shade(c, 0.7)); p(F ? 14 : x + 1, -4, 1, 15, STK); p(F ? 14 : x + 1, -5, 1, 2, LENS); if (!F) { p(x + 1, 12, 2, 2, STL); p(x + 1, 15, w - 2, 1, STK); } break;
case 'vane': { const v = F ? 14 : x + 1; box(p, x, 11, w, 6, LEATHER); p(v, -2, 1, 13, STD); p(v - 3, -2, 7, 1, STL); p(v + 3, -3, 1, 3, STL); p(v + 4, -2, 1, 1, STL); p(v - 3, -3, 2, 3, t); p(v - 2, 2, 5, 1, STD); break; }
case 'pick': if (F) { line(p, 12, 13, 16, 5, WOODL); p(14, 5, 5, 2, ST); p(13, 6, 1, 2, STL); p(19, 6, 1, 3, STD); } else if (R) { line(p, 7, 18, 2, 7, WOODL, 2, 1); p(-1, 6, 5, 2, ST); p(-2, 7, 1, 3, STL); p(4, 7, 1, 2, STD); } else { line(p, 6, 17, 13, 4, WOODL, 2, 1); p(10, 2, 6, 2, ST); p(9, 3, 1, 3, STL); p(16, 3, 2, 3, STD); } break;
case 'quiver': if (F) { for (const i of [13, 15]) p(i, 5, 1, 6, BONE); p(13, 9, 4, 3, LEATHER); } else { const q = R ? 3 : 9; box(p, q, 9, 4, 8, BONE); p(q, 12, 4, 1, LEATHER); p(q, 15, 4, 1, LEATHER); for (const i of [0, 2, 3]) { p(q + i, 5 + (i & 1), 1, 4, WOODL); p(q + i, 4 + (i & 1), 1, 2, i === 2 ? CRIMSON : WHITE); } } break;
case 'backplate': if (F) box(p, 3, 8, 14, 9, STD); else if (R) box(p, 3, 8, 4, 10, STD); else { box(p, 4, 9, 12, 9, STD); p(8, 11, 4, 4, t); for (const [a, b] of [[5, 10], [14, 10], [5, 16], [14, 16]] ) p(a, b, 1, 1, STL); } break;
case 'cape': { const k = shade(t, 0.92), b = wind ? 1 : 0; if (R) { p(4 - b, 11, 4 + b, 7, k); p(4 - b, 11, 1, 7, WHITE); p(4 - b, 17, 4, 1, shade(t, 0.7)); } else { p(4, 11, 12, 7, k); p(4, 11, 3, 6, WHITE); p(14, 11, 2, 7, shade(t, 0.75)); p(4, 17, 12, 1, shade(t, 0.7)); } break; }
case 'barge': if (s.arm !== 'pole') { if (F) line(p, 15, -3, 14, 18, ROPE, 1, 1); else if (R) line(p, 3, -3, 6, 19, ROPE, 1, 1); else line(p, 13, -3, 6, 19, ROPE, 1, 1); } break;
}
}
export function onFront(p , s , view ) {
const F = view === 'front', R = view === 'right', B = view === 'back', t = s.trim, x0 = R ? 7 : 6, w = R ? 6 : 8;
switch (s.extra) {
case 'plate': { const q = F ? 11 : 4; if (R) { box(p, 6, 10, 6, 4, t); p(8, 11, 2, 2, DARK); } else { box(p, q, 10, 5, 4, t); p(q + 2, 11, 1, 2, DARK); } break; }
case 'lantern': { const q = F ? 11 : R ? 7 : 6; p(q, 15, 4, 5, STK); p(q + 1, 16, 2, 3, SPARK); p(q + 1, 16, 1, 1, SPARKL); break; }
case 'leaf': { if (!R) line(p, B ? 12 : 7, 11, B ? 7 : 11, 15, LEATHER); const q = F ? 11 : R ? 7 : 5; box(p, q, 14, 5, 5, LEATHER); p(q + 1, 15, 2, 2, LEAFL); p(q + 3, 14, 1, 2, LEAFL); p(q + 2, 17, 1, 1, LEAFL); break; }
case 'pouches': for (const y of [13, 16]) { p(x0, y, w, 1, DARK); for (let i = 0; i < w; i += 3) box(p, x0 + i, y, 2, 2, y === 13 ? t : ROPE); } break;
case 'chevron': for (let i = 0; i < (R ? 3 : 4); i++) for (const y of [11, 14]) { const d = B ? i : 3 - i; if (R) p(8 + i, y + i, 2, 1, t); else { p(6 + i, y + 3 - d, 1, 1, t); p(13 - i, y + 3 - d, 1, 1, t); p(6 + i, y + 2 - d, 1, 1, t); p(13 - i, y + 2 - d, 1, 1, t); } } break;
case 'rope': for (const y of [12, 14]) p(x0, y, w, 1, t); if (B) line(p, 12, 10, 6, 15, ROPE, 2, 2); else line(p, x0, 10, x0 + w - 2, 15, ROPE, 2, 2); p(R ? 6 : F ? 12 : 4, 15, 3, 4, ROPE); p(R ? 7 : F ? 13 : 5, 16, 1, 2, WOOD); break;
case 'necklace': if (!B) for (let i = 0; i < 4; i++) p(R ? 9 + i : 7 + i * 2 - (i > 1 ? 1 : 0), 12 + (i === 1 || i === 2 ? 1 : 0), 1, 1, BONE); line(p, x0, 11, x0 + w - 2, 16, t, 2, 1); break;
case 'backplate': if (!B) { box(p, x0 + 1, 11, w - 2, 4, STD); p(R ? 11 : 9, 12, R ? 1 : 2, 2, t); } break;
}
if (s.cls === 'gunner') for (let i = 0; i < 6; i++) p((B ? 12 - i : x0 + i) + (R ? 0 : 1), 11 + i, 1, 2, i & 1 ? RUST : SPARK);
if (s.cls === 'sapper') { const q = R ? 6 : F ? 12 : 4; p(q, 14, 4, 5, DARK); p(q - 1, 15, 6, 3, DARK); p(q, 15, 1, 1, ST); p(q + 1, 13, 1, 1, RUSTL); p(q + 2, 12, 1, 1, RUSTL); p(q + 3, 11, 1, 1, SPARK); }
if (s.cls === 'medic') { if (!R) line(p, F ? 7 : 12, 11, F ? 12 : 7, 15, WHITE); const q = R ? 6 : F ? 11 : 4; box(p, q, 14, 6, 5, WHITE); p(q, 16, 6, 1, shade(WHITE, 0.75)); p(q + 2, 16, 2, 1, LEATHER); }
if (s.rank > 1 || s.cls === 'officer') { const m = s.cls === 'officer' || s.rank > 2 ? SPARK : ST; if (R) p(7, 11, 5, 2, m); else { p(4, 11, 3, 2, m); p(13, 11, 3, 2, m); } }
else if (s.rank === 1) p(R ? 9 : 5, 12, R ? 2 : 1, 1, BONE);
}
export function shield(p , s , view , up ) {
const c = s.trim === WHITE ? PAINT : s.trim, d = shade(c, 0.7), y = up ? 7 : 9;
if (view === 'front') { const x = up ? 5 : 8, w = up ? 10 : 9; p(x - 1, y - 1, w + 2, 12, K); box(p, x, y, w, 10, c); p(x + 1, y + 6, w - 2, 1, d); p(x + 2, y + 2, w - 4, 2, K); p(x + 3, y + 2, w - 6, 1, STL); p(x + 1, y + 1, 1, 1, STL); p(x + w - 2, y + 8, 1, 1, STK); }
else if (view === 'right') { p(13, y - 1, 5, 12, K); p(14, y, 3, 10, c); p(14, y, 1, 10, shade(c, 1.3)); p(16, y, 1, 10, d); p(14, y + 2, 3, 1, STL); p(14, y + 6, 3, 1, d); }
else { p(3, y - 1, 3, 11, K); p(3, y, 2, 9, d); }
}
