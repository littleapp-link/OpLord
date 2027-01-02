/*! OpLord (c) 2026 littleapp.link */
export const headOf = (c , g ) => { const id = c.flags[`head:${g}`]; return (id !== undefined && c.officers.find((o) => o.id === id && o.post.k === 'idle')) || null; };
export const leadsGroup = (c , id ) => [1, 2, 3, 4].find((g) => headOf(c, g)?.id === id) ?? null;
export const headsFree = (c ) => c.officers.filter((o) => o.post.k === 'idle' && leadsGroup(c, o.id) === null);
export function appoint(c , g , id ) {
if (id === null) { delete c.flags[`head:${g}`]; return { ok: true }; }
if (!c.officers.some((o) => o.id === id && o.post.k === 'idle')) return { ok: false, why: 'busy' };
for (const k of [1, 2, 3, 4]) if (c.flags[`head:${k}`] === id) delete c.flags[`head:${k}`];
c.flags[`head:${g}`] = id; return { ok: true };
}
export const ledGroups = (c ) => [...[1, 2, 3, 4].filter((g) => headOf(c, g)), ...c.officers.filter((o) => o.post.k === 'wing').slice(0, 3).flatMap((o, i) => (o.men.length ? [5 + i] : []))];
