/*! OpLord (c) 2026 littleapp.link */
import { word } from './paint.js';
import { LYING } from './mood.js';
import { CRACK, FOAM, FOAMD, GROUND, PEBBLE, PEBBLED, PEBBLEL, REGION, ROAD, RUT, RUTL, SCRUB, SCRUBD, SCRUBL, SPARK, STEP, WET, YARD } from './palette.js';
const N = 256, M = 8;
const [G, R, Y] = [GROUND.map(word), ROAD.map(word), YARD.map(word)];
const C = { crack: word(CRACK), peb: word(PEBBLE), pebD: word(PEBBLED), pebL: word(PEBBLEL), rut: word(RUT), rutL: word(RUTL), step: word(STEP), sc: word(SCRUB), scD: word(SCRUBD), scL: word(SCRUBL) };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LAND = Object.fromEntries(Object.entries(REGION).map(([k, r]) => [k, { g: r.g.map(word), crack: word(r.crack), tuft: r.tuft.map(word), peb: r.peb.map(word), mark: word(r.mark), markL: word(r.markL) }])) ;
const DUSTY = { g: G, crack: C.crack, tuft: [C.scD, C.sc, C.scL], peb: [C.peb, C.pebL, C.pebD], mark: C.step, markL: G[3] };
const LAT = 16;
export function rand(x , y , s ) {
let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 2246822519);
return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
function noise(x , y , size , s ) {
const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
const a = rand(gx, gy, s), b = rand(gx + 1, gy, s), c = rand(gx, gy + 1, s), d = rand(gx + 1, gy + 1, s);
return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const bufs = new Map ();
function field(X0 , Y0 , size , s , ky = 1) {
let o = bufs.get(s); if (!o) bufs.set(s, (o = new Float32Array(N * N)));
const g0 = Math.floor(X0 / size), cols = Math.floor((X0 + N) / size) - g0 + 2, row = new Float32Array(cols), ix = new Int16Array(N), us = new Float32Array(N);
for (let i = 0; i < N; i++) { const q = (X0 + i) / size, g = Math.floor(q), f = q - g; ix[i] = g - g0; us[i] = f * f * (3 - 2 * f); }
for (let j = 0; j < N; j++) {
const q = ((Y0 + j) * ky) / size, gy = Math.floor(q), f = q - gy, v = f * f * (3 - 2 * f);
for (let c = 0; c < cols; c++) { const a = rand(g0 + c, gy, s); row[c] = a + (rand(g0 + c, gy + 1, s) - a) * v; }
for (let i = 0; i < N; i++) { const k = ix[i] , a = row[k] ; o[j * N + i] = a + (row[k + 1] - a) * us[i] ; }
}
return o;
}
const PLATE = 17;
function seams(X0 , Y0 ) {
const g0 = Math.floor(X0 / PLATE) - 1, h0 = Math.floor(Y0 / PLATE) - 1, n = Math.ceil(N / PLATE) + 4, px = new Float64Array(n * n), py = new Float64Array(n * n);
for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { px[b * n + a] = (g0 + a + 0.1 + 0.8 * rand(g0 + a, h0 + b, 5)) * PLATE; py[b * n + a] = (h0 + b + 0.1 + 0.8 * rand(g0 + a, h0 + b, 6)) * PLATE; }
return (x, y) => {
const gx = Math.floor(x / PLATE) - g0, gy = Math.floor(y / PLATE) - h0;
let d1 = 1e9, d2 = 1e9;
for (let b = gy - 1; b <= gy + 1; b++) for (let a = gx - 1; a <= gx + 1; a++) {
const dx = x - px[b * n + a] , dy = (y - py[b * n + a] ) * 1.25, d = dx * dx + dy * dy;
if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
}
return Math.sqrt(d2) - Math.sqrt(d1);
};
}
const pick = (a , t ) => a[Math.max(0, Math.min(a.length - 1, Math.floor(t * a.length)))] ;
const tones = (k ) => (k === 'dust' ? DUSTY : LAND[k]);
const bloom = word(SPARK), surf = word(FOAM), surfD = word(FOAMD), damp = word(WET);
function detail(k , T , c , x , y , hit , dith , dry , mid , bend , worn , seam ) {
if (k === 'sea') {
const gy = Math.floor(y / 9), gx = Math.floor((x + gy * 13) / 31), r = rand(gx, gy, 14), u = x + gy * 13 - gx * 31 - Math.floor(r * 971) % 20, v = y - gy * 9 - Math.floor(r * 613) % 6, n = 5 + Math.floor(r * 397) % 5;
if (r < 0.5 || u < 0 || u >= n) return c;
const top = u === 0 || u === n - 1 ? 1 : 0;
return v === top ? (r > 0.88 && !top ? T.markL : T.mark) : v === top + 1 ? T.crack : c;
}
if (k === 'dune') {
const f = (y + (bend - 0.5) * 17 + (mid - 0.5) * 5 + x * 0.18) / 10, r = f - Math.floor(f), on = worn + dith * 0.5;
return on < 0.5 ? c : r < 0.1 ? T.markL : r < 0.2 || (r < 0.32 && dith > 0) ? T.mark : c;
}
if (k === 'salt') { if (dry + dith * 0.06 < 0.4) return hit > 0.99 ? T.mark : c; const s = seam(x, y); return s < 0.9 ? T.markL : s < 2 ? T.crack : c; }
if (k === 'glass') { if (dry + dith * 0.22 > 0.68) { const r = (((x + y * 2) % 37) + 37) % 37; return r < 2 && worn > 0.5 ? T.markL : T.mark; } return hit > 0.995 ? T.markL : hit < 0.01 ? T.crack : c; }
if (k === 'green') return hit > 0.95 ? T.mark : hit < 0.035 ? T.markL : c;
if (dry > 0.7 + dith * 0.05 && seam(x, y) < 1) return T.crack;
return mid * worn + dith * 0.3 > 0.58 ? T.mark : hit > 0.994 ? T.peb[0] : hit < 0.004 ? T.markL : c;
}
export const foamPic = (f ) => ({
w: 8, h: 8, ax: 4, ay: 4, raw: true, paint: (p) => {
for (let x = 0; x < 8; x++) { const y = [3, 2, 2, 3, 4, 5, 5, 4][(x + f * 4) & 7] - f; p(x, y, 1, 2, FOAM); if ((x + f) % 3) p(x, y + 2, 1, 1, FOAMD); if ((x * 5 + f * 3) % 8 < 2) p(x, Math.max(0, y - 2), 1, 1, FOAMD); }
},
});
export const ground = (cx, x0, y0, roads, yards, kind = 'dust') => {
const X0 = Math.round(x0 * M), Y0 = Math.round(y0 * M), img = cx.createImageData(N, N), out = new Uint32Array(img.data.buffer);
const segs = [];
for (const { pts, w } of roads) for (let i = 1; i < pts.length; i++) {
const [ax, ay] = pts[i - 1] , [bx, by] = pts[i] , r = (w * M) / 2, m = r + 12;
const s = { ax: ax * M - X0, ay: ay * M - Y0, dx: (bx - ax) * M, dy: (by - ay) * M, l2: 0, r };
if (Math.max(s.ax, s.ax + s.dx) < -m || Math.min(s.ax, s.ax + s.dx) > N + m || Math.max(s.ay, s.ay + s.dy) < -m || Math.min(s.ay, s.ay + s.dy) > N + m) continue;
s.l2 = s.dx * s.dx + s.dy * s.dy || 1; segs.push(s);
}
const near = yards.map((y) => ({ x: y.x * M - X0, y: y.y * M - Y0, r: y.r * M })).filter((y) => y.x > -y.r * 1.3 - 20 && y.y > -y.r * 1.3 - 20 && y.x < N + y.r * 1.3 + 20 && y.y < N + y.r * 1.3 + 20);
const kindAt = typeof kind === 'function' ? kind : () => kind;
const kx = Math.floor(X0 / LAT) - 3, ky = Math.floor(Y0 / LAT) - 3, kn = N / LAT + 7, lat = [];
for (let b = 0; b < kn; b++) for (let a = 0; a < kn; a++) lat.push(typeof kind === 'function' ? kindAt(((kx + a + 0.5) * LAT) / M, ((ky + b + 0.5) * LAT) / M) : kind);
const one = lat.every((k) => k === lat[0]) ? lat[0] : null;
const wet = !one && lat.includes('sea');
const shore = (x , y ) => {
const cx = Math.floor(x / LAT), cy = Math.floor(y / LAT), k = (cy - ky) * kn + cx - kx, me = lat[k] === 'sea', l = x - cx * LAT + 1, u = y - cy * LAT + 1;
let d = 13;
for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((lat[k + b * kn + a] === 'sea') !== me) { const p = a < 0 ? l : a > 0 ? LAT + 1 - l : 0, q = b < 0 ? u : b > 0 ? LAT + 1 - u : 0; d = Math.min(d, p && q ? Math.sqrt(p * p + q * q) : p + q); }
return me ? d : -d;
};
const F = (size , s , ky ) => field(X0, Y0, size, s, ky);
const fBig = F(97, 1), fMid = F(29, 2, 1.7), fWob = F(13, 4), fBend = F(41, 7), fWorn = F(37, 8), fDry = F(71, 10), fThin = F(9, 11), fLie = F(227, 14), seam = seams(X0, Y0);
const fJx = one ? null : F(37, 12), fJy = one ? null : F(37, 13);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
const x = X0 + i, y = Y0 + j, dith = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47, n = j * N + i, big = fBig[n] , mid = fMid[n] , hit = rand(x, y, 3);
let here = one ?? lat[(Math.floor((y + (fJy [n] - 0.5) * 56 + dith * 26) / LAT) - ky) * kn + Math.floor((x + (fJx [n] - 0.5) * 56 - dith * 26) / LAT) - kx] ;
let edge = 99;
if (wet) {
const sx = x + (fJx [n] - 0.5) * 56, sy = y + (fJy [n] - 0.5) * 56; edge = shore(sx, sy);
if (edge > 0) here = 'sea'; else if (here === 'sea') here = lat[(Math.floor(sy / LAT) - ky) * kn + Math.floor(sx / LAT) - kx] ;
}
const T = here === 'dust' ? DUSTY : LAND[here];
let c = pick(T.g, 0.06 + big * 0.42 + mid * 0.4 + (fLie[n] - 0.42) * 0.55 + dith * 0.14);
const wob = (fWob[n] - 0.5) * 7 + dith * 4;
let road = 1e9, w = 1;
for (const s of segs) {
const t = Math.max(0, Math.min(1, ((i - s.ax) * s.dx + (j - s.ay) * s.dy) / s.l2)), ex = i - s.ax - s.dx * t, ey = j - s.ay - s.dy * t, d = Math.sqrt(ex * ex + ey * ey);
if (d - s.r < road - w) { road = d; w = s.r; }
}
let yard = 1e9;
for (const q of near) yard = Math.min(yard, Math.hypot(i - q.x, (j - q.y) * 1.15) - q.r);
if (road < w + wob * 0.6) {
c = pick(R, 0.1 + mid * 0.8 + dith * 0.2);
const rut = Math.abs(road - w * 0.52 + (fBend[n] - 0.5) * 2.5), worn = fWorn[n] + dith * 0.25;
if (rut < 1.6 && worn > 0.2) c = C.rut; else if (rut < 2.7 && worn > 0.4) c = C.rutL;
else if (hit > 0.992) c = C.pebD; else if (hit < 0.006) c = C.pebL;
} else if (yard < wob * 2.2) {
c = pick(Y, 0.05 + mid * 0.6 + big * 0.3 + dith * 0.2);
const fx = Math.floor(x / 11), fy = Math.floor(y / 9), r = rand(fx, fy, 9), u = x - fx * 11 - Math.floor(r * 97) % 7, v = y - fy * 9 - Math.floor(r * 811) % 6;
if (r > 0.6 && ((u >= 0 && u < 2 && v >= 0 && v < 1) || (u >= 2 && u < 4 && v >= 2 && v < 3))) c = C.step;
} else if (here !== 'dust') c = detail(here, T, c, x, y, hit, dith, fDry[n] , mid, fBend[n] , fWorn[n] , seam);
else if (fDry[n] > 0.64 + dith * 0.05 && seam(x, y) < 0.7 + fThin[n] * 1) c = C.crack;
else if (hit > 0.996) c = G[0] ; else if (hit < 0.004) c = G[3] ;
if (edge < 13 && road >= w + wob * 0.6 && yard >= wob * 2.2) {
if (edge > 0) c = edge <= 1 + (fThin[n] > 0.45 ? 1 : 0) ? surf : edge < 4 && dith > 0.1 ? surfD : edge + dith * 5 < 9 ? LAND.sea.mark : edge + dith * 5 < 12 ? LAND.sea.g[3] : c;
else if (edge > -4 || (edge > -6 && dith > 0)) c = damp;
}
out[j * N + i] = c;
}
const put = (x , y , w , h , c ) => {
for (let b = Math.max(0, y); b < Math.min(N, y + h); b++) for (let a = Math.max(0, x); a < Math.min(N, x + w); a++) out[b * N + a] = c;
};
const free = (x , y ) => segs.every((s) => { const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.l2)); return Math.hypot(x - s.ax - s.dx * t, y - s.ay - s.dy * t) > s.r + 7; }) && near.every((q) => Math.hypot(x - q.x, y - q.y) > q.r + 3);
const S = 22, cell = (v ) => ((Math.floor(v / LAT) + 0.5) * LAT) / M;
const atSea = (x , y ) => {
if (typeof kind !== 'function') return kind === 'sea';
const a = x + (noise(x, y, 37, 12) - 0.5) * 56, b = y + (noise(x, y, 37, 13) - 0.5) * 56;
return [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]].some(([u, v]) => kindAt(cell(a + u ), cell(b + v )) === 'sea');
};
for (let gy = Math.floor(Y0 / S); gy * S < Y0 + N; gy++) for (let gx = Math.floor(X0 / S); gx * S < X0 + N; gx++) {
const r = rand(gx, gy, 20), x = gx * S + 2 + Math.floor(rand(gx, gy, 21) * (S - 12)) - X0, y = gy * S + 5 + Math.floor(rand(gx, gy, 22) * (S - 10)) - Y0;
if (r > 0.42 || !free(x + 3, y) || atSea(x + X0 + 3, y + Y0)) continue;
const T = typeof kind === 'function' ? tones(kindAt((gx + 0.5) * S / M, (gy + 0.5) * S / M)) : tones(kind), lush = T === LAND.green;
const green = lush ? 1 : noise(gx * S, gy * S, 150, 23);
if (r < 0.06 + (green > 0.55 ? 0.1 : 0) + (lush ? 0.2 : 0) - (T === LAND.salt || T === LAND.dune ? 0.05 : 0)) {
const n = 3 + Math.floor(rand(gx, gy, 24) * 3);
put(x + 1, y + 1, n * 2 - 3, 1, T.tuft[0] );
for (let k = 0; k < n; k++) { const h = 1 + Math.floor(rand(gx * 9 + k, gy, 25) * 4); put(x + k * 2, y + 1 - h, 1, h, k & 1 ? T.tuft[2] : T.tuft[1] ); put(x + k * 2 + (rand(gx, gy * 9 + k, 26) > 0.5 ? 1 : -1), y - h, 1, 1, T.tuft[2] ); }
if (lush && r < 0.09) { put(x + 2, y - 4, 2, 2, C.pebL); put(x + 2, y - 4, 1, 1, bloom); }
} else if (r < 0.25) { put(x, y, 3, 2, T.peb[0] ); put(x, y, 2, 1, T.peb[1] ); put(x + 1, y + 2, 3, 1, T.peb[2] ); if (r < 0.2) { put(x + 5, y + 1, 2, 1, T.peb[0] ); put(x + 5, y + 2, 2, 1, T.peb[2] ); } }
else { put(x, y, 2, 1, T.peb[1] ); put(x, y + 1, 2, 1, T.peb[2] ); }
}
const L = 104; for (let gy = Math.floor(Y0 / L); gy * L < Y0 + N; gy++) for (let gx = Math.floor(X0 / L); gx * L < X0 + N; gx++) {
if (rand(gx, gy, 31) > 0.66) continue; const x = gx * L + Math.floor(rand(gx, gy, 32) * (L - 36)), y = gy * L + Math.floor(rand(gx, gy, 33) * (L - 20)), k = typeof kind === 'function' ? kindAt((x + 17) / M, (y + 9) / M) : kind, all = LYING[k];
if (!all.length || atSea(x, y) || atSea(x + 34, y + 18) || ![0, 17, 34].every((a) => free(x - X0 + a, y - Y0 + 2) && free(x - X0 + a, y - Y0 + 16))) continue;
all[(((gx + gy * 2 + Math.floor(rand(gx >> 2, gy >> 2, 34) * 9)) % all.length) + all.length) % all.length] ((a, b, w, h, c) => put(x - X0 + Math.max(0, a), y - Y0 + Math.max(0, b), Math.min(w, 34 - a), Math.min(h, 18 - b), word(c)));
}
cx.putImageData(img, 0, 0);
};
