/*! OpLord (c) 2026 littleapp.link */
import { shade } from './paint.js';
import { EYE, WHITE } from './palette.js';
const ABC = 'ehhvhhh uhhuhhu ehggghe uhhhhhu vgguggv vgguggg ehgnhhf hhhvhhh e44444e 72222ic hikokih ggggggv hrllhhh hpljhhh ehhhhhe uhhuggg ehhhlid uhhukih fgge11u v444444 hhhhhhe hhhhha4 hhhllrh hha4ahh hha4444 v1248gv'.split(' ');
function letters(s , n ) {
const out = [], x0 = (n - s.length * 6 + 1) >> 1, y0 = (n - 7) >> 1;
[...s].forEach((c, i) => [...ABC[c.charCodeAt(0) - 65] ].forEach((r, y) => { for (let x = 0; x < 5; x++) if ((parseInt(r, 32) >> (4 - x)) & 1) out.push([x0 + i * 6 + x, y0 + y]); }));
return out;
}
function drawn(char , n ) {
const S = 8, cv = document.createElement('canvas'), out = [];
if (!char) return out;
cv.width = cv.height = n * S;
const g = cv.getContext('2d', { willReadFrequently: true }) ;
g.font = `400 ${n * S}px "PingFang HK", "Noto Sans HK", "Noto Sans CJK HK", "Microsoft JhengHei", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
const m = g.measureText(char), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, k = Math.min(1.25, (n * S) / Math.max(w, h, 1));
g.setTransform(k, 0, 0, k, (n * S) / 2 + ((m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2) * k, (n * S) / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2) * k); g.fillText(char, 0, 0);
const d = g.getImageData(0, 0, n * S, n * S).data, cover = [];
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) a += d[((y * S + j) * n * S + x * S + i) * 4 + 3] ; cover.push(a / (S * S * 255)); }
const cut = Math.max(0.36, [...cover].sort((a, b) => b - a)[Math.floor(n * n * 0.5)] );
cover.forEach((a, i) => { if (a > cut) out.push([i % n, Math.floor(i / n)]); });
return out;
}
const lum = (c ) => { const n = parseInt(c.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
const ink = (c ) => (lum(c) > 140 ? EYE : WHITE);
const glyph = (char , n ) => (/^[A-Z]{1,2}$/i.test(char) ? letters(char.toUpperCase(), n) : drawn(char, n));
export const badgePic = (char , col ) => ({
w: 13, h: 13, ax: 6, ay: 6, raw: true, paint: (p) => {
const rim = shade(col, 0.42), w = [5, 9, 11, 11, 13, 13, 13, 13, 13, 11, 11, 9, 5];
w.forEach((n, y) => p((13 - n) >> 1, y, n, 1, rim));
w.forEach((n, y) => { if (y > 0 && y < 12) { const m = Math.min(n, w[y - 1] , w[y + 1] ) - (n === 13 ? 2 : 0); p((13 - m) >> 1, y, m, 1, col); } });
for (const [x, y] of glyph(char, 11)) p(x + 1, y + 1, 1, 1, ink(col));
},
});
export const flagPic = (a , b , shape , mark , frame ) => ({
w: 28, h: 21, ax: 0, ay: 2, paint: (p) => {
const g = glyph(mark, 11), on = ink(a);
for (let x = 0; x < 26; x++) {
const t = x / 25, dy = 2 + Math.round(Math.sin(t * 6.5 - frame * 2.09) * 1.6 * Math.min(1, t * 2)), slope = Math.cos(t * 6.5 - frame * 2.09), k = slope > 0.45 ? 1.14 : slope < -0.45 ? 0.82 : 1;
const cut = shape === 2 ? Math.round(t * 7) : 0, notch = shape === 1 && x > 18 ? x - 18 : -1;
for (let y = cut; y < 16 - cut; y++) {
if (notch >= 0 && Math.abs(y - 7.5) < notch) continue;
if (shape === 3 && y > 13 && x % 4 > 1) continue;
const edge = shape === 0 ? y < 2 || y > 13 : shape === 1 ? x < 3 : shape === 2 ? y < cut + 2 || y > 13 - cut : y > 11 || y < 1;
p(x + 1, y + dy, 1, 1, shade(edge ? b : a, k));
}
for (const [i, j] of g) if (i + (shape === 2 ? 2 : 7) === x) p(x + 1, j + dy + (shape === 3 ? 1 : 2), 1, 1, on);
}
},
});
