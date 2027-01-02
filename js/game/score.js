/*! OpLord (c) 2026 littleapp.link */
export const BEATS = 4;
export const PIECES = { rest: { bpm: 54, bars: 32 }, road: { bpm: 72, bars: 32 }, fight: { bpm: 84, bars: 32 }, siege: { bpm: 66, bars: 32 }, win: { bpm: 72, bars: 16 } };
const Dm = [38, 53, 57], Bb = [34, 50, 53], C = [36, 52, 55], F = [41, 53, 57], Gm = [43, 50, 58], A = [33, 49, 52], Am = [33, 48, 52], G = [43, 50, 59], Eb = [39, 51, 55], D = [38, 54, 57], Bm = [35, 50, 54];
const CHORDS = { rest: [Dm, Bb, F, C, Dm, Gm, Bb, C], road: [Dm, C, F, G, Dm, C, Am, Dm], fight: [Dm, Dm, Bb, C, Dm, Gm, Bb, A], siege: [Dm, Dm, Eb, Dm, Bb, Gm, A, A], win: [D, A, Bm, G, D, G, A, D] };
const THEME = {
fight: [[[0, 1.5, 62], [1.5, 0.5, 64], [2, 2, 65]], [[0, 1, 64], [1, 1, 62], [2, 2, 57]], [[0, 1.5, 62], [1.5, 0.5, 65], [2, 2, 70]], [[0, 1.5, 67], [1.5, 0.5, 65], [2, 2, 64]], [[0, 1.5, 65], [1.5, 0.5, 67], [2, 2, 69]], [[0, 1, 70], [1, 1, 69], [2, 2, 67]], [[0, 1.5, 65], [1.5, 0.5, 67], [2, 1, 65], [3, 1, 62]], [[0, 2, 64], [2, 2, 61]]],
siege: [[[0, 3, 50], [3, 1, 51]], [[0, 4, 50]], [[0, 2, 51], [2, 1, 55], [3, 1, 53]], [[0, 4, 50]], [[0, 3, 53], [3, 1, 55]], [[0, 2, 58], [2, 2, 55]], [[0, 3, 57], [3, 1, 55]], [[0, 4, 49]]],
road: [[[0, 1.5, 69], [1.5, 0.5, 72], [2, 2, 74]], [[0, 1, 72], [1, 1, 67], [2, 2, 64]], [[0, 1.5, 65], [1.5, 0.5, 67], [2, 1, 69], [3, 1, 72]], [[0, 3, 71], [3, 1, 67]], [[0, 1, 69], [1, 1, 74], [2, 1.5, 77], [3.5, 0.5, 76]], [[0, 1, 76], [1, 1, 72], [2, 2, 67]], [[0, 1.5, 69], [1.5, 0.5, 67], [2, 1, 64], [3, 1, 60]], [[0, 4, 62]]],
rest: [[[1, 3, 69]], [[0, 2, 70], [2, 2, 69]], [[0, 3, 65]], [[1, 1, 67], [2, 2, 64]], [[0, 3, 62]], [[1, 1, 67], [2, 2, 70]], [[0, 2, 69], [2, 2, 65]], [[0, 4, 64]]],
win: [[[0, 1.5, 62], [1.5, 0.5, 66], [2, 2, 69]], [[0, 1, 73], [1, 1, 71], [2, 2, 69]], [[0, 1.5, 66], [1.5, 0.5, 69], [2, 2, 74]], [[0, 1, 74], [1, 1, 71], [2, 2, 67]], [[0, 1.5, 69], [1.5, 0.5, 74], [2, 2, 78]], [[0, 1, 76], [1, 1, 74], [2, 2, 71]], [[0, 1, 73], [1, 1, 69], [2, 2, 76]], [[0, 4, 74]]],
};
const DRUMS = { fight: ['X.......x.......', 'X.......x...x...', 'X.....x.X...x...'], siege: ['X...............', 'X.......x.......', 'X.......X.......'], win: ['X.......x.......', 'X.......x.......', 'X.......x.......'] };
const FILL = 'X.......X...X...';
const drums = (out , pattern , vol ) => { for (let i = 0; i < 16; i++) { const c = pattern[i]; if (c === 'X' || c === 'x') out.push({ v: 'taiko', at: i / 4, len: 1, midi: c === 'X' ? 36 : 38, vol: vol * (c === 'X' ? 1 : 0.55) }); } };
const held = (out , v , midi , vol ) => { out.push({ v, at: 0, len: 3.9, midi, vol }); };
const sung = (out , v , tune , i , vol , up = 0) => { for (const [at, len, midi] of tune[i % tune.length] ) out.push({ v, at, len: len * 0.96, midi: midi + up, vol }); };
export function bar(piece , i , strength = 0) {
const out = [], n = i % PIECES[piece].bars, k = n % 8, part = Math.floor(n / 8), [root, third, fifth] = CHORDS[piece][k] , theme = THEME[piece], low = root < 36 ? root + 12 : root, tune = part % 2 === 1;
if (piece === 'rest') { held(out, 'low', low, 0.22); out.push({ v: 'lute', at: 0, len: 3, midi: low + 12, vol: 0.3 }, { v: 'lute', at: 2, len: 2, midi: fifth, vol: 0.22 }); if (tune) sung(out, 'whistle', theme, k, 0.12); }
if (piece === 'road') { held(out, 'low', low, 0.24); [low + 12, fifth, third + 12, fifth].forEach((midi, at) => out.push({ v: 'lute', at, len: 1.6, midi, vol: at ? 0.24 : 0.32 })); if (tune) sung(out, 'whistle', theme, k, 0.14); }
if (piece === 'fight') { for (let b = 0; b < 4; b++) out.push({ v: 'low', at: b, len: 0.7, midi: low, vol: b ? 0.26 : 0.34 }); drums(out, k === 7 ? FILL : DRUMS.fight[strength] , 0.62); if (tune) sung(out, 'brass', theme, k, 0.34); else if (k % 4 === 0) held(out, 'brass', fifth, 0.2); if (strength === 2) held(out, 'choir', fifth, 0.13); }
if (piece === 'siege') { held(out, 'low', low, 0.34); out.push({ v: 'low', at: 2, len: 1.6, midi: low + 7, vol: 0.18 }); drums(out, k === 7 ? FILL : DRUMS.siege[strength] , 0.75); if (tune) sung(out, 'brass', theme, k, 0.32); if (strength === 2) held(out, 'choir', fifth, 0.13); if (k === 0) out.push({ v: 'gong', at: 0, len: 6, midi: 48, vol: 0.2 }); }
if (piece === 'win') { held(out, 'low', low, 0.32); held(out, 'choir', fifth, part ? 0.16 : 0.1); drums(out, k === 7 ? FILL : DRUMS.win[0], 0.55); sung(out, 'brass', theme, k, 0.34); }
return out;
}
export const CALLS = {
taken: { bpm: 100, notes: [...([[0, 0.5, 50], [0.5, 0.5, 57], [1, 0.5, 62], [1.5, 2.6, 66]] ).flatMap(([at, len, midi]) => [{ v: 'brass' , at, len, midi, vol: 0.45 }]), { v: 'taiko', at: 1.5, len: 1, midi: 36, vol: 0.8 }] },
level: { bpm: 150, notes: ([[0, 62], [0.5, 66], [1, 69], [1.5, 74]] ).map(([at, midi]) => ({ v: 'lute' , at, len: 2, midi, vol: 0.5 })) },
};
