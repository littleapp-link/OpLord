/*! OpLord (c) 2026 littleapp.link */
import { WEAPONS } from '../data/tables.js';
import { BONE, LEATHER, LENS, RUST, RUSTD, RUSTL, SACKD, SHARDL as GLOW, SPARK, ST, STD, STK, STL, WOOD, WOODD, WOODL } from './palette.js';
const BY_TYPE = { blade: 'blade', pole: 'pole', sidearm: 'pistol', 'long-gun': 'rifle', thrown: 'bomb' };
export function armOf(id ) {
return id === null ? 'none' : (BY_TYPE[WEAPONS.find((w) => w.id === id)?.type ?? 'blade'] ?? 'blade');
}
export function weapon(p , arm , x , y , d , k = 1, draw = '', flag = BONE) {
const dx = [1, 1, 0, -1, -1, -1, 0, 1][d] , dy = [0, 1, 1, 1, 0, -1, -1, -1][d] , diag = d % 2 === 1;
const bx = diag ? 0 : -dy, by = diag ? dx : dx, f = k * (diag ? 0.74 : 1);
const from = d === 2 ? -1 : -99;
const run = (a0 , a1 , b , c , c2 = c) => {
for (let a = Math.max(from, Math.round(a0 * f)); a <= Math.round(a1 * f); a++) p(x + dx * a + bx * b, y + dy * a + by * b, 1, 1, a & 1 ? c2 : c);
};
switch (draw) {
case 'sledgehammer': run(-3, 8, 0, WOODL, WOOD); for (const a of [7, 8, 9, 10]) run(a, a, 0, STD); for (let b = -3; b <= 3; b++) run(7, 10, b, b < 0 ? ST : STD); run(7, 10, -3, STL); run(7, 7, 2, STK); return;
case 'twin-cleavers': run(-1, 1, 0, WOODD); run(2, 7, 0, STL); run(2, 7, 1, ST); run(2, 7, 2, ST); run(3, 7, 3, STD); run(6, 6, 1, STK); return;
case 'shock-pike': run(-8, 8, 0, STK, STD); run(-1, 1, 0, LEATHER); run(6, 6, 1, LENS); run(6, 6, -1, LENS); run(8, 12, -1, STL); run(8, 12, 1, STL); run(8, 8, 0, STD); run(10, 10, 0, GLOW); run(12, 12, 0, GLOW); return;
case 'iron-staff': run(-9, 11, 0, STD, ST); run(-9, -7, 0, SPARK); run(9, 11, 0, SPARK); run(-1, 1, 0, LEATHER); return;
case 'revolver': run(0, 7, 0, ST); run(1, 7, -1, STL); run(1, 3, 1, STD); run(2, 2, 0, STK); run(0, 0, 1, WOODL); run(0, 0, 2, WOODL); run(-1, -1, 2, WOODL); return;
case 'sawn-off': run(-2, 0, 0, WOODL); run(-2, -1, 1, WOOD); run(1, 5, 0, STK); run(1, 5, -1, STD); run(5, 5, -1, STL); run(5, 5, 0, STL); run(2, 3, 1, WOODL); return;
case 'hunting-rifle': case 'long': run(-5, 1, 0, WOODL); run(-5, -2, 1, WOOD); run(2, 13, 0, STK); run(0, 7, 1, WOODL); run(1, 5, -2, STK); run(5, 5, -2, GLOW); run(2, 4, -1, STD); run(13, 13, 0, STL); return;
case 'wrapped': run(-5, 1, 0, WOODL); run(-5, -2, 1, WOOD); run(2, 13, 0, BONE, SACKD); run(3, 9, 1, BONE, SACKD); run(1, 4, -2, STK); run(2, 3, -1, STD); run(13, 14, 0, STK); return;
case 'pump-shotgun': run(-4, 0, 0, RUSTD); run(-4, -2, 1, RUSTD); run(0, 9, 0, STK); run(0, 9, -1, STD); run(4, 7, 1, WOODL); run(4, 7, 2, WOOD); run(9, 9, -1, STL); return;
case 'submachine-gun': run(-3, -1, 0, STD); run(-3, -3, 1, STD); run(0, 5, 0, STK); run(0, 5, -1, STD); run(6, 7, 0, ST); run(3, 3, 1, ST); run(3, 3, 2, ST); run(3, 3, 3, ST); run(4, 4, 1, STK); run(4, 4, 2, STK); return;
case 'belt-gun': run(-4, -1, 0, STD); run(-4, -2, 1, STK); run(0, 5, -1, ST); run(0, 5, 0, STK); run(0, 4, 1, STD); run(1, 4, 2, SPARK, RUST); run(1, 4, 3, SPARK, RUST); run(6, 11, 0, ST); run(6, 9, -1, STK); run(6, 9, 1, STK); run(11, 11, 0, STL); return;
case 'lance': run(-8, 12, 0, WOODL, WOOD); run(12, 15, 0, STL); run(12, 13, 1, STD); run(12, 13, -1, ST); run(5, 11, 1, flag); run(6, 11, 2, flag); run(7, 11, 3, flag); run(9, 11, 4, flag); return;
}
if (arm === 'blade') { run(-1, 1, 0, WOODD); run(2, 9, 0, STL); run(2, 9, 1, ST); run(5, 8, 2, STD); }
else if (arm === 'pole') { run(-8, 9, 0, RUST, RUSTL); run(7, 8, 1, BONE); run(7, 8, -1, BONE); run(9, 10, -1, ST); run(9, 10, 1, STD); run(9, 12, 0, STL); }
else if (arm === 'pistol') { run(0, 5, 0, STD); run(1, 5, -1, ST); run(5, 5, 0, STK); run(5, 5, -1, STK); run(0, 0, 1, LEATHER); run(0, 0, 2, LEATHER); run(2, 2, 1, RUST); }
else if (arm === 'rifle') {
run(-5, -1, 0, WOODL); run(-5, -2, 1, WOOD); run(0, 10, 0, STK); run(0, 3, 1, STD); run(4, 6, 1, WOOD); run(2, 2, 2, STK); run(7, 7, 0, BONE); run(10, 10, 0, STL); run(0, 2, -1, ST);
} else if (arm === 'bomb') { run(0, 3, 0, RUSTL); run(0, 3, 1, RUSTD); run(4, 5, 0, BONE); }
else if (arm === 'cane') { run(-7, 2, 0, WOODL, WOOD); run(2, 2, -1, WOODL); run(2, 2, -2, WOODL); }
}
