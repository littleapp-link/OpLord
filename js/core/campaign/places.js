/*! OpLord (c) 2026 littleapp.link */
import { LANES, LASTWELL, PORTS, REGIONS, ROADS, SITES as RAW, WORLD } from '../../data/map.js';
import { across, isSea } from '../world/sea.js';
import { SITE_KINDS } from '../../data/tables.js';
export { LASTWELL, REGIONS, WORLD };
export const SITES = [...(RAW )].sort((a, b) => a.id - b.id);
export const kindOf = (site ) => SITE_KINDS.find((k) => k.id === SITES[site] .kind) ;
export const CAPTURABLE = SITES.filter((s) => s.kind !== 'settlement').map((s) => s.id);
export const firstOwner = (site ) => { const s = SITES[site] ; return s.kind === 'settlement' ? SITES[s.lord] .owner : s.owner; };
export const far = (x1 , y1 , x2 , y2 ) => Math.hypot(x1 - x2, y1 - y2);
export const closestSite = (x , y , ok = () => true) => {
let best = null, d = Infinity;
for (const s of SITES) { const e = far(x, y, s.x, s.y); if (e < d && ok(s)) { d = e; best = s; } }
return best;
};
const nodes = SITES.map((s) => [s.x, s.y]);
const segs = [], links = nodes.map(() => []);
const join = (a , b ) => { const d = far(...nodes[a] , ...nodes[b] ); if (a === b) return; segs.push([a, b]); links[a] .push({ to: b, d }); links[b] .push({ to: a, d }); };
for (const r of ROADS ) {
let pts = [...r.pts]; const A = SITES[r.a] , first = pts[0];
if (first && pts.length > 1) { const last = pts[pts.length - 1] ; if (far(A.x, A.y, first[0], first[1]) > far(A.x, A.y, last[0], last[1])) pts = pts.reverse(); }
let prev = r.a;
pts.forEach(([x, y], i) => {
if ((i === 0 || i === pts.length - 1) && [r.a, r.b].some((s) => far(x, y, SITES[s] .x, SITES[s] .y) < 0.5)) return;
nodes.push([x, y]); links.push([]); join(prev, nodes.length - 1); prev = nodes.length - 1;
});
if (r.a !== r.b) join(prev, r.b);
}
const DRY = segs.length;
const SEAM = [];
{ const pier = PORTS.map((p) => nodes.findIndex((n, i) => i >= SITES.length && n[0] === p.x && n[1] === p.y));
const add = (x , y ) => { nodes.push([x, y]); links.push([]); return nodes.length - 1; };
for (const l of LANES) {
let prev = pier[l.a] ; let [px, py] = l.pts[0] ;
l.pts.slice(1).forEach(([x, y], i) => {
const world = Math.floor(x / WORLD.w), was = Math.floor(px / WORLD.w);
if (world !== was) { const e = Math.max(world, was) * WORLD.w, my = Math.round(py + ((y - py) * (e - px)) / (x - px)), out = add(world > was ? WORLD.w : 0, my), on = add(world > was ? 0 : WORLD.w, my); join(prev, out); links[out] .push({ to: on, d: 1 }); links[on] .push({ to: out, d: 1 }); SEAM.push([out, on], [on, out]); prev = on; }
const to = i === l.pts.length - 2 ? pier[l.b] : add(x - world * WORLD.w, y); join(prev, to); prev = to; px = x; py = y;
});
} }
const CELL = 100, cells = new Map (), cellOf = (x , y ) => Math.floor(y / CELL) * 1000 + Math.floor(x / CELL);
segs.forEach(([a, b], i) => {
const [ax, ay] = nodes[a] , [bx, by] = nodes[b] , n = Math.ceil(far(ax, ay, bx, by) / 25) + 1, seen = new Set ();
for (let j = 0; j <= n; j++) seen.add(cellOf(ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n));
for (const c of seen) { const l = cells.get(c); if (l) l.push(i); else cells.set(c, [i]); }
});
export const NEXT = SITES.map((s) => (ROADS ).flatMap((r) => (r.a === r.b ? [] : r.a === s.id ? [r.b] : r.b === s.id ? [r.a] : [])));
const fields = new Map ();
function field(target ) {
const old = fields.get(target); if (old) return old;
const d = new Float64Array(nodes.length).fill(Infinity), done = new Uint8Array(nodes.length); d[target] = 0;
for (;;) {
let n = -1, best = Infinity;
for (let i = 0; i < d.length; i++) if (!done[i] && d[i] < best) { best = d[i] ; n = i; }
if (n < 0) break;
done[n] = 1;
for (const l of links[n] ) if (best + l.d < d[l.to] ) d[l.to] = best + l.d;
}
fields.set(target, d); return d;
}
export const roadLength = (a , b ) => field(b)[a] ;
export function marchTo(x , y , target , step ) {
const f = field(target), T = SITES[target] ;
for (let turn = 0; turn < 40 && step > 1e-6; turn++) {
if (far(x, y, T.x, T.y) < 0.01) return { x: T.x, y: T.y };
const edge = x < 1 || x > WORLD.w - 1 ? SEAM.find(([o, n]) => far(x, y, ...nodes[o] ) < 0.6 && f[n] < f[o] ) : undefined; if (edge) { [x, y] = nodes[edge[1]] ; step -= 1; continue; }
let near = Infinity, cost = Infinity, gx = T.x, gy = T.y, px = x, py = y;
const water = isSea(x, y);
const look = (i ) => {
const [a, b] = segs[i] , [ax, ay] = nodes[a] , [bx, by] = nodes[b] , len = far(ax, ay, bx, by) || 1;
const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (len * len))), qx = ax + (bx - ax) * u, qy = ay + (by - ay) * u, d = far(x, y, qx, qy);
if (d > 0.5) { if ((i >= DRY) !== water && !(water && i < DRY && d < 30)) return; if (d < near) { near = d; gx = qx; gy = qy; } return; }
near = 0;
for (const [e, n] of [[u * len, a], [(1 - u) * len, b]] ) if (e > 0.01 && e + f[n] < cost) { cost = e + f[n] ; [gx, gy] = nodes[n] ; px = qx; py = qy; }
};
const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const s of cells.get((cy + j) * 1000 + cx + i) ?? []) look(s);
if (near > CELL) segs.forEach((_, i) => look(i));
x = px; y = py;
const d = far(x, y, gx, gy), go = Math.min(d, step);
if (d < 1e-9) return { x, y };
x += ((gx - x) * go) / d; y += ((gy - y) * go) / d; step -= go;
if (go === d) { x = gx; y = gy; }
}
return { x, y };
}
export function aimFor(x , y , tx , ty , step = 14) {
const T = closestSite(tx, ty), left = far(x, y, tx, ty); if (!T || (left < 200 && over(x, y, tx, ty))) return { x: tx, y: ty };
const at = marchTo(x, y, T.id, step); return far(x, y, T.x, T.y) < far(tx, ty, T.x, T.y) && over(x, y, tx, ty) ? { x: tx, y: ty } : at;
}
export const over = (x , y , tx , ty ) => { const n = Math.ceil(far(x, y, tx, ty) / 12); for (let i = 1; i < n; i++) if (isSea(x + ((tx - x) * i) / n, y + ((ty - y) * i) / n)) return false; return true; };
export function wayTo(x , y , tx , ty ) {
const pts = [[x, y]]; let len = 0, run = x;
for (let i = 0; i < 260 && far(x, y, tx, ty) > 1; i++) { let q = aimFor(x, y, tx, ty, 45); if (far(x, y, q.x, q.y) < 0.5) q = { x: tx, y: ty }; const dx = across(x, q.x); len += Math.hypot(dx, q.y - y); run += dx; x = q.x; y = q.y; pts.push([run, y]); }
return { pts, len };
}
