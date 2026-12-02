/* faq_schema.mjs — FAQPage JSON-LD from the visible Q&A on each page.
   Every <dl class="qa"> already on a built page (<dt> question, <dd> answer)
   becomes one FAQPage node in the page's existing JSON-LD @graph, so the
   markup states only what a visitor can read and each page keeps a single
   JSON-LD block (tools/check.py expects one Organization per block).
   Only <dt> entries phrased as questions count (the guides hub reuses
   dl.qa as a list of guides).
   Idempotent: the node's @id ends in #faq and is replaced on every run. Run after the build scripts:
     node tools/faq_schema.mjs                                              */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'https://artilier.co';
const SKIP = new Set(['.git', 'node_modules', 'tools', 'assets', 'content', '.github', '.wrangler']);

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ', rarr: '→', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', times: '×' };
const text = s => s.replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|[a-z0-9]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e.toLowerCase()] ?? m))
  .replace(/\s+/g, ' ').trim();

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.html')) out.push(p);
  }
  return out;
}

let pages = 0, questions = 0;
const LD = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
for (const f of walk(ROOT)) {
  const html = readFileSync(f, 'utf8');
  const m = html.match(LD);
  if (!m) continue;
  const data = JSON.parse(m[1]);
  if (!Array.isArray(data['@graph'])) continue;
  const before = data['@graph'].length;
  data['@graph'] = data['@graph'].filter(n => !(n['@type'] === 'FAQPage' && String(n['@id'] || '').endsWith('#faq')));
  const qa = [];
  for (const dl of html.matchAll(/<dl class="qa">([\s\S]*?)<\/dl>/g))
    for (const q of dl[1].matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)) {
      const name = text(q[1]), answer = text(q[2]);
      if (name.endsWith('?') && answer) qa.push({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } });
    }
  if (!qa.length && data['@graph'].length === before) continue;
  if (qa.length) {
    const rel = relative(ROOT, f).replace(/\\/g, '/');
    const url = `${HOST}/${rel.replace(/index\.html$/, '')}`;
    data['@graph'].push({ '@type': 'FAQPage', '@id': `${url}#faq`, url, mainEntity: qa });
    pages++; questions += qa.length;
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  writeFileSync(f, html.replace(m[0], `<script type="application/ld+json">${json}</script>`));
}
console.log(`faq_schema: ${pages} pages, ${questions} questions`);
