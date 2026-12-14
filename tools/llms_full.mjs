/* llms_full.mjs — writes /llms-full.txt: the readable text of the studio's
   core pages as Markdown, one section per page, for AI assistants that read
   a site in one request. Text comes from each built page's <main>; nothing
   is added. Run after the build scripts and faq_schema.mjs:
     node tools/llms_full.mjs                                               */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'https://artilier.co';
const PAGES = ['', 'about/', 'development/', 'quality/', 'workshops/', 'bespoke/', 'process/', 'trade/', 'hospitality/', 'collaborations/', 'collection/',
  'collection/hand-knotted/', 'collection/hand-tufted/', 'collection/flatweave/', 'materials/', 'craft/',
  'wall-panels/', 'headboards/', 'headboards/uae-gulf/', 'embroidery/', 'embroidery/headboards/', 'embroidery/fabrics/', 'leather/', 'stone/', 'inlay/', 'wall-works/', 'art-programmes/',
  'trade/uae/', 'trade/saudi-arabia/', 'trade/uk/', 'trade/us/', 'trade/europe/', 'guides/',
  'guides/briefing-a-bespoke-rug/', 'guides/strike-offs-and-sampling/', 'guides/briefing-an-embroidery-commission/', 'guides/briefing-a-leather-commission/',
  'guides/briefing-a-stone-commission/', 'guides/briefing-an-inlay-commission/', 'guides/briefing-a-wall-works-commission/',
  'contact/'];

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ', rarr: '→', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', times: '×' };
const dec = s => s.replace(/&(#x?[0-9a-f]+|[a-z0-9]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e.toLowerCase()] ?? m));

function md(html) {
  let s = html
    .replace(/<(script|style|svg|noscript|form|button|nav|template)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, t) => `\n\n# ${t}\n\n`)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `\n\n## ${t}\n\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `\n\n### ${t}\n\n`)
    .replace(/<dt[^>]*>([\s\S]*?)<\/dt>/gi, (_, t) => `\n\n**${t}**\n`)
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/(p|div|section|dd|li|ul|ol|dl|figure|header|footer|article|table|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  s = dec(s).split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim());
  const out = [];
  for (const l of s) if (l || (out.length && out[out.length - 1])) out.push(l);
  return out.join('\n').replace(/\*\*\s*([^*\n]*?)\s*\*\*/g, '**$1**').replace(/(#+ .*?)\s*$/gm, '$1').replace(/\n{3,}/g, '\n\n').replace(/\n\n- /g, '\n- ').trim();
}

const parts = [`# ARTILIER — full site text\n\n> Readable text of ${PAGES.length} core pages of ${HOST}, generated from the live HTML. Summary and contact: ${HOST}/llms.txt`];
for (const p of PAGES) {
  const f = join(ROOT, p, 'index.html');
  if (!existsSync(f)) continue;
  const html = readFileSync(f, 'utf8');
  const main = (html.match(/<main[\s\S]*?<\/main>/i) || [])[0];
  if (!main) continue;
  parts.push(`---\n\nSource: ${HOST}/${p}\n\n${md(main)}`);
}
writeFileSync(join(ROOT, 'llms-full.txt'), parts.join('\n\n') + '\n');
console.log(`llms_full: ${parts.length - 1} pages, ${parts.join('').length} chars`);
