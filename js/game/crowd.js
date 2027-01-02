/*! OpLord (c) 2026 littleapp.link */
import { CROWD } from '../config/feel.js';
export { CROWD };
export function spread(units , me , shift , dt ) {
const us = units.filter((u) => u.act !== 'dead' && !u.wall && Math.hypot(u.x - me.x, u.y - me.y) < 45), want = us.map(() => [0, 0]), from = us.map((u) => shift.get(u.id) ?? [0, 0] ), k = 1 - Math.exp(-dt * 7);
for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
const a = us[i] , b = us[j] , room = CROWD.room * (a.horse !== null || b.horse !== null ? 1.3 : 1), dx = b.x + from[j] [0] - a.x - from[i] [0], dy = (b.y + from[j] [1] - a.y - from[i] [1]) * 0.85;
if (Math.abs(dx) > room || Math.abs(dy) > room) continue;
const d = Math.hypot(dx, dy); if (d >= room) continue; const nx = d > 0.01 ? dx / d : 1, ny = d > 0.01 ? dy / d : 0, push = (room - d) / 2, [pa, pb] = a === me ? [0, 2] : b === me ? [2, 0] : [1, 1];
want[i] [0] -= nx * push * pa; want[i] [1] -= ny * push * pa; want[j] [0] += nx * push * pb; want[j] [1] += ny * push * pb;
}
const seen = new Set ();
us.forEach((u, i) => { seen.add(u.id); const w = want[i] , s = from[i] , x = s[0] + (w[0] - s[0] * 0.25) * k, y = s[1] + (w[1] - s[1] * 0.25) * k, n = Math.hypot(x, y), c = n > CROWD.most ? CROWD.most / n : 1; shift.set(u.id, [x * c, y * c]); });
for (const id of shift.keys()) if (!seen.has(id)) shift.delete(id);
}
export const crowded = (units , me ) => { let a = 0, b = 0; for (const u of units) if (u.act !== 'dead' && Math.hypot(u.x - me.x, u.y - me.y) < 30) { if (u.side === 0) a++; else if (u.side === 1) b++; } return a + b >= CROWD.from && a > 0 && b > 1; };
export const pressed = (units , me ) => units.filter((u) => u.side === 1 && u.act !== 'dead' && Math.hypot(u.x - me.x, u.y - me.y) < 9).length >= 5 && Math.hypot(me.vx, me.vy) < 6;
