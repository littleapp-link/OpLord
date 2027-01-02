/*! OpLord (c) 2026 littleapp.link */
import { h } from '../../dom.js';
import { loadSheetText, s, sheetTextReady } from '../../i18n/sheets.js';
import { troops } from './army.js';
import { gear, skills } from './bag.js';
import { Sheet, } from './kit.js';
import { map } from './map.js';
import { menu } from './menu.js';
import { eventText, noteText } from './notes.js';
import { officers } from './officers.js';
import { realm } from './realm.js';
import { siteSheet } from './site.js';
export { noteText };
export { whyText } from './kit.js';
const FIRST = { map: '', army: 'troops', bag: 'gear', realm: 'powers', site: 'street', menu: '' };
const tabbed = (tabs , draw ) => () => ({ ...draw(), tabs: tabs() });
const SHEETS = {
map, menu, realm, site: siteSheet,
army: (sh) => tabbed(() => [['troops', s('tab.troops')], ['officers', s('tab.officers')]], () => (sh.tab === 'officers' ? officers(sh) : troops(sh))),
bag: (sh) => tabbed(() => [['gear', s('tab.gear')], ['skills', s('tab.skills') + (sh.c.hero.points ? ` (${sh.c.hero.points})` : '')]], () => (sh.tab === 'skills' ? skills(sh) : gear(sh))),
};
let css = null;
export async function loadSheets(lang ) {
css ??= new Promise((ok) => { document.head.append(h('link', { rel: 'stylesheet', href: 'css/sheets.css', onload: () => ok(), onerror: () => ok() })); });
await Promise.all([css, sheetTextReady(lang) ? null : loadSheetText(lang)]);
loaded = true;
}
let loaded = false;
export function openSheet(host , name , ctx , arg = {}) {
let sheet = null, shut = false;
const open = () => {
if (shut) return;
sheet = new Sheet(host, ctx, (sh) => SHEETS[name](sh, arg), FIRST[name], (e) => eventText(e, ctx.play, ctx.lang)); sheet.render(true);
};
if (loaded && sheetTextReady(ctx.lang)) open(); else void loadSheets(ctx.lang).then(open);
return { close: () => { shut = true; sheet?.destroy(); sheet = null; } };
}
