/*! OpLord (c) 2026 littleapp.link */
const STAY = 1200, GAP = 2;
const over = (a , b ) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
function spots(q , W ) {
const [half, tall] = q.body, mid = Math.max(2, Math.min(W - q.w - 2, q.x - q.w / 2)), side = q.y - tall / 2 - q.size / 2;
return q.fixed ? [[mid, q.y]] : [[mid, q.y], [mid, q.y - tall - q.size - 4], [q.x + half + 4, side], [q.x - half - 4 - q.w, side], [mid, q.y + q.size + 4], [mid, q.y - tall - 2 * q.size - 8]];
}
export function arrange(wants , taken , W , H , sides , now ) {
const full = [...taken], out = [];
for (const q of wants.map((w, i) => ({ w, i })).sort((a, b) => a.w.rank - b.w.rank || a.i - b.i).map((p) => p.w)) {
if (q.x < -30 || q.x > W + 30 || q.y < -20 || q.y > H + 6) continue;
const at = spots(q, W), old = q.key ? sides.get(q.key) : undefined, order = at.map((_, i) => i); if (old && now - old.at < STAY && old.side < at.length) order.unshift(old.side);
let best = -1, least = Infinity;
for (const i of order) {
const [x, y] = at[i] , b = [x - GAP, y - 1, q.w + GAP * 2, q.size + 3], out1 = i > 0 && (x < 0 || x + q.w > W || y < 0) ? 1e6 : 0, cost = out1 + full.reduce((n, f) => n + over(b, f), 0);
if (cost < least) { least = cost; best = i; } if (cost === 0) break;
}
if (least > 0 && !q.must) continue;
const [x, y] = at[best] ; full.push([x - GAP, y - 1, q.w + GAP * 2, q.size + 3]); out.push({ want: q, x, y });
if (q.key && old?.side !== best) sides.set(q.key, { side: best, at: now });
}
return out;
}
