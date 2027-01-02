/*! OpLord (c) 2026 littleapp.link */
export function regionOf(seeds , x , y ) {
const u = x + 60 * Math.sin(y / 170 + 1) + 26 * Math.sin(y / 61 + x / 140), v = y + 60 * Math.sin(x / 190 + 2) + 26 * Math.sin(x / 67 - y / 150);
let best = 0, near = Infinity;
for (const [id, sx, sy] of seeds) { const d = (sx - u) ** 2 + (sy - v) ** 2; if (d < near) { near = d; best = id; } }
return best;
}
