export function canonicalUrl(origin:string, path:string, page?:number):string {
 const base = new URL(origin); if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) throw new Error('SITE_ORIGIN must be a clean HTTPS origin');
 if (!path.startsWith('/') || path.startsWith('//') || /[?#\\]/.test(path)) throw new Error('Invalid canonical path');
 const url = new URL(path,base); if(url.origin !== base.origin) throw new Error('Invalid origin');
 if (page !== undefined && (!Number.isSafeInteger(page) || page < 1)) throw new Error('Invalid page');
 if (page && page > 1) url.searchParams.set('page',String(page));
 return url.href;
}
export function escapeHtml(text:string):string { return text.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!)); }
export function safeJsonLd(value:unknown):string { return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026'); }
