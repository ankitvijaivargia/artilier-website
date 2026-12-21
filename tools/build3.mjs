/**
 * ARTILIER — Phase 3: conversion, international and indexation pages.
 * Run after build.mjs and build2.mjs:  node tools/build.mjs && node tools/build2.mjs && node tools/build3.mjs
 *
 * Builds /contact/, /about/, /projects/, /hospitality/, /trade/uae/,
 * /trade/saudi-arabia/, /trade/uk/, /trade/us/, /fr/ and /404.html; syncs the
 * shared shell into the hand-maintained pages (collaborations, collection hub);
 * writes sitemap.xml.
 *
 * Rule carried over from Phases 1–2: every factual statement restates existing
 * site copy, repository data, or a public fact (time zones, working weeks).
 * Minimum order, strike-off timing and lead-time range are owner-confirmed (10 Oct 2026). Nothing is asserted about prices, certifications, fire or
 * performance ratings, client names, delivery terms or production locations.
 * Anything that needs the owner's confirmation is listed in
 * SEO_IMPLEMENTATION_LOG.md, not written here.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { quoteDrawer, MV, HOST, esc, head, nav, footer, crumb, graph, breadcrumb, write, home, ORG, WEBSITE, ROOT, indexable, CATS, by, slotImg, collections } from './build.mjs';

const FORM_ENDPOINT = 'https://formspree.io/f/myklqvgp';   // the endpoint the live homepage form already uses
const rd = f => readFileSync(join(ROOT, f), 'utf8');
const wr = (f, s) => writeFileSync(join(ROOT, f), s);

/* ── page shell ────────────────────────────────────────────────────── */
const shell = ({ path, up, title, desc, lb, h1, h1it, lead, body, nodes = [], lang = 'en', locale = 'en_GB', robots, scripts = '', crumbName, pageType = 'WebPage' }) => {
  const url = `${HOST}/${path}`;
  const crumbs = [{ name:'ARTILIER', href:home(up), abs:`${HOST}/` }];
  if (path.startsWith('trade/') && path !== 'trade/') crumbs.push({ name:'Trade', href:`${up}trade/`, abs:`${HOST}/trade/` });
  if (path.startsWith('embroidery/') && path !== 'embroidery/') crumbs.push({ name:'Embroidery', href:`${up}embroidery/`, abs:`${HOST}/embroidery/` });
  if (path.startsWith('headboards/') && path !== 'headboards/') crumbs.push({ name:'Headboards', href:`${up}headboards/`, abs:`${HOST}/headboards/` });
  if (path.startsWith('guides/') && path !== 'guides/') crumbs.push({ name:'Guides', href:`${up}guides/`, abs:`${HOST}/guides/` });
  if (path.startsWith('fr/') && path !== 'fr/') crumbs.push({ name:'Français', href:`${up}fr/`, abs:`${HOST}/fr/` });
  crumbs.push({ name:crumbName || lb, href:url, abs:url });
  const schema = graph([
    { '@type':pageType,'@id':`${url}#webpage`,'url':url,'name':title,'description':desc,
      'isPartOf':{'@id':`${HOST}/#website`},'breadcrumb':{'@id':`${url}#breadcrumb`},
      'about':{'@id':`${HOST}/#organization`},'inLanguage':lang },
    { ...breadcrumb(crumbs), '@id':`${url}#breadcrumb` },
    ...nodes
  ]);
  return head({ title, desc, canonical:url, up, schema, robots, lang, locale, scripts })
    + nav(up, lang) + crumb(crumbs.map(c => ({ name:c.name, href:c.href }))) + `
<main id="main">
<header class="wp-hd">
  <div>
    <span class="lb">${esc(lb)}</span>
    <h1 class="d1">${String(h1).replace(/\s*<br>/g, ' <br>')}${h1it ? `<span class="it">${h1it}</span>` : ''}</h1>
  </div>
  <div>
    ${lead}
  </div>
</header>
${body}
</main>` + footer(up, { lang });
};
const sec = (lb, h2, h2it, inner, { dark = false, intro = '' } = {}) => `
<section class="sec${dark ? ' dark' : ''}">
  <div class="sec-hd"><div><span class="lb">${esc(lb)}</span><h2 class="d2">${h2}${h2it ? ` <span class="it">${h2it}</span>` : ''}</h2></div>${intro ? `\n  <p class="bd">${intro}</p>` : ''}</div>
  ${inner}
</section>`;
const list = items => `<div class="prose"><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`;
const qa = rows => `<dl class="qa">${rows.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl>`;
const ctaBlock = (up, href, label, links = []) => `
<div class="backhome">
  <a href="${up}${href}" class="cta">${label} <span>→</span></a>
  <div class="backhome-l">${links.map(([h, t]) => `<a href="${up}${h}">${esc(t)}</a>`).join('')}</div>
</div>`;
const service = (path, name, serviceType, description, audience, area = 'Worldwide') => ({
  '@type':'Service','@id':`${HOST}/${path}#service`,'name':name,'serviceType':serviceType,'description':description,
  'provider':{'@id':`${HOST}/#organization`},'areaServed':area,
  'audience':{'@type':'Audience','audienceType':audience},'url':`${HOST}/${path}`
});
const country = (name, code) => ({ '@type':'Country','name':name,'identifier':code });

/* The six specifier guides, in discipline order. Used by /contact/ and the sitemap. */
const GUIDES = [
  ['briefing-an-embroidery-commission', 'embroidery', 'Embroidery', 'How to brief embroidery'],
  ['briefing-a-bespoke-rug', 'rug', 'Rugs', 'How to brief a rug'],
  ['briefing-a-leather-commission', 'leather', 'Leather', 'How to brief leather'],
  ['briefing-a-stone-commission', 'stone', 'Stone', 'How to brief stone'],
  ['briefing-an-inlay-commission', 'inlay', 'Inlay furniture', 'How to brief inlay'],
  ['briefing-a-wall-works-commission', 'wall-works', 'Wall works', 'How to brief wall works']
];

/* ── /contact/ ─────────────────────────────────────────────────────── */
const enquiryForm = (id = 'contactForm') => `
<form class="fx" id="${id}" action="${FORM_ENDPOINT}" method="post" data-enquiry data-endpoint="${FORM_ENDPOINT}" novalidate>
  <div class="row">
    <div class="f"><label for="c-n">Name *</label><input id="c-n" name="name" type="text" required autocomplete="name" maxlength="120"></div>
    <div class="f"><label for="c-em">Work email *</label><input id="c-em" name="email" type="email" required autocomplete="email" maxlength="160"></div>
  </div>
    <div class="f"><label for="c-st">Studio or practice</label><input id="c-st" name="studio" type="text" autocomplete="organization" maxlength="160"></div>
  <div class="f"><label for="c-ms">What you have in mind *</label><textarea id="c-ms" name="brief" required maxlength="5000" placeholder="The piece or pieces, the rooms, the look you are after — or tell us you are emailing a drawing."></textarea></div>
  <div class="f"><label for="c-fl">Link to drawing or moodboard</label><input id="c-fl" name="files_link" type="text" inputmode="url" maxlength="500" placeholder="WeTransfer, Dropbox or Google Drive link"><span class="f-hint">Or email files to <a href="mailto:studio@artilier.co">studio@artilier.co</a> with your name in the subject and we will match them to this enquiry.</span></div>
  <label class="f-check" style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;margin:4px 0 18px"><input type="checkbox" name="nda_requested" value="yes" style="margin-top:4px"> <span>Send me a mutual NDA before I share drawings. Your designs stay yours; we do not show them without your written consent.</span></label>
  <details class="f-more">
  <summary>Add project specifications (optional)</summary>
  <fieldset>
    <legend>What is the project?</legend>
    <div class="chips">
      <label><input type="radio" name="sector" value="residential"> Residential interior</label>
      <label><input type="radio" name="sector" value="hospitality"> Hospitality / contract</label>
      <label><input type="radio" name="sector" value="embroidery"> Embroidery</label>
      <label><input type="radio" name="sector" value="stone"> Stone inlay</label>
      <label><input type="radio" name="sector" value="leather"> Leather and hide</label>
      <label><input type="radio" name="sector" value="bespoke"> Rugs</label>
      <label><input type="radio" name="sector" value="inlay"> Inlay furniture</label>
      <label><input type="radio" name="sector" value="wall-works"> Other crafts and objects</label>
      <label><input type="radio" name="sector" value="collaboration"> Art programme</label>
      <label><input type="radio" name="sector" value="other"> Something else</label>
    </div>
  </fieldset>
  <div class="row">
    <div class="f"><label for="c-lo">Where you are based</label><input id="c-lo" name="based" type="text" autocomplete="address-level2" maxlength="120" placeholder="Dubai, Riyadh, London, Paris, New York…"></div>
    <div class="f"></div>
  </div>
  <div class="row">
    <div class="f"><label for="c-cy">Company type</label>
      <select id="c-cy" name="company_type">
        <option value="">Select (optional)</option><option>Interior design studio</option><option>Architecture practice</option><option>Hospitality design</option><option>FF&amp;E or procurement</option><option>Developer</option><option>Art consultancy or gallery</option><option>Other</option>
      </select>
    </div>
    <div class="f"><label for="c-dc">Delivery country</label><input id="c-dc" name="delivery_country" type="text" autocomplete="country-name" maxlength="80" placeholder="Where the goods ship to"></div>
  </div>
  <div class="row">
    <div class="f"><label for="c-ct">What do you need?</label>
      <select id="c-ct" name="enquiry">
        <option>Talk through an idea or drawing</option>
        <option>Embroidery — wall panels or framed art</option><option>Embroidered headboards</option><option>Embroidered fabric by the metre</option><option>Embroidery — upholstery panels or soft furnishings</option><option>Stone — inlay, table tops or furniture</option><option>Leather — wall panels, headboards or trims</option><option>Inlay furniture — mother-of-pearl or bone</option>
        <option>A rug from my own artwork</option><option>A rug from the collection, re-sized or re-coloured</option><option>Several rugs for one project</option>
        <option>Marquetry, cladding or another craft</option><option>Wall works — wall art or relief panels</option><option>A design object</option>
        <option>Hotel headboard programme</option><option>Suite or villa package</option><option>Commissioned textile art</option>
        <option>Paid strike-off or sample kit</option><option>Trade terms</option><option>Not sure yet</option>
      </select>
    </div>
    <div class="f"><label for="c-cs">Craft</label>
      <select id="c-cs" name="construction">
        <option>Open to your recommendation</option><option>Hand embroidery</option><option>Stone or shell inlay</option><option>Leather or hide</option><option>Mother-of-pearl or bone inlay</option><option>Hand-knotted rug</option><option>Hand-tufted rug</option><option>Flatweave rug</option><option>Ceramic, metal, plaster, wood or fibre</option>
      </select>
    </div>
  </div>
  <div class="row">
    <div class="f"><label for="c-qt">Quantity (pieces, rooms or m²)</label><input id="c-qt" name="quantity" type="text" maxlength="60" placeholder="One-off, 40 headboards, 120 m²…"></div>
    <div class="f"><label for="c-dm">Dimensions</label><input id="c-dm" name="dimensions" type="text" maxlength="200" placeholder="e.g. 4.2 × 3.0 m or 14 × 10 ft"></div>
  </div>
  <div class="row">
    <div class="f"><label for="c-td">Target date on site</label><input id="c-td" name="target_date" type="text" maxlength="60" placeholder="Month or quarter is enough"></div>
    <div class="f"><label for="c-pl">Project location</label><input id="c-pl" name="project_location" type="text" maxlength="120" placeholder="City and country"></div>
  </div>
  <div class="row">
    <div class="f"><label for="c-ru">Rooms or units</label><input id="c-ru" name="rooms_units" type="text" maxlength="60" placeholder="e.g. 140 keys, 6 suites, 12 villas"></div>
    <div class="f"><label for="c-bb">Budget range</label>
      <select id="c-bb" name="budget_band">
        <option>Prefer not to say</option><option>Under USD 10,000</option><option>USD 10,000–50,000</option><option>USD 50,000–150,000</option><option>Over USD 150,000</option>
      </select>
    </div>
  </div>
  <div class="row">
    <div class="f"><label for="c-sf">Surface</label>
      <select id="c-sf" name="surface"><option value="">Select (optional)</option><option>Walls</option><option>Beds and seating</option><option>Floors</option><option>Furniture surfaces</option><option>Several</option></select>
    </div>
    <div class="f"><label for="c-ic">Preferred Incoterm</label>
      <select id="c-ic" name="incoterm"><option value="">Not sure yet</option><option>EXW (ex-works)</option><option>FCA (air)</option><option>CIP (air, to destination)</option><option>FOB (sea)</option><option>CIF (sea, to destination port)</option></select>
    </div>
  </div>
  </details>
  <button type="submit" class="cta" style="justify-content:center">Send a drawing or idea <span>→</span></button>
  <p class="f-note" style="text-align:center;margin-top:-4px">Trade only · ARTILIER is a studio of Art Avenue Pvt. Ltd.</p>
  <p class="f-status" id="${id}Status" role="status" aria-live="polite"></p>
  <p class="f-note">Trade only, no fixed minimum order. We read every enquiry ourselves and reply personally. Cost and timing follow once we understand the piece. Your details are used only to reply to this enquiry.</p>
</form>`;

const contact = shell({
  path:'contact/', up:'../', pageType:'ContactPage',
  title:'Start a Project — Trade Enquiries | ARTILIER',
  desc:'Bring us a drawing, a concept or an object: embroidery, stone inlay, leather, rugs and other crafts. Trade enquiries from designers, architects and hotels.',
  lb:'Contact · Discuss a project', h1:'Discuss a<br>', h1it:'project.',
  lead:`<p class="bd">Tell us what you have in mind: a drawing, a photograph, a material, a pattern, or an idea that isn’t a design yet. We read every enquiry ourselves, and we’ll come back with questions, thoughts on which craft could carry it, and what might be difficult.</p>
    <div class="wp-meta"><span><b>Discussed individually</b></span><span>NDA on request</span><span>Trade only</span></div>
    <div class="guide-opts" role="navigation" aria-labelledby="guides-h" data-guides style="margin-top:34px">
      <span class="lb" id="guides-h" style="display:block;margin-bottom:14px">Before you brief us · Specifier guides</span>
      <div class="backhome-l">${GUIDES.map(([slug, key, , t]) => `<a href="../guides/${slug}/" data-guide="${key}">${t} →</a>`).join('')}</div>
    </div>`,
  scripts:`\n<script defer src="../assets/js/enquiry.js?v=9"></script>`,
  body:`
<section class="sec">
  <div class="about">
    <div>
      <span class="lb" style="display:block;margin-bottom:18px">How enquiries work</span>
      <h2 class="d2">Send what you<br><span class="it">have.</span></h2>
      <div class="prose" style="margin-top:22px">
        <p>A drawing or artwork, sizes or elevations, a colour scheme, materials you have in mind, quantity, project location and target date all help — but none is required to start. If information is missing, we tell you what needs resolving before anything can be costed properly.</p>
        <p>What comes back: our honest view of how it could be made, which craft and material we would try, what we need to know, and where there is enough to go on, a rough idea of cost. Usually the next step is a paid sample. See <a href="../development/">how we work</a>.</p>
      </div>
      <div class="contact-opts">
        <a href="mailto:studio@artilier.co"><b>Email</b>studio@artilier.co</a>
        <a href="https://wa.me/919828030095" target="_blank" rel="noopener"><b>WhatsApp</b>Message the studio</a>
        <a href="https://www.instagram.com/artilier.co/" target="_blank" rel="noopener"><b>Instagram</b>@artilier.co</a>
        <span><b>Studio</b>New Delhi, India</span>
        <span><b>Clients</b>Trade only — designers · architects · hotels · galleries</span>
        <span><b>Contracting</b>Art Avenue Pvt. Ltd.</span>
      </div>
    </div>
    ${enquiryForm()}
  </div>
</section>
${sec('Before you write', 'Questions we are', 'often asked.', qa([
  ['Do you sell to private clients?', 'Not directly. ARTILIER works trade only — with interior designers, architects, design practices and galleries, and with collectors through the galleries that represent them.'],
  ['Can a rug from the collection be changed?', 'Yes. Every design is a starting point: it can be re-scaled, re-proportioned and re-coloured to your scheme, and made to the size the room needs within what the design and construction allow.'],
  ['Can we see samples first?', 'Usually, yes. We make a sample in the real material before production: a stitched section of an embroidered panel, a piece of inlay or hide, or for a rug, yarn trials and a woven strike-off. Timing depends on the piece.'],
  ['Is there a minimum order?', 'Trade only. No fixed minimum order quantity — each project is assessed on its design, technical requirements and production specifications.'],
  ['How are prices quoted?', 'Prices are quoted in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Payment terms are set out in the quote, and each piece is packed for the way it travels.'],
  ['Who contracts and invoices?', 'Art Avenue Pvt. Ltd., our registered manufacturing and export company in India. ARTILIER is its trade studio — one supplier and one point of coordination.'],
  ['How long does it take?', 'It depends on the craft, the size and how much development the piece needs. <b>Embroidered wall panels and upholstered headboards:</b> often 3–4 months, and longer for complex projects. <b>Embroidered fabric:</b> often 6–8 weeks. <b>Stone, leather, inlay and other crafts:</b> often 6–8 weeks, and longer for large work. <b>Rugs:</b> often 6–12 weeks from strike-off approval; hand-knotting takes longest. We confirm delivery dates only after reviewing the specification.']
]))}`
});

/* ── /about/ ───────────────────────────────────────────────────────── */
const about = shell({
  path:'about/', up:'../', pageType:'AboutPage',
  title:'About ARTILIER: the Studio of Art Avenue Pvt. Ltd.',
  desc:'A master craft studio in New Delhi with its own workshop in Jaipur and established workshops across India. A studio of Art Avenue Pvt. Ltd. Trade only.',
  lb:'About the studio', h1:'An artisan studio<br>built around ', h1it:'design and craft.',
  lead:`<p class="bd">ARTILIER is a small studio in New Delhi for hand-made surfaces in interiors. We work with designers, architects and hospitality studios who want something on a wall, a bed, a floor or a piece of furniture that a catalogue can’t give them.</p>
    <div class="wp-meta"><span><b>Studio: ARTILIER</b></span><span>Company: Art Avenue Pvt. Ltd.</span><span>Trade only</span></div>`,
  nodes:[
    { '@type':'Person','@id':`${HOST}/about/#ankit`,'name':'Ankit Vijaivargia','jobTitle':'Founder','sameAs':['https://www.linkedin.com/in/ankitvijaivargia/'],'worksFor':{'@id':`${HOST}/#organization`} },
    { '@type':'Person','@id':`${HOST}/about/#payal`,'name':'Payal Samal','jobTitle':'Co-Founder and Design Head — Interior Designer','worksFor':{'@id':`${HOST}/#organization`} }
  ],
  body:`
${sec('The studio', 'Why we', 'exist.', `<div class="prose"><p>We don’t own one factory that does everything. Embroidery, weaving, hide and inlay are separate crafts with their own masters, and we work with the workshops whose people do that work every day. Our part is understanding what you’re after, knowing which craft can carry it, and staying with the work from the first conversation to the finished piece.</p><p>Sometimes that means making a design exactly as drawn. Sometimes it means suggesting another technique, or telling you honestly that something isn’t practical. <a href="../workshops/">The workshops</a>.</p></div>`)}
${sec('The people', 'Two of us,', 'two perspectives.', `<div class="cols2">
    <div class="prose"><h3>Ankit Vijaivargia</h3><p><b>Founder.</b> Ankit has spent fifteen years in custom manufacturing; the business was incorporated as Art Avenue Pvt. Ltd. in 2021. He knows how thread, yarn, hide and shell behave, what a design will take to make, and when it’s worth trying another way. He looks after the workshops, the costing and the conversation about what’s possible.</p></div>
    <div class="prose"><h3>Payal Samal</h3><p><b>Co-Founder and Design Head.</b> Payal is an interior designer. She reads a brief from the designer’s side: the elevation, the proportions, the light in the room and the materials around the piece. She leads the studio’s design direction and the development of bespoke artwork.</p></div>
  </div>`, { dark:true })}
${sec('What we work with', 'Areas', 'of craft.', list([
  '<b>Embroidered surfaces</b>: wall panels, wallcoverings, headboards and textile panels. <a href="../embroidery/">Embroidery</a>',
  '<b>Rugs</b>: hand-tufted, flatwoven and hand-knotted, from your artwork or our collection. <a href="../collection/">Rugs</a>',
  '<b>Leather and hide</b>: panels, headboards and trims. <a href="../leather/">Leather and hide</a>',
  '<b>Inlay and marquetry</b>: bone and mother-of-pearl furniture; straw marquetry and other techniques we can explore. <a href="../inlay/">Inlay</a>',
  '<b>Sculpted paper, woven and printed textiles</b>: areas we are exploring with specialist workshops, always starting with a trial. <a href="../art-programmes/">Art programmes</a>'
]))}
${sec('The company', 'Who you', 'contract with.', `<div class="prose"><p>ARTILIER is a studio of Art Avenue Pvt. Ltd. (CIN U17299RJ2021PTC077415), a manufacturing and export company registered in Jaipur, Rajasthan, and GST-registered in Delhi, which contracts, invoices and ships our work from either.</p><p>The company runs its own workshop in Jaipur. Samples are made, finished and inspected there or at the New Delhi studio, depending on the piece. Operations and coordination with the other workshops we work with across India run from Delhi NCR. We work trade only, and meet clients at the New Delhi studio by appointment; there is no public showroom.</p><p>Workshop names are shared when a project needs them, under confidentiality.</p></div>`, { dark:true })}
${ctaBlock('../', 'contact/', 'Discuss a project', [['development/','How we work'],['quality/','Studio samples and finished work'],['trade/','Working with us']])}`
});

/* ── /projects/ and /projects/<slug>/ ─────────────────────────────── */
/* Publishes only records with published:true AND permission:true (the
   designer has agreed to what is shown). Nothing is staged or invented. */
const projectsData = JSON.parse(rd('content/projects.json')).projects
  .filter(p => p.published === true && p.permission === true && p.slug && p.name).sort(by);
const hasProjects = projectsData.length > 0;
/* /projects/ index visibility (Stage 5 §9, Stage 6 F1): the index stays
   noindex and out of the sitemap until INDEX_PROJECTS_MIN approved projects
   exist. Individual project pages are indexable from publication. Manual
   override in content/projects.json: "projectsIndexVisibility": "auto" | "index" | "noindex". */
const INDEX_PROJECTS_MIN = 2;
const projectsOverride = String(JSON.parse(rd('content/projects.json')).projectsIndexVisibility || 'auto').toLowerCase();
const indexProjects = projectsOverride === 'index' ? hasProjects
  : projectsOverride === 'noindex' ? false
  : projectsData.length >= INDEX_PROJECTS_MIN;
const pCaption = p => [p.discipline, p.location, p.year].filter(Boolean).join(' · ');
const projects = shell({
  path:'projects/', up:'../', pageType:'CollectionPage',
  title:'Projects — Rugs & Embroidery in Interiors | ARTILIER',
  desc:'Completed ARTILIER rugs and embroidery in residential and hospitality interiors — the brief, what we developed and how it was made. Trade only.',
  lb:'Projects', h1:'The work, in its<br>', h1it:'rooms.',
  robots: indexProjects ? undefined : 'noindex,follow',
  lead:`<p class="bd">Completed work — the brief, what we developed for it and how it was made. Some projects are shown without naming the client or the property.</p>`,
  body: hasProjects ? `
<section class="sec"><div class="cg">${projectsData.map((p, i) => `<figure class="cgi">${p.hero ? `<a href="${esc(p.slug)}/" aria-hidden="true" tabindex="-1">${slotImg(p.hero, p.name, '../', i < 3)}</a>` : ''}<figcaption><b><a href="${esc(p.slug)}/">${esc(p.name)}</a></b><span>${esc(pCaption(p))}</span></figcaption>${p.designer ? `<p class="bd-s">With ${esc(p.designer)}</p>` : ''}</figure>`).join('')}</div></section>
${ctaBlock('../', 'contact/', 'Discuss a project', [['embroidery/','Embroidery'],['hospitality/','Hospitality'],['bespoke/','Bespoke development']])}` : `
<section class="sec">
  <div class="empty-note">
    <span class="lb">Being documented</span>
    <p>ARTILIER is a new studio. Completed projects are published here only once they are photographed and the people involved have agreed to what is shown — nothing on this page will be staged or invented.</p>
    <p>Until then, the clearest view of our work is <a href="../collection/designs/">the rug collection</a>, <a href="../embroidery/">our embroidery</a> and how we <a href="../bespoke/">develop pieces from a designer’s artwork</a>. If you would like to discuss work relevant to your project, <a href="../contact/">write to us</a>.</p>
  </div>
</section>
${ctaBlock('../', 'contact/', 'Discuss a project', [['collection/','Rugs'],['collection/designs/','Rug designs'],['embroidery/','Embroidery'],['leather/','Leather'],['stone/','Stone'],['inlay/','Inlay furniture'],['bespoke/','Bespoke development']])}`
});

/* Gallery rhythm in a 12-column grid: wide+narrow, narrow+wide, three narrow,
   repeating every seven, so every row is full and no gap is left. */
const galW = i => i % 7 === 0 || i % 7 === 3;
const projectPage = p => {
  const UP = '../../';
  const url = `${HOST}/projects/${p.slug}/`;
  const facts = [
    ['Designer', p.designerUrl ? `<a href="${esc(p.designerUrl)}" target="_blank" rel="noopener">${esc(p.designer)}</a>` : esc(p.designer || '')],
    ['Location', esc(p.location || '')], ['Year', esc(p.year || '')], ['Type', esc(p.category || '')],
    ['What we made', esc(p.scope || '')], ['Technique', esc([].concat(p.techniques || []).join(' · '))],
    ['Materials', esc([].concat(p.materials || []).join(' · '))], ['Size', esc(p.size || '')],
    ['Photography', esc(p.photographer || '')]
  ].filter(([, v]) => v);
  const media = [].concat(p.video ? [p.video] : [], p.images || []);
  const designs = [].concat(p.products || []).map(sl => indexable.find(d => d.slug === sl)).filter(Boolean);
  const title = p.title ? `${p.title} | ARTILIER` : `${p.name} — ${p.discipline || 'Project'}${p.location ? ', ' + p.location : ''} | ARTILIER`;
  const descRaw = p.summary || `${p.discipline || 'Work'} by ARTILIER for ${p.name}${p.location ? ' in ' + p.location : ''}${p.designer ? ', with ' + p.designer : ''}.`;
  const desc = descRaw.length <= 158 ? descRaw : descRaw.slice(0, 157).replace(/[\s,;:—–-]+\S*$/, '') + '…';   // cut at a word boundary
  const schema = graph([
    { '@type':'WebPage','@id':`${url}#webpage`,'url':url,'name':title,'description':desc,'isPartOf':{'@id':`${HOST}/#website`},
      'breadcrumb':{'@id':`${url}#breadcrumb`},'about':{'@id':`${HOST}/#organization`},'inLanguage':'en' },
    { ...breadcrumb([{ name:'ARTILIER', abs:`${HOST}/` }, { name:'Projects', abs:`${HOST}/projects/` }, { name:p.name, abs:url }]), '@id':`${url}#breadcrumb` }
  ]);
  const ogImage = (() => { try { const m = JSON.parse(rd('assets/media/manifest.json'))[p.hero]; return m && m.type !== 'video' && m.src ? `${HOST}/assets/media/${m.src.split('?')[0]}` : undefined; } catch { return undefined; } })();
  return head({ title, desc, canonical:url, up:UP, schema, ogImage })
    + nav(UP) + crumb([{ name:'ARTILIER', href:UP }, { name:'Projects', href:'../' }, { name:p.name, href:url }]) + `
<main id="main">
<header class="wp-hd">
  <div>
    <span class="lb">${esc(['Project', p.discipline].filter(Boolean).join(' · '))}</span>
    <h1 class="d1">${esc(p.name)}</h1>
  </div>
  <div>
    ${p.summary ? `<p class="bd">${esc(p.summary)}</p>` : ''}
    <div class="wp-meta">${[p.designer && `<span><b>${esc(p.designer)}</b></span>`, p.location && `<span>${esc(p.location)}</span>`, p.year && `<span>${esc(p.year)}</span>`].filter(Boolean).join('')}</div>
  </div>
</header>
<section class="sec tight">
  ${p.hero ? `<div class="gal">${'<figure class="full">' + slotImg(p.hero, p.name, UP, true, 'full') + '</figure>'}</div>` : ''}
  <div class="facts">${facts.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>
</section>
${(p.brief || p.developed) ? `<section class="sec"><div class="cols2">${[['The brief', p.brief], ['What we developed', p.developed]].filter(([, t]) => t).map(([lb, t]) => `<div><span class="lb">${lb}</span><div class="prose" style="margin-top:18px">${String(t).split(/\n\n+/).map(par => `<p>${esc(par)}</p>`).join('')}</div></div>`).join('')}</div></section>` : ''}
${media.length ? `<section class="sec gal-sec"><div class="gal">${media.map((id, i) => `<figure${galW(i) ? ' class="w"' : ''}>${slotImg(id, p.name + ' — detail', UP, false, galW(i) ? 'wide' : 'gal')}<figcaption data-mf="${esc(id)}"></figcaption></figure>`).join('')}</div></section>` : ''}
${designs.length ? `<section class="sec"><div class="sec-hd"><div><span class="lb">In the collection</span><h2 class="d2">Designs in this<br><span class="it">project.</span></h2></div>
  <p class="bd">${designs.map(d => `<a href="${UP}collection/${esc(d.slug)}/">${esc(d.name)}</a>`).join(' · ')}</p></div></section>` : ''}
${ctaBlock(UP, 'contact/', 'Discuss a project', [['projects/','All projects'],['bespoke/','Bespoke development'],['embroidery/','Embroidery']])}
</main>` + footer(UP);
};

/* ── /privacy/ — privacy notice (Stage 10D). Every statement maps to an actual
   process or setting checked on 11 Oct 2026; see ARTILIER_stage10D report.
   PRIVACY_PUBLISHED must be the real publication date: if this is merged after
   12 October 2026, change the line below to the merge date before merging. ── */
const PRIVACY_PUBLISHED = '14 December 2026';
const privacy = shell({
  path:'privacy/', up:'../', robots:'noindex,follow',
  title:'Privacy Notice | ARTILIER',
  desc:'How ARTILIER handles enquiry details, business contact details, analytics and cookies on artilier.co.',
  lb:'Privacy', h1:'Privacy', h1it:'notice.',
  lead:`<p class="bd">This notice explains what information ARTILIER collects through artilier.co and in the course of its trade enquiries, why, how long it is kept and the choices you have. ARTILIER is a studio of Art Avenue Pvt. Ltd. (CIN U17299RJ2021PTC077415), India, which is responsible for this information. Write to <a href="mailto:studio@artilier.co">studio@artilier.co</a> about anything in this notice.</p>
    <p class="bd" style="margin-top:12px">Last updated: ${PRIVACY_PUBLISHED}.</p>`,
  body:`
${sec('Enquiries', 'What you', 'send us.', `<div class="prose">
    <p>When you use an enquiry form we receive what you enter — your name, studio or company, email address, where you are based, the type of project, construction, a description of the project, quantities, dimensions, target date and project location. With it we receive the page you sent it from, the page you first arrived on, the website that referred you, any campaign tags in the link you followed and, where relevant, the design or product page that led you to the form.</p>
    <p>The form is delivered to our studio inbox by Formspree, a form-handling service; we have switched off Formspree’s storage of submissions in its dashboard, so the email in our inbox is our record. If you email us directly or send drawings or artwork, they are held in our studio email, which runs on Google Workspace. If you message us on WhatsApp, the conversation is carried by WhatsApp (part of Meta) under its own terms, and we treat it like email: we use it only to reply to you and about the work you ask about.</p>
    <p>We use these details to reply to you, to discuss, quote for and carry out the work you ask about, and to keep a record of our business correspondence. We do not sell them and do not use them for advertising.</p>
  </div>`)}
${sec('Business contacts', 'Studios we', 'write to.', `<div class="prose">
    <p>We introduce our work to interior design and architecture studios. For that we keep business contact details that studios publish themselves — studio name, website, the names and roles of people listed on it, published business email addresses and the projects they show — together with a record of what we sent and any reply. We write only about trade work relevant to the studio. Every email says how to ask us not to write again; if you ask, we stop and keep only what we need to make sure we do not contact you again.</p>
  </div>`, { dark:true })}
${sec('Analytics and cookies', 'How the site', 'is measured.', `<div class="prose">
    <p><b>Hosting.</b> The site is served through Cloudflare, which processes technical information such as IP addresses to deliver pages and protect the site. <b>Cloudflare Web Analytics</b> counts page views without cookies and without identifying you. Fonts are served from artilier.co itself.</p>
    <p><b>Google Analytics 4</b> helps us see which pages are useful and which lead to enquiries. When it runs it sets two first-party cookies, <code>_ga</code> and <code>_ga_8TXE25YJ86</code>, which hold a random identifier and, according to Google, last up to two years. Google states that Google Analytics 4 does not log or store IP addresses. We do not use it for advertising: Google signals, advertising storage and ad personalisation are switched off, and the events we send never include your name, email, phone number or message. In our Google Analytics settings, event-level data is kept for 2 months and user-level data for 14 months.</p>
    <p><b>Your choice.</b> If you visit from the United Kingdom, the European Economic Area or Switzerland — or if we cannot tell where you are — Google Analytics does not load and no analytics cookie is set unless you choose <b>Allow analytics</b>. To decide this, the site asks Cloudflare which country your connection comes from; that answer is not stored. Elsewhere, Google Analytics loads by default. Wherever you are, you can allow or withdraw analytics at any time in <a href="#cookie-settings" data-consent-open>Cookie settings</a>; withdrawing stops Google Analytics on this site and removes its cookies from your browser.</p>
    <p><b>In your browser.</b> Your cookie choice is remembered in your browser's local storage (<code>artilier_consent</code>) until you change it or clear your browser data. For the length of a visit the site may keep the page you arrived on, the referring site and any campaign tags in session storage (<code>artilier_touch</code>), so that an enquiry you send tells us how you found us; in the UK, EEA and Switzerland this happens only after you allow analytics. Session storage is cleared when you close the tab.</p>
  </div>`)}
${sec('Retention', 'How long we', 'keep it.', `<div class="prose">
    <p>We keep enquiries, related correspondence and business-contact records for 24 months after our last meaningful interaction with you, and then delete them — unless we need to keep them longer because of a contract with you, a legal or accounting obligation, or a dispute, in which case we keep them only for as long as that requires. Where you have asked us not to contact you again, we keep the minimum needed to respect that request.</p>
  </div>`, { dark:true })}
${sec('Where it is processed', 'Your rights', 'and choices.', `<div class="prose">
    <p>We are based in India. Our service providers — Google, Formspree and Cloudflare, and WhatsApp if you message us there — may process information in other countries, including the United States.</p>
    <p>Depending on where you are, you may have the right to ask for a copy of the information we hold about you, to have it corrected or deleted, to object to or restrict its use, and to withdraw consent at any time without affecting what happened before. Write to <a href="mailto:studio@artilier.co">studio@artilier.co</a>; we aim to reply within one month. If you are in the UK or the European Economic Area, you can also complain to your data protection authority — in the UK, the Information Commissioner's Office.</p>
    <p>We will update this notice when our practices change and show the date of the latest version at the top.</p>
  </div>`)}
${ctaBlock('../', 'contact/', 'Contact the studio', [['about/','About the studio'],['trade/','Trade']])}`
});

/* ── /hospitality/ — Stage 5 Brief D + Stage 6 C-10 ────────────────── */
/* Rug copy unchanged except the specification section (approved compliance
   sentence). Embroidery lead times are product-labelled; no installation,
   headboard freight or certification statement is made. */
const hospitality = shell({
  path:'hospitality/', up:'../',
  title:'Hotel Headboards, Wall Panels & Rugs for FF&E | ARTILIER',
  desc:'Embroidered and leather headboards, wall panels in embroidery, hide or stone inlay, fabric, rugs and inlay furniture for hotels, made to the room schedule.',
  lb:'Hospitality & contract', h1:'Made to the schedule,<br>for ', h1it:'hospitality.',
  lead:`<p class="bd">For hotels, hospitality designers, architects and FF&amp;E teams: <a href="../embroidery/headboards/">embroidered headboards</a>, wall panels in <a href="../embroidery/">embroidery</a>, <a href="../leather/">hide</a> or <a href="../stone/">stone inlay</a>, furnishing fabric, rugs sized to each room, <a href="../inlay/">inlay furniture</a> and <a href="../wall-works/">wall works</a>, developed together in our New Delhi studio and made to the room schedule. One studio, one schedule, one point of contact.</p>
    <div class="wp-meta"><span><b>Made to the schedule</b></span><span>Embroidery · stone · leather · rugs · inlay</span><span>One point of contact</span></div>`,
  nodes:[ service('hospitality/', 'Custom rugs for hospitality projects', 'Custom rug development and manufacture for hotels and hospitality interiors',
    'Development, sampling, production, quality control and export coordination of custom hand-knotted, hand-tufted and flatweave rugs for hotels and hospitality interiors, made to each room’s dimensions and the designer’s scheme.',
    'Hospitality interior designers, architects and procurement teams'),
    { ...service('hospitality/', 'Embroidery for hospitality projects', 'Custom embroidered headboards, wall panels and furnishing fabric for hotels',
    'Embroidered headboards (complete, or panels for the client’s upholsterer), embroidered wall panels supplied for installation by the project’s appointed contractor, and embroidered furnishing fabric by the metre, developed to the hotel’s scheme.',
    'Hospitality interior designers, architects and procurement teams'), '@id':`${HOST}/hospitality/#service-embroidery` } ],
  body:`
${sec('Hospitality programmes', 'One scheme,', 'room by room.', `<div class="cols2">
    <div class="prose">
      <h3>Guestrooms</h3>
      <p>Headboards for each room type — <a href="../embroidery/headboards/">embroidered</a>, complete or as panels for your upholsterer, or <a href="../leather/">leather-clad</a> — with bedside or room-size rugs, embroidered fabric for cushions and curtains, and <a href="../inlay/">inlay</a> bedside tables or chests where the scheme calls for them. Quantities are taken from your room schedule.</p>
      <h3>Suites and villas</h3>
      <p>A feature wall in <a href="../embroidery/">hand embroidery</a> or <a href="../leather/">hide</a>, the headboard, a rug sized to the room, and a statement piece in <a href="../inlay/">mother-of-pearl or bone inlay</a> or <a href="../stone/">stone and shell inlay</a> — developed together so colour and motif carry across the room.</p>
      <h3>Public areas</h3>
      <p>Lobby, corridor and restaurant rugs, embroidered or hide wall panels, embroidered framed art and <a href="../wall-works/">wall works</a> for the walls — from a single piece to a full run.</p>
    </div>
    <div class="prose">
      <p>Each programme is built from what we already make, in the same studio, to one approved specification per item. You choose the parts the project needs; nothing has to be ordered as a set.</p>
      <p>Items are approved in sample before production — a strike-off for rugs and, where one is required, for embroidery; a sample for leather, inlay, stone and wall works — and checked against that approval before they leave. Lead times differ by discipline and are confirmed per product once the specification has been reviewed.</p>
    </div>
  </div>`, { intro:'Guestrooms, suites and public areas, coordinated from one studio. The disciplines below are the parts; the room schedule decides the mix.' })}
${sec('Embroidery and leather for the same rooms', 'Headboards, walls', 'and fabric.', `<div class="cols2">
    <div class="prose">
      <h3><a href="../embroidery/headboards/">Embroidered headboards</a></h3>
      <p>Complete upholstered headboards, or embroidered panels for your upholsterer. Repeat production for hotel room schedules; no fixed minimum. Production typically takes 3–4 months; more complex projects may require up to 6 months.</p>
      <h3><a href="../embroidery/">Embroidered wall panels</a></h3>
      <p>Bespoke panels for suites, corridors and public areas, from a single piece to a full wall, supplied for installation by your appointed contractor. No fixed minimum. Production typically takes 3–4 months; more complex projects may require up to 6 months.</p>
      <h3><a href="../embroidery/fabrics/">Embroidered fabric</a></h3>
      <p>Furnishing fabric by the metre for upholstery and curtains. Typical lead time 6–8 weeks; complex work up to 6 months.</p>
      <h3><a href="../leather/">Leather and hide</a></h3>
      <p>Hair-on cowhide wall panels, leather-clad panels, headboards and trims, cut and laid by hand to the drawing. Panels up to 54 in (approximately 137 cm) wide, or two widths stitched together; supplied for installation by your appointed contractor. Production typically takes 2–4 months; complex designs may take up to 6 months.</p>
    </div>
    <div class="gal"><figure class="full">${slotImg('e2', 'Embroidery — zardozi panel on the frame', '../', false, 'full')}<figcaption data-mf="e2"></figcaption></figure></div>
  </div>`, { dark:true, intro:'Developed together in one studio, so colour and motif carry across a room. Delivery dates are confirmed for each product only after the specification has been reviewed.' })}
${sec('Rugs for the same rooms', 'Custom rugs,', 'not stock.', `<div class="mats">
    <div>Hand-knotted <span>Finest definition</span></div>
    <div>Hand-tufted <span>Carving · shorter lead time</span></div>
    <div>Flatweave <span>Low profile · graphic</span></div>
    <div>Sized to each room <span>Made to order</span></div>
    <div>Custom colourways <span>Matched to the scheme</span></div>
    <div>Multi-rug schedules <span>One project, many rooms</span></div>
    <div>No minimum <span>Single pieces welcome</span></div>
    <div>Rug lead time <span>Usually 6–12 weeks from strike-off approval</span></div>
  </div>`, { intro:'Hotel rugs are made to order in the construction, material, colourway and dimensions the project needs. Collection designs can be adapted to a scheme, or a rug developed from the designer’s own artwork. See <a href="../bespoke/">bespoke development</a>.' })}
${sec('Wall works for the same rooms', 'Art for the', 'walls.', `<div class="prose">
      <p>Sculptural wall pieces and relief panels in ceramic, metal, plaster, carved and assembled wood, and natural fibre, made to the designer’s drawing. One design can be repeated across a room schedule, with sizes and quantities taken from your schedule. A sample is made for approval before production; production usually takes 4–12 weeks from sample approval, depending on the material. Pieces are supplied for installation by your appointed contractor. <a href="../wall-works/">Wall works</a>.</p>
    </div>`, { dark:true })}
${sec('How a hospitality project runs', 'From schedule', 'to dispatch.', `<div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Understand</span><span class="pd">The room schedule — rooms, quantities and sizes for each item — with drawings, scheme and application. We come back with our thoughts, questions and what still needs resolving.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Develop</span><span class="pd">Craft, materials, construction and colour worked through for each item. Where there is enough information, an initial cost range follows.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Sample</span><span class="pd">A sample of each item in the real material — an embroidered section, a piece of hide or inlay, a rug strike-off — approved in the hand before production. Plan it against any mock-up room date.</span></div>
    <div class="pstep"><span class="pn">04</span><span class="pt">Make</span><span class="pd">Each item made to size in the workshop suited to the craft, with progress photography at agreed points.</span></div>
    <div class="pstep"><span class="pn">05</span><span class="pt">Check</span><span class="pd">Quality control against the specification and approved sample — dimensions, colour, construction and finishing — reviewed before dispatch in New Delhi or at our own workshop in Jaipur, depending on the piece.</span></div>
    <div class="pstep"><span class="pn">06</span><span class="pt">Deliver</span><span class="pd">Each piece packed for the way it travels, panels crated and rugs rolled, with export documentation and freight coordinated through our logistics partners. Prices are usually quoted ex-studio (EXW) New Delhi or Jaipur, in USD or EUR, or FOB / CIF for sea freight and FCA / CIP for air.</span></div>
  </div>
  <p class="proc-note">Strike-offs for rugs and, where required, embroidery typically take 2–3 weeks. Delivery dates are confirmed only after the specification has been reviewed. Installation on site is by the project’s appointed contractor.</p>`)}
${sec('Specification and documentation', 'Agreed before', 'the order.', `<div class="prose">
    <p>Project-specific documentation and testing requirements can be discussed during specification. Any required standards and supporting evidence must be assessed and agreed before the order is accepted. We do not hold product certifications, and the ability to arrange testing for a project is not a guarantee of a result. Please include any fire, wear or cleaning requirements in the brief.</p>
    <p>We say plainly where a material or construction is unsuited to the traffic a room will take.</p>
  </div>`, { dark:true })}
${sec('For FF&E and procurement teams', 'What your team', 'receives.', `${list([
  '<b>A specification for each item</b> — construction, materials, dimensions and finish, agreed before the order and used for quality control',
  '<b>Samples approved in the hand</b> — a sample of each item in the real material, or a strike-off for rugs and embroidery where one is needed — planned against any mock-up room date',
  '<b>A project quotation</b> — per item and quantity, in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air',
  '<b>Paid samples and strike-offs</b> — always charged, covering artisan time, materials and courier, and credited toward production as agreed in the quote',
  '<b>Payment terms</b> — 50% advance on order confirmation and 50% before dispatch, on photo and QC approval. For large multi-room schedules, 50/20/30: 50% on order, 20% on first-article approval, 30% before dispatch',
  '<b>Lead times by product</b> — confirmed once the specification has been reviewed',
  '<b>Quality control</b> — each piece checked before dispatch in New Delhi or at our own workshop in Jaipur, depending on the piece, against the agreed specification and, where one was made, the approved sample or strike-off',
  '<b>Export documentation</b> — orders contracted, invoiced and exported by Art Avenue Pvt. Ltd., with export documentation for each consignment',
  '<b>A plain statement on standards</b> — we do not hold product certifications; any fire, wear or cleaning requirement is assessed and agreed before the order is accepted'
])}
  ${qa([
    ['Can you work from our FF&amp;E schedule or BOQ?', 'Yes. Send the schedule with rooms, quantities and sizes for each item, and we come back with questions, what still needs resolving and, where there is enough information, an initial cost range.'],
    ['Can samples be timed to a mock-up room?', 'Yes. Tell us the mock-up date in the brief. For rugs, and for embroidery where one is required, a strike-off typically takes 2–3 weeks once the design is approved.'],
    ['Do you install?', 'No. We make and supply. Installation on site is by the project’s appointed installer or contractor.']
  ])}`, { intro:'What an FF&amp;E consultant, purchasing agent or hotel design team gets from us, before and after the order.' })}
${sec('What to send', 'A useful', 'first brief.', list([
  '<b>Embroidery</b> — headboards, wall panels or fabric, with quantities by room type',
  '<b>Leather and hide</b> — wall panels, headboards or trims, with sizes and quantities by room type',
  '<b>Wall works</b> — wall art or relief panels, with sizes, material and quantities by room type',
  '<b>Inlay furniture</b> — bedside tables, chests or consoles in mother-of-pearl or bone inlay, with quantities by room type',
  '<b>Rug schedule</b> — room or area, quantity and size for each rug type',
  '<b>Design intent</b> — artwork, scheme, references, or the collection designs you are considering',
  '<b>Craft or construction preference</b> — or leave it to our recommendation',
  '<b>Specification requirements</b> — any performance, cleaning or documentation standards',
  '<b>Programme</b> — mock-up room date, target delivery date and project location'
]), { dark:true })}
${sec('Contracting', 'One supplier,', 'one point of contact.', `<div class="prose"><p>ARTILIER is the trade studio of Art Avenue Pvt. Ltd., our registered manufacturing and export company in India. Orders are contracted, invoiced and exported through that entity, with established export documentation, and you have one point of contact from brief to dispatch. Costing and lead times are given per project once the craft, materials, sizes and sampling are understood.</p></div>`)}
${ctaBlock('../', 'contact/?type=hospitality', 'Send a hospitality brief', [['projects/hotel-suite-germany/','Project: hotel suite, Germany'],['wall-panels/','Wall panels'],['headboards/','Headboards'],['embroidery/headboards/','Embroidered headboards'],['embroidery/','Embroidered wall panels'],['leather/','Leather and hide'],['embroidery/fabrics/','Embroidered fabric'],['wall-works/','Wall works'],['art-programmes/','Art programmes'],['inlay/','Inlay furniture'],['bespoke/','Bespoke rugs'],['materials/','Materials'],['process/','The process'],['trade/','Trade']])}`
});

/* ── market pages ──────────────────────────────────────────────────── */
const market = m => shell({
  path:`trade/${m.slug}/`, up:'../../', crumbName:m.crumb,
  title:m.title, desc:m.desc, lb:m.lb, h1:m.h1, h1it:m.h1it,
  lead:`<p class="bd">${m.lead}</p>
    <div class="wp-meta">${m.meta.map((x, i) => i ? `<span>${x}</span>` : `<span><b>${x}</b></span>`).join('')}</div>`,
  nodes:[ service(`trade/${m.slug}/`, m.serviceName, m.serviceType || 'Custom rug development and manufacture for design practices',
    m.serviceDesc, 'Interior designers, architects, hospitality designers and design practices', m.area) ],
  body: m.noExtras ? m.body : m.body.replace('\n<div class="backhome">', (EMB_LINK[m.slug] || '') + WW_LINK + '\n<div class="backhome">')
});
const UP2 = '../../';
const EMB_LINK = Object.fromEntries([['uae','UAE and Gulf'],['saudi-arabia','Saudi'],['uk','UK'],['us','US']].map(([sl, lab]) => [sl, `
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Also from the studio</span><h2 class="d2">Hand embroidery,<br>for the same <span class="it">rooms.</span></h2></div>
  <p class="bd">Wall panels, framed works, headboards, upholstery panels, cushions and drapery in zardozi, zari, aari, raffia and hand embroidery — developed alongside your rugs so colour and motif carry across. <a href="../../embroidery/${sl}/">Embroidery for ${lab} projects</a>.</p></div>
</section>
`]));
const WW_LINK = `
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Also from the studio</span><h2 class="d2">Wall works,<br>for the same <span class="it">rooms.</span></h2></div>
  <p class="bd">Sculptural wall pieces and relief panels in ceramic, metal, plaster, carved and assembled wood, and natural fibre — made to your drawing, sized to the room, and developed alongside your rugs and embroidery. <a href="../../wall-works/">Wall works</a>.</p></div>
</section>
`;
const marketLinks = self => [['trade/uae/','UAE'],['trade/saudi-arabia/','Saudi Arabia'],['trade/uk/','United Kingdom'],['trade/us/','United States'],['trade/europe/','Europe']].filter(([h]) => !h.includes(self));
/* UK–India CETA and Saudi import notes (verified 3 Dec 2026).
   UK: GOV.UK Appendix 2A-b lists chapters 41–43, 57, 58, 63, 68 and 94 in staging
   category A; Annex 2A defines A as duty eliminated on entry into force (15 Jul 2026).
   Claim routes per business.gov.uk "Tariffs and customs for imports from and exports to India".
   Saudi: SABER shipment certificate mandatory for every import since 1 Oct 2025 (GTAI);
   only importers with a Saudi commercial registration can use SABER (SGS); palletised
   containers at Saudi ports since 8 May 2025 and invoice / bill of lading / certificate of
   origin required (trade.gov Country Commercial Guide). */
const UK_SCHEDULE = 'https://assets.publishing.service.gov.uk/media/687f69a177a3acd9f4d0e1cc/uk_india_ceta_annex2a_b_schedules_tariff_commitments_of_united_kingdom.pdf';
const UK_TARIFF = 'https://www.trade-tariff.service.gov.uk/find_commodity';
const ukDuty = (chapters, note) => ['Is there UK import duty on pieces made in India?', `Under the UK–India Comprehensive Economic and Trade Agreement, in force since 15 July 2026, UK customs duty on ${chapters} originating in India was eliminated on entry into force (<a href="${UK_SCHEDULE}" target="_blank" rel="noopener">UK tariff schedule, GOV.UK</a>). The zero rate applies only to goods that meet the agreement’s rules of origin, claimed by the importer with a certificate of origin, an origin declaration or importer’s knowledge. ${note}Import VAT is not affected. Confirm the commodity code on the <a href="${UK_TARIFF}" target="_blank" rel="noopener">UK Integrated Online Tariff</a> or with your customs broker.`];
const saImport = ['How does importing into Saudi Arabia work?', 'Goods are shipped to the importer you or your client appoint in the Kingdom. Saudi customs requires a SABER shipment certificate for every consignment, and only a company with a Saudi commercial registration can apply for it, so the importer of record holds the SABER filing. Each consignment leaves with our export documentation — commercial invoice, packing list, bill of lading or airway bill, and certificate of origin — for the importer’s SABER and customs filings. Containerised shipments to Saudi ports must be palletised.'];
const common = {
  samples: ['Can we approve samples before production?', 'Yes. Yarn samples, colour trials and a woven strike-off are approved in the hand before the full rug is set on the loom; the strike-off takes 2–3 weeks once the design is approved.'],
  adapt: ['Can a collection design be adapted?', `Yes. Every design in <a href="${UP2}collection/designs/">the collection</a> can be re-scaled, re-proportioned and re-coloured to your scheme, and made to the size the room needs within what the design and construction allow.`],
  contract: ['Who do we contract with?', 'Art Avenue Pvt. Ltd., our registered manufacturing and export company in India. ARTILIER is its trade studio; orders are contracted, invoiced and exported through that entity.'],
  pricing: ['How are prices quoted, and on what terms?', 'Prices are quoted in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Payment terms are set out in the quote, and rugs are usually shipped rolled.'],
  time: ['What are the lead times, and is there a minimum?', 'Lead times usually run 6–12 weeks from strike-off approval and can extend to six months in some cases. There is no minimum order — a single rug is welcome. Costing follows once construction, materials, dimensions and sampling are understood.']
};

/* Gulf sections shared by the UAE and Saudi pages (published facts only: no costs, duties or delivery promises). */
const majlisSec = (dark) => sec('Majlis rugs', 'Made to the room,', 'not to a size.', `<div class="cols2">
    <div class="prose">
      <p>A majlis is planned around its seating, so a rug that fits it is drawn from the floor plan rather than chosen from standard sizes. We work from your plan and furniture layout: the rug’s outline, borders and pattern scale are set to the room, then approved in sample before production.</p>
      <p>Majlis rooms take heavy use when guests gather. We recommend the construction, yarn and pile from the traffic the room will take, and say plainly where a material is unsuited to it.</p>
    </div>
    <div class="prose">
      <h3>What to send for a majlis</h3>
      <p>The floor plan with the seating layout, the room’s dimensions, the scheme or artwork, and whether the room is for family or formal guests. Any size limit for the chosen construction is confirmed before sampling.</p>
      <p>Designs to start from: <a href="${UP2}collection/vartul/">Vartul</a>, <a href="${UP2}collection/kalp/">Kalp</a> and <a href="${UP2}collection/reth/">Reth</a>, re-scaled and re-coloured to the scheme — or a rug developed from <a href="${UP2}bespoke/">your own artwork</a>.</p>
    </div>
  </div>`, { dark });
const gulfTermsPara = '<p>On Gulf specifications “tailor-made carpet”, “bespoke carpet”, “made-to-measure rug” and “bespoke rug” often describe the same thing: a hand-made piece made to a room’s size and layout. Our work is hand-made rugs in three constructions — <a href="'+UP2+'collection/hand-knotted/">hand-knotted</a>, <a href="'+UP2+'collection/hand-tufted/">hand-tufted</a> and <a href="'+UP2+'collection/flatweave/">flatweave</a> — and we recommend the construction from the artwork, the detail it carries and the traffic the room will take. If a specification calls for wall-to-wall carpet, say so in the brief and we will confirm whether it suits our constructions.</p>';
const shipSec = (dark) => sec('Production and shipping', 'From New Delhi', 'to site.', `<div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Strike-off</span><span class="pd">2–3 weeks once the design is approved.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Production</span><span class="pd">Usually 6–12 weeks from strike-off approval, up to six months in some cases. A delivery date is confirmed once the specification has been reviewed.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Quality check</span><span class="pd">Every finished rug is checked against its approved strike-off in New Delhi before dispatch.</span></div>
    <div class="pstep"><span class="pn">04</span><span class="pt">Dispatch</span><span class="pd">Usually shipped rolled and wrapped, with export documentation and freight coordinated through our logistics partners.</span></div>
  </div>
  <p class="proc-note">Prices are quoted in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Duties and import requirements depend on the project’s importer of record and are confirmed for each project. Installation on site is by the project’s appointed contractor.</p>`, { dark });
const studioSec = (dark) => sec('Working with your studio', 'Your design,', 'our making.', `<div class="prose">
    <p>We work trade only, with interior designers, architects and hospitality teams, from a single rug to a multi-room schedule. A rug can start from a design in <a href="${UP2}collection/designs/">the collection</a>, re-scaled and re-coloured to your scheme, from your own artwork, or as a <a href="${UP2}collaborations/">co-authored design</a> credited to your studio. How <a href="${UP2}bespoke/">bespoke and made-to-measure rugs</a> are developed, sampled and sized is set out on one page.</p>
    <p>Orders are contracted, invoiced and exported through Art Avenue Pvt. Ltd., our registered manufacturing and export company in India, so you have one point of contact from brief to dispatch.</p>
  </div>`, { dark });

const uae = market({
  slug:'uae', crumb:'UAE',
  title:'Bespoke Rugs & Tailor-Made Carpets, Dubai & UAE | ARTILIER',
  desc:'Bespoke rugs and tailor-made carpets for villas, majlis and hospitality in Dubai and Abu Dhabi, developed from your scheme and made to size. Trade only.',
  lb:'Trade · United Arab Emirates', h1:'Bespoke rugs for<br>', h1it:'Dubai and Abu Dhabi.',
  lead:'For interior designers, architects and hospitality teams in Dubai and Abu Dhabi: rugs developed from your scheme or artwork in our New Delhi studio, approved in sample, and made to the dimensions of each room.',
  meta:['UAE projects','Made to size','Sampled for approval'],
  serviceName:'Bespoke rugs for UAE design projects', area:[country('United Arab Emirates','AE')],
  serviceDesc:'Custom hand-knotted, hand-tufted and flatweave rugs for residential and hospitality projects in Dubai, Abu Dhabi and the wider UAE, developed and sampled in New Delhi and made to each room’s dimensions.',
  body:`
${sec('Rugs or carpets', 'Brief us in the word', 'your drawings use.', `<div class="prose">
    ${gulfTermsPara}
  </div>`)}
${sec('Typical briefs', 'Large rooms,', 'exact sizes.', list([
  '<b>Villas and private residences</b> — living and reception rooms, majlis, bedrooms and dining rooms, each rug made to the room rather than to a standard size',
  '<b>Penthouses and apartments</b> — rugs proportioned to furniture layouts and open-plan zones',
  '<b>Boutique hospitality</b> — suites, lobbies and restaurants, often as a schedule of several rug types. See <a href="'+UP2+'hospitality/">hospitality</a>',
  '<b>Hotel headboards and wall panels</b> — embroidered, leather and hair-on hide headboards for Dubai and Abu Dhabi guest rooms, and wall panels for suites and lobbies. See <a href="'+UP2+'headboards/uae-gulf/">headboards for UAE and Gulf hotels</a> and <a href="'+UP2+'wall-panels/">wall panels</a>',
  '<b>Rugs from your own artwork</b> — a painting, pattern or CAD file developed into a finished rug. See <a href="'+UP2+'bespoke/">bespoke development</a>'
]), { dark:true })}
${majlisSec(false)}
${studioSec(true)}
${shipSec(false)}
${sec('Working together', 'An hour and a half', 'apart.', `<div class="prose">
    <p>New Delhi (IST, UTC+5:30) is one hour thirty minutes ahead of the UAE (GST, UTC+4), and the UAE working week largely runs Monday to Friday — so most of a Dubai or Abu Dhabi working day overlaps with ours. Briefs, drawings and approvals move by email, and for a quick question you can also <a href="https://wa.me/919828030095" target="_blank" rel="noopener">WhatsApp the studio</a>; samples and strike-offs are approved in the hand before production.</p>
  </div>`, { dark:true })}
${sec('What to send', 'A useful', 'UAE brief.', list([
  '<b>Rug schedule</b> — room, quantity and size, in metres or centimetres',
  '<b>Design intent</b> — artwork, scheme or the collection designs you are considering',
  '<b>Application</b> — where each rug sits (majlis, bedroom, lobby…) so material and construction suit the traffic',
  '<b>Delivery</b> — emirate and city, the site contact or fit-out contractor, and the target handover date'
]))}
${sec('Questions', 'From UAE', 'practices.', qa([
  common.samples,
  common.time,
  common.pricing,
  ['Can you make a rug for a majlis or a very large room?', 'Every rug is made to order, so the size follows the room rather than a standard size. Send the floor plan: proportions are resolved with you before sampling, and any size limit for the chosen construction is confirmed at that stage.'],
  ['Carpet or rug — does the wording matter?', 'No. Brief us in the term your drawings use — tailor-made carpet, bespoke rug or made-to-measure rug; we confirm the construction, size and finish in the specification.']]), { dark:true })}
${ctaBlock(UP2, 'contact/?type=residential', 'Discuss a UAE project', [...marketLinks('uae'), ['hospitality/','Hospitality'], ['guides/briefing-a-bespoke-rug/','Briefing guide']])}`
});

const ksa = market({
  slug:'saudi-arabia', crumb:'Saudi Arabia',
  title:'Custom Rugs & Carpets in Riyadh and Saudi Arabia | ARTILIER',
  desc:'Custom rugs and carpets for Riyadh, Jeddah and AlUla: majlis, villas and hotels. Hand-knotted, tufted or flatweave, sampled and made to size. Trade only.',
  lb:'Trade · Saudi Arabia', h1:'Custom rugs for<br>', h1it:'Riyadh, Jeddah and AlUla.',
  lead:'For interior designers, architects and hospitality teams working in Riyadh and across Saudi Arabia: custom rugs and tailor-made carpets developed from your scheme or artwork in our New Delhi studio, approved in sample, and made to the dimensions of each room.',
  meta:['Riyadh · Jeddah · AlUla','Residential & hospitality','Sampled for approval'],
  serviceName:'Custom rugs for Saudi Arabia design projects', area:[country('Saudi Arabia','SA')],
  serviceDesc:'Custom hand-knotted, hand-tufted and flatweave rugs for residential and hospitality projects in Riyadh, Jeddah, AlUla and across Saudi Arabia, developed and sampled in New Delhi and made to each room’s dimensions.',
  body:`
${sec('Project types', 'Residences,', 'hospitality, destinations.', list([
  '<b>Riyadh and Jeddah residences</b> — villas, palaces and apartments, with rugs made to each room rather than to standard sizes',
  '<b>Hospitality</b> — hotels and resorts, including destination projects such as AlUla, usually briefed as a schedule of rug types across many rooms. See <a href="'+UP2+'hospitality/">hospitality</a>',
  '<b>Rugs from your own artwork</b> — a pattern, painting or CAD file developed into a finished rug. See <a href="'+UP2+'bespoke/">bespoke development</a>'
]))}
<section class="sec gal-sec"><div class="gal">${[['w3','Knotting row by row'],['w13','A rug on the loom'],['w20','Tufting a design'],['w8','Finishing a large rug']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, UP2, false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div></section>
${sec('Planning', 'Long programmes,', 'early schedules.', `<div class="prose">
    <p>Larger Saudi projects often run on long programmes with several rug types per building. Send the full rug schedule as early as you can: sampling can then be planned against the programme — including any mock-up room — and each rug type approved in the hand before production begins.</p>
    ${gulfTermsPara}
  </div>`, { dark:true })}
${majlisSec(false)}
${studioSec(true)}
${shipSec(false)}
${sec('Working together', 'Two and a half', 'hours apart.', `<div class="prose">
    <p>Saudi Arabia (AST, UTC+3) is two hours thirty minutes behind New Delhi (IST, UTC+5:30), and the Saudi working week runs Sunday to Thursday. Briefs, drawings and approvals move by email, and for a quick question you can also <a href="https://wa.me/919828030095" target="_blank" rel="noopener">WhatsApp the studio</a>; samples and strike-offs are approved in the hand before production.</p>
  </div>`, { dark:true })}
${sec('What to send', 'A useful', 'Saudi brief.', list([
  '<b>Rug schedule</b> — by building or phase: room, quantity and size in metres or centimetres',
  '<b>Design intent</b> — artwork, scheme or collection designs under consideration',
  '<b>Specification requirements</b> — any performance, cleaning or documentation standards the project sets',
  '<b>Programme</b> — mock-up date, delivery city and target handover'
]))}
${sec('Questions', 'From Saudi', 'practices.', qa([
  ['Can sampling be planned around a mock-up room?', 'Yes. Give us the mock-up date and the rug types it needs; yarn samples, colour trials and strike-offs are scheduled back from it and approved in the hand.'],
  ['Can one supplier cover several rug types?', 'Yes. Hand-knotted, hand-tufted and flatweave rugs can sit in one schedule, developed by ARTILIER and contracted, invoiced and exported through one entity, Art Avenue Pvt. Ltd.'],
  ['Can you make a rug for a majlis in Riyadh?', 'Yes. Send the floor plan with the seating layout: the rug is drawn to the room, approved in sample, and made to size. Any size limit for the chosen construction is confirmed before sampling.'],
  common.time,
  saImport,
  common.pricing]), { dark:true })}
${ctaBlock(UP2, 'contact/?type=hospitality', 'Discuss a Saudi project', [...marketLinks('saudi-arabia'), ['hospitality/','Hospitality'], ['guides/briefing-a-bespoke-rug/','Briefing guide']])}`
});

const uk = market({
  slug:'uk', crumb:'United Kingdom',
  title:'Bespoke Rugs & Carpets Made to Measure, UK Trade | ARTILIER',
  desc:'Bespoke and made-to-measure rugs and carpets for UK interior designers: hand-knotted, hand-tufted and flatweave, developed from your artwork. Trade only.',
  lb:'Trade · United Kingdom', h1:'Bespoke rugs<br>for ', h1it:'London practices.',
  lead:'For interior designers and architects in London and across the UK: bespoke rugs developed from your artwork or scheme in our New Delhi studio, proved in a strike-off, and made to the size each room needs — to the trade only. For <a href="../../embroidery/uk/">embroidered wall panels and headboard panels for UK projects</a>, see the embroidery page.',
  meta:['To the trade','Made to size','Strike-off approved'],
  serviceName:'Bespoke rugs for UK interior designers', area:[country('United Kingdom','GB')],
  serviceDesc:'Bespoke hand-knotted, hand-tufted and flatweave rugs for interior designers and architects in London and the UK, developed from the designer’s artwork or scheme and made to order and sized to each project.',
  body:`
${sec('Bespoke, to the trade', 'Your drawing,', 'developed properly.', `<div class="prose">
    <p>We work only with practices — no showroom retail, no consumer pricing. Send a painting, drawing, CAD file or colour scheme; we develop construction, yarn, colour separation and scale with you, then prove it in a woven strike-off before the rug is set on the loom. Collection designs can equally be re-coloured and re-scaled to your scheme.</p>
    <p>On UK specifications “bespoke carpet”, “made-to-measure rug” and “tailor-made carpet” often describe the same thing: a hand-made piece made to a room’s size and layout. Our work is hand-made rugs in three constructions — <a href="${UP2}collection/hand-knotted/">hand-knotted</a>, <a href="${UP2}collection/hand-tufted/">hand-tufted</a> and <a href="${UP2}collection/flatweave/">flatweave</a> — made to measure from your drawing or floor plan.</p>
  </div>`)}
${sec('Typical briefs', 'Townhouses to', 'boutique hotels.', list([
  '<b>Residential</b> — townhouses, country houses and apartments, with rugs sized to the room and the furniture plan',
  '<b>Rugs from artwork</b> — artist or designer collaborations credited to both names. See <a href="'+UP2+'collaborations/">collaborations</a>',
  '<b>Boutique hospitality</b> — suites, public areas and private dining, briefed as a rug schedule. See <a href="'+UP2+'hospitality/">hospitality</a>'
]), { dark:true })}
${sec('Working together', 'Four and a half', 'hours ahead.', `<div class="prose">
    <p>New Delhi is four hours thirty minutes ahead of London in summer (BST) and five hours thirty minutes in winter (GMT), so a London morning overlaps our afternoon. Briefs and approvals move by email; samples and strike-offs are approved in the hand.</p>
  </div>`)}
${sec('What to send', 'A useful', 'UK brief.', list([
  '<b>Artwork or scheme</b> — any medium, vector or scan',
  '<b>Sizes</b> — in metres, centimetres or feet and inches, or a floor plan',
  '<b>Construction</b> — a preference, or leave it to our recommendation',
  '<b>Programme</b> — target date on site and delivery address'
]), { dark:true })}
${sec('Questions', 'From UK', 'practices.', qa([
  ['Can the rug be credited to the artist or designer?', `Yes. Rugs developed from a designer's or artist's own work can be credited to both names — see <a href="${UP2}collaborations/">collaborations</a>.`],
  common.adapt,
  common.samples,
  common.time,
  ukDuty('carpets and rugs (chapter 57)', ''),
  common.pricing]))}
${ctaBlock(UP2, 'contact/?type=bespoke', 'Discuss a UK project', [...marketLinks('uk'), ['bespoke/','Bespoke development'], ['guides/briefing-a-bespoke-rug/','Briefing guide']])}`
});

const US_DEMIN = 'https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other';
const us = market({
  slug:'us', crumb:'United States', noExtras:true,
  title:'Bespoke Interior Surfaces for US Designers | ARTILIER',
  desc:'Embroidered wall panels, headboards, relief paper, leather cladding and custom rugs for designers in New York, Los Angeles, Texas and Miami. Trade only.',
  lb:'Trade · United States', h1:'Bespoke interior surfaces<br>', h1it:'for the United States.',
  lead:'For interior designers and architects in New York, Los Angeles and across California, Texas and Miami: hand-embroidered wall panels, headboards, sculpted bas-relief paper and leather cladding, with custom rugs from the same studio. Each piece is developed from your drawing in our New Delhi studio and approved in a sample before it is made.',
  meta:['To the trade','Quoted in USD','Sample approved first'],
  serviceName:'Bespoke interior surfaces for US interior designers', serviceType:'Bespoke interior surfaces for design practices', area:[country('United States','US')],
  serviceDesc:'Hand-embroidered wall panels, headboards, sculpted bas-relief paper, leather and hide cladding, and custom hand-knotted, hand-tufted and flatweave rugs for interior designers and architects in New York, California, Texas and Florida, developed from the designer’s drawing and made to order.',
  body:`
${sec('What we make', 'Walls and beds first,', 'then the floor.', list([
  '<b><a href="'+UP2+'embroidery/us/">Hand-embroidered wall panels</a></b> — zardozi, zari, aari, raffia and hand embroidery on a ground chosen for the weight of the work, padded, backed and stretched for the wall',
  '<b><a href="'+UP2+'headboards/">Headboards</a></b> — embroidered, or wrapped in leather or hair-on hide, made to the bed and the wall behind it',
  '<b><a href="'+UP2+'art-programmes/">Sculpted bas-relief paper</a></b> — embossed and relief paper, shaped by hand, for wall panels and framed work',
  '<b><a href="'+UP2+'leather/">Leather and hide cladding</a></b> — hair-on cowhide cut and pieced, and leather layered, stitched or studded, for walls, doors and joinery',
  '<b><a href="'+UP2+'collection/">Rugs</a></b> — hand-knotted, hand-tufted and flatweave, from the collection or your artwork, sized in feet and inches or metres'
]))}
${sec('New York', 'Manhattan', 'and the Hamptons.', `<div class="prose">
    <p>Apartments and townhouses where a panel or a headboard has to sit exactly within the joinery, and Hamptons houses briefed against the date the house opens for the season. Tell us the date the work must be on site; sampling and making are planned back from it.</p>
  </div>`, { dark:true })}
${sec('California', 'Los Angeles', 'and the coast.', `<div class="prose">
    <p>Residences and hospitality projects where one wall or one bed carries the room. Send elevations with the light the wall gets: thread, ground and finish are chosen for how the piece will read in it.</p>
  </div>`)}
${sec('Texas', 'Dallas, Houston', 'and Austin.', `<div class="prose">
    <p>Large rooms where standard sizes rarely fit. Every piece is made to order, so the size follows the room. For panels that run wider than one frame, we work out with you where the joins fall before anything is sampled.</p>
  </div>`, { dark:true })}
${sec('Miami', 'Miami and', 'South Florida.', `<div class="prose">
    <p>Coastal residences and hotels. Tell us the conditions the piece will live in, such as humidity, sun and air-conditioning, so the ground fabric, backing and hide are chosen for them.</p>
  </div>`)}
${sec('Terms and shipping', 'Quoted in USD,', 'shipped from India.', `<div class="prose">
    <p>Quotes are in USD, usually ex-studio (EXW) New Delhi or Jaipur, or free on board (FOB) or cost, insurance and freight (CIF) for sea, and free carrier (FCA) or carriage and insurance paid (CIP) for air. Art Avenue Pvt. Ltd. contracts, invoices and exports the work. US customs duties, taxes and customs brokerage are paid by the buyer as importer of record.</p>
    <p>Samples are paid, and the quoted sample fee includes courier. Since US Customs suspended the de minimis exemption for all shipments (<a href="${US_DEMIN}" target="_blank" rel="noopener">Federal Register, 24 June 2026</a>), even a small sample parcel is entered through customs and may carry duty, which is paid by the receiver.</p>
    <p>Where a US specification calls for surface-burning results under ASTM E84, such as Class A, testing can be arranged for the project on request through an independent laboratory, with the cost and the result to be agreed before the order. We do not hold product certifications, and arranging a test is not a guarantee of a result.</p>
  </div>`, { dark:true })}
${sec('Working together', 'Briefed by email,', 'approved in hand.', `<div class="prose">
    <p>New Delhi is nine hours thirty minutes ahead of New York and Miami during daylight saving time (ten hours thirty in winter), ten hours thirty ahead of Texas and twelve hours thirty ahead of Los Angeles. A brief sent at the end of your day reaches us at the start of ours. Send sizes in feet and inches or metres, whichever your drawings use. Samples are approved in the hand before anything is made.</p>
  </div>`)}
${sec('Questions', 'From US', 'practices.', qa([
  ['Do you work with private clients?', 'Not directly. ARTILIER works trade only — with interior designers, architects, design practices and galleries, and with collectors through the galleries that represent them.'],
  ['How long does a piece take?', 'It depends on the piece and the sampling. Embroidered and leather pieces often take 6–8 weeks once the sample is approved, and rugs often 6–12 weeks from strike-off approval; larger schedules can run longer. Tell us the date the work must be on site and we plan back from it.'],
  ['Who pays US import duty?', 'The buyer, as importer of record. Our quotes are EXW, FOB, CIF, FCA or CIP, in USD, and your customs broker confirms the duty for each piece’s commodity code.'],
  common.contract,
  common.pricing]), { dark:true })}
${ctaBlock(UP2, 'contact/?type=residential', 'Discuss a US project', [['embroidery/us/','Embroidery for US projects'], ['wall-panels/','Wall panels'], ['headboards/','Headboards'], ['leather/','Leather and hide'], ...marketLinks('us')])}`
});

/* ── /fr/ — French trade page ──────────────────────────────────────── */
const fr = shell({
  path:'fr/', up:'../', lang:'fr', locale:'fr_FR', crumbName:'Français',
  title:'Tapis sur mesure pour architectes d’intérieur | ARTILIER',
  desc:'Tapis noués main, tuftés main et tissés à plat, réalisés sur mesure d’après vos dessins pour architectes d’intérieur. Studio à New Delhi, professionnels.',
  lb:'Tapis sur mesure · Réservé aux professionnels', h1:'Votre dessin.<br>Notre ', h1it:'savoir-faire.',
  lead:`<p class="bd">ARTILIER est un studio de création de tapis basé à New Delhi, qui travaille exclusivement avec les architectes d’intérieur, les architectes et les agences de design. Chaque tapis est réalisé sur mesure — technique, matière, coloris et dimensions — d’après une pièce de notre collection ou d’après votre propre dessin.</p>
    <div class="wp-meta"><span><b>Professionnels uniquement</b></span><span>Dimensions sur mesure</span><span>Coloris sur mesure</span></div>`,
  nodes:[ service('fr/', 'Tapis sur mesure pour architectes d’intérieur', 'Conception et fabrication de tapis sur mesure',
    'Développement de tapis noués main, tuftés main et tissés à plat d’après le dessin, l’œuvre ou la palette de l’architecte d’intérieur, avec échantillonnage avant production.',
    'Architectes d’intérieur, architectes et agences de design') ],
  body:`
${sec('Le tapis sur mesure', 'Un tapis de décoration,', 'pas un tapis de sol standard.', `<div class="prose">
    <p>Nous concevons des tapis d’intérieur haut de gamme pour des projets résidentiels et d’hôtellerie : pièces uniques réalisées aux dimensions exactes de la pièce, d’après un tableau, un dessin, un fichier CAO ou une palette de couleurs. Ce sont des pièces de décoration intérieure, conçues pour une pièce précise — ni tapis d’entrée, ni tapis de sol standard.</p>
  </div>`)}
${sec('Ce que vous pouvez nous envoyer', 'Là où en est', 'votre projet.', list([
  '<b>Une œuvre ou un tableau</b> — quel que soit le support',
  '<b>Un dessin ou un fichier CAO</b> — vectoriel ou numérisé',
  '<b>Une image de référence</b> — comme point de départ',
  '<b>Une palette de couleurs</b> — reproduite à la main',
  '<b>Un plan</b> — pour définir les dimensions'
]) + `<p class="bd" style="margin-top:22px">S’il manque des informations, nous vous indiquons ce qui doit être précisé avant de pouvoir chiffrer correctement le projet.</p>`, { dark:true })}
${sec('Trois techniques', 'Noué main, tufté main ou tissé à plat :', 'quelle technique pour votre projet ?', `<div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Noué main</span><span class="pd">Nœud par nœud sur le métier : la définition la plus fine, celle qui restitue le mieux une œuvre picturale — et le délai le plus long. <a href="../collection/hand-knotted/">Voir les modèles</a></span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Tufté main</span><span class="pd">Sculpture, hauteurs de velours multiples, surfaces bouclées et coupées, pour un délai plus court que le noué main. <a href="../collection/hand-tufted/">Voir les modèles</a></span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Tissé à plat</span><span class="pd">Bas, graphique, plus léger : pour le travail géométrique, la superposition et les pièces où un velours serait trop haut. <a href="../collection/flatweave/">Voir les modèles</a></span></div>
  </div>
  <p class="bd" style="margin-top:22px">Nous recommandons la technique selon le dessin, le niveau de détail, le passage que recevra la pièce et le budget — et nous la validons par un échantillon avant production.</p>`)}
${sec('Matières', 'Le choix de la matière', 'fait partie du dessin.', `<div class="mats">
    <div>Laine de Nouvelle-Zélande <span>Velours · résistante</span></div>
    <div>Laine filée main <span>Velours · caractère</span></div>
    <div>Laine et soie <span>Velours · reflets</span></div>
    <div>Soie de bambou <span>Velours · brillance</span></div>
    <div>Coton <span>Chaîne · tissé à plat</span></div>
    <div>Ortie de l’Himalaya (allo) / chanvre <span>Texture · naturelle</span></div>
    <div>Jute <span>Tissé à plat · naturel</span></div>
    <div>Mélanges développés <span>Selon le dessin</span></div>
  </div>
  <p class="proc-note" style="color:rgba(247,243,235,.62)">Fil, filature et bain de teinture sont validés en main, d’après votre palette, avant la mise sur métier.</p>`, { dark:true })}
${sec('Le processus', 'Six étapes,', 'des validations à chaque étape.', `<div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Comprendre</span><span class="pd">Dessin, dimensions, palette et usage — puis nos remarques, nos questions et ce qui reste à préciser.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Développer</span><span class="pd">Technique, fil, densité de nœuds, hauteur de velours, séparation des couleurs et échelle. Une première fourchette de prix dès que les informations le permettent.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Échantillonner</span><span class="pd">Échantillons de fil, essais de couleur et échantillon tissé, validés en main avant la mise sur métier.</span></div>
    <div class="pstep"><span class="pn">04</span><span class="pt">Réaliser</span><span class="pd">Tissage, tuftage ou tissage à plat à vos dimensions, avec des photos d’avancement aux étapes convenues.</span></div>
    <div class="pstep"><span class="pn">05</span><span class="pt">Contrôler</span><span class="pd">Contrôle qualité à New Delhi, d’après la spécification et l’échantillon validé : dimensions, velours, couleur, finitions.</span></div>
    <div class="pstep"><span class="pn">06</span><span class="pt">Livrer</span><span class="pd">Emballage, documents d’exportation et fret coordonnés avec nos partenaires logistiques.</span></div>
  </div>`)}
${sec('Délais et conditions', 'Échantillon, délais,', 'devis.', `<div class="mats">
    <div>Minimum de commande <span>Aucun — une pièce unique est la bienvenue</span></div>
    <div>Échantillon tissé (strike-off) <span>2 à 3 semaines après validation du dessin</span></div>
    <div>Coût de l’échantillon <span>Déduit de la commande</span></div>
    <div>Délai de fabrication <span>En général 6 à 12 semaines après validation de l’échantillon</span></div>
    <div>Devis <span>En USD ou en EUR, en général départ usine (EXW)</span></div>
    <div>Expédition <span>départ usine, ou FOB / CIF par mer et FCA / CIP par air · tapis expédiés roulés</span></div>
  </div>
  <p class="proc-note" style="color:rgba(247,243,235,.62)">Le délai peut aller jusqu’à six mois selon la pièce : le noué main est la technique la plus longue, le tufté main est plus rapide. La taille de l’échantillon dépend du dessin. Les conditions de paiement figurent dans le devis, et le chiffrage se précise à mesure que la technique, les matières, les dimensions et l’échantillonnage sont définis.</p>`, { dark:true })}
${sec('Aussi au studio', 'Œuvres murales,', 'pour les mêmes pièces.', `<div class="prose">
    <p>Pièces murales sculpturales et panneaux en relief en céramique, métal, plâtre, bois sculpté ou assemblé et fibres naturelles, réalisés d’après votre dessin et aux dimensions de la pièce. Un échantillon est soumis à votre approbation avant la production ; la fabrication prend en général 6 à 12 semaines après cette approbation. La pose est assurée par l’installateur ou l’entreprise que vous désignez. <a href="../wall-works/" hreflang="en">Œuvres murales (en anglais)</a></p>
  </div>`)}
${sec('Contractualisation', 'Devis, contrat', 'et export.', `<div class="prose">
    <p>ARTILIER est le studio professionnel d’Art Avenue Pvt. Ltd., notre société de fabrication et d’export immatriculée en Inde. Les commandes sont passées, facturées et exportées par cette entité : un seul fournisseur, un seul interlocuteur, du premier dessin à l’expédition.</p>
    <p>Pour démarrer, écrivez-nous à <a href="mailto:studio@artilier.co">studio@artilier.co</a> en joignant vos dessins, les dimensions et le calendrier du projet, ou utilisez notre <a href="../contact/" hreflang="en">formulaire de contact</a> (en anglais).</p>
  </div>`)}
<div class="backhome">
  <a href="mailto:studio@artilier.co" class="cta">Démarrer un projet <span>→</span></a>
  <div class="backhome-l"><a href="../collection/designs/">La collection</a><a href="../bespoke/" hreflang="en">Bespoke (en anglais)</a><a href="../hospitality/" hreflang="en">Hôtellerie (en anglais)</a></div>
</div>`
});

/* ── /guides/briefing-a-bespoke-rug/ — specifier guide ─────────────────
 * Every statement restates how the studio already describes its process on
 * /bespoke/, /process/, /materials/ and the market pages, or owner-confirmed
 * working terms (10 Oct 2026). No file formats, knot counts, pile heights,
 * size limits, test results or prices are asserted. */
const G = 'guides/briefing-a-bespoke-rug/';
const UPG = '../../';
const guide = shell({
  path:G, up:UPG, crumbName:'Briefing a bespoke rug', pageType:'WebPage',
  title:'How to Commission a Bespoke Rug: Files & Sampling | ARTILIER',
  desc:'Commissioning a bespoke rug? What to send (artwork, CAD, sizes), how construction and yarn are chosen, how the woven strike-off works, and timing.',
  lb:'Guide · For designers and architects', h1:'How to brief<br>', h1it:'a bespoke rug.',
  lead:`<p class="bd">What to send, what gets decided and in what order, and how long the studio’s own stages take — written from the way our New Delhi studio runs commissions for interior designers, architects and hospitality teams. Use it as a checklist before you write to any rug maker, including us.</p>
    <div class="wp-meta"><span><b>Specifier guide</b></span><span>Files · sizes · sampling · timing</span></div>`,
  nodes:[{ '@type':'Article','@id':`${HOST}/${G}#article`,'headline':'How to brief a bespoke rug','inLanguage':'en',
    'description':'What to send for a bespoke rug, how construction and yarn are chosen, how the woven strike-off works, and how to plan the timing.',
    'author':{'@id':`${HOST}/#organization`},'publisher':{'@id':`${HOST}/#organization`},
    'mainEntityOfPage':{'@id':`${HOST}/${G}#webpage`},'datePublished':'2026-10-10','dateModified':'2026-10-10',
    'audience':{'@type':'Audience','audienceType':'Interior designers, architects and hospitality designers'} }],
  body:`
${sec('Before you write', 'Four things', 'decide a rug.', `<div class="prose">
    <p>Every bespoke rug comes down to four decisions: the <b>design</b> (what it shows and how much detail it carries), the <b>size and shape</b> (what the room and the furniture plan need), the <b>application</b> (how much traffic the room takes, and what sits on the rug) and the <b>programme</b> (the date the rug must be on site). A brief that covers all four can be costed and sampled. A brief that covers only some of them can still start — we will tell you what needs resolving before anything can be costed properly.</p>
  </div>`)}
${sec('The design', 'Send what exists,', 'at whatever stage.', list([
  '<b>A painting or artwork</b> — in any medium. Tell us the size of the original; it helps judge how the detail will scale to the finished rug',
  '<b>A drawing or CAD file</b> — vector or scanned. Mark the intended finished size and anything that must stay fixed, such as a border width or a motif that must align with a room feature',
  '<b>A reference image</b> — a starting point rather than a design to copy; say what you want to keep from it',
  '<b>A colour scheme</b> — colours are matched by hand and approved in the hand, so send the references the scheme already uses',
  '<b>A collection design</b> — any design in <a href="'+UPG+'collection/designs/">the collection</a> can be re-scaled, re-proportioned and re-coloured to your scheme'
]) + `<p class="bd" style="margin-top:22px">A rough idea and a floor plan are enough to begin. Development — construction, yarn, colour separation and scale — is worked out with you, so the brief does not need to be finished artwork.</p>`, { dark:true })}
${sec('The size', 'Resolve it', 'from the plan.', `<div class="prose">
    <p>Rugs are made to order, so the size is set by the room rather than by a standard range. What is achievable still depends on the design and the construction, so very large or unusually shaped pieces are confirmed with you before sampling. The most useful thing you can send is the floor plan with the furniture layout, so proportions can be resolved before sampling. On the plan, mark:</p>
  </div>` + list([
  '<b>The rug outline you intend</b> — with dimensions in metres, centimetres or feet and inches, whichever your drawings use',
  '<b>Furniture positions</b> — which pieces sit on the rug and which sit off it',
  '<b>Doors, thresholds and fixed features</b> — anything the rug edge has to clear or align with',
  '<b>Several rugs?</b> — send a rug schedule: room, quantity and size for each'
]) + `<p class="bd" style="margin-top:22px">For very large rooms, any size limit for the chosen construction is confirmed before sampling.</p>`)}
${sec('The construction', 'A technical decision,', 'not a style one.', list([
  '<b>Hand-knotted</b> — knot by knot on the loom: suited to fine detail and painterly artwork, and the longest to make. <a href="'+UPG+'collection/hand-knotted/">Hand-knotted designs</a>',
  '<b>Hand-tufted</b> — carving, mixed pile heights and loop-and-cut surfaces, with a shorter lead time than hand-knotting. <a href="'+UPG+'collection/hand-tufted/">Hand-tufted designs</a>',
  '<b>Flatweave</b> — low, graphic and lighter: for geometric work, layering and rooms where a pile would sit too high. <a href="'+UPG+'collection/flatweave/">Flatweave designs</a>'
]) + `<p class="bd" style="margin-top:22px">You can state a preference or leave it to our recommendation. Either way, the construction is recommended from the artwork, the detail it carries, the traffic the room will take and the budget — and proved in sampling before production.</p>`, { dark:true })}
${sec('The yarn', 'Specified against', 'the room.', `<div class="prose">
    <p>The yarns we work with are New Zealand wool, hand-spun wool, wool-silk blends, bamboo silk, cotton (for warps and flatweaves), allo and hemp, and jute — with blends developed to the design where no single yarn does the job. Yarn, spin and dye lot are approved in the hand against your scheme before a loom is set.</p>
    <p>So tell us where each rug sits and what it will take — a bedroom, a dining room under chairs, a hotel lobby. Yarn is specified against the construction and the traffic, and where a material is unsuitable for the room we say so. If the project sets performance, cleaning or documentation requirements, put them in the brief: we confirm what can be met, and what can be documented, before costing. More on <a href="${UPG}materials/">rug materials</a>.</p>
  </div>`)}
${sec('Sampling', 'Approve it in the hand', 'before the loom.', list([
  '<b>Yarn samples</b> — approved in the hand against your scheme',
  '<b>Colour trials</b> — against your scheme',
  '<b>A woven strike-off</b> — ready 2–3 weeks after the design or sketch is approved. Its size depends on the design',
  '<b>Then production</b> — the full rug is set on the loom only once the strike-off is approved, and every finished rug is checked against the approved strike-off before dispatch'
]) + `<p class="bd" style="margin-top:22px">On projects with a mock-up room, give us the mock-up date and the rug types it needs; sampling is scheduled back from it. More detail: <a href="${UPG}guides/strike-offs-and-sampling/">strike-offs and sampling</a>.</p>`, { dark:true })}
${sec('Timing and terms', 'Plan back from', 'the site date.', list([
  '<b>Strike-off</b> — 2–3 weeks after the design or sketch is approved',
  '<b>Production</b> — usually 6–12 weeks from strike-off approval, up to six months in some cases; hand-knotting takes longest, hand-tufting is shorter',
  '<b>Minimum order</b> — none; a single rug is welcome',
  '<b>Quotes</b> — in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air',
  '<b>Shipping</b> — rugs usually travel rolled; payment terms are set out in the quote'
]) + `<p class="bd" style="margin-top:22px">To plan a programme, add together the time to approve the design, 2–3 weeks for the strike-off, your approval of it, production, and freight to site. We confirm the timeline for each project and tell you about changes as they arise. Orders are contracted, invoiced and exported through one entity, Art Avenue Pvt. Ltd., of which ARTILIER is the trade studio.</p>`)}
${sec('Checklist', 'A brief', 'we can cost.', list([
  'Design: artwork, CAD file, reference or collection design — with the size of the original',
  'Size and shape: outline on the floor plan, units stated, furniture marked',
  'Construction: a preference, or “recommend one”',
  'Application: room type and traffic, plus any performance or documentation requirements',
  'Colour: the scheme’s references',
  'Programme: the date the rug must be on site, any mock-up date, delivery city',
  'Quantity: one rug, or a schedule of several'
]), { dark:true })}
${sec('Questions', 'Asked before', 'the first brief.', qa([
  ['Can we start from a rough sketch?', 'Yes. A rough idea and a floor plan are enough to begin; construction, yarn, colour separation and scale are developed with you, and we tell you what needs resolving before costing.'],
  ['Do you work with private clients?', `Not directly. ARTILIER works trade only — with interior designers, architects, design practices and galleries, and with collectors through the galleries that represent them. See <a href="${UPG}trade/">trade</a>.`],
  ['Can one rug be adapted from the collection rather than developed from scratch?', 'Yes. Collection designs can be re-scaled, re-proportioned and re-coloured to your scheme, and made to the size the room needs within what the design and construction allow.'],
  ['What happens if the strike-off is not right?', 'The full rug is not set on the loom until the strike-off is approved. If it is not right, tell us what needs to change; what a revision involves is agreed with you before anything further is made.']]))}
${ctaBlock(UPG, 'contact/?type=bespoke', 'Send a brief', [['bespoke/','Bespoke development'],['process/','The process'],['hospitality/','Hospitality'],['trade/','Trade']])}`
});

/* ── 404 ───────────────────────────────────────────────────────────── */
const notFound = head({ title:'Page not found | ARTILIER', desc:'This page does not exist. Find the collection, bespoke rug development or start a project with ARTILIER.',
  canonical:`${HOST}/404.html`, up:'/', robots:'noindex,follow', schema:{ '@context':'https://schema.org', ...ORG } }).replace(/\n<link rel="canonical"[^>]*>/, '')
  + nav('/') + `
<main id="main">
<section class="nf">
  <span class="lb">404 · Page not found</span>
  <h1 class="d1">This page is<br><span class="it">not here.</span></h1>
  <p class="bd" style="max-width:52ch">The address may have changed. Everything ARTILIER makes is still a click away.</p>
  <div class="links"><a href="/collection/designs/">The collection</a><a href="/bespoke/">Bespoke development</a><a href="/hospitality/">Hospitality</a><a href="/trade/">Trade</a><a href="/contact/">Discuss a project</a></div>
</section>
</main>` + footer('/');


/* ── embroidery market pages ───────────────────────────────────────── */
/* Owner-confirmed (11 Oct 2026): zardozi, zari, aari, raffia, hand embroidery,
   appliqué; wall panels, framed art, headboards, upholstery panels, cushions,
   drapery; from the designer's artwork; strike-off 2–3 weeks, credited; no
   minimum; production time per piece in the quote; designers, architects and
   galleries, and collectors through galleries. Time-zone sentences restate the
   rug market pages. No client, project or delivery is claimed. */
const embGal = (ids, up) => `
<section class="sec gal-sec"><div class="gal">${ids.map(id => `<figure class="q">${slotImg(id, 'Embroidery', up, false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div></section>`;
const embMarkets = self => [['embroidery/uae/','UAE & Gulf'],['embroidery/saudi-arabia/','Saudi Arabia'],['embroidery/uk/','United Kingdom'],['fr/broderie/','France (en français)']].filter(([h]) => !h.includes(self));
const embCommon = {
  min: ['Is there a minimum order?', 'No fixed minimum order quantity. Each project is assessed according to its design, technical requirements and production specifications.'],
  time: ['How long does it take?', 'For embroidered wall panels and upholstered headboards, production typically takes 3–4 months, depending on the design, specifications and project requirements; more complex projects may require up to 6 months. Fabric by the metre has its own lead time — see <a href="../../embroidery/fabrics/">embroidered fabric</a>. Where a strike-off is part of the project, it typically takes 2–3 weeks once the design is approved. We confirm a delivery date only after reviewing the specification.'],
  install: ['Do you install the panels?', 'No. We make and supply embroidered wall panels; installation is carried out by your appointed installer or contractor.'],
  who: ['Who do you work with?', 'Interior designers, architects and design practices, and galleries — including collectors through the galleries that represent them. We do not sell retail.'],
  /* OWNER DECISION (10 Dec 2026, replaces M8 of 10 Oct): quote EXW, FOB / CIF for sea
     freight, FCA / CIP for air. Never DDP. */
  contract: ['Who contracts and invoices?', 'Art Avenue Pvt. Ltd., our registered manufacturing and export company in India. ARTILIER is its trade studio; orders are contracted, invoiced and exported through that entity, usually quoted ex-studio (EXW) New Delhi or Jaipur, in USD or EUR, or FOB / CIF for sea freight and FCA / CIP for air.']
};
const embMarket = m => shell({
  path:`embroidery/${m.slug}/`, up:UP2, crumbName:m.crumb,
  title:m.title, desc:m.desc, lb:m.lb, h1:m.h1, h1it:m.h1it,
  lead:`<p class="bd">${m.lead}</p>
    <div class="wp-meta">${m.meta.map((x, i) => i ? `<span>${x}</span>` : `<span><b>${x}</b></span>`).join('')}</div>`,
  nodes:[ service(`embroidery/${m.slug}/`, m.serviceName, 'Custom hand embroidery for interiors', m.serviceDesc,
    'Interior designers, architects, design practices and galleries', m.area) ],
  body: m.body + `
${ctaBlock(UP2, 'contact/?type=embroidery', m.cta, [[m.rugs, m.rugsLabel], ['embroidery/','Embroidery'], ...embMarkets(m.slug)])}`
});

const embUae = embMarket({
  slug:'uae', crumb:'UAE & Gulf',
  title:'Embroidery & Wall Panels for Dubai and the UAE | ARTILIER',
  desc:'Hand-embroidered wallcoverings, wall panels and headboards for Dubai, Abu Dhabi and the Gulf — zardozi, zari, aari, raffia. Trade only.',
  lb:'Embroidery · UAE & Gulf', h1:'Hand embroidery for<br>', h1it:'Dubai and the Gulf.',
  lead:'For interior designers, architects and galleries in Dubai, Abu Dhabi and across the Gulf: embroidered wall panels, framed pieces, headboards and upholstery panels, developed from your scheme or artwork in our New Delhi studio, with a strike-off approved in the hand where the project requires one.',
  meta:['UAE & Gulf projects','Zardozi · zari · aari · raffia','No fixed minimum'],
  serviceName:'Bespoke hand embroidery for UAE and Gulf interiors',
  area:[country('United Arab Emirates','AE'), country('Qatar','QA'), country('Kuwait','KW'), country('Bahrain','BH'), country('Oman','OM')],
  serviceDesc:'Hand-embroidered wall panels, framed art, headboards, upholstery panels, cushions and drapery in zardozi, zari, aari, raffia and hand embroidery, for residential, hospitality and gallery projects in the UAE and the wider Gulf.',
  rugs:'trade/uae/', rugsLabel:'Rugs for UAE projects', cta:'Discuss a UAE embroidery project',
  body:`
${sec('Where it is used', 'From the majlis', 'to the suite.', list([
  '<b>Majlis and reception rooms</b> — hand-embroidered wallcoverings made wall to wall, or wall panels and framed pieces sized to the wall',
  '<b>Bedrooms and suites</b> — <a href="'+UP2+'embroidery/headboards/">embroidered headboard panels</a>, cushion fronts and drapery borders. For hotels, see <a href="'+UP2+'headboards/uae-gulf/">headboards for Gulf hotel projects</a>',
  '<b>Furniture</b> — seat, back and side panels for upholstered pieces made by your joinery or upholstery workshop',
  '<b>Hospitality</b> — lobbies, suites and restaurants, usually briefed as a set of panels across several rooms. See <a href="'+UP2+'hospitality/">hospitality</a>',
  '<b>Galleries and collectors</b> — single works and series, through the galleries that represent them'
]))}
${sec('Techniques', 'Metal thread,', 'at the scale of the room.', `<div class="prose">
    <p>Zardozi and zari — metal thread laid and couched by hand — read from across a large room and hold up close. Aari, raffia and hand embroidery give matt, textured surfaces where metal would be too much, and techniques are combined where a design needs it. The full range is on <a href="${UP2}embroidery/">embroidery</a>.</p>
  </div>`, { dark:true })}
${embGal(['e2','e7','e5','e8'], UP2)}
${sec('Working together', 'An hour and a half', 'apart.', `<div class="prose">
    <p>New Delhi (IST, UTC+5:30) is one hour thirty minutes ahead of the UAE (GST, UTC+4), so most of a Dubai or Abu Dhabi working day overlaps with ours. Briefs from Qatar, Kuwait, Bahrain and Oman run the same way: drawings and approvals by email, and any strike-off approved in the hand before production.</p>
  </div>`)}
${sec('What to send', 'A useful', 'first brief.', list([
  '<b>The piece</b> — wall panel, framed work, headboard, upholstery panel, cushion or drapery, with sizes in centimetres',
  '<b>Design intent</b> — artwork, scheme or references, and any colours or metal tones to match',
  '<b>Ground fabric</b> — if one is already specified; otherwise we propose one in sampling',
  '<b>Mounting</b> — framed, stretched, upholstered or hung, and who fits it on site',
  '<b>Programme</b> — emirate or country, and the date the piece is needed'
]), { dark:true })}
${sec('Questions', 'From Gulf', 'practices.', qa([embCommon.min, embCommon.time, embCommon.install, embCommon.who,
  ['Can embroidery be matched to rugs in the same room?', `Yes. Rugs and embroidery are developed in the same studio, so colour and motif can carry across both. See <a href="${UP2}trade/uae/">rugs for UAE projects</a>.`],
  embCommon.contract]))}`
});

const embKsa = embMarket({
  slug:'saudi-arabia', crumb:'Saudi Arabia',
  title:'Hand Embroidery & Wall Panels for Saudi Projects | ARTILIER',
  desc:'Hand-embroidered wallcoverings, wall panels and headboards for Riyadh, Jeddah and AlUla — zardozi, zari, aari, raffia. Trade only.',
  lb:'Embroidery · Saudi Arabia', h1:'Hand embroidery for<br>', h1it:'Saudi projects.',
  lead:'For interior designers, architects and galleries working in Riyadh, Jeddah, AlUla and across the Kingdom: embroidered wall panels, framed pieces, headboards and upholstery panels, made to commission from your scheme or artwork, with a strike-off approved in the hand where the project requires one.',
  meta:['Saudi projects','Residential · hospitality · cultural','No fixed minimum'],
  serviceName:'Bespoke hand embroidery for Saudi Arabia interiors', area:[country('Saudi Arabia','SA')],
  serviceDesc:'Hand-embroidered wall panels, framed art, headboards, upholstery panels, cushions and drapery in zardozi, zari, aari, raffia and hand embroidery, for residential, hospitality and cultural projects in Saudi Arabia.',
  rugs:'trade/saudi-arabia/', rugsLabel:'Rugs for Saudi projects', cta:'Discuss a Saudi embroidery project',
  body:`
${sec('Where it is used', 'Panels, headboards,', 'whole schemes.', list([
  '<b>Residences</b> — wall-to-wall embroidered wallcoverings, majlis wall panels, framed works, <a href="'+UP2+'embroidery/headboards/">headboards</a> and soft furnishings',
  '<b>Hospitality</b> — hotels and resorts, including destination projects, usually briefed as a schedule of panel types across many rooms',
  '<b>Cultural and gallery projects</b> — single works and series, through the galleries and curators who commission them',
  '<b>Furniture</b> — embroidered panels supplied to your upholsterer or joinery workshop'
]))}
${embGal(['e2','e8','e3','e6'], UP2)}
${sec('Long programmes', 'Schedule the strike-off', 'early.', `<div class="prose">
    <p>Larger Saudi projects often run on long programmes with many embroidered pieces per building. Send the full schedule as early as you can: strike-offs can then be planned against your mock-up and approval dates rather than squeezed in at the end.</p>
  </div>`, { dark:true })}
${sec('Working together', 'Two and a half', 'hours apart.', `<div class="prose">
    <p>Saudi Arabia (AST, UTC+3) is two hours thirty minutes behind New Delhi (IST, UTC+5:30), and the Saudi working week runs Sunday to Thursday. Briefs, drawings and approvals move by email; any strike-off is approved in the hand before production.</p>
  </div>`)}
${sec('Questions', 'From Saudi', 'practices.', qa([embCommon.min, embCommon.time, embCommon.install, embCommon.who,
  ['Can embroidery be matched to rugs on the same project?', `Yes. Both are developed in our studio, so a scheme can carry across rugs and embroidered panels. See <a href="${UP2}trade/saudi-arabia/">rugs for Saudi projects</a>.`],
  saImport,
  embCommon.contract]))}`
});

const embUk = embMarket({
  slug:'uk', crumb:'United Kingdom',
  title:'Hand Embroidery for London Interior Designers | ARTILIER',
  desc:'Hand-embroidered wallcoverings, wall panels, headboards and upholstery panels for London and UK interiors — zardozi, zari, aari, raffia. Trade only.',
  lb:'Embroidery · United Kingdom', h1:'Hand embroidery for<br>', h1it:'London interiors.',
  lead:'For interior designers, architects and galleries in London and across the UK: embroidered wall panels, headboards, upholstery panels, cushions and framed works, developed from your drawing in our New Delhi studio, with a strike-off approved in the hand where the project requires one.',
  meta:['London & UK','Made to commission','No fixed minimum'],
  serviceName:'Bespoke hand embroidery for UK interior designers', area:[country('United Kingdom','GB')],
  serviceDesc:'Hand-embroidered wall panels, framed art, headboards, upholstery panels, cushions and drapery in zardozi, zari, aari, raffia and hand embroidery, for residential, hospitality and gallery projects in London and the UK.',
  rugs:'trade/uk/', rugsLabel:'Rugs for UK projects', cta:'Discuss a UK embroidery project',
  body:`
${sec('Where it is used', 'Made for the drawing,', 'not the catalogue.', list([
  '<b>Residential</b> — hand-embroidered wallcoverings for dining rooms and halls, <a href="'+UP2+'embroidery/headboards/">embroidered headboards</a>, cushion fronts and curtain borders, each made to the room',
  '<b>Upholstery panels</b> — embroidered seat, back and side panels supplied to your upholsterer',
  '<b>Framed and stretched works</b> — single pieces or series for a wall or a stair',
  '<b>Galleries and collectors</b> — commissioned works through the galleries that represent them'
]))}
${embGal(['e7','e8','e2','e3'], UP2)}
${sec('From your artwork', 'Your drawing,', 'in thread.', `<div class="prose">
    <p>Send the drawing, painting or reference with the finished size. We resolve technique, stitch density, thread and ground fabric with you — zardozi, zari, aari, raffia or hand embroidery, alone or combined — and, where the project calls for one, prove it in a strike-off you approve in the hand. More on <a href="${UP2}embroidery/">how embroidery is commissioned</a>.</p>
  </div>`, { dark:true })}
${sec('Working together', 'Four and a half', 'hours ahead.', `<div class="prose">
    <p>New Delhi is four hours thirty minutes ahead of London in summer (BST) and five hours thirty minutes in winter (GMT), so a London morning overlaps our afternoon. Briefs and approvals move by email; strike-offs are approved in the hand.</p>
  </div>`)}
${sec('Questions', 'From UK', 'practices.', qa([embCommon.min, embCommon.time, embCommon.install, embCommon.who,
  ['Can you embroider on a fabric we have specified?', 'Tell us the fabric in the brief. We confirm in sampling whether it will take the technique and density the design needs, and propose an alternative if it will not.'],
  ukDuty('embroidery (chapter 58), other made-up textile articles (chapter 63) and furniture (chapter 94)', 'Which line applies depends on how a panel or headboard is classified. '),
  embCommon.contract]))}`
});

const embUs = embMarket({
  slug:'us', crumb:'United States',
  title:'Hand Embroidery for New York Interior Designers | ARTILIER',
  desc:'Hand-embroidered wallcoverings, wall panels, headboards and upholstery for New York and US interiors — zardozi, zari, aari, raffia. Trade only.',
  lb:'Embroidery · United States', h1:'Hand embroidery for<br>', h1it:'New York and the US.',
  lead:'For interior designers, architects and galleries in New York and across the United States: embroidered wall panels, headboards, upholstery panels and framed works, developed from your drawing in our New Delhi studio, with a strike-off approved in the hand where the project requires one.',
  meta:['New York & US','Made to commission','No fixed minimum'],
  serviceName:'Bespoke hand embroidery for US interior designers', area:[country('United States','US')],
  serviceDesc:'Hand-embroidered wall panels, framed art, headboards, upholstery panels, cushions and drapery in zardozi, zari, aari, raffia and hand embroidery, for residential, hospitality and gallery projects in New York and the United States.',
  rugs:'trade/us/', rugsLabel:'Rugs for US projects', cta:'Discuss a US embroidery project',
  body:`
${sec('Where it is used', 'Apartments, houses,', 'galleries.', list([
  '<b>Apartments and townhouses</b> — hand-embroidered wallcoverings made wall to wall, wall panels, <a href="'+UP2+'embroidery/headboards/">headboards</a> and cushion fronts sized to the room',
  '<b>Houses</b> — larger runs of panels for living rooms, bedrooms and stairs',
  '<b>Upholstery panels</b> — embroidered panels supplied to your workroom',
  '<b>Galleries and collectors</b> — single works and series, through the galleries that represent them'
]))}
${embGal(['e8','e2','e7','e6'], UP2)}
${sec('Techniques', 'Matt or metal,', 'flat or raised.', `<div class="prose">
    <p>Zardozi and zari for couched metal thread and raised relief; aari for chain-stitch line and dense fields; raffia and appliqué for heavy, graphic texture; hand embroidery in silk, cotton or wool for shading and fine detail. See <a href="${UP2}embroidery/">embroidery</a> for the full range.</p>
  </div>`, { dark:true })}
${sec('Working together', 'A brief at the end of your day,', 'read at the start of ours.', `<div class="prose">
    <p>New Delhi is nine hours thirty minutes ahead of New York during daylight saving time (ten hours thirty in winter). Work moves by email, and sizes can be sent in inches or centimetres, whichever your drawings use. Where there is a strike-off, it is approved in the hand before production.</p>
  </div>`)}
${sec('Questions', 'From US', 'practices.', qa([embCommon.min, embCommon.time, embCommon.install, embCommon.who,
  ['Can embroidery be matched to rugs in the same room?', `Yes. Both are developed in our studio, so colour and motif can carry across. See <a href="${UP2}trade/us/">rugs for US projects</a>.`],
  embCommon.contract]))}`
});

const embFr = shell({
  path:'fr/broderie/', up:UP2, lang:'fr', locale:'fr_FR', crumbName:'Broderie',
  title:'Broderie main sur mesure pour l’intérieur | ARTILIER',
  desc:'Panneaux muraux brodés, têtes de lit, panneaux d’ameublement et œuvres encadrées — zardozi, zari, aari, raphia. Sur mesure, échantillon d’abord.',
  lb:'Broderie · Paris & France', h1:'La broderie main,<br>', h1it:'sur mesure.',
  lead:`<p class="bd">Pour les architectes d’intérieur, les architectes et les galeries à Paris et en France : panneaux muraux brodés, œuvres encadrées, têtes de lit, panneaux d’ameublement, coussins et rideaux, développés d’après votre dessin dans notre studio de New Delhi et validés sur échantillon avant production.</p>
    <div class="wp-meta"><span><b>Paris & France</b></span><span>Sur commande</span><span>Échantillon d’abord</span></div>`,
  nodes:[ service('fr/broderie/', 'Broderie main sur mesure pour architectes d’intérieur', 'Broderie main sur mesure pour l’intérieur',
    'Panneaux muraux brodés, œuvres encadrées, têtes de lit, panneaux d’ameublement, coussins et rideaux en zardozi, zari, aari, raphia et broderie main, pour projets résidentiels, hôteliers et galeries en France.',
    'Architectes d’intérieur, architectes, agences de design et galeries', [country('France','FR')]) ],
  body:`
${sec('Techniques', 'Le point que le dessin', 'demande.', list([
  '<b>Zardozi</b> — fils, cannetilles et paillettes métalliques couchés à la main, en relief',
  '<b>Zari</b> — fil métallique fin travaillé à plat, pour le trait et le remplissage',
  '<b>Aari</b> — point de chaînette au crochet sur métier, et sur machines guidées à la main pour les grands aplats',
  '<b>Raphia</b> — raphia et cordons enroulés, couchés et cousus pour des reliefs graphiques',
  '<b>Broderie main</b> — passé plat, passé empiétant, couchure et points noués, en soie, coton ou laine',
  '<b>Appliqué</b> — tissus découpés et cousus, associés à des boucles en relief'
]))}
${embGal(['e2','e7','e8','e3'], UP2)}
${sec('Applications', 'Pour le mur, le lit', 'et la fenêtre.', list([
  '<b>Revêtements muraux brodés</b> — d’un mur à l’autre, panneaux posés bord à bord selon vos élévations',
  '<b>Panneaux muraux</b> — à l’unité ou en série, aux dimensions du mur',
  '<b>Œuvres encadrées</b> — pièces uniques ou séries, y compris pour les galeries et leurs collectionneurs',
  '<b>Têtes de lit et panneaux d’ameublement</b> — fournis à votre tapissier',
  '<b>Coussins et rideaux</b> — devants de coussins, bordures et bords d’attaque brodés'
]), { dark:true })}
${sec('Travailler ensemble', 'Votre dessin,', 'en fil.', `<div class="prose">
    <p>Envoyez le dessin, l’œuvre ou la référence avec les dimensions finies. Nous définissons avec vous la technique, la densité, le fil et le tissu de fond, puis nous les validons sur un échantillon brodé, réalisé en 2 à 3 semaines après validation du dessin et déduit de la commande. Pas de minimum de commande ; le délai de production est confirmé pièce par pièce dans le devis.</p>
    <p>New Delhi a trois heures trente d’avance sur Paris en été et quatre heures trente en hiver : les échanges se font par e-mail, les échantillons sont validés en main. Écrivez-nous à <a href="mailto:studio@artilier.co">studio@artilier.co</a>.</p>
  </div>`)}
<div class="backhome">
  <a href="${UP2}contact/?type=embroidery" class="cta" hreflang="en">Démarrer un projet <span>→</span></a>
  <div class="backhome-l"><a href="${UP2}fr/">Tapis sur mesure</a><a href="${UP2}embroidery/" hreflang="en">Embroidery (en anglais)</a></div>
</div>`
});

/* ── /guides/strike-offs-and-sampling/ (2 Dec 2026) ───────────────────
   From the 10 Nov draft reviewed in the ARTILIER project. Every [CONFIRM]
   item in that draft is left out; no fee, size example or revision count is
   stated. Targets "how does the designer rug sampling process work?" and
   "can i create a custom rug from cad drawings?" (Search Console). */
const SG = 'guides/strike-offs-and-sampling/';
const sampling = shell({
  path:SG, up:UPG, crumbName:'Strike-offs and sampling', pageType:'WebPage',
  title:'Rug Strike-Offs: How a Bespoke Rug Is Sampled | ARTILIER',
  desc:'What you approve before a bespoke rug is made: yarn, dyed colour and a woven strike-off. What each shows, how to judge it, and 2–3 weeks to a strike-off.',
  lb:'Guide · For designers and architects', h1:'Strike-offs<br>', h1it:'and sampling.',
  lead:`<p class="bd">A bespoke rug is approved twice before it is made: first as yarn and colour, then as a woven piece. The woven piece — the strike-off — is where a drawing becomes a surface you can hold, and it is the reference every finished rug is checked against before it leaves the studio.</p>
    <div class="wp-meta"><span><b>Specifier guide</b></span><span>Yarn · colour · strike-off · timing</span></div>`,
  nodes:[{ '@type':'Article','@id':`${HOST}/${SG}#article`,'headline':'Strike-offs and sampling','inLanguage':'en',
    'description':'What is sampled before a bespoke rug is made, what a woven strike-off shows, how to judge it and how long sampling takes.',
    'author':{'@id':`${HOST}/#organization`},'publisher':{'@id':`${HOST}/#organization`},
    'mainEntityOfPage':{'@id':`${HOST}/${SG}#webpage`},'datePublished':'2026-12-02','dateModified':'2026-12-02',
    'audience':{'@type':'Audience','audienceType':'Interior designers, architects and hospitality designers'} }],
  body:`
${sec('In order', 'What gets', 'sampled.', list([
  '<b>Yarn</b> — the pile and ground yarns are chosen for the construction and the room: New Zealand wool, hand-spun wool, wool-silk blends, bamboo silk, cotton, allo and hemp, jute, or a blend developed for the design. You approve the yarn in the hand against your scheme',
  '<b>Colour</b> — every colour in the design is dyed and matched to your references, and approved in the hand, not on screen. A monitor or a printed PDF will not show how a dyed yarn reads',
  '<b>The strike-off</b> — a woven section of the actual design, in the approved yarns and colours, on the construction the full rug will use. Only once you approve it is the full rug set on the loom'
]))}
${sec('The strike-off', 'What it is,', 'and what it is not.', list([
  '<b>A section, not a miniature</b> — motifs, line weights and pile heights are woven at the size they will be in the finished rug, so you judge them at real scale',
  '<b>A chosen section</b> — we weave the part of the design that answers the most questions, usually a section of border with the most telling area of ground, or the passage where several colours meet',
  '<b>Its size depends on the design</b> — it is agreed with you before weaving',
  '<b>On the real construction</b> — a hand-knotted rug is struck off hand-knotted, a flatweave as flatweave. A strike-off in a different construction would answer the wrong question'
]) + `<p class="bd" style="margin-top:22px">What it cannot show you is how the whole rug reads in the room and against the full furniture plan. Those are resolved earlier, from the drawing and the floor plan.</p>`, { dark:true })}
${sec('Judging it', 'How to read', 'a strike-off.', list([
  '<b>In the room’s light</b>, or as close to it as you can — daylight and warm evening light change wool and silk differently',
  '<b>On the floor</b>, at standing height, as well as in the hand — pile and lustre read differently from above',
  '<b>Against your reference</b> — the painting, the drawing or the PDF, not memory',
  '<b>At the edges</b> — border width, plain or fringed end, binding, as specified',
  '<b>In writing</b> — mark what to change: which colour, which direction (deeper, cooler, less contrast), which line'
]) + `<p class="bd" style="margin-top:22px">If it needs refining, the change is made in the dyeing or the weave and shown to you again before production. Once approved, the strike-off becomes the standard every finished rug is checked against before dispatch.</p>`)}
${sec('Timing and cost', 'Plan back from', 'the site date.', list([
  '<b>Strike-off</b> — 2–3 weeks after the design or sketch is approved',
  '<b>Production</b> — usually 6–12 weeks from strike-off approval, up to six months in some cases',
  '<b>Cost</b> — the strike-off is charged separately, and whether it counts towards the order is agreed with you; it is quoted with the rug, because it depends on the design, the materials and the number of colours'
]) + `<p class="bd" style="margin-top:22px">To plan a programme, work back from the date the rug must be on site: design approval, 2–3 weeks for the strike-off, your review, then production and shipping. On projects with a mock-up room, give us the mock-up date and sampling is scheduled back from it.</p>`, { dark:true })}
${sec('Beyond rugs', 'The same', 'principle.', list([
  '<b>Hand embroidery</b> — panels, headboards and fabric are developed and approved before production. <a href="'+UPG+'guides/briefing-an-embroidery-commission/">How to brief embroidery</a>',
  '<b>Stone and shell inlay</b> — a sample is made for your approval before production, which then usually takes 6–8 weeks. <a href="'+UPG+'guides/briefing-a-stone-commission/">How to brief stone</a>',
  '<b>Mother-of-pearl and bone inlay furniture</b> — sampled first, then made in 6–8 weeks. <a href="'+UPG+'guides/briefing-an-inlay-commission/">How to brief inlay</a>'
]))}
${sec('Questions', 'Asked about', 'sampling.', qa([
  ['Can a rug be made from our CAD drawings?', 'Yes. Send the CAD file with the finished size marked; we work from it for border and layout detail and come back to you if any measurement needs clarifying. A PDF alongside helps confirm colour intent.'],
  ['Can we skip the strike-off?', 'For a bespoke rug, the strike-off is what makes the finished rug checkable — it is the reference used in final inspection. We recommend it on every bespoke commission, and especially on a first project together.'],
  ['Can we commission only the strike-off first?', 'Yes. A strike-off can be commissioned on its own, so you can judge the colour and weave before committing to the full rug.'],
  ['Is there a minimum order?', 'No. A single rug is made to order, and so is a full schedule.']
]), { dark:true })}
${ctaBlock(UPG, 'contact/?type=bespoke', 'Brief a rug for sampling', [['guides/briefing-a-bespoke-rug/','How to brief a bespoke rug'],['bespoke/','Bespoke development'],['process/','The process'],['materials/','Rug materials']])}`
});

/* ── /guides/ — hub for the six specifier guides (SEO audit, 27 Nov 2026:
   /guides/ returned 404 and three guides had only two internal links).
   Each line restates the guide's own meta description; nothing new. */
const guideDesc = slug => {
  if (slug === 'briefing-a-bespoke-rug') return guide.match(/<meta name="description" content="([^"]*)"/)[1];
  return rd(`guides/${slug}/index.html`).match(/<meta name="description" content="([^"]*)"/)[1];
};
const guidesHub = shell({
  path:'guides/', up:'../', crumbName:'Guides', pageType:'CollectionPage',
  title:'Briefing Guides for Designers and Architects | ARTILIER',
  desc:'Specifier guides for embroidery, rugs, leather, stone, inlay furniture and wall works: what to send, what gets decided and how timing runs.',
  lb:'Guides · For designers and architects', h1:'Briefing<br>', h1it:'guides.',
  lead:`<p class="bd">One guide per discipline. Each sets out what to send, what gets decided and in what order, and how long the studio’s own stages take.</p>`,
  nodes:[{ '@type':'ItemList','@id':`${HOST}/guides/#list`,'itemListElement':[...GUIDES.map(([slug, , , t]) => [slug, t]), ['strike-offs-and-sampling', 'Strike-offs and sampling']].map(([slug, t], i) => ({ '@type':'ListItem','position':i + 1,'name':t,'url':`${HOST}/guides/${slug}/` })) }],
  body:`
${sec('Six disciplines', 'What to send,', 'and when.', qa(GUIDES.map(([slug, , , t]) => [`<a href="../guides/${slug}/">${esc(t)}</a>`, `${esc(guideDesc(slug).replace(/^A guide for [^:]+: /, '').replace(/^./, c => c.toUpperCase()))}`])))}
${sec('Rug sampling', 'Before', 'production.', qa([[`<a href="../guides/strike-offs-and-sampling/">Strike-offs and sampling</a>`, 'How a bespoke rug is sampled before production: yarn, colour and a woven strike-off — what each shows, how to judge it, and how long it takes.']]), { dark:true })}
${sec('Terms', 'Craft', 'glossary.', qa([[`<a href="../guides/craft-glossary/">Craft glossary</a>`, 'Plain definitions of the craft and trade terms used in a brief: zardozi, aari, hand-tufted, strike-off, stone inlay, shagreen, EXW and more.']]))}
${ctaBlock('../', 'contact/', 'Discuss a project', [['development/','How we work'],['process/','Process'],['trade/','Working with us'],['samples/#capabilities','Capabilities PDF']])}`
});

/* ── /guides/craft-glossary/ (21 Dec 2026, Phase 1 of the 90-day plan) ──
   Plain definitions of the craft and trade terms used across the site, so
   designers (and AI answer engines) can find one clear meaning per term.
   Each studio-specific line restates an existing page (/craft/, /embroidery/,
   /stone/, /inlay/, /leather/, /quality/, the Germany project, the tufted
   wall-rug FAQ); the rest are general definitions of the craft. No lead
   times, certifications or new claims. Marked up as a DefinedTermSet. */
const GL = 'guides/craft-glossary/';
const GLOSSARY = [
  ['Embroidery', 'embroidery/', [
    ['Zardozi', 'Hand embroidery in metallic thread, worked on a frame. The motif is often padded underneath with cotton cord so it stands in relief, and the metal is couched over the padding by hand.'],
    ['Zari', 'Metallic thread: a fine strip of metal, or metallised film, wound around a core thread of silk or cotton. It is the material zardozi is worked in.'],
    ['Dabka', 'A fine coiled metal wire, cut to short lengths and stitched down piece by piece. Used with zardozi to add texture and catch the light.'],
    ['Aari', 'Embroidery worked with a hooked needle, the aari, on fabric stretched over a frame. It forms a fine chain stitch and suits long lines and dense fills.'],
    ['Couching', 'Laying a thread, cord or wire on the surface of the fabric and stitching it down with a second, finer thread. Zardozi, cord work and most metal-thread embroidery are couched.'],
    ['Appliqué', 'Cut fabric laid onto the ground and stitched down. Combined with raised loops and couched line, it gives sculptural, tonal surfaces for wall panels.'],
    ['Loop and cord work', 'Raised loops of yarn or cord stitched into the ground, often alongside couched cord, to build texture and depth across a panel.'],
    ['Raffia embroidery', 'Palm-fibre raffia used as the thread, stitched or couched onto the ground. It gives a matt, natural surface.'],
    ['Hand-guided chain-stitch machine', 'A machine that forms a chain stitch while the embroiderer steers the fabric by hand along the drawn line. The line and its direction follow the hand, not a stored programme.'],
    ['Ground fabric', 'The fabric the embroidery is worked on. Its weight and weave decide how much stitch it can carry and how the finished piece is backed, stretched and mounted.']
  ]],
  ['Rugs', 'collection/', [
    ['Hand-knotted', 'A rug made knot by knot on the loom: each knot is tied by hand around the warp threads, and each row is beaten down with weft. Density is usually given in knots per square inch.'],
    ['Hand-tufted', 'Yarn pushed through a backing cloth stretched on a frame, with a hand-held tufting tool, following the drawing. The back is then sealed and covered with a second backing. The pile can be cut, looped or both.'],
    ['Flatweave', 'A rug woven flat on the loom with no pile: the weft passes over and under the warp to make the pattern. It has a low profile and a lighter weight than a pile rug.'],
    ['Pile', 'The raised surface of yarn on a knotted or tufted rug. Cut pile shows the cut ends of the yarn; loop pile leaves the yarn in loops. Pile height changes how a colour and a line read.'],
    ['Strike-off', 'A woven section of the actual design, in the approved yarns and colours, on the construction the full rug will use. Once approved, it is the standard the finished rug is checked against.'],
    ['Wall rug', 'A rug made to hang on the wall, often hand-tufted. It is hung on a wooden frame or with a hook-and-loop strip, depending on the piece and the wall.']
  ]],
  ['Stone, shell and inlay', 'stone/', [
    ['Stone inlay', 'Pieces of semi-precious stone, marble or shell cut to shape by hand and set into a recessed ground so the surface finishes flush. The same principle as Italian pietra dura.'],
    ['Mother-of-pearl inlay', 'Mother-of-pearl cut by hand and laid piece by piece into a coloured resin ground over the carcass, then sanded and finished smooth.'],
    ['Bone inlay', 'The same method as mother-of-pearl inlay, with pieces of bone. Bone reads warmer and more matt than shell.'],
    ['Abalone', 'A shell with blue-green iridescence, set alongside mother-of-pearl and stone where a deeper colour is wanted.'],
    ['Selenite', 'A soft, translucent crystalline form of gypsum. Light passes through it, so it is used in panels and objects that are lit from behind.']
  ]],
  ['Leather and hide', 'leather/', [
    ['Hair-on hide', 'Cowhide with the hair left on. Pieces are cut by CNC and by hand, colour-matched, laid and stitched into panels or headboards.'],
    ['Shagreen', 'Stingray skin, with a hard, pebbled surface of small rounded grains. Used to clad furniture, boxes and small objects.'],
    ['Parchment', 'Animal skin that has been stretched, scraped and dried rather than tanned. Used as a pale, translucent cladding on furniture and walls.']
  ]],
  ['Other surfaces', 'craft/#wider-range', [
    ['Straw marquetry', 'Split and flattened straw laid in rows on a ground to make a pattern. The direction of the straw catches the light like a fine grain.'],
    ['Papier-mâché', 'Paper pulp or layered paper built over a form, dried hard, then painted or lacquered.'],
    ['Mica', 'A mineral that splits into thin, translucent sheets. Used for lamp shades and panels where a soft, warm light comes through.'],
    ['Eggshell', 'Fragments of eggshell set one by one into lacquer, giving a fine crackled surface.'],
    ['Tobacco leaf', 'Dried tobacco leaves pressed and laminated as a veneer, with the veins of the leaf left visible.']
  ]],
  ['Samples and trade terms', 'quality/', [
    ['Reference sample', 'The sample the designer approves before production. Both sides keep one, and colour and figure in the finished work are judged against it.'],
    ['EXW (ex-works)', 'The buyer collects the goods from the seller’s premises and arranges freight, insurance and import from there. ARTILIER quotes ex-studio (EXW) New Delhi or Jaipur.'],
    ['FOB (free on board)', 'The seller clears the goods for export and loads them at the port of shipment. Freight, insurance and import duty from that point are the buyer’s.']
  ]]
];
const slugT = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const glossary = shell({
  path:GL, up:UPG, crumbName:'Craft glossary', pageType:'WebPage',
  title:'Craft Glossary: Embroidery, Rug & Inlay Terms | ARTILIER',
  desc:'Plain definitions of the craft terms designers meet when they brief hand-made work: zardozi, aari, hand-tufted, strike-off, stone inlay, shagreen and more.',
  lb:'Guide · For designers and architects', h1:'Craft<br>', h1it:'glossary.',
  lead:`<p class="bd">The words used in a brief, a quotation and on the workshop floor, with one plain meaning each. Where a term describes how we work, it links to the page that says more.</p>
    <div class="wp-meta"><span><b>${GLOSSARY.reduce((n, [, , t]) => n + t.length, 0)} terms</b></span><span>${GLOSSARY.map(([g]) => g).join(' · ')}</span></div>`,
  nodes:[{ '@type':'DefinedTermSet','@id':`${HOST}/${GL}#glossary`,'name':'ARTILIER craft glossary','inLanguage':'en',
    'url':`${HOST}/${GL}`,'publisher':{'@id':`${HOST}/#organization`},
    'hasDefinedTerm':GLOSSARY.flatMap(([, , terms]) => terms.map(([t, d]) => ({ '@type':'DefinedTerm','@id':`${HOST}/${GL}#${slugT(t)}`,'name':t,'description':d,'inDefinedTermSet':{'@id':`${HOST}/${GL}#glossary`} }))) }],
  body:GLOSSARY.map(([group, href, terms], i) => sec(group, esc(group) + '.', '', `<dl class="qa">${terms.map(([t, d]) => `<div id="${slugT(t)}"><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl><p class="bd" style="margin-top:22px"><a href="${UPG}${href}">${group === 'Samples and trade terms' ? 'Samples and the finished work' : 'More on ' + esc(group.toLowerCase())} →</a></p>`, { dark:i % 2 === 1 })).join('') + `
${ctaBlock(UPG, 'contact/', 'Discuss a project', [['guides/','Briefing guides'],['craft/','The craft'],['development/','How we work'],['samples/#capabilities','Capabilities PDF']])}`
});

/* ── application hubs and Europe (lead-generation push, 8 Dec 2026) ──
   /wall-panels/ and /headboards/ gather the crafts by where the work goes,
   for buyers who search by application ("bespoke wall panels", "hotel
   headboards") rather than by craft. /trade/europe/ covers EU and EFTA
   practices. Every fact restates an existing craft page; the crafts Ankit
   confirmed on 8 Dec 2026 without lead times or photographs are named only,
   with timing confirmed per project. No fire, acoustic or certification
   claims (claims.py R-07). */
const facts = rows => `<div class="facts">${rows.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>`;
/* Catalog items are commissions, not priced stock: typed Service, not Product,
   so Google does not test them for Product snippets (offers / review /
   aggregateRating), which a quote-only studio cannot honestly supply (9 Dec 2026). */
const offerCatalog = (path, name, items) => ({
  '@type':'OfferCatalog','@id':`${HOST}/${path}#catalog`,'name':name,
  'itemListElement':items.map(([n, d, url]) => ({ '@type':'Offer','itemOffered':{ '@type':'Service','name':n,'description':d,'url':`${HOST}/${url}`,'provider':{'@id':`${HOST}/#organization`} } }))
});
const hubService = (path, name, type, desc, catalog) => ({ ...service(path, name, type, desc, 'Interior designers, architects, hospitality designers, FF&E and procurement teams'), 'hasOfferCatalog':{'@id':`${HOST}/${path}#catalog`} });

const WP_ITEMS = [
  ['Hand-embroidered wall panels', 'Framed pieces, panels set into joinery or panels planned across a wall, in zardozi, zari, aari, raffia, hand embroidery and appliqué. Typically 3–4 months.', 'embroidery/'],
  ['Embroidered wallcoverings and wallpaper', 'Hand embroidery on a wallpaper ground or as wall-to-wall panels, planned on the elevations. Width, ground and backing confirmed before production.', 'embroidery/'],
  ['Hair-on hide wall panels', 'Cowhide cut by CNC and by hand, laid piece by piece onto a non-woven backing. Panels up to 54 in (about 137 cm) wide. Typically 2–4 months.', 'leather/'],
  ['Leather-clad wall panels', 'Leather applied to engineered wood, MDF or plywood to the client’s specification.', 'leather/'],
  ['Stone and shell inlay wall panels', 'Semi-precious stone, marble, mother-of-pearl and abalone inlaid for walls, doors and joinery. Usually 6–8 weeks after sample approval.', 'stone/'],
  ['Relief wall panels and wall pieces', 'Ceramic, porcelain, metal, plaster, carved and assembled wood, rattan and raffia. Usually 4–12 weeks from sample approval.', 'wall-works/']
];
const wallPanels = shell({
  path:'wall-panels/', up:'../', crumbName:'Wall panels',
  title:'Bespoke Wall Panels for Hotels & Residences | ARTILIER',
  desc:'Bespoke wall panels in hand embroidery, hide and leather, stone and shell inlay, and relief, made to your elevations for hotels and residences. Trade only.',
  lb:'Wall panels · Made to the elevation', h1:'Wall panels,<br>', h1it:'made to the drawing.',
  lead:`<p class="bd">ARTILIER develops, makes and supplies bespoke wall panels for interior designers, architects and hospitality teams: hand-embroidered panels and wallcoverings, hair-on hide and leather-clad panels, stone and shell inlay, and relief wall pieces. One studio in New Delhi, one drawing set and one quotation for every surface in the room. Installation is carried out by the client’s appointed installer or contractor.</p>
    <div class="wp-meta"><span><b>Six wall crafts</b></span><span>From your elevations</span><span>No fixed minimum</span></div>`,
  nodes:[ hubService('wall-panels/', 'Bespoke wall panels for interior projects', 'Bespoke wall panel development and manufacture', 'Hand-embroidered, hide, leather-clad, stone and shell inlay, and relief wall panels made to the designer’s elevations for hotels, residences and restaurants, developed and sampled in New Delhi and supplied for installation by the client’s contractor.'),
    offerCatalog('wall-panels/', 'Wall panels', WP_ITEMS) ],
  body:`
${sec('At a glance', 'Six ways', 'to dress a wall.', `<div class="cols2">
    <div class="prose">
      <h3><a href="../embroidery/">Hand embroidery</a></h3>
      ${facts([['Forms','Framed panels, panels in joinery, wall-to-wall wallcoverings, embroidered wallpaper'],['Techniques','Zardozi, zari, aari, raffia, hand embroidery, appliqué'],['Construction','Fabric-only or on board, set per project'],['Timing','Typically 3–4 months; complex projects up to 6']])}
      <p class="bd">Project: <a href="../projects/hotel-suite-germany/">zardozi wall panels for a hotel suite in Germany</a>, 2025.</p>
    </div>
    <div class="prose">
      <h3><a href="../leather/">Hide and leather</a></h3>
      ${facts([['Forms','Hair-on hide panels, leather-clad board, wall pieces with hand-set nails'],['Panel width','Up to 54 in (about 137 cm); two widths can be stitched'],['Backing','Hide on non-woven backing; leather on engineered wood, MDF or plywood'],['Timing','Typically 2–4 months; complex designs up to 6']])}
    </div>
  </div>
  <div class="cols2">
    <div class="prose">
      <h3><a href="../stone/">Stone and shell inlay</a></h3>
      ${facts([['Forms','Feature-wall panels, door leaves, joinery panels, relief'],['Materials','Malachite, lapis lazuli, rose quartz, crystal quartz, selenite, onyx, marble, mother-of-pearl, abalone'],['Size','Confirmed once the drawing is seen'],['Timing','Usually 6–8 weeks after sample approval']])}
    </div>
    <div class="prose">
      <h3><a href="../wall-works/">Relief and wall works</a></h3>
      ${facts([['Forms','Relief panels, wall sculpture, repeat pieces across a room schedule'],['Materials','Ceramic, porcelain, metal, plaster, carved and assembled wood, rattan, raffia'],['Size','Large walls divided into sections, joins agreed'],['Timing','Usually 4–12 weeks from sample approval']])}
    </div>
  </div>`)}
${sec('In the making', 'Panels', 'on the bench.', `<div class="gal">${[['e8','Embroidered wall panel'],['e10','Embroidered wall panel'],['l1','Hide wall panel'],['l2','Hide wall panel']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, '../', false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div>`, { dark:true })}
${sec('Also made to commission', 'Surfaces', 'and cladding.', `<div class="prose">
    <p>The studio also makes mother-of-pearl cladding, metal cladding, straw and bamboo marquetry, stone mosaic, carved stone and wood, selenite, parchment and papier-mâché surfaces. These are developed to the drawing in the same way. Production typically takes 6–8 weeks and can run longer, depending on the project; sampling and sizes are confirmed once the specification has been reviewed.</p>
    <p>Hand-tufted artwork can also be made to hang on the wall, with the pile kept even so it hangs flat. See <a href="../collection/hand-tufted/#wall">tufted rugs for the wall</a>.</p>
  </div>`)}
${sec('Hotels, villas, restaurants', 'One wall,', 'or every room.', list([
  '<b>Hotel guest rooms and suites</b>: a panel behind the bed repeated by room type, resolved once in sample and made to that approval. See <a href="../headboards/">headboards</a> and <a href="../hospitality/">hospitality</a>',
  '<b>Lobbies, lounges and restaurants</b>: a feature wall planned across the elevation, with the layout and joins agreed before production',
  '<b>Villas and private residences</b>: single commissions for dining rooms, majlis, dressing rooms and stair halls',
  '<b>Joinery and doors</b>: panels made to fit cabinetry, wardrobe fronts and door leaves drawn by your joiner'
]), { dark:true })}
${sec('What to send', 'A useful', 'wall-panel brief.', list([
  '<b>Elevations</b> with dimensions, and doors, windows and switches marked',
  '<b>Design intent</b>: artwork, CAD file or reference, and the material you have in mind, or ask us to recommend one',
  '<b>Quantities</b> by room type, if for a hotel',
  '<b>Fixing and installer</b>: who will install, and any board or fixing detail already specified',
  '<b>Specification requirements</b>: any documentation or testing the project needs, so we can confirm before the order is accepted whether it can be arranged',
  '<b>Delivery country</b> and the target date on site'
]))}
${sec('Questions', 'Before you', 'brief us.', qa([
  ['Do you make bespoke wall panels for hotels?', 'Yes. Embroidered, hide, leather-clad, stone inlay and relief panels are made to the elevations and quantities in a hotel’s room schedule. Each room type is approved in sample, and the repeat panels are made to that approval.'],
  ['Can one supplier make several kinds of wall panel for the same project?', 'Yes. Embroidery, hide and leather, stone and shell inlay and wall works are developed in one New Delhi studio, so colour and motif can be carried across a scheme with one point of contact and one quotation.'],
  ['Do you install the panels?', 'No. We make and supply the panels; installation is carried out by your appointed installer or contractor, who should be named in the brief so fixing and finishing can be agreed before production.'],
  ['Is there a minimum order?', 'No fixed minimum order quantity. A single panel is welcome; each project is assessed on its design, technical requirements and production specification.'],
  ['Do the panels carry fire or acoustic ratings?', 'We do not hold product certifications. If the project needs testing or documentation, put it in the brief; we will confirm before the order is accepted whether it can be arranged for that construction and within the programme.'],
  ['Who contracts and invoices?', 'Art Avenue Pvt. Ltd. ARTILIER is its trade studio; orders are contracted, invoiced and exported through that company.']
]), { dark:true })}
${ctaBlock('../', 'contact/?type=wall-panels', 'Send a wall-panel brief', [['projects/hotel-suite-germany/','Project: hotel suite, Germany'],['embroidery/','Embroidered wall panels'],['leather/','Hide and leather'],['stone/','Stone inlay'],['wall-works/','Wall works'],['headboards/','Headboards'],['hospitality/','Hospitality'],['guides/strike-offs-and-sampling/','Sampling']])}`
});

const HB_ITEMS = [
  ['Embroidered headboards, complete', 'Upholstered headboards with the embroidery built in, made to the drawing and the room schedule. Typically 3–4 months.', 'embroidery/headboards/'],
  ['Embroidered headboard panels', 'The embroidered panel supplied to your upholsterer, who builds the finished headboard.', 'embroidery/headboards/'],
  ['Leather and hide headboards', 'Headboards wrapped in leather or hair-on hide, with cut, layered and stitched trims. Typically 2–4 months.', 'leather/']
];
const headboards = shell({
  path:'headboards/', up:'../', crumbName:'Headboards',
  title:'Custom Hotel Headboards: Embroidered & Leather | ARTILIER',
  desc:'Custom headboards for hotels and residences: hand-embroidered or wrapped in leather and hide, made to your drawing and room schedule. Trade only.',
  lb:'Headboards · Made to the room schedule', h1:'Headboards,<br>', h1it:'one room or every room.',
  lead:`<p class="bd">Custom headboards for hotel rooms and private residences, made to the designer’s drawing: hand-embroidered, or wrapped in leather or hair-on hide. Complete headboards, or the embroidered panel for your upholsterer. Each room type is resolved once in sample and the repeat headboards are made to that approval.</p>
    <div class="wp-meta"><span><b>Embroidery · leather · hide</b></span><span>Hotel room schedules</span><span>No fixed minimum</span></div>`,
  nodes:[ hubService('headboards/', 'Custom headboards for hotels and residences', 'Custom headboard development and manufacture', 'Hand-embroidered and leather or hide headboards made to the designer’s drawing and a hotel’s room schedule, developed and sampled in New Delhi.'),
    offerCatalog('headboards/', 'Headboards', HB_ITEMS) ],
  body:`
${sec('Three routes', 'Choose how', 'it is specified.', `<div class="cols2">
    <div class="prose">
      <h3><a href="../embroidery/headboards/">Embroidered headboards</a></h3>
      ${facts([['Complete','We make the upholstered headboard with the embroidery built in'],['Panel only','We supply the embroidered panel; your upholsterer builds the headboard'],['Techniques','Zardozi, zari, aari, raffia, hand embroidery, appliqué'],['Timing','Typically 3–4 months; complex projects up to 6'],['Strike-off','Where part of the project: typically 2–3 weeks once the design is approved']])}
    </div>
    <div class="prose">
      <h3><a href="../leather/">Leather and hide headboards</a></h3>
      ${facts([['Forms','Wrapped in leather or hair-on hide'],['Trims','Cut, layered and stitched leather'],['Leathers','Hair-on cowhide, smooth and metallic leathers'],['Timing','Typically 2–4 months; complex designs up to 6'],['Sample','Approved before production']])}
    </div>
  </div>`)}
${sec('In the making', 'Worked', 'by hand.', `<div class="gal">${[['e6','Embroidery on the frame'],['e8','Embroidered panel'],['l6','Layered leather trim'],['l3','Hide, top-stitched']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, '../', false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div>`, { dark:true })}
${sec('Hotel room schedules', 'Resolved once,', 'made to approval.', `<div class="prose">
    <p>Hotel headboards are specified against a room schedule. Quantities, room types and the production sequence are agreed against it at quotation. Each room type is resolved once, with the drawing, materials and the sample or strike-off, and the repeat headboards for that room type are made to that approval.</p>
    <p>For UK contract interiors, we supply the embroidered panel or the hide and leather work to your upholsterer, who completes the headboard to the tested construction the project requires. We do not hold fire-test reports for complete headboards.</p>
    <p>Where the scheme pairs headboards with <a href="../wall-panels/">wall panels</a>, rugs or <a href="../inlay/">inlay bedside tables</a> for the same rooms, they are developed together so colour and motif carry across. See <a href="../hospitality/">hospitality programmes</a>, and <a href="uae-gulf/">headboards for hotels in Dubai and the Gulf</a>.</p>
  </div>`)}
${sec('What to send', 'A useful', 'headboard brief.', list([
  '<b>Elevation or drawing</b> of the headboard, with dimensions',
  '<b>Route</b>: complete headboard, or embroidered panel for your upholsterer',
  '<b>Material</b>: embroidery, leather or hide, or ask us to recommend one',
  '<b>Quantities by room type</b>, if for a hotel',
  '<b>Specification requirements</b>: any documentation or testing the project needs',
  '<b>Delivery country</b> and the target date on site'
]), { dark:true })}
${sec('Questions', 'Before you', 'brief us.', qa([
  ['Do you make custom headboards for hotels?', 'Yes. Embroidered and leather or hide headboards are made to the designer’s drawing and the hotel’s room schedule. Each room type is approved in sample before the repeat headboards are made.'],
  ['Can you supply only the embroidered panel?', 'Yes. We supply the embroidered panel and your upholsterer builds the finished headboard. This suits projects where the frame, foam or fixing detail is already specified by your joinery or upholstery partner.'],
  ['Do you make leather headboards?', 'Yes. Headboards wrapped in leather or hair-on hide, with cut, layered and stitched trims, made to the drawing. Production typically takes 2–4 months, depending on the design.'],
  ['Is there a minimum order?', 'No fixed minimum order quantity. One headboard or a full room schedule; each project is assessed on its design, technical requirements and production specification.'],
  ['Can headboards be tested to a project’s requirements?', 'We do not hold product certifications. Project-specific testing and documentation can be discussed during specification and must be agreed before the order is accepted.']
]))}
${ctaBlock('../', 'contact/?type=hospitality', 'Send a headboard brief', [['embroidery/headboards/','Embroidered headboards'],['leather/','Leather and hide'],['headboards/uae-gulf/','UAE & Gulf hotels'],['wall-panels/','Wall panels'],['hospitality/','Hospitality'],['guides/briefing-an-embroidery-commission/','Briefing embroidery']])}`
});

/* ── /headboards/uae-gulf/ (9 Dec 2026) ──
   For the buyer query "custom embroidered or leather headboards supplier for a
   hotel project in Dubai": Perplexity named only Dubai-local workshops. Every
   fact restates /headboards/, /trade/uae/, /embroidery/uae/ or the Saudi
   import note. No certification, fire, delivery-date or installation claims. */
const headboardsGulf = shell({
  path:'headboards/uae-gulf/', up:'../../', crumbName:'UAE & Gulf',
  title:'Custom Hotel Headboards for Dubai, UAE & the Gulf | ARTILIER',
  desc:'Custom embroidered and leather or hide headboards for hotel projects in Dubai, Abu Dhabi, Riyadh and the Gulf, made to your room schedule. Trade only.',
  lb:'Headboards · UAE & Gulf', h1:'Hotel headboards for<br>', h1it:'Dubai and the Gulf.',
  lead:`<p class="bd">For hospitality designers, architects and FF&amp;E and procurement teams working on hotels in Dubai, Abu Dhabi, Riyadh, Jeddah, Doha and across the Gulf: custom headboards made to the designer’s drawing and the hotel’s room schedule, hand-embroidered or wrapped in leather or hair-on hide. Complete headboards, or the embroidered panel for your upholsterer. Each room type is resolved once in sample, and the repeat headboards are made to that approval in our New Delhi studio.</p>
    <div class="wp-meta"><span><b>UAE &amp; Gulf hotel projects</b></span><span>Embroidery · leather · hide</span><span>No fixed minimum</span></div>`,
  nodes:[ { ...service('headboards/uae-gulf/', 'Custom hotel headboards for UAE and Gulf projects', 'Custom headboard development and manufacture',
    'Hand-embroidered and leather or hide headboards made to the designer’s drawing and a hotel’s room schedule, for hospitality projects in the UAE, Saudi Arabia and the wider Gulf, developed and sampled in New Delhi.',
    'Hospitality designers, architects, FF&E and procurement teams'),
    'areaServed':[country('United Arab Emirates','AE'), country('Saudi Arabia','SA'), country('Qatar','QA'), country('Kuwait','KW'), country('Bahrain','BH'), country('Oman','OM')] } ],
  body:`
${sec('Two materials', 'Embroidered,', 'or leather and hide.', `<div class="cols2">
    <div class="prose">
      <h3><a href="../../embroidery/headboards/">Embroidered headboards</a></h3>
      ${facts([['Complete','We make the upholstered headboard with the embroidery built in'],['Panel only','We supply the embroidered panel; your upholsterer builds the headboard'],['Techniques','Zardozi, zari, aari, raffia, hand embroidery, appliqué'],['Timing','Typically 3–4 months; complex projects up to 6'],['Strike-off','Where part of the project: typically 2–3 weeks once the design is approved']])}
    </div>
    <div class="prose">
      <h3><a href="../../leather/">Leather and hide headboards</a></h3>
      ${facts([['Forms','Wrapped in leather or hair-on hide'],['Trims','Cut, layered and stitched leather'],['Leathers','Hair-on cowhide, smooth and metallic leathers'],['Timing','Typically 2–4 months; complex designs up to 6'],['Sample','Approved before production']])}
    </div>
  </div>`)}
${sec('In the making', 'Worked', 'by hand.', `<div class="gal">${[['e6','Embroidery on the frame'],['e8','Embroidered panel'],['l6','Layered leather trim'],['l3','Hide, top-stitched']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, '../../', false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div>`, { dark:true })}
${sec('Room schedules', 'Resolved once,', 'made to approval.', `<div class="prose">
    <p>Gulf hotel projects are usually briefed as a schedule of room types: standard rooms, suites and the presidential or royal suite, each with its own headboard. Quantities, room types and the production sequence are agreed against the schedule at quotation. Each room type is resolved once, with the drawing, materials and the sample or strike-off, and the repeat headboards for that room type are made to that approval.</p>
    <p>Metal-thread zardozi and zari read from across a suite and hold up close; aari, raffia and hand embroidery give matt, textured surfaces where metal would be too much. Where the scheme pairs headboards with <a href="../../wall-panels/">wall panels</a>, <a href="../../trade/uae/">rugs</a> or <a href="../../inlay/">inlay bedside tables</a> for the same rooms, they are developed together so colour and motif carry across.</p>
  </div>`)}
${sec('Working together', 'An hour and a half', 'apart.', `<div class="prose">
    <p>New Delhi (IST, UTC+5:30) is one hour thirty minutes ahead of the UAE (GST, UTC+4), so most of a Dubai or Abu Dhabi working day overlaps with ours. Saudi Arabia (AST, UTC+3) is two hours thirty minutes behind New Delhi, and its working week runs Sunday to Thursday. Briefs, drawings and approvals move by email, and for a quick question you can also <a href="https://wa.me/919828030095" target="_blank" rel="noopener">WhatsApp the studio</a>. Samples and strike-offs are approved in the hand before production.</p>
  </div>`, { dark:true })}
${sec('Terms', 'Quoted', 'per project.', `<div class="prose">
    <p>Prices are quoted in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Duties and import requirements depend on the project’s importer of record and are confirmed for each project. Orders are contracted, invoiced and exported by Art Avenue Pvt. Ltd. Installation is carried out by the project’s appointed contractor.</p>
  </div>`)}
${sec('What to send', 'A useful', 'Gulf headboard brief.', list([
  '<b>Elevation or drawing</b> of each headboard, with dimensions',
  '<b>Room schedule</b>: room types and quantities',
  '<b>Route</b>: complete headboard, or embroidered panel for your upholsterer',
  '<b>Material</b>: embroidery, leather or hide, or ask us to recommend one',
  '<b>Specification requirements</b>: any documentation or testing the project needs',
  '<b>Delivery</b>: emirate or country, the fit-out contractor, and the target date on site'
]), { dark:true })}
${sec('Questions', 'From Gulf', 'hotel projects.', qa([
  ['Do you make custom headboards for hotels in Dubai and the Gulf?', 'Yes. Embroidered and leather or hide headboards are made to the designer’s drawing and the hotel’s room schedule, for projects in the UAE, Saudi Arabia, Qatar, Kuwait, Bahrain and Oman. Each room type is approved in sample before the repeat headboards are made.'],
  ['Can you supply only the embroidered panel to our upholsterer in Dubai?', 'Yes. We supply the embroidered panel and your upholsterer builds the finished headboard. This suits projects where the frame, foam or fixing detail is already specified by your joinery or upholstery partner.'],
  ['How long do hotel headboards take?', 'Embroidered headboards typically take 3–4 months, and leather or hide headboards 2–4 months, depending on the design; complex projects may take up to 6 months. Where a strike-off is part of the project, it typically takes 2–3 weeks once the design is approved.'],
  ['Is there a minimum order?', 'No fixed minimum order quantity. One headboard or a full room schedule; each project is assessed on its design, technical requirements and production specification.'],
  ['Can headboards be tested to a project’s requirements?', 'We do not hold product certifications. Project-specific testing and documentation can be discussed during specification and must be agreed before the order is accepted.'],
  saImport,
  ['Who do we contract with?', 'Art Avenue Pvt. Ltd. ARTILIER is its trade studio; orders are contracted, invoiced and exported through that company.']
]))}
${ctaBlock('../../', 'contact/?type=hospitality', 'Send a headboard brief', [['headboards/','All headboards'],['embroidery/headboards/','Embroidered headboards'],['leather/','Leather and hide'],['embroidery/uae/','Embroidery for the UAE & Gulf'],['trade/uae/','Rugs for UAE projects'],['hospitality/','Hospitality']])}`
});

const europe = shell({
  path:'trade/europe/', up:'../../', crumbName:'Europe',
  title:'Bespoke Rugs, Embroidery & Wall Panels for Europe | ARTILIER',
  desc:'Bespoke rugs, hand embroidery, hide and leather, stone inlay and inlay furniture for interior designers in Europe. Quoted in EUR. Trade only.',
  lb:'Trade · Europe', h1:'Made in New Delhi,<br>', h1it:'for European studios.',
  lead:`<p class="bd">For interior designers, architects and hospitality teams in Paris, Milan, Berlin, Amsterdam, Madrid and across Europe: rugs, hand embroidery, hide and leather, stone and shell inlay, inlay furniture and wall works, developed from your drawing in our New Delhi studio and approved in sample before production. Quotes in EUR or USD.</p>
    <div class="wp-meta"><span><b>Quoted in EUR</b></span><span>From your drawing</span><span>No fixed minimum</span></div>`,
  nodes:[ { ...service('trade/europe/', 'Bespoke interior craft for European design studios', 'Bespoke rugs, embroidery, leather, stone and inlay furniture for design practices',
    'Custom rugs, hand-embroidered wall panels and headboards, hide and leather panels, stone and shell inlay, mother-of-pearl and bone inlay furniture and wall works for interior designers and architects in Europe, developed and sampled in New Delhi.',
    'Interior designers, architects, hospitality designers and design practices'), 'areaServed':[{'@type':'Place','name':'Europe'}, country('France','FR'), country('Germany','DE'), country('Italy','IT'), country('Netherlands','NL'), country('Spain','ES'), country('Switzerland','CH')] } ],
  body:`
${sec('What we make', 'Every surface', 'in the room.', list([
  '<b><a href="../../collection/">Rugs</a></b>: hand-knotted, hand-tufted and flatweave, from the collection or your artwork, made to size',
  '<b><a href="../../wall-panels/">Wall panels</a></b>: hand embroidery, hide and leather, stone and shell inlay, and relief',
  '<b><a href="../../headboards/">Headboards</a></b>: embroidered, or wrapped in leather or hide',
  '<b><a href="../../embroidery/fabrics/">Embroidered fabric</a></b> by the metre, for upholstery and curtains',
  '<b><a href="../../inlay/">Inlay furniture</a></b>: mother-of-pearl and bone tables, consoles and chests',
  '<b><a href="../../stone/">Stone</a></b>: inlaid table tops, panels and joinery'
]) + `<p class="bd" style="margin-top:22px">Work already in Europe: <a href="../../projects/hotel-suite-germany/">hand-embroidered wall panels in zardozi and dabka for a hotel suite in Germany</a>, completed in 2025.</p>`)}
${sec('Working together', 'Hours apart,', 'not days.', `<div class="prose">
    <p>New Delhi (IST, UTC+5:30) is four and a half hours ahead of Central European Time in winter and three and a half hours ahead in summer, so a European morning overlaps with our afternoon. Briefs, drawings and approvals move by email, and for a quick question you can also <a href="https://wa.me/919828030095" target="_blank" rel="noopener">WhatsApp the studio</a>. Samples and strike-offs are approved in the hand before production. For French-speaking studios: <a href="../../fr/">ARTILIER en français</a>.</p>
  </div>`, { dark:true })}
${sec('Terms', 'Quoted', 'per project.', `<div class="prose">
    <p>Prices are quoted in EUR or USD, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Duties and import requirements depend on the project’s importer of record and are confirmed for each project. Orders are contracted, invoiced and exported by Art Avenue Pvt. Ltd. Installation is carried out by the project’s appointed contractor.</p>
  </div>`)}
${sec('Questions', 'From European', 'practices.', qa([
  ['Do you quote in euros?', 'Yes. Prices are quoted in EUR or USD, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air.'],
  ['Is there a minimum order?', 'No fixed minimum order quantity. A single rug, panel or piece is welcome.'],
  ['Can we approve samples before production?', 'Yes. Rugs are proved in a strike-off; embroidery has a strike-off where one is required; leather, stone, inlay and wall works have a sample. Each is approved before production.'],
  ['What are the lead times?', 'Rugs usually take 6–12 weeks from strike-off approval. Embroidered wall panels and headboards typically take 3–4 months, embroidered fabric 6–8 weeks, leather 2–4 months, stone and inlay furniture 6–8 weeks after sample approval, and wall works 4–12 weeks from sample approval.']
]), { dark:true })}
${ctaBlock('../../', 'contact/', 'Discuss a European project', [...marketLinks('europe'), ['fr/','Français'], ['wall-panels/','Wall panels'], ['headboards/','Headboards']])}`
});

/* ── /samples/: sample requests and technical documents (8 Dec 2026) ──
   Two short forms, both sent by enquiry.js to the same Formspree endpoint and
   told apart by form_type. Studio sample set only (decided 4 Dec 2026): we
   promise to confirm what can be sent for a named project, not a box on
   request. Technical sheets are issued per product once the specification is
   confirmed; fire, acoustic and CAD items are asked as requirements, never
   offered as data we hold. */
const checks = (name, items) => `<div class="chips">${items.map(v => `<label><input type="checkbox" name="${name}" value="${esc(v)}"> ${esc(v)}</label>`).join('')}</div>`;
const CRAFT_LIST = ['Hand embroidery', 'Stone and shell inlay', 'Leather and hide', 'Rugs: construction and yarn', 'Mother-of-pearl and bone inlay', 'Wall works and other crafts'];
const sampleForm = `
<form class="fx" id="sampleForm" action="${FORM_ENDPOINT}" method="post" data-enquiry data-endpoint="${FORM_ENDPOINT}" data-confirm novalidate>
  <input type="hidden" name="form_type" value="sample_request"><input type="hidden" name="sector" value="samples">
  <div class="row">
    <div class="f"><label for="s-n">Name *</label><input id="s-n" name="name" type="text" required autocomplete="name" maxlength="120"></div>
    <div class="f"><label for="s-em">Email *</label><input id="s-em" name="email" type="email" required autocomplete="email" maxlength="160"></div>
  </div>
  <div class="row">
    <div class="f"><label for="s-st">Studio or company *</label><input id="s-st" name="studio" type="text" required autocomplete="organization" maxlength="160"></div>
    <div class="f"><label for="s-sg">Project stage</label><select id="s-sg" name="project_stage"><option value="">Select</option><option>Concept</option><option>Design development</option><option>Specification or tender</option><option>Procurement</option></select></div>
  </div>
  <div class="f"><label for="s-rt">Request</label><select id="s-rt" name="request_type"><option>Paid samples of the crafts</option><option>Paid sample or strike-off of our design</option></select></div>
  <fieldset><legend>Samples you want to see</legend>${checks('samples_wanted', CRAFT_LIST)}</fieldset>
  <div class="row">
    <div class="f"><label for="s-pj">Project and location</label><input id="s-pj" name="project_location" type="text" maxlength="160" placeholder="e.g. 120-key hotel, Dubai"></div>
    <div class="f"><label for="s-dc">Send samples to (city, country)</label><input id="s-dc" name="delivery_country" type="text" maxlength="120"></div>
  </div>
  <div class="f"><label for="s-ms">What the samples are for *</label><textarea id="s-ms" name="brief" required maxlength="3000" rows="3" placeholder="The rooms, the scheme, colours or a reference you want us to match."></textarea></div>
  <button type="submit" class="cta" style="justify-content:center">Request samples <span>→</span></button>
  <p class="f-note" style="text-align:center;margin-top:-4px">Samples are paid, with courier included. Whether the sample fee counts towards the order depends on the piece, and we agree that with you.</p>
  <p class="f-status" id="sampleFormStatus" role="status" aria-live="polite"></p>
</form>`;
const specForm = `
<form class="fx" id="specForm" action="${FORM_ENDPOINT}" method="post" data-enquiry data-endpoint="${FORM_ENDPOINT}" data-confirm novalidate>
  <input type="hidden" name="form_type" value="spec_request"><input type="hidden" name="sector" value="specification">
  <div class="row">
    <div class="f"><label for="p-n">Name *</label><input id="p-n" name="name" type="text" required autocomplete="name" maxlength="120"></div>
    <div class="f"><label for="p-em">Email *</label><input id="p-em" name="email" type="email" required autocomplete="email" maxlength="160"></div>
  </div>
  <div class="row">
    <div class="f"><label for="p-st">Studio or company *</label><input id="p-st" name="studio" type="text" required autocomplete="organization" maxlength="160"></div>
    <div class="f"><label for="p-ro">Your role</label><select id="p-ro" name="role"><option value="">Select</option><option>Interior designer</option><option>Architect</option><option>FF&amp;E or procurement</option><option>Purchasing agent</option><option>Developer or operator</option><option>Other</option></select></div>
  </div>
  <fieldset><legend>Products</legend>${checks('products', ['Embroidered wall panels', 'Embroidered headboards', 'Embroidered fabric', 'Stone inlay', 'Leather and hide panels', 'Rugs', 'Inlay furniture', 'Wall works and other crafts'])}</fieldset>
  <fieldset><legend>What the project needs</legend>${checks('documents_needed', ['Dimensions and construction', 'Lead times and sampling', 'Materials and care', 'Packing and shipping', 'Fire-testing requirement', 'Acoustic requirement', 'CAD or shop drawings'])}</fieldset>
  <div class="f"><label for="p-ms">Standards, quantities or notes *</label><textarea id="p-ms" name="brief" required maxlength="3000" rows="3" placeholder="Name any standard the project specifies, the quantities, and the date you need the documents by."></textarea></div>
  <button type="submit" class="cta" style="justify-content:center">Request the documents <span>→</span></button>
  <p class="f-status" id="specFormStatus" role="status" aria-live="polite"></p>
</form>`;
/* Trade capabilities PDF, released for an email (Phase 2 of the 90-day plan,
   21 Dec 2026). For designers at concept stage who are not ready to brief a
   project. enquiry.js sends it to Formspree as form_type capabilities_download,
   fires a capabilities_download event (not generate_lead) and then shows the
   link. Source and build: tools/capabilities/. */
const CAPS_PDF = '/assets/downloads/artilier-trade-capabilities.pdf';
const capsForm = `
<form class="fx" id="capsForm" action="${FORM_ENDPOINT}" method="post" data-enquiry data-endpoint="${FORM_ENDPOINT}" data-download="${CAPS_PDF}" novalidate>
  <input type="hidden" name="form_type" value="capabilities_download"><input type="hidden" name="sector" value="capabilities">
  <div class="row">
    <div class="f"><label for="k-n">Name *</label><input id="k-n" name="name" type="text" required autocomplete="name" maxlength="120"></div>
    <div class="f"><label for="k-em">Email *</label><input id="k-em" name="email" type="email" required autocomplete="email" maxlength="160"></div>
  </div>
  <div class="row">
    <div class="f"><label for="k-st">Studio or company</label><input id="k-st" name="studio" type="text" autocomplete="organization" maxlength="160"></div>
    <div class="f"><label for="k-ro">Your role</label><select id="k-ro" name="role"><option value="">Select</option><option>Interior designer</option><option>Architect</option><option>FF&amp;E or procurement</option><option>Art consultant</option><option>Other</option></select></div>
  </div>
  <button type="submit" class="cta" style="justify-content:center">Get the PDF <span>→</span></button>
  <p class="f-note" style="text-align:center;margin-top:-4px">Ten pages, about 3 MB. We may write once to ask about your project; no mailing list.</p>
  <p class="f-status" id="capsFormStatus" role="status" aria-live="polite"></p>
</form>`;
const samples = shell({
  path:'samples/', up:'../', crumbName:'Samples and specification',
  title:'Trade Samples & Specification Requests | ARTILIER',
  desc:'Request samples for a live project, or the technical details your specification needs: dimensions, construction, lead times and sampling. Trade only.',
  lb:'Trade · Samples and specification', h1:'Samples and', h1it:' specification.',
  lead:`<p class="bd">For interior designers, architects and procurement teams with a live project. Ask for samples of the crafts you are considering, or for the technical details your specification needs. Both go straight to the studio in New Delhi and are answered individually.</p>
    <div class="wp-meta"><span><b>For live projects</b></span><span>Answered individually</span><span>No fixed minimum</span></div>`,
  nodes:[],
  scripts:`\n<script defer src="../assets/js/enquiry.js?v=9"></script>`,
  body:`
<div id="capabilities"></div>
${sec('Capabilities', 'The studio', 'in ten pages.', `<div class="cols2">
    <div class="prose">
      <p>Not ready to brief a project yet? The trade capabilities PDF sets out the crafts, where the work goes, how a project runs, our terms and one finished project, in ten pages you can keep on file or pass to a colleague.</p>
      <p>Leave your name and email and the download opens here.</p>
    </div>
    <div>${capsForm}</div>
  </div>`)}
${sec('Samples', 'See it', 'in the hand.', `<div class="cols2">
    <div class="prose">
      <p>Tell us the project and what you want to see. We confirm which samples we can send for it, the sample fee and the timing before anything is dispatched. Samples are charged, and the quoted fee includes courier.</p>
      <p>A sample of your own design is a separate step: a sample in the real material for embroidery, stone, leather, inlay and other crafts, or a strike-off for rugs. It is made for your approval before production. How each is made and judged is set out in <a href="../guides/strike-offs-and-sampling/">strike-offs and sampling</a>.</p>
    </div>
    <div>${sampleForm}</div>
  </div>`)}
${sec('Specification', 'The details', 'your spec needs.', `<div class="cols2">
    <div class="prose">
      <p>Technical details are issued per product once the specification is confirmed: dimensions and construction, materials, lead times and sampling, packing and dispatch.</p>
      <p>We do not hold product certifications. If the project specifies fire or acoustic testing, or needs shop drawings, tick it and name the standard. We confirm before the order is accepted whether it can be arranged for that product and within the programme.</p>
      <p>Already published: lead times and briefing notes for each craft in the <a href="../guides/">briefing guides</a>, and trade terms on <a href="../trade/">working with us</a>.</p>
    </div>
    <div>${specForm}</div>
  </div>`)}
${sec('Questions', 'Before you', 'ask.', qa([
  ['Is there a minimum order?', 'No fixed minimum order quantity. A single piece is welcome; each project is assessed on its design, technical requirements and production specification.'],
  ['Are samples free?', 'No. Samples are charged, and the quoted sample fee includes courier. We confirm the fee for your project before anything is made or sent.'],
  ['Who are samples for?', 'Interior designers, architects and procurement teams working on a project. ARTILIER is trade only and does not sell to the public.'],
  ['Can you match a colour or a reference?', 'Yes. Send the reference with the request. Colour is matched during development and shown on the strike-off or sample for approval before production.'],
  ['Who contracts and invoices?', 'Art Avenue Pvt. Ltd. ARTILIER is its trade studio; orders are contracted, invoiced and exported through that company.']
]), { dark:true })}
${ctaBlock('../', 'contact/', 'Send a full project brief', [['wall-panels/','Wall panels'],['headboards/','Headboards'],['hospitality/','Hospitality'],['trade/','Trade terms'],['guides/','Briefing guides']])}`
});


const india = shell({
  path:'trade/india/', up:'../../', crumbName:'India', robots:'noindex,follow',
  title:'Bespoke Rugs, Embroidery & Wall Panels in India | ARTILIER',
  desc:'Bespoke rugs, hand embroidery, leather, stone inlay and inlay furniture for architects and designers in India. Quoted in INR with GST invoice. Trade only.',
  lb:'Trade · India', h1:'From the New Delhi studio,<br>', h1it:'for projects in India.',
  lead:`<p class="bd">For architects, interior designers and hospitality teams working in India: rugs, hand embroidery, hide and leather, stone and shell inlay, inlay furniture and wall works, developed from your drawing in our New Delhi studio and approved in sample before production. Quoted in INR, with a GST invoice, and delivered within India.</p>
    <div class="wp-meta"><span><b>Quoted in INR</b></span><span>GST invoice</span><span>No fixed minimum</span></div>`,
  nodes:[ { ...service('trade/india/', 'Bespoke interior craft for design practices in India', 'Bespoke rugs, embroidery, leather, stone and inlay furniture for design practices',
    'Custom rugs, hand-embroidered wall panels and headboards, hide and leather panels, stone and shell inlay, mother-of-pearl and bone inlay furniture and wall works for architects and interior designers in India, developed and sampled in New Delhi.',
    'Architects, interior designers, hospitality designers and design practices'), 'areaServed':[country('India','IN')] } ],
  body:`
${sec('What we make', 'Every surface', 'in the room.', list([
  '<b><a href="../../collection/">Rugs</a></b>: hand-knotted, hand-tufted and flatweave, from the collection or your artwork, made to size',
  '<b><a href="../../wall-panels/">Wall panels</a></b>: hand embroidery, hide and leather, stone and shell inlay, and relief',
  '<b><a href="../../headboards/">Headboards</a></b>: embroidered, or wrapped in leather or hide',
  '<b><a href="../../inlay/">Inlay furniture</a></b>: mother-of-pearl and bone tables, consoles and chests',
  '<b><a href="../../stone/">Stone</a></b>: inlaid table tops, panels and joinery'
]))}
${sec('Terms', 'Quoted', 'per project.', `<div class="prose">
    <p>Prices are quoted in INR, and orders are invoiced with GST from New Delhi by Art Avenue Pvt. Ltd. Delivery within India is arranged as agreed in the quote. Installation is carried out by the project’s appointed contractor. Samples are charged, and the quoted sample fee includes courier.</p>
  </div>`, { dark:true })}
${sec('Questions', 'From practices', 'in India.', qa([
  ['Do you quote in rupees and issue a GST invoice?', 'Yes. Projects in India are quoted in INR and invoiced with GST from New Delhi by Art Avenue Pvt. Ltd.'],
  ['Do you deliver within India?', 'Yes. Delivery within India is arranged as agreed in the quote.'],
  ['Is there a minimum order?', 'No fixed minimum order quantity. A single piece is welcome.'],
  ['Do you sell to homeowners?', 'No. ARTILIER works trade only, with architects, interior designers and hospitality teams.']
]))}
${ctaBlock('../../', 'contact/', 'Discuss a project in India', [['samples/','Samples and specification'], ['wall-panels/','Wall panels'], ['headboards/','Headboards'], ['trade/','Trade terms']])}`
});

/* ── /development/ and /quality/ (Dec 2026 positioning: hand-made surfaces,
   embroidery first). Every statement restates owner-confirmed terms: free
   (comment superseded 10 Dec 2026: human voice, no fixed review time) paid strike-off credited against
   the order (fee never published), 2–3 weeks, reference sample, checks in
   New Delhi, export through Art Avenue Pvt. Ltd. No certifications, fire
   results, tolerances or client names are asserted. Images: Germany hotel-
   suite panels only (made as manufacturer to a design practice, 2025). */
const B_LABEL = 'Made by the studio for a design practice · Germany · 2025';
const devGal = [['pj-germany-6','The design outlined in metallic thread on the frame'],['pj-germany-4','Metallic thread laid over cotton-cord padding, the drawing still visible'],['pj-germany-3','Shell motif and scrollwork being couched'],['pj-germany-8','The finished panel']];
const development = shell({
  path:'development/', up:'../', crumbName:'How we work',
  title:'How We Work: From an Idea to a Hand-Made Piece | ARTILIER',
  desc:'How a designer’s idea becomes a hand-made surface: a conversation, the right craft, usually a paid sample, then production when the piece is right.',
  lb:'How we work', h1:'It starts with<br>a ', h1it:'conversation.',
  lead:`<p class="bd">Every project is different, because every material and every workshop is. This is how things usually unfold, and where they tend not to.</p>
    <div class="wp-meta"><span><b>Discussed individually</b></span><span>Usually a sample first</span><span>Trade only</span></div>`,
  nodes:[ service('development/', 'Development of hand-made surfaces from a designer’s idea', 'Craft and material development, sampling and production', 'Conversation about the design intent, choice of craft and material with specialist workshops, paid samples or material trials where they help, and production once the sample and the project are agreed.', 'Interior designers, architects and hospitality design studios') ],
  body:`
${sec('First', 'Tell us', 'what you’re after.', `<div class="prose"><p>Tell us what you’re trying to achieve: the room, the surface, the feeling, the constraints. A drawing helps, but a photograph, a piece of fabric or a sketch on paper is enough to begin.</p><p>If you’d like an NDA before sharing anything, ask and we’ll send a mutual one.</p></div>`)}
${sec('Then', 'We look for', 'the right craft.', `<div class="prose"><p>The same motif could be embroidered, woven, cut in hide or set in shell, and each gives a different result. We talk to the workshops who would make it, and come back with what we think will work, what might be difficult, and roughly what it could cost.</p><p>How long that takes depends on the idea. We’ll tell you when we expect to have something useful to show you.</p></div>`, { dark:true })}
${sec('Usually', 'A sample', 'in the real material.', `<div class="prose"><p>For most pieces we make a sample in the real technique and material, so you can see how the thread sits on the ground or how the wool takes the colour. Some ideas need two or three rounds. Some need a trial of the material before anyone draws a full design.</p><p>Samples and strike-offs are always paid. The fee covers artisan time, materials and courier, and is credited toward production as agreed in the quote. A sample doesn’t commit either of us to production. Sometimes it tells us the idea needs to go another way. Read more in the guide to <a href="../guides/strike-offs-and-sampling/">strike-offs and sampling</a>.</p></div>`)}
${sec('Drawn first', 'A full-scale', 'cartoon.', `<div class="gal">${[['ws3','Full-scale cartoon with the stitch direction marked'],['ws2','The same design being laid in jute and wool cord'],['ws1','Loop work on a hand-guided machine'],['wsv1','Wool and jute cord being laid, close view']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, '../', false, 'quarter')}<figcaption>${esc(ph)}. Made in our own workshop.</figcaption></figure>`).join('')}</div>`, { intro:'For large panels the design is drawn at full size first, with the direction of every row of stitching marked, so the cord follows the drawing as it is laid.' })}
${sec('On the frame', 'From the drawing', 'to the panel.', `<div class="gal">${devGal.map(([id, ph]) => `<figure class="q">${slotImg(id, ph, '../', false, 'quarter')}<figcaption>${esc(ph)}. ${B_LABEL}.</figcaption></figure>`).join('')}</div>`, { intro:'Embroidered wall panels for a hotel suite, made in 2025 for a design practice. Neither the practice nor the hotel is named. <a href="../projects/hotel-suite-germany/">The project record</a>.' })}
${sec('When it’s right', 'Then', 'we make it.', `<div class="prose"><p>Once you’re happy with the sample and the project makes sense, we agree quantities, price, timing and payment terms in a quotation. We keep a piece of the approved sample, and the work is made to it.</p><p>Hand-made pieces carry small differences from one to the next. That is part of the work, and the sample shows you what to expect. If something isn’t right, we talk it through and put it right under the terms we agreed. See <a href="../quality/">studio samples and finished work</a>.</p></div>`, { dark:true })}
${sec('The commercial side', 'Said', 'plainly.', list([
  'ARTILIER is a studio of Art Avenue Pvt. Ltd., which contracts, invoices and exports the work.',
  'Samples and strike-offs are always paid, covering artisan time, materials and courier, and credited toward production as agreed in the quote.',
  'Payment is usually 50% on order confirmation and 50% before dispatch, once you have approved photographs and our QC. Large multi-room schedules can run 50/20/30, with 20% on first-article approval.',
  'Prices and timing are agreed for each project in the quotation.',
  'We usually quote ex-studio (EXW) New Delhi or Jaipur, or free on board (FOB), and can arrange freight to your port or airport.',
  'Your designs stay yours. We don’t show them without your permission.'
]))}
${ctaBlock('../', 'contact/', 'Discuss a project', [['quality/','Studio samples and finished work'],['workshops/','The workshops'],['samples/','Samples and specification']])}`
});

const quality = shell({
  path:'quality/', up:'../', crumbName:'Studio samples and finished work',
  title:'Samples and the Finished Work: Hand-Made Quality | ARTILIER',
  desc:'How an approved sample guides hand-made production, what natural variation to expect, and how we handle anything that isn’t right. Trade only.',
  lb:'Studio samples and finished work', h1:'Made to the sample<br>you ', h1it:'approved.',
  lead:`<p class="bd">A hand-made piece is never identical to the next. What keeps a project on course is the sample you approved and a clear written description of the piece, both agreed before production starts.</p>
    <div class="wp-meta"><span><b>The approved sample</b></span><span>Natural variation, shown in advance</span><span>Trade only</span></div>`,
  nodes:[ service('quality/', 'Sample approval and finishing of hand-made production', 'Sample approval, production follow-up and finishing', 'Production of hand-made surfaces to a sample approved by the client, with natural variation shown in the sample and any problems resolved under the terms of the quotation.', 'Interior designers, architects and hospitality design studios') ],
  body:`
${sec('The sample', 'What the work', 'is made to.', `<div class="cols2">
    <div class="prose"><p>When you approve a sample, we keep a matching piece. The work is made to it, and to a written description of the piece: size, materials, colours, edges, backing and packing. If the design changes later, we make and approve a new sample.</p></div>
    <div class="prose"><p>On larger orders we can photograph the first finished pieces for you before the rest are made, and send photographs before dispatch. Tell us what you need to see, and we agree it in the quotation.</p></div>
  </div>`)}
${sec('Natural variation', 'What hand-made', 'means.', `<div class="prose"><p>Hand-dyed thread and wool vary from batch to batch. Hide changes in colour and grain across one animal. Shell and bone each have their own figure. Stitches and knots are placed by hand. The sample shows you the range to expect; we would rather show you that honestly than promise a uniformity hand-made work cannot give.</p></div>`, { dark:true })}
${sec('Tolerances', 'What we', 'measure to.', list([
  '<b>Panels and inlay</b> — within ±2–3 mm of the agreed dimensions',
  '<b>Rugs</b> — within ±1.5% of the agreed length and width',
  '<b>Colour and figure</b> — judged against the approved reference sample, within the natural variation it shows'
]), { intro:'Unless the quotation for a project says otherwise.' })}
${sec('If something isn’t right', 'We put it', 'right.', `<div class="prose"><p>Tell us with photographs as soon as you can. If a piece falls outside the agreed specification against the approved reference sample, Art Avenue Pvt. Ltd. corrects or remakes it at its own cost. Natural variation inherent to hand-made materials is not a defect. How transit damage and changes after approval are handled is set out in your quotation.</p><p>Art Avenue Pvt. Ltd. contracts and invoices the work, so there is one company to deal with throughout.</p></div>`, { dark:true })}
${sec('Samples and payment', 'The commercial', 'terms.', list([
  '<b>Samples and strike-offs</b> are always paid. The fee covers artisan time, materials and courier, and is credited toward production as agreed in the quote.',
  '<b>Standard terms</b>: 50% advance on order confirmation, 50% before dispatch on photo and QC approval.',
  '<b>Large multi-room schedules</b>: 50% on order, 20% on first-article approval, 30% before dispatch.'
]))}
${sec('Seeing the work', 'If you’d like', 'to look.', list([
  '<b>Video from the workshop</b>, booked with us, while your pieces are being made. See <a href="../workshops/">the workshops</a>.',
  '<b>An inspection company</b> of your choice, at your cost, before dispatch.',
  '<b>A visit</b> to the New Delhi studio, by appointment.',
  '<b>Inspection before dispatch</b> in New Delhi or at our own workshop in Jaipur, depending on the piece, against the agreed specification and the approved sample.'
]), { dark:true })}
${sec('Fire and compliance', 'What we', 'don’t claim.', `<div class="prose"><p>We don’t hold product certifications, and no fire test is claimed for any product on this site. Framed wall art and residential pieces are not treated like contract upholstery.</p><p>For regulated hospitality projects we often supply finished decorative panels to the project’s contract upholsterer, who builds the upholstered item that must meet the project’s standard, such as BS 5852 Crib 5 for UK contract seating. Where a wall surface needs a reaction-to-fire class, such as EN 13501-1, any treatment and third-party testing are agreed in writing for that project before an order is accepted. Arranging a test is not a guarantee of a result.</p></div>`)}
${ctaBlock('../', 'contact/', 'Discuss a project', [['development/','How we work'],['workshops/','The workshops'],['about/','About the studio']])}`
});

/* ── write ─────────────────────────────────────────────────────────── */
/* /contact/: no sticky "Discuss a project" bar — it linked to the page itself
   and covered the form on phones (SEO audit, 27 Nov 2026). */
const contactPage = contact.replace(/<a class="mcta" id="mcta"[^>]*>[\s\S]*?<\/a>\n?/, '');
/* ── /workshops/ (10 Dec 2026): how the workshop network works. No names,
   towns or artisan directory: identities are disclosed under confidentiality
   when a project needs them (owner rule). Human voice (approved 10 Dec).
   14 Dec 2026 (Ankit): Jaipur may be named as the company's own workshop and
   Delhi NCR as operations; no other production town is named. */
const workshops = shell({
  path:'workshops/', up:'../', crumbName:'The workshops',
  title:'Our Jaipur Workshop and Craft Workshops in India | ARTILIER',
  desc:'Our own workshop in Jaipur, and the embroiderers, weavers, leather workers and inlay craftsmen we work with across India. Video visits for active projects.',
  lb:'The workshops', h1:'The people who ', h1it:'make the work.',
  lead:`<p class="bd">We don’t own one factory that does everything. Our own workshop is in Jaipur, and operations and coordination run from Delhi NCR. Embroidery, weaving, hide and inlay are separate crafts with their own masters, so we also work with established workshops across India whose people do that work every day.</p>
    <div class="wp-meta"><span><b>Own workshop in Jaipur</b></span><span>Chosen for each craft</span><span>Video visits on request</span></div>`,
  nodes:[ service('workshops/', 'Video visits to the workshop for active projects', 'Production visibility for trade clients', 'A live video visit to the workshop making an active project, arranged with the studio.', 'Interior designers, architects and hospitality design studios') ],
  body:`
${sec('How it works', 'Different crafts,', 'different hands.', `<div class="cols2">
    <div class="prose"><p>An embroiderer who works in metallic thread every day works differently from one who works in raffia. A weaver’s loom decides what a flatweave can do. Part of our job is knowing who is right for a piece, and talking it through with them before we promise you anything.</p></div>
    <div class="prose"><p>Every workshop on a project works to the sample you approved. Art Avenue Pvt. Ltd. contracts and invoices the work, whichever workshops make it, so you deal with one company.</p></div>
  </div>`)}
${sec('Our own workshop', 'Made in', 'our workshop.', `<div class="gal">${[['ws3','Full-scale cartoon with the stitch direction marked'],['ws2','Jute and wool cord laid on a large panel'],['ws1','Loop work on a hand-guided chain-stitch machine'],['fw1','Flatweave strike-off on the loom'],['wsv2','Loop and cut pile on a hand-guided chain-stitch machine'],['ws4','Cord guided by hand under the needle'],['ws8','Bugle bead ginkgo leaves on a ground striped with metallic yarn'],['ws6','Studio sample in loop pile, cut pile, couched cord and velvet appliqué']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, '../', false, 'quarter')}<figcaption>${esc(ph)}. Made in our own workshop.</figcaption></figure>`).join('')}</div>`, { intro:'Sampling, finishing and checks before dispatch happen in Delhi or at our own workshop in Jaipur, depending on the piece. See <a href="../embroidery/#own-workshop">embroidery from our workshop</a> and <a href="../collection/flatweave/#making">a flatweave strike-off on the loom</a>.' })}
${sec('See the work', 'A video visit', 'to the workshop.', `<div class="cols2">
    <div class="prose"><p>For active projects we can arrange a live video call from the workshop: the frame or the loom, the materials against your sample, and the people making your pieces. Ask when you approve the sample, or at any point while the work is being made.</p></div>
    <div class="prose"><p><a href="../contact/" class="cta" data-quote="">Ask about a visit <span>→</span></a></p></div>
  </div>`, { dark:true })}
${sec('Confidentiality', 'What we share,', 'and when.', list([
  'We don’t publish a directory of workshops or artisans.',
  'Workshop names and locations are shared when a project needs them, under confidentiality.',
  'Your drawings go to the workshop making them, and no one else. A mutual NDA is available before you send them.'
]))}
${ctaBlock('../', 'contact/', 'Discuss a project', [['development/','How we work'],['quality/','Studio samples and finished work'],['about/','About the studio']])}`
});

const artProgrammes = shell({
  path:'art-programmes/', up:'../', crumbName:'Art programmes for hotels',
  title:'Hand-Made Art Programmes for Hotels | ARTILIER',
  desc:'Hand-made artworks for hotel art programmes: embossed and relief paper, screen print on linen, raffia, embroidered and felt works, and objects. Sampled first.',
  lb:'Art programmes · For art consultancies', h1:'Hand-made art,<br>made to ', h1it:'edition scale.',
  lead:`<p class="bd">For art consultancies and hotel art programmes: one work, or a hundred for every guest room, made by hand from your composition. Each programme usually starts with a sample of one work, and the run is made to the sample you approve.</p>
    <div class="wp-meta"><span><b>From your composition</b></span><span>Sample of one work first</span><span>One piece to a full edition</span></div>`,
  nodes:[ service('art-programmes/', 'Hand-made artwork production for hotel art programmes', 'Artwork and edition production', 'Production of hand-made artworks and editions for hotel art programmes from a consultancy’s compositions: embossed and relief paper, screen print on linen, raffia and natural fibre, embroidered and felt works, and decorative objects, sampled before production.', 'Art consultancies and hospitality art programmes') ],
  body:`
${sec('Techniques', 'What we make', 'for art programmes.', list([
  '<b>Paper</b>: blind embossing and debossing, relief and layered paper on heavyweight cotton or handmade sheets, mounted for hanging.',
  '<b>Print on textile</b>: multi-layer screen print on linen, with hand-applied leaf or metallic detail where the design calls for it.',
  '<b>Raffia and natural fibre</b>: woven, coiled and stitched raffia and palm leaf, flat on the wall or as sculptural pieces.',
  '<b>Embroidered and felt works</b>: hand embroidery, appliqué, couching, beading and cut-felt relief on textile or timber backing. See <a href="../embroidery/">embroidery</a>.',
  '<b>Objects</b>: vessels and decorative pieces in coiled fibre and other hand techniques, made to the design.',
  '<b>Tufted wall pieces</b>: hand-tufted artwork made to hang, with colour changing stitch by stitch and carved outlines. See <a href="../collection/hand-tufted/#wall">rugs for the wall</a>.'
]))}
${sec('How it runs', 'One sample,', 'then the edition.', `<div class="cols2">
    <div class="prose"><p>Send the compositions, renders or references, with sizes and quantities. We come back with the technique we would try, what we would sample, and a rough idea of cost for one piece and for the run. Paper and print are new for us, so every programme here starts with a trial.</p><p>Large works are made in panels sized to the material and the composition, with joins placed where the design allows.</p></div>
    ${list(['<b>Sample</b> of one work, or a full-size section, approved before production','<b>Reference</b>: we keep a matching piece, and the run is made to it','<b>Variation by design</b>: identical across the edition, or varied within limits you set','<b>Packed for export</b>, ready to hang; fixing points matched to your installer'])}
  </div>`, { dark:true })}
${sec('What we do not claim', 'Plainly', 'stated.', list([
  'We do not supply frames, glazing or display stands unless agreed in the quotation.',
  'We do not hold product certifications. Fire, light-fastness or archival requirements are assessed and agreed in writing before an order is accepted.',
  'We publish photographs only of work we have made. Samples for this range are shown on request.'
]))}
${ctaBlock('../', 'contact/', 'Discuss a programme', [['development/','How we work'],['quality/','Studio samples and finished work'],['hospitality/','Hospitality']])}`
});

const built = { 'workshops/index.html':workshops, 'privacy/index.html':privacy, 'contact/index.html':contactPage, 'about/index.html':about, 'projects/index.html':projects, 'hospitality/index.html':hospitality, 'wall-panels/index.html':wallPanels, 'headboards/index.html':headboards, 'headboards/uae-gulf/index.html':headboardsGulf, 'trade/europe/index.html':europe, 'samples/index.html':samples, 'trade/india/index.html':india, 'development/index.html':development, 'quality/index.html':quality, 'art-programmes/index.html':artProgrammes,
  'trade/uae/index.html':uae, 'trade/saudi-arabia/index.html':ksa, 'trade/uk/index.html':uk, 'trade/us/index.html':us, 'fr/index.html':fr, 'embroidery/uae/index.html':embUae, 'embroidery/saudi-arabia/index.html':embKsa, 'embroidery/uk/index.html':embUk, 'embroidery/us/index.html':embUs, 'fr/broderie/index.html':embFr, [G + 'index.html']:guide, '404.html':notFound, 'guides/index.html':guidesHub, [SG + 'index.html']:sampling, [GL + 'index.html']:glossary };
for (const p of projectsData) built[`projects/${p.slug}/index.html`] = projectPage(p);
for (const [f, html] of Object.entries(built)) write(f, html);
console.log(`built ${Object.keys(built).length} phase-3 pages`);

/* ── shell sync for hand-maintained pages ──────────────────────────── */
/* nav + mobile sheet: the new sheet ends with <!-- /mnav --> (it nests divs);
   the old flat sheet ended at its first </div>. */
const NAV_RE = /<nav id="nav"[\s\S]*?<\/nav>\s*<div class="mnav" id="mnav" hidden>(?:[\s\S]*?<!-- \/mnav -->|(?:(?!<div)[\s\S])*?<\/div>)/;
/* Site-wide quote drawer on hand-maintained pages and the homepage: the
   marked block is replaced on every run, or added before </body>. */
const withDrawer = (s, up) => {
  s = s.replace(/\n?<!-- quote-drawer -->[\s\S]*?<!-- \/quote-drawer -->/, '');
  return s.replace('</body>', quoteDrawer(up).replace(/^\n/, '') + '\n</body>');
};
const syncShell = (file, up, { ctaLabel } = {}) => {
  let s = rd(file);
  const navRe = NAV_RE;
  if (!navRe.test(s)) throw new Error('nav block not found in ' + file);
  s = s.replace(navRe, nav(up).trim());
  const foot = footer(up);
  const footBlock = foot.slice(foot.indexOf('<footer>'), foot.indexOf('</footer>') + 9);
  s = s.replace(/<footer>[\s\S]*?<\/footer>/, footBlock);
  s = s.replace(/<a class="mcta" id="mcta" href="[^"]*">([^<]*)/, (m, label) => `<a class="mcta" id="mcta" href="${up}contact/">${ctaLabel || label}`);
  s = s.split(`${up}index.html#brief`).join(`${up}contact/`).split(`${up}index.html#about`).join(`${up}about/`).split(`href="${up}index.html"`).join(`href="${up}"`);
  s = s.replace(/manifest\.json\?v=[0-9a-f]+/g, `manifest.json?v=${MV}`);
  s = s.replace(/slots\.js\?v=[456]/g, 'slots.js?v=7').replace(/pages\.css\?v=[345]/g, 'pages.css?v=7');
  if (!s.includes('pages.css')) s = s.replace(/(<link rel="stylesheet" href="[^"]*collection-tweaks\.css\?v=2">)/, `$1\n<link rel="stylesheet" href="${up}assets/css/pages.css?v=3">`);
  if (!s.includes('analytics.js')) s = s.replace('</head>', `<script defer src="${up}assets/js/analytics.js?v=5"></script>\n</head>`);
  if (!s.includes('nav.css')) s = s.replace(/(<link rel="stylesheet" href="[^"]*pages\.css\?v=\d+">)/, `$1\n<link rel="stylesheet" href="${up}assets/css/nav.css?v=1">`);
  if (!s.includes('nav.js')) s = s.replace('</head>', `<script defer src="${up}assets/js/nav.js?v=1"></script>\n</head>`);
  /* one Organization entity everywhere: replace the inline copy with the shared one */
  s = s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, json) => {
    const data = JSON.parse(json);
    if (Array.isArray(data['@graph'])) data['@graph'] = data['@graph'].map(n => n['@type'] === 'Organization' ? ORG : n);
    return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
  });
  wr(file, withDrawer(s, up));
};
syncShell('collaborations/index.html', '../', { ctaLabel:'Start a collaboration ' });

/* Rugs page (/collection/) is hand-maintained: shell only, its own WebPage graph stays.
   Named designs live at /collection/designs/: shell + a CollectionPage graph rebuilt from the data. */
syncShell('collection/index.html', '../');
/* Rugs page: a plain-text index of every indexable design, grouped by construction,
   so each design page sits two clicks from the homepage. Rebuilt from the data. */
{
  let s = rd('collection/index.html');
  const rows = CATS.map(c => {
    const coll = collections.find(x => x.slug === c.coll);
    const ds = indexable.filter(d => d.collection === c.coll).sort(by);
    if (!ds.length) return '';
    return `\n    <p class="bd"><a href="${c.slug}/"><b>${esc(coll.name)}</b></a> — ${ds.map(d => `<a href="${d.slug}/">${esc(d.name)}</a>`).join(' · ')}</p>`;
  }).join('');
  const block = `<!-- design-index -->\n  <div class="dindex" role="navigation" aria-label="Rug designs by construction" style="margin-top:clamp(28px,4vw,48px);display:grid;gap:10px">${rows}\n  </div>\n  <!-- /design-index -->`;
  const re = /<!-- design-index -->[\s\S]*?<!-- \/design-index -->/;
  if (re.test(s)) s = s.replace(re, block);
  else {
    const anchor = '<div class="brief-a" style="margin-top:clamp(28px,4vw,48px)"><a href="designs/" class="cta">View all designs';
    if (!s.includes(anchor)) throw new Error('design-index anchor not found in collection/index.html');
    s = s.replace(anchor, block + '\n  ' + anchor);
  }
  wr('collection/index.html', s);
}
{
  syncShell('collection/designs/index.html', '../../');
  let s = rd('collection/designs/index.html');
  const url = `${HOST}/collection/designs/`;
  const items = indexable.slice().sort(by);
  const hub = { '@context':'https://schema.org','@graph':[ORG, WEBSITE,
    { '@type':'CollectionPage','@id':`${url}#collection`,'url':url,'name':'Rug designs — hand-knotted, hand-tufted and flatweave',
      'isPartOf':{'@id':`${HOST}/#website`},'about':{'@id':`${HOST}/#organization`},'breadcrumb':{'@id':`${url}#breadcrumb`},'inLanguage':'en',
      'hasPart':CATS.map(c => ({ '@id':`${HOST}/collection/${c.slug}/#collection` })),
      'mainEntity':{ '@type':'ItemList','numberOfItems':items.length,'itemListElement':items.map((d, i) => ({ '@type':'ListItem','position':i + 1,'name':d.name,'url':`${HOST}/collection/${d.slug}/` })) } },
    { '@type':'BreadcrumbList','@id':`${url}#breadcrumb`,'itemListElement':[
      { '@type':'ListItem','position':1,'name':'ARTILIER','item':`${HOST}/` },
      { '@type':'ListItem','position':2,'name':'Rugs','item':`${HOST}/collection/` },
      { '@type':'ListItem','position':3,'name':'Designs','item':url } ] } ] };
  s = s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(hub)}</script>`);
  wr('collection/designs/index.html', s);
}
/* Leather and stone are hand-maintained too: shell + the shared Organization entity. */
syncShell('leather/index.html', '../');
syncShell('stone/index.html', '../');
syncShell('inlay/index.html', '../');
syncShell('collection/design.html', '../');
for (const g of ['briefing-a-stone-commission', 'briefing-a-leather-commission', 'briefing-an-embroidery-commission', 'briefing-an-inlay-commission', 'briefing-a-wall-works-commission'])
  if (existsSync(join(ROOT, 'guides', g, 'index.html'))) syncShell(`guides/${g}/index.html`, '../../');
syncShell('wall-works/index.html', '../');
console.log('synced shell: collaborations, rugs page, designs page, leather, stone, inlay');

/* ── sitemap: canonical, indexable, 200-status URLs only ───────────── */
/* No <lastmod> here: every page is rewritten on each build (shared footer), so a
   build date would claim changes that did not happen. tools/lastmod.mjs adds
   <lastmod> afterwards from a hash of each page's own content. <priority> is
   ignored by Google and was dropped too. */

const urls = [
  ['', '1.0'], ['collection/', '0.9'], ['collection/designs/', '0.9'], ...CATS.map(c => [`collection/${c.slug}/`, '0.8']),
  ['bespoke/', '0.9'], ['hospitality/', '0.9'], ['trade/', '0.8'], ['collaborations/', '0.8'], ['contact/', '0.8'], ['about/', '0.7'],
  ['trade/uae/', '0.8'], ['trade/saudi-arabia/', '0.8'], ['trade/uk/', '0.7'], ['trade/us/', '0.7'], ['trade/europe/', '0.7'], ['fr/', '0.8'], ['wall-panels/', '0.9'], ['headboards/', '0.9'], ['headboards/uae-gulf/', '0.8'], ['samples/', '0.7'], ['development/', '0.8'], ['quality/', '0.8'], ['workshops/', '0.7'], ['art-programmes/', '0.7'],
  ['materials/', '0.7'], ['process/', '0.7'], ['craft/', '0.7'], ['embroidery/', '0.9'], ['leather/', '0.8'], ['stone/', '0.8'], ['inlay/', '0.8'], ['wall-works/', '0.8'], ['embroidery/headboards/', '0.8'], ['embroidery/fabrics/', '0.8'], ['embroidery/uae/', '0.8'], ['embroidery/saudi-arabia/', '0.8'], ['embroidery/uk/', '0.8'], ['embroidery/us/', '0.8'], ['fr/broderie/', '0.8'], ['guides/', '0.6'], ['guides/strike-offs-and-sampling/', '0.7'], ['guides/craft-glossary/', '0.6'], ...GUIDES.map(([slug]) => [`guides/${slug}/`, '0.7']),
  ...(indexProjects ? [['projects/', '0.8']] : []), ...projectsData.map(p => [`projects/${p.slug}/`, '0.7']),
  ...indexable.slice().sort(by).map(d => [`collection/${d.slug}/`, '0.6'])
];
for (const [u] of urls) {           // every listed URL must exist and be indexable
  const f = join(ROOT, u, 'index.html');
  if (!existsSync(f)) throw new Error('sitemap URL has no file: ' + u);
  if (/<meta name="robots" content="noindex/.test(readFileSync(f, 'utf8'))) throw new Error('noindex page in sitemap: ' + u);
}
/* Image extension: every still photograph a page shows (media-slot ids in the
   built HTML, resolved through the media manifest), so photographs that
   slots.js renders client-side — homepage, embroidery — are discoverable in
   image search too. Films are left out (no video sitemap). */
const MEDIA = JSON.parse(rd('assets/media/manifest.json'));
const pageImages = u => {
  const h = readFileSync(join(ROOT, u, 'index.html'), 'utf8');
  const ids = [...new Set([...h.matchAll(/<(?:media|image)-slot[^>]*\bid="([^"]+)"/g)].map(m => m[1]))];
  return ids.map(id => MEDIA[id]).filter(m => m && m.type !== 'video' && m.src)
    .map(m => `${HOST}/assets/media/${m.src.replace(/^\/?assets\/media\//, '')}`);
};
const imgXml = u => pageImages(u).map(src => `\n    <image:image><image:loc>${esc(src)}</image:loc></image:image>`).join('');
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(([u, p]) => { const im = imgXml(u); return im ? `  <url><loc>${HOST}/${u}</loc>${im}\n  </url>` : `  <url><loc>${HOST}/${u}</loc></url>`; }).join('\n')}
</urlset>
`);
console.log(`sitemap: ${urls.length} URLs`);

/* ── media manifest cache key on hand-maintained pages ───────────── */
for (const f of ['index.html', 'collection/index.html', 'collection/design.html']) {
  /* [\w-]+, not hex only: a hand-set key such as "stone1" must be replaced too */
  wr(f, rd(f).replace(/manifest\.json\?v=[\w-]+/g, `manifest.json?v=${MV}`));
}
/* ── homepage: shared nav, shared footer + one Organization graph ── */
{
  let s = rd('index.html');
  /* shared nav too; the homepage keeps its transparent-over-hero start and #top logo */
  s = s.replace(NAV_RE,
    nav('').trim().replace('<nav id="nav" class="s">', '<nav id="nav">').replace('<a href="./" class="logo">', '<a href="#top" class="logo">'));
  if (!s.includes('nav.css')) s = s.replace(/(<link rel="stylesheet" href="[^"]*pages\.css\?v=\d+">)/, `$1\n<link rel="stylesheet" href="assets/css/nav.css?v=1">`);
  if (!s.includes('nav.js')) s = s.replace('</head>', `<script defer src="assets/js/nav.js?v=1"></script>\n</head>`);
  const foot = footer('');
  s = s.replace(/<footer>[\s\S]*?<\/footer>/, foot.slice(foot.indexOf('<footer>'), foot.indexOf('</footer>') + 9));
  const url = `${HOST}/`;
  const g = { '@context':'https://schema.org','@graph':[ORG, WEBSITE,
    { '@type':'WebPage','@id':`${url}#webpage`,'url':url,'name':'Embroidered Wall Panels & Hand-Made Surfaces | ARTILIER',
      'description':'Hand-embroidered wall panels and headboards, rugs, stone inlay and leather, made to your drawing by a master craft studio in New Delhi. Trade only.',
      'isPartOf':{'@id':`${HOST}/#website`},'about':{'@id':`${HOST}/#organization`},'inLanguage':'en',
      'primaryImageOfPage':{ '@type':'ImageObject','url':`${HOST}/assets/media/e7-poster.webp` } } ] };
  s = s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(g)}</script>`);
  wr('index.html', withDrawer(s, ''));
  console.log('synced homepage footer and schema');
}

/* ── hreflang: English ↔ French equivalents (SEO audit, 27 Nov 2026) ─
   Reciprocal tags on both pages of each pair, plus x-default to English.
   Only true equivalents are paired; other /fr/ links stay plain hreflang
   hints on anchors. Idempotent: existing alternates are replaced. */
const HREFLANG = [ ['', 'fr/'], ['embroidery/', 'fr/broderie/'] ];
for (const [en, frp] of HREFLANG) {
  const tags = `<link rel="alternate" hreflang="en" href="${HOST}/${en}">\n<link rel="alternate" hreflang="fr" href="${HOST}/${frp}">\n<link rel="alternate" hreflang="x-default" href="${HOST}/${en}">`;
  for (const f of [`${en}index.html`, `${frp}index.html`]) {
    let s = rd(f).replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?/g, '');
    s = s.replace(/(<link rel="canonical" href="[^"]+">)/, `$1\n${tags}`);
    wr(f, s);
  }
}

/* ── last step: pre-render media into every page (tools/prerender.mjs) ── */
await import('./prerender.mjs');
await import('./assethash.mjs');
