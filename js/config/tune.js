/*! OpLord (c) 2026 littleapp.link */
import { CHANGES } from './changes.js';
export const used = new Set ();
const kind = (v ) => (Array.isArray(v) ? `list of ${v.length}` : v === null ? 'number' : typeof v);
export function change(name , table , path , to ) {
const full = [name, ...path.filter((k) => k !== 'it')].join('.');
let at = table; const step = (o , k ) => {
if (Array.isArray(o)) { const i = o.findIndex((q ) => typeof q === 'object' && q !== null && (q ).id === k), n = i >= 0 ? i : /^\d+$/.test(k) ? Number(k) : -1; if (n < 0 || n >= o.length) throw new Error(`game.config.json: ${name} has no "${k}"`); return [o , String(n)]; }
if (typeof o !== 'object' || o === null || !Object.hasOwn(o, k)) throw new Error(`game.config.json: ${name} has no "${k}"`); return [o , k];
};
for (const k of path.slice(0, -1)) { const [o, q] = step(at, k); at = o[q]; }
const [o, q] = step(at, path.at(-1) ), was = o[q]; if (typeof was === 'object' && was !== null && !Array.isArray(was)) throw new Error(`game.config.json: ${full} is a group, name one value in it`);
if (kind(was) !== kind(to) || (typeof to === 'number' && !Number.isFinite(to))) throw new Error(`game.config.json: ${full} must be a ${kind(was)}, not ${kind(to)}`);
const less = (a , b ) => typeof a === 'number' && typeof b === 'number' && b >= 0 && a < 0 && !(a === -1 && path.at(-1) === 'reserves'); if (less(to, was) || (Array.isArray(to) && to.some((v, i) => less(v, (was )[i])))) throw new Error(`game.config.json: ${full} must not be below 0`);
if (Array.isArray(to) && to.some((v, i) => kind(v) !== kind((was )[i]))) throw new Error(`game.config.json: ${full} must hold the same kind of values as before`);
o[q] = to;
}
export function tune (name , table , changes = CHANGES) {
const box = { it: table }; for (const [full, to] of Object.entries(changes)) { const [head, ...path] = full.split('.'); if (head !== name) continue; used.add(full); change(name, box, ['it', ...path], to); } return box.it;
}
