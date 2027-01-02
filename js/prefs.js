/*! OpLord (c) 2026 littleapp.link */
const KEY = 'OpLord.';
const get = (k ) => { try { return localStorage.getItem(KEY + k); } catch { return null; } };
const set = (k , v ) => { try { localStorage.setItem(KEY + k, v); } catch { } };
export function savedLang() {
const l = get('lang');
if (l === 'en' || l === 'zh-HK') return l;
return /^zh/i.test(navigator.language) ? 'zh-HK' : 'en';
}
export const saveLang = (lang ) => set('lang', lang);
