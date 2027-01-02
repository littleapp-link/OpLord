/*! OpLord (c) 2026 littleapp.link */
export function h (tag , props = {}, ...children ) {
const el = document.createElement(tag);
for (const [k, v] of Object.entries(props)) {
if (v === undefined || v === false) continue;
if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
else el.setAttribute(k, v === true ? '' : String(v));
}
for (const c of children) if (c !== false && c != null) el.append(typeof c === 'object' ? c : String(c));
return el;
}
export const mount = (root , ...nodes ) => root.replaceChildren(...nodes);
