/* lastmod.mjs — honest <lastmod> dates in sitemap.xml.
   Every build rewrites every page (shared nav and footer), so neither file
   times nor the build date say when a page really changed. Instead, each URL's
   content (title, meta description, the page's own JSON-LD and <main>, with
   the shared nav, footer and site-wide Organization node left out) is hashed, and tools/lastmod.json keeps the hash and
   the date it last changed. A date moves only when that content changes, so
   re-running the build on the same content changes nothing.
   Dates are the India date the change was first built. Run last, after
   build3.mjs (which writes sitemap.xml), faq_schema.mjs and media_schema.mjs:
     node tools/lastmod.mjs                                                    */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'https://artilier.co/';
const STORE = join(ROOT, 'tools/lastmod.json');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());   // YYYY-MM-DD

export function contentHash(html) {
  const pick = re => (html.match(re) || [''])[0];
  /* JSON-LD without the site-wide Organization and WebSite nodes: a change to
     those is not a change to the page. */
  let ld = (html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || ['', ''])[1];
  try {
    const data = JSON.parse(ld);
    if (Array.isArray(data['@graph'])) data['@graph'] = data['@graph'].filter(n => !['Organization', 'WebSite'].includes(n['@type']));
    ld = JSON.stringify(data);
  } catch { /* keep the raw text */ }
  const parts = [pick(/<title>[\s\S]*?<\/title>/), pick(/<meta name="description"[^>]*>/), ld, pick(/<main[\s\S]*?<\/main>/)];
  return createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 16);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const store = existsSync(STORE) ? JSON.parse(readFileSync(STORE, 'utf8')) : {};
  const out = {};
  let changed = 0;
  let xml = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
  xml = xml.replace(/<loc>(https:\/\/artilier\.co\/([^<]*))<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?/g, (all, loc, path) => {
    const h = contentHash(readFileSync(join(ROOT, path, 'index.html'), 'utf8'));
    const prev = store[path];
    const d = prev && prev.h === h ? prev.d : today;
    if (!prev || prev.h !== h) changed++;
    out[path] = { h, d };
    return `<loc>${loc}</loc><lastmod>${d}</lastmod>`;
  });
  writeFileSync(join(ROOT, 'sitemap.xml'), xml);
  writeFileSync(STORE, JSON.stringify(out, null, 1) + '\n');
  console.log(`lastmod: ${Object.keys(out).length} URLs, ${changed} dated ${today}`);
}
