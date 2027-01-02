/*! OpLord (c) 2026 littleapp.link */
import { ISLES as RAW, LAND, PORTS as HARBOURS, WORLD, WRECKS as SUNK } from '../../data/map.js';
import { shape } from './shape.js';
const form = shape(LAND, WORLD.w);
export const inland = (x , y ) => form.land(x, y);
export const isSea = (x , y ) => form.land(x, y) <= 0;
export const dry = (x , y , more = 25) => x > 0 && y > 0 && x < WORLD.w && y < WORLD.h && form.land(x, y) > more;
export const ISLES = RAW;
export const WRECKS = SUNK;
export const PORTS = HARBOURS;
const OUT = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] } ;
export const berth = (p ) => { const [a, b] = OUT[p.dir]; let d = 10; while (d < 60 && inland(p.x + a * d - b * 6, p.y + b * d + a * 6) > -7) d++; return { x: p.x + a * d - b * 6, y: p.y + b * d + a * 6 }; };
export const quay = (p ) => { const [a, b] = OUT[p.dir]; return { x: p.x - a * 5, y: p.y - b * 5 }; };
export const portNear = (x , y , r = 14) => PORTS.find((p) => Math.hypot(p.x - x, p.y - y) < r) ?? null;
export const isleAt = (x , y , more = 0) => { for (const s of ISLES) if (Math.abs(x - s.x) < s.r + 40 && Math.abs(y - s.y) < s.r + 40 && Math.hypot(x - s.x, y - s.y) < s.r + 40 && inland(x, y) > -more) return s; return null; };
export function shore(p , afloat ) {
const gap = afloat ? 3 : -0.4, side = afloat ? -1 : 1, off = (x , y ) => side * form.land(x, y) - (afloat ? gap : -gap);
let d = off(p.x, p.y); if (d >= 0) return false;
for (let i = 0; i < 24 && d < 0; i++) { const gx = off(p.x + 1, p.y) - off(p.x - 1, p.y), gy = off(p.x, p.y + 1) - off(p.x, p.y - 1), g = Math.hypot(gx, gy); if (g < 1e-6) { p.x += side; continue; } const s = Math.min(12, Math.max(0.3, -d)) / g; p.x += gx * s; p.y += gy * s; d = off(p.x, p.y); }
if (d < 0) { let done = false; for (let r = 2; r < 160 && !done; r += 2) for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (off(x, y) >= 0) { p.x = x; p.y = y; done = true; break; } } }
return true;
}
export function landing(x , y , far = 9) {
for (let d = 2; d <= far; d += 1) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, q = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; if (!isSea(q.x, q.y) && !isSea(q.x + Math.cos(a), q.y + Math.sin(a))) return { x: q.x + Math.cos(a), y: q.y + Math.sin(a) }; }
return null;
}
const S = 50, W = Math.floor(WORLD.w / S), H = Math.floor(WORLD.h / S);
let depth = null, lands = null;
const chartOf = () => { if (depth) return depth; depth = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = inland((x + 0.5) * S, (y + 0.5) * S); depth[y * W + x] = l > -12 ? 0 : l > -70 ? 1 : 2; } return depth; };
export const round = (x ) => ((x % WORLD.w) + WORLD.w) % WORLD.w;
export const across = (a , b ) => { const d = round(b - a); return d > WORLD.w / 2 ? d - WORLD.w : d; };
export const span = (x1 , y1 , x2 , y2 ) => Math.hypot(across(x1, x2), y2 - y1);
export function island(x , y ) {
if (!lands) { lands = new Int16Array(W * H).fill(-1); let n = 0; for (let i = 0; i < W * H; i++) { if (lands[i] >= 0 || inland(((i % W) + 0.5) * S, (Math.floor(i / W) + 0.5) * S) <= 0) continue; const todo = [i]; lands[i] = n; while (todo.length) { const c = todo.pop() , cx = c % W, cy = Math.floor(c / W); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] ) { const v = cy + b, m = v * W + ((cx + a + W) % W); if (v >= 0 && v < H && lands[m] < 0 && inland(((m % W) + 0.5) * S, (v + 0.5) * S) > 0) { lands[m] = n; todo.push(m); } } } n++; } }
if (isSea(x, y)) return -1; const i = Math.floor(round(x) / S), j = Math.max(0, Math.min(H - 1, Math.floor(y / S))); for (let r = 0; r < 4; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const v = j + b; if (v < 0 || v >= H) continue; const l = lands[v * W + ((i + a + W) % W)] ; if (l >= 0) return l; } return -1;
}
const wet = (x , y ) => { const g = chartOf(), i = Math.floor(round(x) / S), j = Math.max(0, Math.min(H - 1, Math.floor(y / S))); let best = -1, near = Infinity; for (let r = 0; r < 5 && best < 0; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const v = j + b; if (v < 0 || v >= H) continue; const m = v * W + ((i + a + W) % W); if (g[m] && Math.hypot(a, b) < near) { near = Math.hypot(a, b); best = m; } } return best; };
export function seaWay(x , y , tx , ty ) {
const g = chartOf(), a = wet(x, y), b = wet(tx, ty); if (a < 0 || b < 0) return []; const d = new Float64Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), heap = [[0, b]]; d[b] = 0;
const push = (q ) => { heap.push(q); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p] [0] <= heap[i] [0]) break; [heap[p], heap[i]] = [heap[i] , heap[p] ]; i = p; } }, pull = () => { const top = heap[0] , last = heap.pop() ; if (heap.length) { heap[0] = last; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1] [0] < heap[k] [0]) k++; if (heap[i] [0] <= heap[k] [0]) break; [heap[k], heap[i]] = [heap[i] , heap[k] ]; i = k; } } return top; };
while (heap.length) { const [c, n] = pull(); if (n === a) break; if (c > d[n] ) continue; const cx = n % W, cy = Math.floor(n / W); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const v = cy + j; if (v < 0 || v >= H) continue; const m = v * W + ((cx + i + W) % W); if (!g[m]) continue; const e = c + Math.hypot(i, j) * (g[m] === 1 ? 1.6 : 1); if (e < d[m] ) { d[m] = e; from[m] = n; push([e, m]); } } }
if (d[a] === Infinity) return []; const cells = [[x, y]]; let px = x; for (let n = a; n >= 0; n = from[n] ) { const nx = ((n % W) + 0.5) * S; px += across(px, nx); cells.push([px, (Math.floor(n / W) + 0.5) * S]); } cells.push([px + across(px, tx), ty]);
const open = (p , q ) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 14); for (let i = 1; i < n; i++) { const sx = p[0] + ((q[0] - p[0]) * i) / n, sy = p[1] + ((q[1] - p[1]) * i) / n, near = Math.min(i, n - i) * 14; if (inland(sx, sy) > (near < 60 ? -1 : -16)) return false; } return true; };
const out = [cells[0] ]; for (let i = 0; i < cells.length - 1;) { let k = Math.min(cells.length - 1, i + 60); while (k > i + 1 && !open(cells[i] , cells[k] )) k = Math.max(i + 1, k - (k - i > 12 ? 3 : 1)); out.push(cells[k] ); i = k; } return out;
}
