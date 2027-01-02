/*! OpLord (c) 2026 littleapp.link */
import { K } from './palette.js';
const rgb = (hex ) => parseInt(hex.slice(1), 16);
export function shade(hex , k = 0.7) {
const n = rgb(hex);
return '#' + [n >> 16, (n >> 8) & 255, n & 255]
.map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16).padStart(2, '0')).join('');
}
export function word(hex ) {
const n = rgb(hex);
return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
export function line(p , x0 , y0 , x1 , y1 , c , w = 1, h = 1) {
const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
for (let i = 0; i <= n; i++) p(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), w, h, c);
}
export const moved = (p , dx , dy ) => (x, y, w, h, c) => p(x + dx, y + dy, w, h, c);
const cache = new Map ();
export function sprite(key , make ) {
const hit = cache.get(key);
if (hit) return hit;
const made = make() ; if (!made) throw new Error(`no picture for ${key}`);
const { w, h, ax, ay, paint, raw } = made;
const cv = document.createElement('canvas');
cv.width = w; cv.height = h;
const g = cv.getContext('2d') , m = raw ? 0 : 1, img = g.createImageData(w, h), px = new Uint32Array(img.data.buffer), ink = new Map ();
paint((x, y, ww, hh, c) => {
const l = Math.max(m, Math.round(x)), t = Math.max(m, Math.round(y)), r = Math.min(w - m, Math.round(x + ww)), b = Math.min(h - m, Math.round(y + hh));
if (r <= l || b <= t) return; let v = ink.get(c); if (v === undefined) { v = word(c); ink.set(c, v); }
for (let j = t; j < b; j++) px.fill(v, j * w + l, j * w + r);
});
if (!raw) {
const src = px.slice(), k = word(K);
const on = (x , y ) => x >= 0 && y >= 0 && x < w && y < h && src[y * w + x] !== 0;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) px[y * w + x] = k;
}
g.putImageData(img, 0, 0);
const s = { cv, ax, ay };
cache.set(key, s);
return s;
}
