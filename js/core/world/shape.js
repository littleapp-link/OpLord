/*! OpLord (c) 2026 littleapp.link */
const CELL = 100;
const waves = (x , y ) => 18 * Math.sin(x / 147 + 1.7 * Math.sin(y / 211)) + 14 * Math.sin(y / 119 - 1.3 * Math.sin(x / 173) + 2) + 9 * Math.sin(x / 61 + y / 97) + 7 * Math.sin(y / 43 - x / 71) + 5 * Math.sin(x / 23 + 2) * Math.sin(y / 29);
export function shape(circles , w ) {
const cells = new Map (), key = (i , j ) => j * 1000 + i, far = 130;
for (const c of circles) for (let j = Math.floor((c[1] - c[2] - far) / CELL); j <= (c[1] + c[2] + far) / CELL; j++) for (let i = Math.floor((c[0] - c[2] - far) / CELL); i <= (c[0] + c[2] + far) / CELL; i++) { const k = key(i, j), l = cells.get(k); if (l) l.push(c); else cells.set(k, [c]); }
return { land(x, y) { x = ((x % w) + w) % w; const l = cells.get(key(Math.floor(x / CELL), Math.floor(y / CELL))); if (!l) return -far; let best = -Infinity; for (const [cx, cy, r] of l) { const d = r - Math.hypot(x - cx, y - cy); if (d > best) best = d; } return Math.max(-far, best + waves(x, y)); } };
}
