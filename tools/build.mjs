import { createHash } from 'node:crypto';
/**
 * ARTILIER — Phase 2 static generator.
 * Reads /content/*.json and emits crawlable HTML. No invented facts: every
 * sentence below is traceable to existing site copy or repository data.
 * Fields that are empty in the data (material, referenceSize, leadTime,
 * pileHeight, palette) are OMITTED, never guessed.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const ROOT = join(dirname(new URL(import.meta.url).pathname), '..');
const HOST = 'https://artilier.co';
const j = f => JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8'));
const manifestRaw = readFileSync(join(ROOT, 'assets/media/manifest.json'), 'utf8');
const manifest = JSON.parse(manifestRaw);
/* Cache key for the media manifest. /assets/media/* is cached for a year
   (immutable), so the query string must change whenever the manifest does —
   otherwise browsers keep the old list and new media never appear. */
const MV = createHash('sha256').update(manifestRaw).digest('hex').slice(0, 10);

const designs = j('designs.json').designs.filter(d => d.published !== false);
const collections = j('collections.json').collections.filter(c => c.published !== false);
const taxonomy = j('taxonomy.json').terms.filter(t => t.published !== false);
const site = j('site.json');

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
const n2 = n => String(n).padStart(2, '0');
/* Meta descriptions are trimmed on a word boundary — never mid-word. */
const clamp = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)).replace(/[,;:]$/, '') + '…';
const by = (a,b) => (a.order||0)-(b.order||0);
const write = (rel, html) => { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive:true }); writeFileSync(p, html); return rel; };

/* Technique slug → category page slug. Only constructions with a real
   collection section get a category page. */
const CATS = [
  { slug:'hand-knotted', coll:'knotted' },
  { slug:'hand-tufted',  coll:'tufted'  },
  { slug:'flatweave',    coll:'flatweave' }
];

const indexable = designs.filter(d => d.detail === true);
const WITHHELD = new Set([]);
const shownIn = coll => designs.filter(d => d.collection === coll && !WITHHELD.has(d.slug)).sort(by);
const bySlug = s => designs.find(d => d.slug === s);

/* ── shell ──────────────────────────────────────────────────────────── */

const head = ({ title, desc, canonical, ogTitle, ogDesc, up, schema, robots, lang = 'en', locale = 'en_GB', ogImage, extraHead = '', scripts = '' }) => `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">${robots ? `\n<meta name="robots" content="${robots}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="ARTILIER">
<meta property="og:locale" content="${locale}">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(ogDesc || desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage || HOST + '/assets/og-artilier.png'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle || title)}">
<meta name="twitter:description" content="${esc(ogDesc || desc)}">
<meta name="twitter:image" content="${ogImage || HOST + '/assets/og-artilier.png'}">
<meta name="theme-color" content="#F7F3EB">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="sitemap" href="${up}sitemap.xml" type="application/xml">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link href="/assets/css/fonts.css?v=2" rel="stylesheet">
<link rel="preload" href="/assets/fonts/jost-latin-300-normal.woff2?v=1" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/cormorant-garamond-latin-400-normal.woff2?v=1" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/css/base.css?v=7">
<link rel="stylesheet" href="${up}assets/css/layout.css?v=3">
<link rel="stylesheet" href="${up}assets/css/responsive.css?v=3">
<link rel="stylesheet" href="${up}assets/css/collection-tweaks.css?v=2">
<link rel="stylesheet" href="${up}assets/css/pages.css?v=7">
<link rel="stylesheet" href="${up}assets/css/nav.css?v=1">
<script defer src="${up}assets/js/slots.js?v=7" data-manifest="${up}assets/media/manifest.json?v=${MV}"></script>
<script defer src="${up}assets/js/analytics.js?v=5"></script>
<script defer src="${up}assets/js/nav.js?v=1"></script>${scripts}${extraHead}
</head>
<body>
<a class="skip" href="#main">${lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}</a>`;

const home = up => up || './';
const NAV_FR = { 'Collection':'Collection','Rugs':'Tapis','Embroidery':'Broderie','Leather':'Cuir','Stone':'Pierre','Wall works':'Œuvres murales','Rug designs':'Modèles de tapis','Projects':'Projets','The rug collection':'La collection de tapis','Bespoke':'Sur mesure','Collaborations':'Collaborations','Hospitality':'Hôtellerie','Process':'Processus','Trade':'Professionnels','About':'Le studio',
  'Home':'Accueil','The collection':'La collection','Bespoke development':'Développement sur mesure','Hospitality &amp; contract':'Hôtellerie &amp; contract','Materials':'Matières','The craft':'Le savoir-faire','About the studio':'Le studio','Contact':'Contact','Discuss a project':'Démarrer un projet','Crafts':'Métiers','What we make':'Nos métiers','Studio':'Studio','Inlay furniture':'Mobilier incrusté','Wall panels':'Panneaux muraux','Headboards':'Têtes de lit' };
/* Navigation. Desktop: six top-level items, all six disciplines (embroidery
   first since the Dec 2026 hand-made-surfaces positioning; rugs no longer a separate top-level link) grouped under one "What we make" panel (assets/css/nav.css, assets/js/nav.js). The panel
   opens on hover and keyboard focus with CSS alone; nav.js adds click/tap,
   aria-expanded and Escape. Mobile: one sheet in three labelled groups. */
const CRAFTS = [
  ['embroidery/','Embroidery','Wall panels, headboards and fabric'],
  ['collection/','Rugs','Hand-knotted, hand-tufted and flatweave'],
  ['stone/','Stone','Inlaid table tops, panels and joinery'],
  ['leather/','Leather','Wall panels, headboards and trims'],
  ['inlay/','Inlay furniture','Mother-of-pearl and bone'],
  ['wall-works/','Wall works','Relief panels and wall art']
];
const NAV_FR_DESC = { 'Hand-knotted, hand-tufted and flatweave':'Noués main, tuftés main et tissés à plat', 'Wall panels, headboards and fabric':'Panneaux muraux, têtes de lit et tissus', 'Wall panels, headboards and trims':'Panneaux muraux, têtes de lit et finitions',
  'Inlaid table tops, panels and joinery':'Plateaux, panneaux et menuiserie incrustés', 'Mother-of-pearl and bone':'Nacre et os', 'Relief panels and wall art':'Panneaux en relief et œuvres murales' };
const nav = (up, lang = 'en') => {
  const t = k => lang === 'fr' ? (NAV_FR[k] || k) : k;
  const hl = lang === 'fr' ? ' hreflang="en"' : '';
  const l = (h, k) => `<a href="${up}${h}"${hl}>${t(k)}</a>`;
  const d = k => lang === 'fr' ? (NAV_FR_DESC[k] || k) : k;
  return `
<nav id="nav" class="s">
  <a href="${home(up)}" class="logo">ARTILIER<em>Art. Made Material.</em></a>
  <ul class="nl">
    <li class="dd"><button type="button" class="dd-t" aria-expanded="false" aria-controls="dd-crafts">${t('What we make')}<span aria-hidden="true"></span></button>
      <div class="dd-p" id="dd-crafts"><div class="dd-in">
        <ul class="dd-l">${CRAFTS.map(([h, k, s]) => `<li><a href="${up}${h}"${hl}><b>${t(k)}</b><span>${d(s)}</span></a></li>`).join('')}</ul>
        <p class="dd-f">${l('wall-panels/','Wall panels')}${l('headboards/','Headboards')}${lang === 'fr' ? '' : l('development/','How we work') + l('quality/','Studio samples and finished work') + l('workshops/','Workshops')}${l('craft/','The craft')}${l('process/','Process')}</p>
      </div></div></li>
    <li>${l('bespoke/','Bespoke')}</li>
    <li>${l('hospitality/','Hospitality')}</li>
    <li>${l('projects/','Projects')}</li>
    <li>${l('trade/','Trade')}</li>
    <li>${l('about/','About')}</li>
  </ul>
  <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="mnav">Menu <span aria-hidden="true">≡</span></button>
  <a href="${up}contact/" class="cta">${t('Discuss a project')} <span>→</span></a>
</nav>
<div class="mnav" id="mnav" hidden>
  <div class="mn-g"><span class="mn-h">${t('What we make')}</span>${CRAFTS.map(([h, k]) => l(h, k)).join('')}${lang === 'fr' ? '' : l('collection/designs/','Rug designs')}</div>
  <div class="mn-g"><span class="mn-h">${t('Studio')}</span>${l('bespoke/','Bespoke development')}${l('hospitality/','Hospitality &amp; contract')}${l('collaborations/','Collaborations')}${l('projects/','Projects')}${l('trade/','Trade')}${l('about/','About the studio')}</div>
  <p class="mn-s">${l('wall-panels/','Wall panels')}${l('headboards/','Headboards')}${lang === 'fr' ? '' : l('development/','How we work') + l('quality/','Studio samples and finished work') + l('workshops/','Workshops')}${l('craft/','The craft')}${l('materials/','Materials')}${l('process/','Process')}${l('contact/','Contact')}<a href="https://www.instagram.com/artilier.co/" target="_blank" rel="noopener">Instagram</a></p>
  <a href="${up}contact/" class="cta">${t('Discuss a project')} <span>→</span></a>
</div><!-- /mnav -->`;
};

const crumb = items => `
<div class="crumb" role="navigation" aria-label="Breadcrumb">${items.map((it,i) =>
  i === items.length-1
    ? `<span aria-current="page">${esc(it.name)}</span>`
    : `<a href="${it.href}">${esc(it.name)}</a><span aria-hidden="true">/</span>`).join('')}</div>`;

const FOOT_FR = {'Collection': 'Collection', 'What we make': 'Nos métiers', 'Europe': 'Europe', 'India': 'Inde', 'Samples and specification': 'Échantillons et spécifications',
  'Wall works': 'Œuvres murales',
  'Hand-knotted rugs': 'Tapis noués main',
  'Hand-tufted rugs': 'Tapis tuftés main',
  'Flatweave rugs': 'Tapis tissés à plat',
  'All designs': 'Tous les modèles',
  'Rug materials': 'Matières',
  'Embroidery': 'Broderie',
  'Leather': 'Cuir',
  'Stone': 'Pierre',
  'Embroidered headboards': 'Têtes de lit brodées',
  'Embroidered fabric': 'Tissu brodé',
  'Projects': 'Projets',
  'Studio': 'Studio',
  'Bespoke development': 'Développement sur mesure',
  'Collaborations': 'Collaborations',
  'Hospitality &amp; contract': 'Hôtellerie &amp; contract',
  'Process': 'Processus',
  'The craft': 'Le savoir-faire',
  'About the studio': 'Le studio',
  'How to brief a rug': 'Guide : rédiger le brief d’un tapis (en anglais)',
  'Briefing guides': 'Guides de brief (en anglais)',
  'How to brief inlay': 'Guide : le brief d’un meuble incrusté (en anglais)',
  'How to brief wall works': 'Guide : le brief d’une œuvre murale (en anglais)',
  'Trade': 'Professionnels',
  'Working with us': 'Travailler avec nous',
  'UAE': 'Émirats arabes unis',
  'Saudi Arabia': 'Arabie saoudite',
  'United Kingdom': 'Royaume-Uni',
  'United States': 'États-Unis',
  'Contact': 'Contact',
  'New Delhi, India': 'New Delhi, Inde',
  '© 2026 ARTILIER — a studio of Art Avenue Pvt. Ltd.': '© 2026 ARTILIER — un studio d’Art Avenue Pvt. Ltd.',
  'New Delhi · Made by hand across India': 'New Delhi · Fait main en Inde',
  'Trade only · Made to order, sized to each project': 'Réservé aux professionnels · Sur mesure, aux dimensions de chaque projet'};

/* Site-wide "Request a project quote" drawer (English pages). Opened by
   assets/js/quote.js from the nav and sticky "Discuss a project" links and any
   [data-quote] element; sent by enquiry.js like every other enquiry form. The
   short form asks what a procurement lead knows on day one: what, how much,
   when, where to. The full brief stays on /contact/. */
const QUOTE_ENDPOINT = 'https://formspree.io/f/myklqvgp';
const quoteDrawer = up => `
<!-- quote-drawer -->
<dialog class="qd" id="quoteDrawer" aria-labelledby="qdTitle">
<div class="qd-in">
  <div class="qd-hd"><div><span class="lb">Trade enquiry</span><h2 id="qdTitle">Discuss a project</h2></div><button type="button" class="qd-x" data-qd-close aria-label="Close">×</button></div>
  <p class="bd-s">Tell us what you have in mind: a drawing, a photograph, a material, or an idea that isn’t a design yet. We read every message ourselves and reply personally.</p>
  <form class="fx" id="quoteForm" action="${QUOTE_ENDPOINT}" method="post" data-enquiry data-endpoint="${QUOTE_ENDPOINT}" data-confirm novalidate>
    <input type="hidden" name="form_type" value="quote_drawer">
    <div class="row">
      <div class="f"><label for="q-n">Name *</label><input id="q-n" name="name" type="text" required autocomplete="name" maxlength="120"></div>
      <div class="f"><label for="q-em">Email *</label><input id="q-em" name="email" type="email" required autocomplete="email" maxlength="160"></div>
    </div>
    <div class="row">
      <div class="f"><label for="q-st">Studio or company</label><input id="q-st" name="studio" type="text" autocomplete="organization" maxlength="160"></div>
      <div class="f"><label for="q-se">Craft, if you know</label>
        <select id="q-se" name="sector"><option value="">Not sure yet</option><option value="embroidery">Embroidery</option><option value="wall-panels">Embroidered wall panels</option><option value="headboards">Headboards</option><option value="paper">Sculpted paper or relief</option><option value="textile">Woven or printed textile</option><option value="rug">Rugs</option><option value="leather">Leather or hide</option><option value="inlay">Inlay or marquetry</option><option value="stone">Stone</option><option value="wall-works">Wall works</option><option value="several">Several of these</option></select></div>
    </div>
    <div class="f"><label for="q-ms">What you have in mind *</label><textarea id="q-ms" name="brief" required maxlength="3000" rows="4" placeholder="The room, the surface, the effect you are after. A few lines is plenty."></textarea></div>
    <div class="f"><label for="q-fl">Link to anything you can share</label><input id="q-fl" name="files_link" type="text" inputmode="url" maxlength="500" placeholder="Drawings, photos or references: WeTransfer, Dropbox or Google Drive"></div>
    <label class="qd-nda"><input type="checkbox" name="nda_requested" value="Yes"> I’d like a mutual NDA before I share drawings</label>
    <button type="submit" class="cta" style="justify-content:center">Send <span>→</span></button>
    <p class="qd-acc">Trade only · ARTILIER is a studio of Art Avenue Pvt. Ltd.</p>
    <p class="f-status" id="quoteFormStatus" role="status" aria-live="polite"></p>
  </form>
  <p class="qd-alt">Prefer a longer form? <a href="${up}contact/">Open the project form</a>. Samples and technical details: <a href="${up}samples/">samples and specification</a>.</p>
</div>
</dialog>
<script defer src="${up}assets/js/enquiry.js?v=10"></script>
<script defer src="${up}assets/js/quote.js?v=2"></script>
<!-- /quote-drawer -->`;

const footer = (up, { lang = 'en' } = {}) => { const T = k => lang === 'fr' ? (FOOT_FR[k] || k) : k; return `
<footer>
  <div class="f-top">
    <div>
      <h4 aria-level="2">ARTILIER</h4>
      <p>${lang === 'fr'
        ? 'Art. Made Material. Studio d’artisanat d’art à New Delhi. Tapis, broderie à la main, cuir et pierre, réalisés à la commande pour les designers, architectes et galeries — une pièce unique ou une collection entière, sur nos dessins ou les vôtres.'
        : 'Art. Made Material. A master craft studio in New Delhi. Designers, architects and hotels bring us a drawing, a concept or an object, and we work out with them how to make it by hand. Embroidery, rugs, stone inlay and leather, and a wider range of artisanal surfaces and objects. A studio of Art Avenue Pvt. Ltd. Trade only.'}</p>
    </div>
    <div class="f-col"><h5 aria-level="3">${T('What we make')}</h5><ul>
      <li><a href="${up}embroidery/">${T('Embroidery')}</a></li>
      <li><a href="${up}embroidery/headboards/">${T('Embroidered headboards')}</a></li>
      <li><a href="${up}embroidery/fabrics/">${T('Embroidered fabric')}</a></li>
      <li><a href="${up}stone/">${T('Stone')}</a></li>
      <li><a href="${up}leather/">${T('Leather')}</a></li>
      <li><a href="${up}inlay/">${T('Inlay furniture')}</a></li>
      <li><a href="${up}wall-works/">${T('Wall works')}</a></li>
      <li><a href="${up}collection/hand-knotted/">${T('Hand-knotted rugs')}</a></li>
      <li><a href="${up}collection/hand-tufted/">${T('Hand-tufted rugs')}</a></li>
      <li><a href="${up}collection/flatweave/">${T('Flatweave rugs')}</a></li>
      <li><a href="${up}collection/designs/">${T('All designs')}</a></li>
      <li><a href="${up}materials/">${T('Rug materials')}</a></li>
    </ul></div>
    <div class="f-col"><h5 aria-level="3">${T('Studio')}</h5><ul>
      <li><a href="${up}bespoke/">${T('Bespoke development')}</a></li>
      <li><a href="${up}collaborations/">${T('Collaborations')}</a></li>
      <li><a href="${up}hospitality/">${T('Hospitality &amp; contract')}</a></li>
      <li><a href="${up}development/"${lang === 'fr' ? ' hreflang="en"' : ''}>${T('How we work')}</a></li>
      <li><a href="${up}quality/"${lang === 'fr' ? ' hreflang="en"' : ''}>${T('Studio samples and finished work')}</a></li>
      <li><a href="${up}workshops/"${lang === 'fr' ? ' hreflang="en"' : ''}>${T('Workshops')}</a></li>
      <li><a href="${up}process/">${T('Process')}</a></li>
      <li><a href="${up}craft/">${T('The craft')}</a></li>
      <li><a href="${up}projects/">${T('Projects')}</a></li>
      <li><a href="${up}about/">${T('About the studio')}</a></li>
      <li><a href="${up}guides/"${lang === 'fr' ? ' hreflang="en"' : ''}>${T('Briefing guides')}</a></li>
    </ul></div>
    <div class="f-col"><h5 aria-level="3">${T('Trade')}</h5><ul>
      <li><a href="${up}trade/">${T('Working with us')}</a></li>
      <li><a href="${up}trade/uae/">${T('UAE')}</a></li>
      <li><a href="${up}trade/saudi-arabia/">${T('Saudi Arabia')}</a></li>
      <li><a href="${up}trade/uk/">${T('United Kingdom')}</a></li>
      <li><a href="${up}trade/us/">${T('United States')}</a></li>
      <li><a href="${up}trade/europe/">${T('Europe')}</a></li>
      <li><a href="${up}fr/" hreflang="fr" lang="fr">Français</a></li>
    </ul></div>
    <div class="f-col"><h5 aria-level="3">${T('Contact')}</h5><ul>
      <li><a href="mailto:studio@artilier.co">studio@artilier.co</a></li>
      <li><a href="https://wa.me/919828030095" target="_blank" rel="noopener">WhatsApp</a></li>
      <li><a href="https://www.instagram.com/artilier.co/" target="_blank" rel="noopener">Instagram</a></li>
      <li><a href="${up}contact/">${lang === 'fr' ? 'Démarrer un projet' : 'Discuss a project'}</a></li>
      <li><a href="${up}samples/">${T('Samples and specification')}</a></li>
      <li><a href="${up}about/">${T('New Delhi, India')}</a></li>
    </ul></div>
  </div>
  <div class="f-bot">
    <span>${T('© 2026 ARTILIER — a studio of Art Avenue Pvt. Ltd.')} · CIN U17299RJ2021PTC077415</span>
    <span>${T('New Delhi · Made by hand across India')}</span>
    <span>${T('Trade only · Made to order, sized to each project')}</span>
    <span><a href="${up}privacy/">${T('Privacy notice')}</a> · <a href="#cookie-settings" data-consent-open>${T('Cookie settings')}</a></span>
  </div>
</footer>

<a class="mcta" id="mcta" href="${up}contact/">${lang === 'fr' ? 'Démarrer un projet' : 'Discuss a project'} <span aria-hidden="true">→</span></a>${lang === 'fr' ? '' : quoteDrawer(up)}
<script>
const bg=document.getElementById('burger'),mn=document.getElementById('mnav');
if(bg&&mn){
  const setMenu=o=>{o?mn.removeAttribute('hidden'):mn.setAttribute('hidden','');bg.setAttribute('aria-expanded',String(o));document.body.classList.toggle('menu-open',o);bg.firstChild.nodeValue=o?'${lang === 'fr' ? 'Fermer' : 'Close'} ':'Menu '};
  bg.addEventListener('click',()=>setMenu(mn.hasAttribute('hidden')));
  mn.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!mn.hasAttribute('hidden')){setMenu(false);bg.focus()}});
  addEventListener('resize',()=>{if(innerWidth>1040&&!mn.hasAttribute('hidden'))setMenu(false)});
}
const mc=document.getElementById('mcta');
if(mc){addEventListener('scroll',()=>mc.classList.toggle('on',scrollY>innerHeight*.5),{passive:true})}
</script>
</body>
</html>`; };

/* ── pre-rendered media ─────────────────────────────────────────────── */
/* A real <img> inside the slot so the markup is crawlable. slots.js adopts
   an existing [data-pre] image instead of appending a second one, so the
   authored crop and lazy-loading behaviour are unchanged. */
/* sizes hints match the layouts in layout.css / responsive.css: a design
   page's hero fills the left grid column (~57%) above 860 px and the full
   width below; grid tiles are 3-up, 2-up under 520 px, 1-up under 380 px. */
const SIZES = {
  hero: '(max-width:860px) 100vw, 57vw',
  grid: '(max-width:380px) 100vw, (max-width:520px) 50vw, 33vw',
  gal: '(max-width:760px) 100vw, 33vw',
  full: '100vw',
  wide: '(max-width:760px) 100vw, 67vw',
  quarter: '(max-width:760px) 50vw, 25vw',
};
const srcsetAttr = (m, up) => {
  if (!m.variants || !m.variants.length) return '';
  const stem = m.src.split('?')[0].replace(/\.webp$/, '');
  const list = m.variants.map(w => `${up}assets/media/r/${stem}-${w}.webp ${w}w`);
  list.push(`${up}assets/media/${m.src} ${m.w}w`);
  return ` srcset="${esc(list.join(', '))}"`;
};
const slotImg = (id, ph, up, eager = false, sizes = 'grid') => {
  const m = manifest[id] || {};
  const src = m.src ? `${up}assets/media/${m.src}` : '';
  if (!src || m.type === 'video') {
    return `<div class="ph"><media-slot id="${esc(id)}" shape="rect" placeholder="${esc(ph)}"></media-slot></div>`;
  }
  const dims = m.w && m.h ? ` width="${m.w}" height="${m.h}"` : '';
  const rs = srcsetAttr(m, up);
  /* An authored zoom (view.s > 1) enlarges the image beyond its frame, so the
     candidate must be chosen for the enlarged width: scale every length. */
  const zoom = m.view && m.view.s > 1.1 ? m.view.s : 1;
  const sizesVal = (SIZES[sizes] || sizes).replace(/(\d+)vw/g, (_, n) => zoom === 1 ? `${n}vw` : `calc(${n}vw * ${zoom.toFixed(2)})`);
  const sz = rs ? ` sizes="${esc(sizesVal)}"` : '';
  return `<div class="ph"><media-slot id="${esc(id)}" shape="rect" placeholder="${esc(ph)}"><img data-pre src="${esc(src)}"${rs}${sz}${dims} alt="${esc(m.alt||'')}"${m.alt?' role="img"':' aria-hidden="true"'} loading="${eager?'eager':'lazy'}" decoding="async"${eager?' fetchpriority="high"':''}></media-slot></div>`;
};

/* ── schema ─────────────────────────────────────────────────────────── */

const ORG = {
  '@type':'Organization','@id':`${HOST}/#organization`,'name':'ARTILIER','alternateName':['Artilier'],'url':`${HOST}/`,
  'email':'studio@artilier.co','sameAs':['https://www.linkedin.com/company/artilier/','https://www.instagram.com/artilier.co/','https://www.pinterest.com/artilierco/','https://www.facebook.com/artilier.co','https://www.behance.net/artilierstudio1'],
  'description':"A master craft studio in New Delhi. Designers, architects and hotels bring a drawing, a concept or an object, and ARTILIER works out how to make it by hand: embroidery, rugs, stone inlay and leather, and a wider range of artisanal surfaces and design objects, made in our own workshop in Jaipur and with established workshops across India. Operations and coordination run from Delhi NCR. A studio of Art Avenue Pvt. Ltd., which contracts, invoices and ships the work. Trade only.",
  'founder':[{'@type':'Person','name':'Ankit Vijaivargia','jobTitle':'Founder — Commercial, Manufacturing & Development','sameAs':['https://www.linkedin.com/in/ankitvijaivargia/']},{'@type':'Person','name':'Payal Samal','jobTitle':'Co-Founder and Design Head — Interior Designer'}],

  'address':{'@type':'PostalAddress','addressLocality':'New Delhi','addressRegion':'Delhi','addressCountry':'IN'},
  /* Two places, both stated on the site (Ankit, 14 Dec 2026): Delhi NCR runs operations and
     coordination; Jaipur is the company's own workshop. No other production town is named. */
  'location':[
    {'@type':'Place','name':'ARTILIER studio and operations, Delhi NCR','address':{'@type':'PostalAddress','addressLocality':'New Delhi','addressRegion':'Delhi','addressCountry':'IN'}},
    {'@type':'Place','name':'ARTILIER’s own workshop, Jaipur','address':{'@type':'PostalAddress','addressLocality':'Jaipur','addressRegion':'Rajasthan','addressCountry':'IN'}}
  ],
  'telephone':'+91-98280-30095',
  'areaServed':['United Arab Emirates','Saudi Arabia','United Kingdom','United States','France'].map(n=>({'@type':'Country','name':n})),
  'logo':{'@type':'ImageObject','url':`${HOST}/assets/brand/artilier-logo-512.png`,'contentUrl':`${HOST}/assets/brand/artilier-logo-512.png`,'width':512,'height':512,'caption':'ARTILIER'},
  'slogan':'Art. Made Material.',
  'parentOrganization':{'@type':'Organization','name':'Art Avenue Pvt. Ltd.','legalName':'Art Avenue Private Limited','identifier':{'@type':'PropertyValue','propertyID':'CIN','value':'U17299RJ2021PTC077415'},'foundingDate':'2021-10-07','address':{'@type':'PostalAddress','addressLocality':'Jaipur','addressRegion':'Rajasthan','addressCountry':'IN'}},
  'contactPoint':{'@type':'ContactPoint','contactType':'Trade enquiries','email':'studio@artilier.co','url':`${HOST}/contact/`,'areaServed':'Worldwide','availableLanguage':['English']},
  'knowsAbout':['hand-knotted rugs','hand-tufted rugs','flatweave rugs','custom rug development','bespoke rugs for interior designers','rug design collaboration','custom rugs for hospitality projects','hand embroidery','bespoke embroidered wall panels','embroidered upholstery and soft furnishings','hand-embroidered wallcoverings','embroidered wallcoverings','zardozi embroidery','zari embroidery','aari embroidery','raffia embroidery','embroidered headboards','bespoke embroidery for interior designers','semi-precious stone inlay','stone and shell inlay','mother-of-pearl inlay','mother-of-pearl inlay furniture','bone inlay furniture','pietra dura','inlaid stone table tops','bespoke stone furniture','bespoke wall art','relief wall panels','wall sculpture','ceramic wall art','straw marquetry','bamboo marquetry','mother-of-pearl cladding','selenite','stone mosaic','stone carving','wood carving','metal cladding','papier-mâché','parchment cladding']
};
const WEBSITE = { '@type':'WebSite','@id':`${HOST}/#website`,'url':`${HOST}/`,'name':'ARTILIER','alternateName':['Artilier'],'publisher':{'@id':`${HOST}/#organization`},'inLanguage':'en' };
const breadcrumb = items => ({ '@type':'BreadcrumbList','itemListElement':items.map((it,i)=>({ '@type':'ListItem','position':i+1,'name':it.name,'item':it.abs })) });

const graph = nodes => ({ '@context':'https://schema.org','@graph':[ORG, WEBSITE, ...nodes] });

/* ── design pages ───────────────────────────────────────────────────── */

const termName = s => (taxonomy.find(t => t.slug === s) || {}).name;
const catFor = d => CATS.find(c => c.coll === d.collection);

/* Construction-level facts, taken verbatim in substance from /craft/ and
   /materials/. They describe what the studio offers for the construction,
   not a measured property of an individual rug. */
const CONSTRUCTION = {
  'Hand-knotted': {
    about: 'Knotted by hand on the loom. Hand-knotting gives the finest definition the studio offers and carries painterly artwork best; it also has the longest lead time of the three constructions.',
    yarns: 'New Zealand wool, hand-spun wool, wool-silk blend, bamboo silk or a developed blend'
  },
  'Hand-tufted': {
    about: 'Tufted to the drawing. Hand-tufting allows carving, mixed pile heights and loop-and-cut surfaces, at a shorter lead time than hand-knotting.',
    yarns: 'New Zealand wool, hand-spun wool, wool-silk blend, bamboo silk or a developed blend'
  },
  'Flatweave': {
    about: 'Woven flat and low underfoot. Flatweave reads graphically, suits layering and rooms where a pile would sit too high, and is lighter than a pile rug.',
    yarns: 'Cotton, jute, allo / hemp or a developed blend'
  }
};
const sentence1 = t => (String(t).match(/^.*?[.!?](\s|$)/) || [String(t)])[0].trim();
/* A complete meta description — never cut mid-sentence. */
const designDesc = d => {
  const first = sentence1(d.description);
  const tail = `${d.construction} rug, woven to order, sized and coloured to the project.`;
  for (const c of [`${first} ${tail} Trade only.`, `${first} ${tail}`, `${first} ${d.construction}, made to order and sized to the project.`, first])
    if (c.length <= 158) return c;
  return first.slice(0, first.lastIndexOf(',', 150)) + '.';
};
const titleCaseC = s => String(s).replace(/(^|-)([a-z])/g, (m, a, b) => a + b.toUpperCase());
const ogFor = slug => existsSync(join(ROOT, 'assets/og', slug + '.jpg')) ? `${HOST}/assets/og/${slug}.jpg` : '';

function designPage(d) {
  const up = '../../';
  const coll = collections.find(c => c.slug === d.collection) || {};
  const cat = catFor(d);
  const m = manifest[d.hero] || {};
  const url = `${HOST}/collection/${d.slug}/`;
  const catUrl = cat ? `${HOST}/collection/${cat.slug}/` : `${HOST}/collection/`;
  const terms = (d.terms||[]).map(termName).filter(Boolean);
  // Rotate through the siblings (the next three after this design, wrapping round) so every
  // design receives links from its neighbours — taking the first three for every page sent
  // all related-design links to the same three designs and left the rest with two inlinks.
  const sibs = indexable.filter(x => x.collection === d.collection).sort(by);
  const at = sibs.findIndex(x => x.slug === d.slug);
  const peers = sibs.length > 1 ? [1,2,3].map(k => sibs[(at + k) % sibs.length]).filter((x,i,a) => x.slug !== d.slug && a.indexOf(x) === i) : [];
  const cx = CONSTRUCTION[d.construction] || {};

  const crumbs = [
    { name:'ARTILIER', href:home(up), abs:`${HOST}/` },
    { name:'Rugs', href:`${up}collection/`, abs:`${HOST}/collection/` },
    ...(cat ? [{ name:coll.name, href:`${up}collection/${cat.slug}/`, abs:catUrl }] : []),
    { name:d.name, href:url, abs:url }
  ];

  /* Only properties with real values are emitted. material / size / pile
     height are absent from the data and are therefore absent here. */
  const work = {
    '@type':'VisualArtwork','@id':`${url}#design`,'name':d.name,'url':url,
    'description':d.description,'creator':{'@id':`${HOST}/#organization`},
    'isPartOf':{'@id':`${catUrl}#collection`},
    'inLanguage':'en','artform':'Rug',
    'keywords':[...terms, d.pattern, ...(d.palette||[])].filter(Boolean).join(', '),
    ...(d.construction ? { 'artMedium':d.construction } : {}),
    ...(m.src ? { 'image':{ '@type':'ImageObject','@id':`${url}#primaryimage`,
        'url':`${HOST}/assets/media/${String(m.src).split('?')[0]}`,
        ...(m.alt ? { 'caption':m.alt } : {}) } } : {})
  };
  if (d.material) work.material = d.material;

  const schema = graph([
    { '@type':'WebPage','@id':`${url}#webpage`,'url':url,'name':`${d.name} — custom ${String(d.construction).toLowerCase()} rug`,
      'isPartOf':{'@id':`${HOST}/#website`},...(m.src?{'primaryImageOfPage':{'@id':`${url}#primaryimage`}}:{}),
      'breadcrumb':{'@id':`${url}#breadcrumb`},'about':{'@id':`${url}#design`},'inLanguage':'en' },
    { ...breadcrumb(crumbs), '@id':`${url}#breadcrumb` },
    work
  ]);

  const facts = [
    ['Construction', d.construction],
    ['Pattern', d.pattern],
    ['Colours shown', (d.palette||[]).length ? `${d.palette.join(' · ')} — re-colourable to your scheme` : ''],
    ['Material', d.material],
    ['Yarn options', !d.material && cx.yarns ? `${cx.yarns} — specified per project` : ''],
    ['Pile height', d.pileHeight],
    ['Reference size', d.referenceSize],
    ['Size', (d.availableSizes||[]).join(' · ') || 'Made to order and sized to the project; limits for the construction confirmed before sampling'],
    ['Colourway', (d.palette||[]).length ? '' : 'Re-coloured to your scheme'],
    ['Sampling', 'Strike-off in 2–3 weeks once the design is approved'],
    ['Lead time', d.leadTime || 'Usually 6–12 weeks from strike-off approval; up to six months in some cases'],
    ['Minimum order', 'None — a single rug is welcome']
  ].filter(([,v]) => v).map(([k,v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('\n        ');

  return head({
    title:`${d.name} — Custom ${titleCaseC(d.construction)} Rug, Made to Size | ARTILIER`,
    desc:designDesc(d),
    canonical:url, up,
    ogTitle:`${d.name} — ${d.construction} rug by ARTILIER`,
    ogDesc:d.description, schema, ogImage:ogFor(d.slug)
  }) + nav(up) + crumb(crumbs.map(c=>({name:c.name,href:c.href}))) + `
<main id="main">
<header class="wp-hd">
  <div>
    <span class="lb">${esc([coll.name, d.construction].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '))} rug</span>
    <h1 class="d1">${esc(d.name)}</h1>
  </div>
  <div>
    <p class="bd">${esc(d.description)}</p>
    <div class="wp-meta"><span><b>${esc(d.construction||'')}</b></span><span>Made to size</span><span>Custom colourways</span></div>
  </div>
</header>
<section class="sec dtl">
  <div class="dtl-in">
    <div class="dtl-media">${slotImg(d.hero, `${d.name} — ${d.construction} rug`, up, true, 'hero')}</div>
    <div>
      <h2 class="lb" style="display:block;margin-bottom:6px">Specification</h2>
      <div class="facts">
        ${facts}
      </div>
      <p class="bd" style="margin-top:clamp(24px,3vw,34px)">${esc(d.name)} is a starting point rather than a fixed product. It can be re-scaled, re-proportioned and re-coloured against your scheme, and woven to the dimensions the room needs. Yarn, colour and construction are confirmed in <a href="${up}process/">sampling</a> before a loom is set.</p>
      <div class="brief-a" style="margin-top:clamp(24px,3vw,34px)">
        <a href="${up}contact/?design=${esc(d.slug)}" class="cta">Enquire about ${esc(d.name)} <span>→</span></a>
        <a href="${up}collection/${cat?cat.slug+'/':''}" class="cta ol">More ${esc((coll.name||'').toLowerCase())} designs</a>
      </div>
    </div>
  </div>
</section>
${cx.about ? `<section class="sec tight">
  <div class="sec-hd"><div><span class="lb">The construction</span><h2 class="d2">About ${esc(String(d.construction).toLowerCase())} <span class="it">rugs.</span></h2></div>
  <p class="bd">${esc(cx.about)} Which construction suits a design is decided from the artwork, the detail it carries, the traffic the room will take and the budget — see <a href="${up}craft/">the craft</a> and <a href="${up}materials/">materials</a>, or start from <a href="${up}bespoke/">your own artwork</a>.</p></div>
</section>` : ''}
${peers.length ? `<section class="sec">
  <div class="sec-hd"><div><span class="lb">Also in ${esc(coll.name||'this collection')}</span><h2 class="d2">Related <span class="it">designs.</span></h2></div></div>
  <div class="cg">${peers.map((p,i)=>`<figure class="cgi" data-design="${esc(p.slug)}">${slotImg(p.hero,`${p.name} — ${p.construction} rug`,up)}<figcaption><b><a href="${up}collection/${p.slug}/">${esc(p.name)}</a></b><span></span><span class="cgn">${n2(i+1)}</span></figcaption></figure>`).join('')}</div>
</section>` : ''}
<div class="backhome">
  <a href="${up}collection/designs/" class="cta ol"><span aria-hidden="true">←</span> Back to the designs</a>
  <div class="backhome-l">${CATS.filter(c=>c!==cat).map(c=>`<a href="${up}collection/${c.slug}/">${esc((collections.find(x=>x.slug===c.coll)||{}).name)} rugs</a>`).join('')}<a href="${up}bespoke/">Bespoke development</a><a href="${up}hospitality/">Hospitality</a><a href="${up}trade/">Trade</a></div>
</div>
</main>` + footer(up);
}

/* Category copy — every claim restates /craft/, /materials/ or collections.json. */
const CAT_COPY = {
  'hand-knotted': {
    /* H1 states the search the page answers (Search Console, Dec 2026) */
    h1: 'Custom hand-', h1it: 'knotted rugs',
    desc: n => `${n} hand-knotted rug designs, each woven to order, sized and coloured to the project, with knot count, yarn and dye lot set per design. Trade only, New Delhi.`,
    when: 'Specify hand-knotting when the artwork carries fine detail, tonal gradation or painterly marks, or when the rug is the focal piece of a formal room. It holds the finest definition of the three constructions, and it has the longest lead time — plan the programme around it.',
    yarn: 'Pile yarns are selected per design from New Zealand wool, hand-spun wool, wool-silk blends, bamboo silk and developed blends; knot count is set to the detail the artwork needs.',
    /* Making: real workshop photographs and films only; captions come from manifest.json (facts + origin label). */
    making: {
      lb: 'On the loom', h2: 'Knotted', h2it: 'row by row.',
      bd: 'The design is charted knot by knot and hung behind the warp. The weaver ties each knot around a pair of warp threads, cuts it, and beats the row down with a comb before the next. Knot count sets how fine the drawing can be; the pile is sheared and the rug washed once it comes off the loom.',
      slots: [['w13','Weaver working against the chart'],['w3','Knotting row by row'],['cn1','At the upright loom'],['w1','Rug in progress on a long loom','w'],['cn3','Warp dressed on the loom']]
    },
    /* Q&A (added 14 Dec 2026): every answer restates copy already published on this page and the tufted and flatweave pages. */
    faq: [
      ['Can you make a custom hand-knotted rug from our own design?', 'Yes. Send the artwork, drawing, CAD file, reference image or colour scheme. The rug is drawn to the room, approved in a woven strike-off and made to size.'],
      ['When is hand-knotting the right construction?', 'When the artwork carries fine detail, tonal gradation or painterly marks, or when the rug is the focal piece of a formal room. It holds the finest definition of the three constructions, and it has the longest lead time.'],
      ['How is a hand-knotted rug made?', 'The design is charted knot by knot and hung behind the warp. The weaver ties each knot around a pair of warp threads, cuts it, and beats the row down with a comb before the next. The pile is sheared and the rug washed once it comes off the loom.'],
      ['What sizes can a hand-knotted rug be made in?', 'Every rug is made to the size of the project. Any size limit for the chosen construction is confirmed before sampling.'],
      ['How long does a custom hand-knotted rug take?', 'A woven strike-off is ready in 2–3 weeks once the design is approved. Lead times usually run 6–12 weeks from strike-off approval, up to six months in some cases.'],
      ['Is there a minimum order?', 'No. One rug or a full schedule is made to order.']
    ]
  },
  'hand-tufted': {
    /* H1 states the search the page answers (Search Console, Dec 2026) */
    h1: 'Custom hand-', h1it: 'tufted rugs',
    /* Title and description name the wall pieces added on 14 Dec 2026 (section #wall). */
    title: 'Hand-Tufted Rugs & Wall Hangings, Made to Size | ARTILIER',
    desc: n => `${n} hand-tufted rug designs with carved outlines and high-low pile, made to size for the floor or to hang on the wall, at shorter lead times. Trade only.`,
    when: 'Specify hand-tufting for carved outlines, sculpted relief, mixed pile heights and loop-and-cut surfaces — or where the programme needs a shorter lead time than hand-knotting allows.',
    yarn: 'Pile yarns are selected per design from New Zealand wool, hand-spun wool, wool-silk blends, bamboo silk and developed blends; pile heights and carving are drawn into the specification.',
    /* Making: real workshop photographs and films only; captions come from manifest.json (facts + origin label). */
    making: {
      lb: 'From drawing to rug', h2: 'Drawn, tufted,', h2it: 'carved by hand.',
      bd: 'The drawing is set out to full size, with colour areas and pile heights marked. It is transferred onto a cotton backing cloth stretched on an upright frame, and the yarn is worked through from the back with a hand-held tufting gun, as cut pile, loop pile or both. The back is then latexed and a secondary backing fixed, and outlines are carved and the pile sheared by hand.',
      slots: [['bs1','Specification drawing','q'],['bs2','Tufting the design on the frame','q'],['w4','Tufting gun working into the backing cloth','q'],['bs3f','The finished rug','q']]
    },
    /* Wall pieces: hand-tufted artwork made to hang. No photograph of a hung piece exists yet, so none is shown. */
    wall: {
      lb: 'Rugs for the wall', h2: 'Tufted artwork', h2it: 'made to hang.',
      bd: 'Hand-tufting carries painterly artwork well: colour can change stitch by stitch, outlines can be carved, and loop and cut pile can sit side by side so the surface reads in raking light. A piece made to hang is set out for the wall rather than the floor. Pile height and density are kept even so it hangs flat, the edges are bound, and the piece is hung on a wooden frame or with a hook-and-loop strip, depending on the wall and the piece. Send the artwork at the size it will hang.',
      slots: [['w8','Painterly rug reviewed flat','w'],['h5','Abstract piece worked by hand'],['w9','Flowing multicoloured design on the frame'],['ct3','Parat — artwork-led tufted design'],['ct10','Vartul — curved abstract bands']]
    },
    /* Q&A: every answer restates copy already published on the site (bespoke, process, trade pages). */
    faq: [
      ['Can you make a custom hand-tufted rug from our own design?', 'Yes. Send the artwork, drawing, CAD file, reference image or colour scheme. The rug is drawn to the room, approved in a woven strike-off and made to size.'],
      ['Can a hand-tufted rug be made to hang on a wall?', 'Yes. Send the artwork at the size it will hang. Pile height and density are kept even so the piece hangs flat, the edges are bound, and the piece is hung on a wooden frame or with a hook-and-loop strip, depending on the wall and the piece.'],
      ['When is hand-tufting the right construction?', 'For carved outlines, sculpted relief, mixed pile heights and loop-and-cut surfaces, or where the programme needs a shorter lead time than hand-knotting allows.'],
      ['What sizes can a hand-tufted rug be made in?', 'Every rug is made to the size of the project. Any size limit for the chosen construction is confirmed before sampling.'],
      ['How long does a custom hand-tufted rug take?', 'A woven strike-off is ready in 2–3 weeks once the design is approved. Lead times usually run 6–12 weeks from strike-off approval, up to six months in some cases.'],
      ['Is there a minimum order?', 'No. One rug or a full schedule is made to order.']
    ]
  },
  'flatweave': {
    /* H1 states the search the page answers (Search Console, Dec 2026) */
    h1: 'Custom flat', h1it: 'weave rugs',
    title: 'Custom Flat Weave Rugs — Flatweave, Made to Size | ARTILIER',
    desc: n => `Custom flat weave rugs: ${n} flatweave designs for graphic work, layering and low-profile rooms, woven to order and sized and coloured to the project. Trade only.`,
    when: 'Flatweave — often written flat weave — is woven on the loom with no pile. Specify it for graphic and geometric work, for layering, and for rooms where a pile would sit too high. It is lower and lighter underfoot than a pile rug, and reversible in some constructions.',
    yarn: 'Flatweaves are specified in cotton, jute, allo / hemp and developed blends, chosen for the surface the room needs.',
    /* Making: real workshop photographs only; captions come from manifest.json (facts + origin label). */
    making: {
      lb: 'The strike-off', h2: 'Woven pick', h2it: 'by pick.',
      bd: 'A flatweave starts as a strike-off. The design is charted square by square and laid beneath the warp, and the weaver passes each weft by hand and beats it down against the chart. The strike-off is checked for colour, scale and hand against your scheme before the full rug is set up on the loom.',
      slots: [['fw1','Flatweave strike-off on the loom'],['fw2','Strike-off weft detail'],['hero-2','Geometric flatweave on the loom']]
    },
    /* Q&A: every answer restates copy already published on the site (bespoke, process, trade pages). */
    faq: [
      ['Can you make a custom flat weave rug from our own design?', 'Yes. Send the artwork, drawing, CAD file, reference image or colour scheme. The rug is drawn to the room, approved in a woven strike-off and made to size.'],
      ['Flatweave or a pile rug?', 'Flatweave is woven on the loom with no pile, so it is lower and lighter underfoot than a pile rug, and reversible in some constructions. Specify it for graphic and geometric work, for layering, and for rooms where a pile would sit too high.'],
      ['Which yarns are used for flatweave rugs?', 'Cotton, jute, allo / hemp and developed blends, chosen for the surface the room needs. Yarn, spin and dye lot are approved in the hand against your scheme.'],
      ['What sizes can a flatweave rug be made in?', 'Every rug is made to the size of the project. Any size limit for the chosen construction is confirmed before sampling.'],
      ['How long does a custom flat weave rug take?', 'A woven strike-off is ready in 2–3 weeks once the design is approved. Lead times usually run 6–12 weeks from strike-off approval, up to six months in some cases.'],
      ['Is there a minimum order?', 'No. One rug or a full schedule is made to order.']
    ]
  }
};

const catGal = (b, up, dark, id) => b ? `
<section class="sec gal-sec${dark ? ' dark' : ''}"${id ? ` id="${id}"` : ''}>
  <div class="sec-hd"><div><span class="lb">${esc(b.lb)}</span><h2 class="d2">${esc(b.h2)}<br><span class="it">${esc(b.h2it)}</span></h2></div>
  <p class="bd">${esc(b.bd)}</p></div>
  <div class="gal">${b.slots.map(([id, ph, w]) => `<figure${w ? ` class="${w}"` : ''}>${slotImg(id, ph, up, false, w === 'w' ? 'wide' : w === 'q' ? 'quarter' : 'gal')}<figcaption data-mf="${esc(id)}"></figcaption></figure>`).join('')}</div>
</section>` : '';

/* ── category pages ─────────────────────────────────────────────────── */

function categoryPage(cat) {
  const up = '../../';
  const coll = collections.find(c => c.slug === cat.coll);
  const ds = shownIn(cat.coll);
  const linked = ds.filter(d => d.detail === true);
  const url = `${HOST}/collection/${cat.slug}/`;
  const crumbs = [
    { name:'ARTILIER', href:home(up), abs:`${HOST}/` },
    { name:'Rugs', href:`${up}collection/`, abs:`${HOST}/collection/` },
    { name:coll.name, href:url, abs:url }
  ];
  const schema = graph([
    { '@type':'CollectionPage','@id':`${url}#collection`,'url':url,'name':`${coll.name} rugs — ARTILIER`,
      'isPartOf':{'@id':`${HOST}/#website`},'breadcrumb':{'@id':`${url}#breadcrumb`},
      'about':{'@id':`${HOST}/#organization`},
      'mainEntity':{ '@type':'ItemList','numberOfItems':linked.length,
        'itemListElement':linked.map((d,i)=>({ '@type':'ListItem','position':i+1,'name':d.name,'url':`${HOST}/collection/${d.slug}/` })) } },
    { ...breadcrumb(crumbs), '@id':`${url}#breadcrumb` }
  ]);
  return head({
    title:CAT_COPY[cat.slug].title || `${titleCaseC(coll.name)} Rugs — Custom Designs, Made to Size | ARTILIER`,
    desc:CAT_COPY[cat.slug].desc(ds.length),
    canonical:url, up, schema
  }) + nav(up) + crumb(crumbs.map(c=>({name:c.name,href:c.href}))) + `
<main id="main">
<header class="wp-hd">
  <div>
    <span class="lb">${esc(coll.eyebrow)} · The collection</span>
    <h1 class="d1">${esc(CAT_COPY[cat.slug].h1 || coll.title)}<span class="it">${esc(CAT_COPY[cat.slug].h1it || coll.titleItalic)}</span></h1>
  </div>
  <div>
    <p class="bd">${esc(coll.intro)}</p>
    <p class="bd" style="margin-top:16px">${esc(coll.subtitle)} Every design here is made to order: re-coloured, re-scaled and re-proportioned for the project. Nothing is stock.</p>
    <div class="wp-meta"><span><b>${ds.length} designs</b></span><span>Made to size</span><span>Custom colourways</span></div>
  </div>
</header>
<section class="cgs" data-subcategory="${esc(cat.coll)}">
  <div class="cg">${ds.map((d,i)=>`<figure class="cgi" data-design="${esc(d.slug)}">${slotImg(d.hero,`${d.name} — ${d.construction} rug`,up,i<3)}<figcaption><b>${d.detail === true ? `<a href="${up}collection/${d.slug}/">${esc(d.name)}</a>` : esc(d.name)}</b><span></span><span class="cgn">${n2(i+1)}</span></figcaption></figure>`).join('')}</div>
  <p class="cg-note">${esc(String(coll.note||'').replace('{n}', ds.length))}</p>
</section>${catGal(CAT_COPY[cat.slug].making, up, false, 'making')}${catGal(CAT_COPY[cat.slug].wall, up, true, 'wall')}
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Specifying ${esc(coll.name.toLowerCase())}</span><h2 class="d2">When to specify<br><span class="it">${esc(coll.name.toLowerCase())}.</span></h2></div>
  <p class="bd">${esc(CAT_COPY[cat.slug].when)}</p></div>
  <div class="sec-hd"><div><span class="lb">Yarn and sampling</span><h2 class="d2">Yarn, colour<br>and <span class="it">specification.</span></h2></div>
  <p class="bd">${esc(CAT_COPY[cat.slug].yarn)} Yarn, spin and dye lot are approved in the hand against your scheme, and a woven strike-off — ready in 2–3 weeks once the design is approved — is signed off before the full rug is set on the loom. Lead times usually run 6–12 weeks from strike-off approval, up to six months in some cases. There is no minimum order. <a href="${up}materials/">Rug materials</a> · <a href="${up}process/">The process</a> · <a href="${up}contact/?type=bespoke">Brief a ${esc(coll.name.toLowerCase())} rug</a></p></div>
</section>${(CAT_COPY[cat.slug].faq||[]).length ? `
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Questions</span><h2 class="d2">Specifying ${esc(coll.name.toLowerCase())}<br><span class="it">rugs.</span></h2></div></div>
  <dl class="qa">${CAT_COPY[cat.slug].faq.map(([q,a])=>`<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl>
</section>` : ''}
<div class="backhome">
  <a href="${up}collection/" class="cta ol"><span aria-hidden="true">←</span> The whole collection</a>
  <div class="backhome-l">${CATS.filter(c=>c.slug!==cat.slug).map(c=>`<a href="${up}collection/${c.slug}/">${esc((collections.find(x=>x.slug===c.coll)||{}).name)} rugs</a>`).join('')}<a href="${up}bespoke/">Bespoke development</a><a href="${up}hospitality/">Hospitality</a><a href="${up}contact/">Discuss a project</a></div>
</div>
</main>` + footer(up);
}

/* ── run ────────────────────────────────────────────────────────────── */
const KEEP = new Set([...indexable.map(d=>d.slug), ...CATS.map(c=>c.slug), 'designs']);
let pruned = 0;
for (const e of readdirSync(ROOT+'/collection', { withFileTypes:true })) {
  if (!e.isDirectory() || KEEP.has(e.name)) continue;
  rmSync(ROOT+'/collection/'+e.name, { recursive:true, force:true });
  pruned++;
}
console.log('  pruned:     '+pruned);
const built = [];
for (const d of indexable) built.push(write(`collection/${d.slug}/index.html`, designPage(d)));
for (const c of CATS) built.push(write(`collection/${c.slug}/index.html`, categoryPage(c)));
console.log(`built ${built.length} pages`);
console.log(`  designs:    ${indexable.length}`);
console.log(`  categories: ${CATS.length}`);
export { quoteDrawer, MV, indexable, CATS, HOST, esc, head, nav, footer, crumb, slotImg, graph, breadcrumb, write, collections, designs, manifest, site, n2, by, home, ORG, WEBSITE, ROOT, CONSTRUCTION, titleCaseC };
