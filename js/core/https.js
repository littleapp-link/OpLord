/*! OpLord (c) 2026 littleapp.link */
import { isTestHost } from './ads.js';
export function httpsTarget(loc ) {
if (loc.protocol !== 'http:' || isTestHost(loc.hostname)) return null;
return 'https:' + loc.href.slice('http:'.length);
}
