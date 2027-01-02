/*! OpLord (c) 2026 littleapp.link */
import { shade } from './paint.js';
import { SHADE, STD, TYRE } from './palette.js';
export function sheet(p , x , y , w , h , c ) {
const l = shade(c, 1.22), d = shade(c, 0.78);
p(x, y, w, h, c);
for (let i = 0; i < w; i += 4) { p(x + i, y, 1, h, l); if (i + 3 < w) p(x + i + 3, y, 1, h, d); }
p(x, y, w, 1, l); p(x, y + h - 1, w, 1, shade(c, 0.6));
}
export function planks(p , x , y , w , h , c ) {
p(x, y, w, h, c);
for (let i = 0, r = 0; i < h; i += 4, r++) { p(x, y + i, w, 1, shade(c, 1.2)); if (i + 3 < h) p(x, y + i + 3, w, 1, shade(c, 0.68)); p(x + ((r * 17 + 9) % w), y + i, 1, Math.min(4, h - i), shade(c, 0.68)); }
}
export function tyre(p , x , y ) { p(x + 1, y, 6, 4, TYRE); p(x, y + 1, 8, 2, TYRE); p(x + 2, y + 1, 4, 2, SHADE); p(x + 1, y, 3, 1, STD); }
export function bricks(p , x , y , w , h , c , bw = 8) {
const d = shade(c, 0.8), l = shade(c, 1.12);
p(x, y, w, h, c);
for (let j = 0, r = 0; j < h; j += 4, r++) {
p(x, y + j, w, 1, l);
if (j + 3 < h) p(x, y + j + 3, w, 1, d);
for (let i = r & 1 ? bw >> 1 : bw - 1; i < w; i += bw) p(x + i, y + j, 1, Math.min(4, h - j), d);
}
}
