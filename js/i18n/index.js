/*! OpLord (c) 2026 littleapp.link */
import { en, } from './en.js';
export const LANGS = ['en', 'zh-HK'];
const dicts = { en, 'zh-HK': en };
let current = 'en';
export async function setLang(lang ) {
if (lang === 'zh-HK' && dicts['zh-HK'] === en) dicts['zh-HK'] = (await import('./zh-HK.js')).zhHK;
current = lang;
}
export const getLang = () => current;
export function t(key , params = {}, lang = current) {
return dicts[lang][key].replace(/\{(\w+)\}/g, (m, name ) => (name in params ? String(params[name]) : m));
}
