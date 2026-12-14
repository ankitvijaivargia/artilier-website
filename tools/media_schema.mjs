/* media_schema.mjs — ImageObject / VideoObject JSON-LD for the studio's own
   workshop media. Every media-slot on a built page whose manifest entry says
   evidence "Made in our own workshop" becomes one node in the page's existing
   JSON-LD @graph (one block per page, as tools/check.py expects), carrying the
   same alt text and caption facts a visitor sees. Other photographs are left
   to the image sitemap: only media the studio made itself is credited to it.
   A video needs a "date" (ISO, the day it was published) in manifest.json to
   be described; without one it is skipped rather than given an invented date.
   Idempotent: nodes whose @id contains "#own-media-" are replaced on every run.
   Run after the build scripts and faq_schema.mjs:
     node tools/media_schema.mjs                                               */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'https://artilier.co';
const SKIP = new Set(['.git', 'node_modules', 'tools', 'assets', 'content', '.github', '.wrangler']);
const OWN = 'Made in our own workshop';
const MEDIA = JSON.parse(readFileSync(join(ROOT, 'assets/media/manifest.json'), 'utf8'));
const abs = src => `${HOST}/${String(src).replace(/^\//, '').replace(/^(?!assets\/media\/)/, 'assets/media/')}`;

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.html')) out.push(p);
  }
  return out;
}

const credit = { creator: { '@id': `${HOST}/#organization` }, creditText: 'ARTILIER', copyrightNotice: '© ARTILIER', copyrightHolder: { '@id': `${HOST}/#organization` } };
function node(url, id, m) {
  const base = { '@id': `${url}#own-media-${id}`, name: m.facts || m.alt, description: m.alt, ...credit };
  if (m.type === 'video') {
    if (!m.date || !m.poster) return null;
    return { '@type': 'VideoObject', ...base, contentUrl: abs(m.src), thumbnailUrl: abs(m.poster), uploadDate: m.date };
  }
  const n = { '@type': 'ImageObject', ...base, contentUrl: abs(m.src), url: abs(m.src), caption: `${m.facts || m.alt}. ${OWN}.` };
  if (m.w && m.h) { n.width = m.w; n.height = m.h; }
  return n;
}

const LD = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
let pages = 0, nodes = 0;
for (const f of walk(ROOT)) {
  const html = readFileSync(f, 'utf8');
  if (/<meta name="robots" content="noindex/.test(html)) continue;
  const m = html.match(LD);
  if (!m) continue;
  const data = JSON.parse(m[1]);
  if (!Array.isArray(data['@graph'])) continue;
  const before = data['@graph'].length;
  data['@graph'] = data['@graph'].filter(n => !String(n['@id'] || '').includes('#own-media-'));
  const rel = relative(ROOT, f).replace(/\\/g, '/');
  const url = `${HOST}/${rel.replace(/index\.html$/, '')}`;
  const ids = [...new Set([...html.matchAll(/<(?:media|image)-slot[^>]*\bid="([^"]+)"/g)].map(x => x[1]))];
  const add = ids.filter(id => MEDIA[id] && MEDIA[id].evidence === OWN && MEDIA[id].src).map(id => node(url, id, MEDIA[id])).filter(Boolean);
  if (!add.length && data['@graph'].length === before) continue;
  data['@graph'].push(...add);
  if (add.length) { pages++; nodes += add.length; }
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  writeFileSync(f, html.replace(m[0], `<script type="application/ld+json">${json}</script>`));
}
console.log(`media_schema: ${nodes} nodes on ${pages} pages`);
