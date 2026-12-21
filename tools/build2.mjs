/**
 * ARTILIER — Phase 2, part 2: commercial pages, pre-rendered collection, sitemap.
 * Every factual statement below is taken from existing homepage copy or
 * repository data. Minimum order, strike-off timing and lead-time range are owner-confirmed (10 Oct 2026). Nothing about certifications, client
 * names, countries served or production locations is asserted.
 */
import { indexable, CATS, HOST, esc, head, nav, footer, crumb, slotImg, graph, breadcrumb, write, collections, designs, manifest, n2, by, home } from './build.mjs';

const up = '../';
/* `parents` (optional) adds intermediate breadcrumb levels, e.g. Embroidery
   above /embroidery/headboards/. Relative paths are derived from the slug depth. */
const page = ({ slug, title, desc, h1, h1it, lb, lead, body, service, schemaExtra = [], ogImage, parents = [], crumbName }) => {
  const url = `${HOST}/${slug}/`;
  const pu = '../'.repeat(slug.split('/').length);
  const crumbs = [
    { name:'ARTILIER', href:home(pu), abs:`${HOST}/` },
    ...parents.map(([n, sl]) => ({ name:n, href:`${pu}${sl}/`, abs:`${HOST}/${sl}/` })),
    { name:crumbName || lb, href:url, abs:url }
  ];
  const nodes = [
    { '@type':'WebPage','@id':`${url}#webpage`,'url':url,'name':title,'description':desc,
      'isPartOf':{'@id':`${HOST}/#website`},'breadcrumb':{'@id':`${url}#breadcrumb`},
      'about':{'@id':`${HOST}/#organization`},'inLanguage':'en' },
    { ...breadcrumb(crumbs), '@id':`${url}#breadcrumb` },
    ...(service ? [{ '@type':'Service','@id':`${url}#service`,'name':service.name,
      'description':service.description,'serviceType':service.serviceType,
      'provider':{'@id':`${HOST}/#organization`},'areaServed':'Worldwide',
      'audience':{'@type':'Audience','audienceType':service.audience || 'Interior designers, architects and design practices'},
      'url':url }] : []),
    ...schemaExtra
  ];
  return head({ title, desc, canonical:url, up:pu, schema:graph(nodes), ogImage })
    + nav(pu) + crumb(crumbs.map(c=>({name:c.name,href:c.href}))) + `
<main id="main">
<header class="wp-hd">
  <div>
    <span class="lb">${esc(lb)}</span>
    <h1 class="d1">${String(h1).replace(/\s*<br>/g, ' <br>')}${h1it?`<span class="it">${h1it}</span>`:''}</h1>
  </div>
  <div>
    ${lead}
  </div>
</header>
${body}
</main>` + footer(pu);
};

const relatedBlock = (links, { u = up, href = 'contact/', label = 'Discuss a project' } = {}) => `
<div class="backhome">
  <a href="${u}${href}" class="cta">${label} <span>→</span></a>
  <div class="backhome-l">${links.map(([h,t])=>`<a href="${u}${h}">${esc(t)}</a>`).join('')}</div>
</div>`;

/* Q&A section (moved up from the embroidery block so /bespoke/ can use it). */
const qaBlock = (rows, lb = 'Practicalities', h2 = 'Before you<br>', h2it = 'brief us.') => `<section class="sec">
  <div class="sec-hd"><div><span class="lb">${esc(lb)}</span><h2 class="d2">${h2}<span class="it">${h2it}</span></h2></div></div>
  <dl class="qa">${rows.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl>
</section>`;

/* ── /bespoke/ ─────────────────────────────────────────────────────── */
const bespoke = page({
  slug:'bespoke', lb:'Bespoke & made-to-measure rugs',
  /* Search Console (Dec 2026): "bespoke rugs", "made to measure rugs", "tailor made
     carpets/rugs" and "custom rugs" were landing on the UAE, Saudi and UK pages at
     positions 29–48. This page now carries the generic intent; country pages link here. */
  title:'Bespoke & Made-to-Measure Rugs for Designers | ARTILIER',
  desc:'Bespoke, made-to-measure and tailor-made rugs from your artwork or CAD: hand-knotted, hand-tufted or flatweave, developed with you and made to size. Trade only.',
  h1:'Bespoke rugs,<br>made to ', h1it:'measure.',
  lead:`<p class="bd">Your artwork, our development. Send artwork, a painting, a CAD file, a colour scheme, a reference image or a floor plan, and we develop it into a finished rug — construction, yarn, colour, scale and finish worked out with you, then proved in a sample before production.</p>
    <div class="wp-meta"><span><b>Made to order</b></span><span>Made to size</span><span>Custom colourways</span></div>`,
  service:{ name:'Bespoke rug development', serviceType:'Custom rug design and manufacture',
    description:'Development of bespoke hand-knotted, hand-tufted and flatweave rugs from a designer’s own artwork, drawing, CAD file, reference image or colour scheme, including construction, yarn and colour development, sampling and production.' },
  body:`
<section class="sec">
  <div class="sec-hd"><div><span class="lb">How it works</span><h2 class="d2">Three stages,<br>one <span class="it">conversation.</span></h2></div>
  <p class="bd">Custom dimensions are not an add-on here — every rug is made to order. Custom colourways are developed against your scheme, and samples are available for approval before production.</p></div>
  <div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Your artwork</span><span class="pd">Painting, drawing, CAD, scheme or reference. Whatever exists — including a rough idea and a floor plan.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Our development</span><span class="pd">Construction, yarn, knot count, pile, colour separation and scale. Strike-offs and colour trials until it reads right.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Your rug</span><span class="pd">Woven to your dimensions, checked against the approved sample, finished and packed in Delhi or Jaipur.</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Made to measure</span><h2 class="d2">Sized to the room,<br>every <span class="it">time.</span></h2></div>
  <p class="bd">Bespoke, custom, made to measure, tailor-made: whichever word your studio uses, the process is the same. The rug is drawn to the floor plan and the furniture rather than to a standard range, approved in a woven strike-off and made to the dimensions you give us. Any size limit for the chosen construction is confirmed before sampling, and a single rug is made as carefully as a full schedule.</p></div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">What you can send</span><h2 class="d2">Whatever stage<br>you are <span class="it">at.</span></h2></div>
  <p class="bd">If information is missing, we will tell you what needs resolving before anything can be costed properly. That conversation is part of the work, not a delay to it.</p></div>
  <div class="mats">
    <div>Your artwork or painting <span>Any medium</span></div>
    <div>A drawing or CAD file <span>Vector or scan</span></div>
    <div>A reference image <span>Starting point</span></div>
    <div>A colour scheme <span>Matched by hand</span></div>
    <div>A floor plan <span>Sizes resolved</span></div>
    <div>Rug dimensions <span>Sized to the project · confirmed before sampling</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Construction</span><h2 class="d2">Which construction<br>a design <span class="it">wants.</span></h2></div>
  <p class="bd">Which construction a design wants is a technical decision, not a style one. We make the recommendation from the artwork, the detail it carries, the traffic it will take and the budget — and prove it in sampling before production. Existing designs in <a href="${up}collection/designs/">the collection</a> can equally be re-scaled and re-coloured to a scheme rather than developed from scratch.</p></div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Sampling and timing</span><h2 class="d2">Proved in a sample,<br>then <span class="it">made.</span></h2></div>
  <p class="bd">Development runs in a fixed order, so you always know what is being decided and when.</p></div>
  <div class="mats">
    <div>Yarn samples <span>Approved in hand</span></div>
    <div>Colour trials <span>Against your scheme</span></div>
    <div>Woven strike-off <span>Sized to the design · 2–3 weeks</span></div>
    <div>Initial cost range <span>Once there is enough information</span></div>
    <div>Lead time <span>Usually 6–12 weeks from strike-off approval</span></div>
    <div>Minimum order <span>None — single pieces welcome</span></div>
    <div>Progress photography <span>At agreed points</span></div>
    <div>Pricing <span>USD or EUR · usually ex-studio or FOB</span></div>
  </div>
  <p class="proc-note" style="color:rgba(247,243,235,.62)">Lead times usually run 6–12 weeks from strike-off approval and can extend to six months in some cases; we confirm the timeline for each project, and costing becomes more precise as the artwork, construction, materials and sampling are resolved. Hand-made production varies with construction, yarn availability and loom capacity — hand-knotting takes longest, hand-tufting is shorter — and we tell you about changes as they arise, not after the fact. Before you write, our <a href="${up}guides/briefing-a-bespoke-rug/" style="color:inherit">guide to briefing a bespoke rug</a> sets out what to send.</p>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Start here</span><h2 class="d2">Send the artwork<br>and the <span class="it">room.</span></h2></div>
  <p class="bd">Attach what you have — artwork, CAD, a scheme or a floor plan — with rug sizes and a target date if you know them. We reply individually with how we would make it and what still needs deciding.</p></div>
  <div class="brief-a">
    <a href="${up}contact/?type=bespoke" class="cta">Brief a bespoke rug <span>→</span></a>
    <a href="mailto:studio@artilier.co" class="cta ol">studio@artilier.co</a>
    <a href="https://wa.me/919828030095" class="cta ol" target="_blank" rel="noopener">WhatsApp the studio</a>
  </div>
</section>
${qaBlock([
  ['Can I create a custom rug from CAD drawings?', 'Yes. Send the CAD file, vector or scanned, with the finished size marked. We work from it for border and layout detail and come back to you if any measurement needs clarifying. Our guide to <a href="'+up+'guides/strike-offs-and-sampling/">strike-offs and sampling</a> explains what you approve before production.'],
  ['How is the size of a made-to-measure rug set?', 'Every rug is made to the size of the project. Very large or unusually shaped pieces are confirmed against the chosen construction before sampling.'],
  ['Which constructions can a bespoke rug be made in?', 'Hand-knotted for fine detail and painterly artwork, hand-tufted for carving and mixed pile heights at a shorter lead time, and flatweave for low, graphic rugs. See <a href="'+up+'collection/hand-knotted/">custom hand-knotted</a>, <a href="'+up+'collection/hand-tufted/">custom hand-tufted</a> and <a href="'+up+'collection/flatweave/">custom flat weave rugs</a>.'],
  ['How long does a bespoke rug take?', 'A woven strike-off is ready 2–3 weeks after the design is approved. Production usually runs 6–12 weeks from strike-off approval, up to six months in some cases.'],
  ['Is there a minimum order?', 'No. A single rug is welcome, and so is a multi-room schedule.'],
  ['Do you ship internationally?', 'Yes. Rugs usually travel rolled. Quotes are in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Practice notes for the <a href="'+up+'trade/uae/">UAE</a>, <a href="'+up+'trade/saudi-arabia/">Saudi Arabia</a>, the <a href="'+up+'trade/uk/">UK</a> and the <a href="'+up+'trade/us/">United States</a>, and for <a href="'+up+'trade/europe/">Europe</a>.'],
  ['Do you work with private clients?', 'No. ARTILIER works trade only — with interior designers, architects, design practices and galleries.']
], 'Questions', 'Bespoke rugs,<br>', 'answered.')}
${relatedBlock([['process/','The full process'],['materials/','Material selection'],['hospitality/','Hospitality & contract'],['collection/designs/','The collection'],['trade/','Working with us']])}`
});

/* ── /trade/ ───────────────────────────────────────────────────────── */
const trade = page({
  slug:'trade', lb:'Trade',
  title:'Trade Studio for Interior Designers & Architects | ARTILIER',
  desc:'A master craft studio for designers, architects and hotels: embroidery, stone inlay, leather, rugs and more, from drawing to export via Art Avenue Pvt. Ltd.',
  h1:'A master craft studio,<br>working ', h1it:'trade only.',
  lead:`<p class="bd">ARTILIER is built around the relationship between art, material and making. Designers, architects and hotels bring us a drawing, a concept or an object, and we work out with them how to make it by hand. Our expertise is embroidery, rugs, stone inlay and leather, and we make a wider range of artisanal surfaces and design objects around them, for residential, villa and hospitality projects.</p>
    <div class="wp-meta"><span><b>Trade only</b></span><span>Designers · architects · hotels</span><span>Made to order</span></div>`,
  service:{ name:'Trade programme', serviceType:'Development and making of hand-made surfaces and objects for design practices',
    description:'Development, sampling, production, quality control and export coordination of embroidery, stone inlay, leather, rugs and other hand-made work for interior designers, architects and hotels. Every piece is made to order.' },
  body:`
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Where we help</span><h2 class="d2">From specification<br>to <span class="it">site.</span></h2></div>
  <p class="bd">Every piece is made to order, in the construction, material, colourway and dimensions the project needs. The pieces shown across this site are references, not stock.</p></div>
  <div class="mats">
    <div>Artwork development <span>From your drawing</span></div>
    <div>Material selection <span>To the application</span></div>
    <div>Construction &amp; specification <span>Technical</span></div>
    <div>Colour matching &amp; sampling <span>Approved in hand</span></div>
    <div>Production <span>Made to order</span></div>
    <div>Quality control &amp; finishing <span>Reviewed in Delhi or Jaipur</span></div>
    <div>Export coordination <span>Documentation</span></div>
  </div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Contracting</span><h2 class="d2">One supplier,<br>one point of <span class="it">coordination.</span></h2></div>
  <p class="bd">ARTILIER is the trade studio of Art Avenue Pvt. Ltd., our registered manufacturing and export company in India. Orders are contracted, invoiced and exported through that entity — one supplier, one point of coordination, established export documentation.</p></div>
  <div class="facts">
    <div><b>Clients</b><span>Trade only — designers · architects · hotels · galleries</span></div>
    <div><b>Sectors</b><span>High-end residential · villas · boutique hospitality</span></div>
    <div><b>Studio</b><span>New Delhi, India</span></div>
    <div><b>Contracting</b><span>Invoiced &amp; exported by Art Avenue Pvt. Ltd.</span></div>
    <div><b>Response</b><span>Every enquiry reviewed individually</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Costing</span><h2 class="d2">What we can say,<br>and <span class="it">when.</span></h2></div>
  <p class="bd">There is no minimum order — we make single pieces as readily as a full hotel schedule. Timing depends on the craft and the piece: many pieces take six to eight weeks once the sample is approved, and larger or more complex work takes longer. Costing follows once construction, materials, dimensions and sampling requirements are understood, and becomes more precise as the artwork is resolved. Prices are quoted in USD or EUR, usually ex-studio (EXW) New Delhi or Jaipur, or FOB / CIF for sea freight and FCA / CIP for air. Payment terms are set out in the quote, and each piece is packed for the way it travels. Hand-made production can vary with materials and workshop capacity, and we communicate changes as they arise. See <a href="${up}process/">the process</a> for where each of those decisions is taken.</p></div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Who we work with</span><h2 class="d2">Practices, not<br><span class="it">shoppers.</span></h2></div>
  <p class="bd">Interior designers, architects and design studios — and the procurement and hospitality teams who specify with them. There is no retail, no cart and no consumer pricing; every enquiry is read and answered individually.</p></div>
  <div class="mats">
    <div>Residential interiors <span>Villas · apartments · private homes</span></div>
    <div>Boutique hospitality <span><a href="${up}hospitality/" style="color:inherit">Hotels &amp; contract</a></span></div>
    <div>Artists &amp; designers <span><a href="${up}collaborations/" style="color:inherit">Collaborations</a></span></div>
    <div>One piece or a schedule <span>Single pieces to multi-room projects</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Working internationally</span><h2 class="d2">Briefed from<br>anywhere, made in <span class="it">Delhi.</span></h2></div>
  <p class="bd">We work with design studios internationally. Market notes cover time zones, terminology and what to include in a brief: <a href="${up}trade/uae/">UAE</a> · <a href="${up}trade/saudi-arabia/">Saudi Arabia</a> · <a href="${up}trade/uk/">United Kingdom</a> · <a href="${up}trade/us/">United States</a> · <a href="${up}trade/europe/">Europe</a> · <a href="${up}fr/" hreflang="fr" lang="fr">en français</a>.</p></div>
</section>
${relatedBlock([['development/','How we work'],['hospitality/','Hospitality & contract'],['process/','The process'],['art-programmes/','Art programmes'],['collection/designs/','The rug collection']])}`
});

/* ── /materials/ ───────────────────────────────────────────────────── */
const materials = page({
  slug:'materials', lb:'Rug materials',
  title:'Rug materials: wool, silk blends, cotton & jute | ARTILIER',
  desc:'New Zealand wool, wool-silk, bamboo silk, cotton, jute and hemp: how ARTILIER selects yarn for each rug design and application, approved before weaving.',
  h1:'Material selection is<br>part of the ', h1it:'design.',
  lead:`<p class="bd">Yarn decides how a rug reads long before the colour does — how light moves across the pile, how the surface wears, how sharply a detail holds. We select and blend for the design and the application, not from a standard menu.</p>
    <p class="bd" style="margin-top:16px">Yarn, spin and dye lot are approved in the hand against your scheme before a loom is set. Where a material is unsuitable for the traffic a room will take, we say so.</p>`,
  service:{ name:'Material selection and development', serviceType:'Rug material specification',
    description:'Selection and blending of rug yarns — including New Zealand wool, hand-spun wool, wool-silk blends, bamboo silk, cotton, allo/hemp and jute — against the design, the scheme and the application, with yarn, spin and dye lot approved before production.' },
  body:`
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">The palette</span><h2 class="d2">Yarns we work<br><span class="it">with.</span></h2></div>
  <p class="bd">Each is chosen for what it does underfoot and in light, not for what it is called on a specification. Blends are developed to the design where no single yarn does the job.</p></div>
  <div class="mats">
    <div>New Zealand wool <span>Pile · durable</span></div>
    <div>Hand-spun wool <span>Pile · character</span></div>
    <div>Wool-silk blend <span>Pile · sheen</span></div>
    <div>Bamboo silk <span>Pile · lustre</span></div>
    <div>Cotton <span>Warp &amp; flatweave</span></div>
    <div>Allo / hemp <span>Texture · natural</span></div>
    <div>Jute <span>Flatweave · natural</span></div>
    <div>Developed blends <span>To the design</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Material and construction</span><h2 class="d2">The two decisions<br>are <span class="it">one.</span></h2></div>
  <p class="bd">A yarn behaves differently in each construction. Hand-knotting holds the finest definition and carries painterly artwork best; <a href="${up}collection/hand-tufted/">hand-tufting</a> allows carving, mixed pile heights and loop-and-cut surfaces; <a href="${up}collection/flatweave/">flatweave</a> sits low and reads graphically. Material is specified against the construction, the detail the artwork carries and the traffic the room will take — and proved in <a href="${up}process/">sampling</a> before a full rug is set on the loom.</p></div>
</section>
${relatedBlock([['collection/hand-knotted/','Hand-knotted designs'],['collection/hand-tufted/','Hand-tufted designs'],['collection/flatweave/','Flatweave designs'],['bespoke/','Bespoke development']])}`
});

/* ── /process/ ─────────────────────────────────────────────────────── */
/* Six stages for every discipline. Step and lead-time wording restates the
   homepage process section (#process) so the two cannot drift apart. */
const PROC = [
  ['01','The idea','A drawing, a photograph, a material or an idea that isn’t a design yet. A mutual NDA first, if you ask for one.'],
  ['02','The conversation','We talk about what the piece needs to do, which crafts could carry it, and what might be difficult. We speak to the workshops and come back with our view and a rough idea of cost.'],
  ['03','A sample, usually','A paid sample or material trial in the real technique. Some ideas need more than one round. The fee includes courier. Whether it counts towards the order depends on the piece, and we agree that with you.'],
  ['04','Agreeing it','If the sample is right and the project makes sense, we agree quantities, price, timing and terms in a quotation. We keep a matching piece of the approved sample.'],
  ['05','Making it','Made in the workshop suited to the craft, to the sample you approved. Hand-made pieces vary a little from one to the next; the sample shows how much.'],
  ['06','Sending it','Packed for export, with documents and freight arranged through Art Avenue Pvt. Ltd. Installation is by your appointed contractor.']
];
const process = page({
  slug:'process', lb:'Process',
  title:'Our Process: From an Idea to the Finished Piece | ARTILIER',
  desc:'How a hand-made piece usually comes together at ARTILIER: the idea, a conversation, usually a paid sample, then agreeing, making and sending it.',
  h1:'From an idea<br>to ', h1it:'delivery.',
  lead:`<p class="bd">This is how a project usually comes together. Not every one follows the same path: some need several samples, some none, and some ideas change direction along the way. See <a href="${up}development/">how we work</a> and <a href="${up}quality/">samples and the finished work</a>.</p>
    <div class="wp-meta"><span><b>Discussed individually</b></span><span>Usually a sample first</span><span>Trade only</span></div>`,
  service:{ name:'Commissioned development and production', serviceType:'Development, sampling, manufacture and export coordination of rugs, embroidery, leather, stone, inlay furniture and wall works',
    description:'Conversation about the idea, choice of craft with specialist workshops, paid samples where they help, then production and export of hand-made pieces.' },
  body:`
<section class="sec">
  <div class="proc">
    ${PROC.map(([n,t,d])=>`<div class="pstep"><span class="pn">${n}</span><span class="pt">${esc(t)}</span><span class="pd">${esc(d)}</span></div>`).join('\n    ')}
  </div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Costing and timing</span><h2 class="d2">Time,<br>roughly <span class="it">speaking.</span></h2></div>
  <p class="bd">Delivery dates are confirmed once we have reviewed the specification. There is no fixed minimum order. Costing becomes more precise as the artwork, construction, materials and sampling requirements are understood. Hand-made production can vary with materials and workshop capacity — we communicate changes as they arise rather than after the fact.</p></div>
  <div class="facts">
    <div><b>Embroidered wall panels &amp; headboards</b><span>Often 3–4 months; longer for complex projects</span></div>
    <div><b>Embroidered fabric</b><span>Often 6–8 weeks; longer for complex work</span></div>
    <div><b>Stone &amp; inlay</b><span>Often 6–8 weeks after sample approval</span></div>
    <div><b>Leather &amp; hide</b><span>Often 2–4 months; longer for complex designs</span></div>
    <div><b>Other crafts and wall works</b><span>Often 4–12 weeks from sample approval, depending on the material</span></div>
    <div><b>Rugs</b><span>Often 6–12 weeks from strike-off approval; the strike-off itself 2–3 weeks</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Where the work sits</span><h2 class="d2">Studio in Delhi,<br>made across <span class="it">India.</span></h2></div>
  <p class="bd">Studio, artwork development, sampling, finishing and quality control sit in New Delhi. Making runs through established workshops across India, selected for what each piece needs — more on that in <a href="${up}craft/">the craft</a>. Before you brief us, the <a href="${up}contact/">contact page</a> links a briefing guide for each discipline.</p></div>
</section>
${relatedBlock([['development/','How we work'],['quality/','Studio samples and finished work'],['craft/','The craft'],['trade/','Trade']])}`
});

/* ── /craft/ ───────────────────────────────────────────────────────── */
/* Structured by production centre. Manufacturing towns are never named on the
   site (tools/check.py blocks them): centres are described by craft, with the
   New Delhi studio named as it is everywhere else. Every photograph below is
   real ARTILIER workshop or studio media from the manifest; captions come
   from the manifest. Every sentence restates existing site copy. */
const centre = (n, lb, h2, h2it, intro, slots, { dark = false, inner = '', todo = '' } = {}) => `
<section class="sec gal-sec${dark ? ' dark' : ''}" id="centre-${n}">
  <div class="sec-hd"><div><span class="lb">${esc(lb)}</span><h2 class="d2">${h2}<span class="it">${h2it}</span></h2></div>
  <p class="bd">${intro}</p></div>${todo ? `\n  <!-- TODO: ${todo} -->` : ''}
  <div class="gal">${slots.map(([id, ph, w]) => `<figure${w ? ` class="${w}"` : ''}>${slotImg(id, ph, up, false, w === 'q' ? 'quarter' : 'gal')}<figcaption data-mf="${esc(id)}"></figcaption></figure>`).join('')}</div>${inner}
</section>`;
const craft = page({
  slug:'craft', lb:'The craft',
  title:'The craft: six disciplines made by hand in India | ARTILIER',
  desc:'Embroidery, stone inlay, leather, rugs, inlay furniture and wall works, made by hand in our own workshop in Jaipur and established workshops across India.',
  h1:'Made by hand,<br>and it ', h1it:'shows.',
  lead:`<p class="bd">ARTILIER is a master craft studio in New Delhi bringing together interior design thinking, material understanding and hands-on manufacturing experience. Our expertise is embroidery, stone inlay, leather and rugs, with inlay furniture, wall works and a wider range of crafts around them, made with workshops across India.</p>
    <div class="wp-meta"><span><b>New Delhi</b></span><span>Made across India</span><span>Made to order</span></div>`,
  body:`
${centre('embroidery', '01 — Embroidery', 'Worked on<br>the ', 'frame.',
  `Zardozi, zari, aari, raffia and hand embroidery. Each piece is worked on the frame in our New Delhi studio and in the established workshops we work with across India, then checked in Delhi or Jaipur before it leaves — for wall panels, framed art, <a href="${up}embroidery/headboards/">headboards</a>, upholstery panels and drapery. <a href="${up}embroidery/">Embroidery at ARTILIER</a>.`,
  [['e2','Embroidery — panel on the frame'], ['pj-germany-3','Embroidery — metal thread close-up'], ['ws2','Embroidery — couched cord on a large panel']])}
${centre('stone-inlay', '02 — Stone, inlay & mother-of-pearl', 'The master<br>', 'atelier.',
  `Semi-precious stone, marble and shell are cut piece by piece and inlaid in the atelier, with mother-of-pearl and abalone set alongside stone. Inlay furniture is made in the workshops we work with: mother-of-pearl or bone cut by hand and laid piece by piece into a coloured resin ground over the carcass, then sanded and finished. <a href="${up}stone/">Stone</a> · <a href="${up}inlay/">Inlay furniture</a>.`,
  [['st3','Stone — mother-of-pearl laid beside rose quartz','q'], ['ip3','Inlay — mother-of-pearl geometric detail','q'], ['ip4','Inlay — bone fish-scale detail','q'], ['st1','Stone — malachite set into marble','q']], { dark:true })}
${centre('rugs', '03 — Rug weaving', 'Looms across<br>', 'India.',
  `Weaving runs through established rug workshops across India, selected for the construction each rug needs rather than for convenience. Construction, yarn, knot count, pile height, colour separation and scale are worked through with the weaving workshop, and yarn, spin and dye lot are approved in the hand before a loom is set. <a href="${up}materials/">Rug materials</a>.`,
  [['cn1','Rug weaving — at the loom','q'], ['w19','Rug weaving — hand tools and yarn','q'], ['m3','Rug weaving — yarn colour library','q'], ['cn2','Rug weaving — finishing','q']],
  { inner:`
  <div class="proc" style="margin-top:clamp(28px,4vw,48px)">
    <div class="pstep"><span class="pn">01</span><span class="pt">Hand-knotted</span><span class="pd">Knot by knot on the loom. Traditional hand-knotting for high-detail, high-density rugs: the finest definition, the longest lead time, and the construction that carries painterly artwork best. <a href="${up}collection/hand-knotted/">See the designs</a>.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Hand-tufted</span><span class="pd">Tufted to the drawing. A more flexible construction for certain designs, textures and project requirements — carving, mixed pile heights and loop-and-cut surfaces, at a shorter lead time. <a href="${up}collection/hand-tufted/">See the designs</a>.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Flatweave</span><span class="pd">Low profile, woven flat. Suited to specific applications and design requirements — lighter, reversible in some constructions, and a different surface underfoot. <a href="${up}collection/flatweave/">See the designs</a>.</span></div>
  </div>
  <p class="bd" style="margin-top:22px">Which construction a design wants is a technical decision, not a style one. We make the recommendation from the artwork, the detail it carries, the traffic it will take and the budget — and prove it in sampling before production.</p>` })}
${centre('new-delhi', '04 — Delhi or Jaipur · Studio, sampling & quality', 'Developed and<br>checked in ', 'Delhi or Jaipur.',
  `Studio, artwork development and coordination sit in New Delhi; sampling, finishing and quality control happen there or at our own workshop in Jaipur, depending on the piece. Leather and wall works are developed here too: pattern, cutting and colour-matching for leather, and form, material and finish for wall works in ceramic, metal, plaster, wood and natural fibre, are worked out against the drawing in our New Delhi studio. Each piece is checked against the specification and the approved sample, then finished and packed in Delhi or Jaipur. <a href="${up}leather/">Leather</a> · <a href="${up}wall-works/">Wall works</a> · <a href="${up}process/">The process</a>.`,
  [['bs1','Studio — specification drawing'], ['b1','Studio — finished pieces laid out for inspection'], ['pj-germany-8','Studio — the finished panel, made for a design practice']],
  { dark:true, todo:'Add studio packing / dispatch photography (none in assets/media yet).', inner:`
  <div class="facts" style="margin-top:clamp(28px,4vw,48px)">
    <div><b>Studio</b><span>New Delhi, India</span></div>
    <div><b>Making</b><span>Established workshops across India</span></div>
    <div><b>Finishing &amp; QC</b><span>Reviewed in Delhi or Jaipur against the approved sample</span></div>
    <div><b>People</b><span>Ankit Vijaivargia · Payal Samal</span></div>
  </div>` })}
<section class="sec" id="wider-range">
  <div class="sec-hd"><div><span class="lb">Beyond the four crafts</span><h2 class="d2">The wider range<br>of <span class="it">hand-made work.</span></h2></div>
  <p class="bd">Around embroidery, rugs, leather and stone inlay, these are other hand-made mediums we explore together on enquiry, with the specialist artisans who practise them. Each starts with a conversation and usually a sample.</p></div>
  <ul class="range-g rv">
    <li><b><a href="${up}inlay/">Bone and mother-of-pearl inlay</a></b>Tables, chests, consoles and cabinet doors</li>
    <li><b>Straw marquetry</b>Panels, screens, boxes and furniture</li>
    <li><b>Bamboo marquetry</b>Cladding for walls and furniture</li>
    <li><b>Mother-of-pearl cladding</b>Furniture, panels and objects</li>
    <li><b>Metal cladding</b>Hammered and patinated sheet on furniture and walls</li>
    <li><b>Cast metal</b>Relief, hardware and objects in brass and bronze</li>
    <li><b>Cast glass</b>Textured panels and objects</li>
    <li><b>Selenite</b>Table tops, wall panels and lit surfaces</li>
    <li><b>Stone mosaic and carving</b>Floors, walls and carved pieces</li>
    <li><b>Dye-stone</b>Coloured stone for tops and panels</li>
    <li><b>Mica</b>Translucent layered panels and shades</li>
    <li><b>Eggshell</b>Crushed shell set in lacquer on panels and furniture</li>
    <li><b>Shagreen</b>Stingray skin on furniture, boxes and trims</li>
    <li><b>Tobacco leaf</b>Pressed leaf on panels and furniture</li>
    <li><b>Parchment</b>Panels, furniture and objects</li>
    <li><b>Wood carving</b>Relief panels, doors and objects</li>
    <li><b>Papier-mâché</b>Objects, lighting and wall pieces</li>
    <li><b><a href="${up}art-programmes/">Sculpted bas-relief paper</a></b>Paper relief and embossing for walls and art programmes</li>
    <li><b>Screen-printed textiles</b>Printed linen and cotton for walls and upholstery</li>
    <li><b><a href="${up}wall-works/">Relief, raffia and fibre</a></b>Hand-cast relief, ceramic, wrapped and knotted fibre for walls</li>
  </ul>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Beyond</span><h2 class="d2">Built around making,<br>not one <span class="it">product.</span></h2></div>
  <p class="bd">ARTILIER is built around art, material and making rather than around a single product. Embroidery, stone inlay, leather and rugs are at the centre, with inlay furniture, wall works, marquetry, cladding and other artisanal design objects around them. The constant is the model: made to order by hand, developed from Delhi, sold trade only. <a href="${up}trade/">How we work with practices</a>.</p></div>
</section>
${relatedBlock([['collection/designs/','The collection'],['embroidery/','Embroidery'],['leather/','Leather'],['stone/','Stone'],['inlay/','Inlay furniture'],['wall-works/','Wall works'],['process/','The process'],['materials/','Materials'],['guides/craft-glossary/','Craft glossary'],['bespoke/','Bespoke development']])}`
});

/* ── embroidery pages ──────────────────────────────────────────────── */
/* Wording source: Stage 5 briefs A–C (v3) and Stage 6 corrections C-05/C-09,
   built from owner facts of 10–11 Oct 2026:
   - wall panels are made and SUPPLIED, never installed by ARTILIER;
   - board-mounted (MDF/timber) panels: standard maximum 8 ft × 4 ft; fabric-only
     panels may be folded where the work allows; joins are project-dependent;
   - no fixed minimum for panels, headboards (both routes) or fabric;
   - lead times: panels and headboards 3–4 months (complex up to 6); fabric
     6–8 weeks (complex up to 6 months); strike-off 2–3 weeks WHERE one is part
     of the project, credit against the order agreed case by case (Ankit, 10 Dec 2026);
   - no product certifications are held.
   Not yet answered by the owner, so deliberately NOT stated: headboard
   installation, fixing hardware, packing and freight (Stage 6 A1–A4); a list
   of suitable grounds (C1); whether every project has a strike-off (B1).
   Media slots e1–e8 render nothing until files are added to the manifest;
   headboard and fabric pages have no photographs yet and show none. */
const EMB_SLOTS = [
  ['e1','Embroidery — chain stitch','w'], ['e2','Embroidery — zardozi panel on the frame',''],
  ['e3','Embroidery — raffia on the frame',''], ['e4','Embroidery — cord stitching','w'],
  ['e5','Embroidery — metal thread','q'], ['e6','Embroidery — large panel','q'],
  ['e7','Embroidery — finished zari and zardozi','q'], ['e8','Embroidery — finished panel','q'],
  ['e9','Embroidery — finished framed panel',''], ['e10','Embroidery — finished panel on a printed ground','w']
];
const gallery = (slots, lb, h2, h2it, intro) => `
<section class="sec gal-sec">
  <div class="sec-hd"><div><span class="lb">${esc(lb)}</span><h2 class="d2">${h2}<span class="it">${h2it}</span></h2></div>${intro ? `
  <p class="bd">${intro}</p>` : ''}</div>
  <div class="gal">${slots.map(([id, ph, w]) => `<figure${w ? ` class="${w}"` : ''}>${slotImg(id, ph, up, false, w === 'full' ? 'full' : w === 'w' ? 'wide' : w === 'q' ? 'quarter' : 'gal')}<figcaption data-mf="${esc(id)}"></figcaption></figure>`).join('')}</div>
</section>`;

/* approved sentences, reused verbatim so the pages cannot drift apart */
const TXT = {
  supply: 'Installation is carried out by the client’s appointed installer or contractor.',
  construction: 'Construction and dimensions are set for each project. Depending on the specification, panels are supplied as a single piece or in sections planned for discreet joins. Fabric-only panels can be folded for shipping where the embroidery and material allow. For panels mounted on MDF or timber board, the standard maximum we currently confirm is 8 ft × 4 ft (approximately 244 × 122 cm) per panel; larger boards need a feasibility check with our supplier. Final dimensions are agreed with the project team once the design, construction and shipping requirements have been reviewed.',
  ground: 'The ground is chosen with the embroidery. Its suitability depends on the technique and stitch density, on whether the panel is supplied fabric-only or mounted on board, and on the project’s requirements. If you have already specified a ground, send it with the brief and we will confirm whether it suits the work, or propose an alternative in development.',
  moq: 'No fixed minimum order quantity. Each project is assessed according to its design, technical requirements and production specifications.',
  leadPanel: 'Production typically takes 3–4 months, depending on the design, specifications and project requirements. More complex projects may require up to 6 months. We confirm a delivery date only after reviewing the specification.',
  leadFabric: 'Typical lead time is 6–8 weeks, depending on the design, ground and quantity. Complex work may take up to 6 months.',
  strike: 'Where a strike-off is part of the project, we make a worked sample of a representative section for your approval before production. It typically takes 2–3 weeks once the design is approved. Production time is separate.',
  strikeShort: 'Where a strike-off is part of the project, it typically takes 2–3 weeks once the design is approved. Production time is separate.',
  spec: 'Project-specific documentation and testing requirements can be discussed during specification. Any required standards and supporting evidence must be assessed and agreed before the order is accepted.',
  noCert: 'We do not hold product certifications. Where a project requires testing or documentation, we will tell you before the order is accepted whether it can be arranged for that product and within that timeline.'
};
const EMB_FAMILY = [['embroidery/','Embroidered wall panels'],['embroidery/headboards/','Embroidered headboards'],['embroidery/fabrics/','Embroidered fabric'],['hospitality/','Hospitality']];

/* ── /embroidery/ — Brief A + C-05 ─────────────────────────────────── */
const embroidery = page({
  slug:'embroidery', lb:'Embroidery · Drawn in thread', crumbName:'Embroidery',
  title:'Embroidered Wall Panels & Wallpaper, Made by Hand | ARTILIER',
  desc:'Hand-embroidered wall panels, on board or for upholstered walls, plus embroidered wallpaper and wallcoverings, made from your drawing or ours. Trade only.',
  h1:'Embroidered wall panels,<br>made for the ', h1it:'room.',
  lead:`<p class="bd">ARTILIER develops, makes and supplies bespoke embroidered wall panels for interior designers and architects working on residential and hospitality interiors — a single framed piece, a run of panels set into joinery, or panels planned across a room from wall to wall. Each design starts from a drawing, ours or yours. ${TXT.supply}</p>
    <div class="wp-meta"><span><b>Worked on the frame</b></span><span>From your drawing or ours</span><span>No fixed minimum</span></div>`,
  service:{ name:'Bespoke embroidered wall panels', serviceType:'Custom embroidered wall panels and wallcoverings — design development, manufacture and supply',
    description:'Development, hand embroidery and supply of bespoke wall panels and wallcoverings for residential and hospitality interiors, from the studio’s designs or a designer’s own drawing. Panels are supplied fabric-only or board-mounted, as a single piece or in sections; installation is by the client’s appointed installer or contractor.' },
  body:`
<section class="sec">
  <div class="sec-hd"><div><span class="lb">The work</span><h2 class="d2">A single wall,<br>or a whole <span class="it">room.</span></h2></div>
  <p class="bd">Each piece is worked on the frame in our New Delhi studio and in the established workshops we work with across India, then checked in Delhi or Jaipur before it leaves. Embroidery is also made for headboards, upholstery and curtains — see <a href="${up}embroidery/headboards/">embroidered headboards</a> and <a href="${up}embroidery/fabrics/">embroidered fabric by the metre</a>.</p></div>
</section>
<section class="sec gal-sec" id="own-workshop">
  <div class="sec-hd"><div><span class="lb">In our workshop</span><h2 class="d2">From the cartoon<br>to the <span class="it">cord.</span></h2></div>
  <p class="bd">A wave panel in jute and wool: drawn full size with the stitch direction marked, then laid row by row in cord on a hand-guided chain-stitch machine. More on <a href="${up}workshops/">our own workshop in Jaipur and the workshops we work with</a>.</p></div>
  <div class="gal">${[['ws3','Full-scale cartoon'],['ws2','Couched cord on a large panel'],['ws1','Loop work on a hand-guided machine'],['wsv1','Wool and jute cord, close view']].map(([id, ph]) => `<figure class="q">${slotImg(id, ph, up, false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div>
</section>
<section class="sec gal-sec" id="studio-sample">
  <div class="sec-hd"><div><span class="lb">Studio sample</span><h2 class="d2">Four textures<br>on one <span class="it">ground.</span></h2></div>
  <p class="bd">A sample panel made in our workshop to show what one ground can carry: loop pile, cut pile, couched cord and velvet appliqué. The loops and cut pile are worked on a hand-guided chain-stitch machine. One hand holds the ground flat and steers it under the needle; the other guides the cord, so the line follows the drawing rather than the machine.</p></div>
  <div class="gal">${[['wsv2','Loop and cut pile on the machine'],['ws4','Cord guided by hand'],['ws5','Loop pile beside cut pile']].map(([id, ph]) => `<figure>${slotImg(id, ph, up, false, 'gal')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}<figure class="w">${slotImg('ws6', 'Studio sample panel', up, false, 'wide')}<figcaption data-mf="ws6"></figcaption></figure><figure>${slotImg('ws7', 'Cut pile against velvet', up, false, 'gal')}<figcaption data-mf="ws7"></figcaption></figure></div>
</section>
<section class="sec gal-sec" id="bead-work">
  <div class="sec-hd"><div><span class="lb">Bead work</span><h2 class="d2">Bugle beads,<br>leaf by <span class="it">leaf.</span></h2></div>
  <p class="bd">Ginkgo leaves in gold and silver bugle beads, each bead set to follow the vein of the leaf, on a woven ground striped with metallic yarn.</p></div>
  <div class="gal"><figure>${slotImg('ws8', 'Beaded ginkgo leaves', up, false, 'gal')}<figcaption data-mf="ws8"></figcaption></figure><figure class="w">${slotImg('ws9', 'Bugle beads, close view', up, false, 'wide')}<figcaption data-mf="ws9"></figcaption></figure></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Techniques</span><h2 class="d2">The stitch the<br>design <span class="it">asks for.</span></h2></div>
  <p class="bd">These are the techniques our embroiderers work in most, often combined on one ground. We recommend the technique once we have seen the design, the scale and how close the work will be viewed. Other techniques on request.</p></div>
  <div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Zardozi</span><span class="pd">Metal threads, wires and coiled purls laid and couched by hand. Raised, reflective relief for panels and framed pieces.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Zari</span><span class="pd">Fine metallic thread worked flat for line, outline and fill — on its own, or with silk and zardozi for contrast between flat and raised.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Aari</span><span class="pd">Chain stitch drawn with a hooked needle on the frame, and on hand-guided chain-stitch machines for larger fields and looped, chenille-like texture.</span></div>
    <div class="pstep"><span class="pn">04</span><span class="pt">Raffia</span><span class="pd">Raffia and natural cord coiled, couched and stitched onto the ground. Heavy, graphic texture for wall panels and headboards.</span></div>
    <div class="pstep"><span class="pn">05</span><span class="pt">Hand embroidery</span><span class="pd">Satin, long-and-short, couching and knot stitches in silk, cotton or wool, for shading, fine detail and large worked grounds.</span></div>
    <div class="pstep"><span class="pn">06</span><span class="pt">Appliqué and loop work</span><span class="pd">Cut fabric laid onto the ground and stitched down, combined with raised loops and couched line — sculptural, tonal surfaces for wall panels.</span></div>
    <div class="pstep"><span class="pn">07</span><span class="pt">Bead work</span><span class="pd">Beads stitched in close fills and lines that follow the shape — on their own, or with zari and zardozi on the same ground.</span></div>
  </div>
</section>
${gallery(EMB_SLOTS, 'On the frame', 'Stitch by ', 'stitch.', 'Work in progress from our embroidery tables.')}
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Wall to wall</span><h2 class="d2">Wallcoverings, wallpaper<br>and whole-wall <span class="it">schemes.</span></h2></div>
  <div><p class="bd">Embroidery can cover a whole wall, not only a panel on it — a hand-embroidered wallcovering, sometimes specified as wall upholstery. Send the elevations with doors, windows and switches marked. We plan the panel layout and the position of the joins with you so the design reads across the wall; depending on the construction, panels are supplied as single pieces or in sections planned for discreet joins. Installation is carried out by your appointed installer or contractor.</p>
  <p class="bd" style="margin-top:16px">We also make embroidered wallpaper: hand embroidery on a wallpaper ground, made for the specific wall and hung by your decorator or installer. Width, ground and backing are confirmed before production, with a strike-off where one is required.</p></div></div>
  <div class="facts">
    <div><b>Made to the elevation</b><span>Panel layout planned on your wall drawings</span></div>
    <div><b>Design across the joins</b><span>Layout and join positions agreed with you before production</span></div>
    <div><b>Techniques</b><span>Zardozi, zari, aari, raffia, hand embroidery and appliqué</span></div>
    <div><b>Supply</b><span>Made and supplied by us; installed by your contractor</span></div>
  </div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Construction and dimensions</span><h2 class="d2">Fabric-only<br>or on <span class="it">board.</span></h2></div>
  <p class="bd">${TXT.construction}</p></div>
  <div class="prose"><p>${TXT.ground}</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Where it is used</span><h2 class="d2">Made for the wall,<br>the bed and the <span class="it">window.</span></h2></div>
  <p class="bd">Tell us what the piece is and where it goes. Size, ground, how it will be mounted or upholstered and how much handling it will take all shape the technique and density we recommend.</p></div>
  <div class="facts">
    <div><b>Wallcoverings</b><span>Panels planned wall to wall, to the elevation</span></div>
    <div><b>Wall panels</b><span>Single panels or runs across a wall, sized to the elevation</span></div>
    <div><b>Framed art</b><span>Embroidered pieces made to be framed or mounted</span></div>
    <div><b>Headboards</b><span><a href="${up}embroidery/headboards/">Complete headboards, or panels for your upholsterer</a></span></div>
    <div><b>Upholstery panels</b><span>Seat, back and side panels for upholstered furniture</span></div>
    <div><b>Fabric by the metre</b><span><a href="${up}embroidery/fabrics/">For upholstery and curtains</a></span></div>
    <div><b>Cushions and drapery</b><span>Embroidered fronts, leading edges and borders</span></div>
  </div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">For hotels and residences</span><h2 class="d2">Suites, corridors<br>and public <span class="it">areas.</span></h2></div>
  <p class="bd">For hospitality, embroidered wall panels are usually specified against a room schedule: a feature wall for each suite type, a run of panels for a corridor or restaurant, a single framed piece for a lobby. One approved design can be repeated across rooms of the same type, with sizes and quantities taken from your schedule.</p></div>
  <div class="prose"><p>Panels can be developed with the <a href="${up}embroidery/headboards/">headboards</a>, rugs and furnishing fabric for the same rooms. See <a href="${up}hospitality/">hospitality programmes</a> for guestrooms, suites and public areas, and the metallic-thread wall panels we made for <a href="../projects/hotel-suite-germany/">a hotel suite in Germany</a>.</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">From drawing to dispatch</span><h2 class="d2">Your drawing,<br>in <span class="it">thread.</span></h2></div>
  <p class="bd">Send artwork, a painting, a CAD file or a reference with the sizes. We resolve technique, thread, colour and ground with you before anything is costed in detail.</p></div>
  <div class="proc">
    <div class="pstep"><span class="pn">01</span><span class="pt">Brief</span><span class="pd">Drawing, elevation or reference; wall dimensions; ground preference; viewing distance; fabric-only or board-mounted; delivery country; who will install.</span></div>
    <div class="pstep"><span class="pn">02</span><span class="pt">Development</span><span class="pd">Technique, stitch density, thread and colour are worked out against the artwork in our New Delhi studio.</span></div>
    <div class="pstep"><span class="pn">03</span><span class="pt">Strike-off</span><span class="pd">${TXT.strike}</span></div>
    <div class="pstep"><span class="pn">04</span><span class="pt">Production</span><span class="pd">${TXT.leadPanel} Each piece is checked in Delhi or Jaipur before it leaves.</span></div>
    <div class="pstep"><span class="pn">05</span><span class="pt">Dispatch</span><span class="pd">Packed to suit the construction and dispatched as agreed in the quote. ${TXT.supply}</span></div>
  </div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Quantity and specification</span><h2 class="d2">One panel<br>or a <span class="it">scheme.</span></h2></div>
  <p class="bd">${TXT.moq}</p></div>
  <div class="prose"><p>${TXT.spec} ${TXT.noCert}</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Experience</span><h2 class="d2">Made for studios<br>we do not <span class="it">name.</span></h2></div>
  <p class="bd">Our embroiderers have produced panels and soft furnishings for international interior design studios. Most of that work was made under confidentiality and is not published. Where we have permission, it is shown in <a href="../projects/">Projects</a> — among it the metallic-thread wall panels we made for <a href="../projects/hotel-suite-germany/">a hotel suite in Germany</a>.</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Where we work</span><h2 class="d2">Briefed from<br>four <span class="it">markets.</span></h2></div>
  <p class="bd">Embroidery is commissioned the same way wherever the project is. These pages cover the practicalities for each market — time zones, typical briefs and what to send.</p></div>
  <div class="facts">
    <div><b>UAE &amp; Gulf</b><span><a href="${up}embroidery/uae/">Dubai, Abu Dhabi, Qatar, Kuwait, Bahrain, Oman</a></span></div>
    <div><b>Saudi Arabia</b><span><a href="${up}embroidery/saudi-arabia/">Riyadh, Jeddah, AlUla</a></span></div>
    <div><b>United Kingdom</b><span><a href="${up}embroidery/uk/">London and the UK</a></span></div>
    <div><b>France</b><span><a href="${up}fr/broderie/" hreflang="fr" lang="fr">Paris — broderie sur mesure</a></span></div>
  </div>
</section>
${qaBlock([
  ['Do you install the panels?', 'No. We make and supply the panels; installation is carried out by your appointed installer or contractor.'],
  ['Can you embroider a whole wall?', 'Yes. Embroidered wallcoverings are supplied as panels laid out to your elevations, ready for your installer to fit edge to edge. Mark doors, windows and switches on the drawings; the layout and joins are agreed with you before production.'],
  ['Do you make embroidered wallpaper?', 'Yes. Embroidered wallpaper is made for the specific wall from your elevations and hung by your decorator or installer. Width, ground, backing and hanging method are confirmed before production, with a strike-off where one is required.'],
  ['How visible are the joins?', 'Joins are planned to sit discreetly within the design. How visible they are depends on the construction, the ground and the embroidery, so we discuss it with you before production rather than promise it.'],
  ['How large can a panel be?', 'For panels mounted on MDF or timber board, the standard maximum we currently confirm is 8 ft × 4 ft (approximately 244 × 122 cm) per panel; larger boards need a feasibility check with our supplier. Fabric-only panels are not bound by that board size, and final dimensions are agreed once the design, construction and shipping requirements have been reviewed.'],
  ['How long does it take?', `${TXT.leadPanel} Where a strike-off is part of the project, it typically takes 2–3 weeks once the design is approved.`],
  ['Is there a minimum order?', TXT.moq],
  ['Can embroidery be paired with a rug?', 'Yes. Rugs and embroidery are developed in the same studio, so colour and motif can be carried across both for one room.'],
  ['Who contracts and invoices?', 'Art Avenue Pvt. Ltd. — the same company that contracts our rugs.']
])}
${relatedBlock([['embroidery/headboards/','Embroidered headboards'],['embroidery/fabrics/','Embroidered fabric'],['hospitality/','Hospitality'],['bespoke/','Bespoke development'],['craft/','The craft'],['guides/briefing-an-embroidery-commission/','How to brief embroidery'],['guides/craft-glossary/','Craft glossary']], { href:'contact/?type=embroidery', label:'Send an embroidery brief' })}`
});

/* ── /embroidery/headboards/ — Brief B with the C-09 restrictions ──── */
const U2 = '../../';
const headboards = page({
  slug:'embroidery/headboards', lb:'Embroidery · Headboards', crumbName:'Headboards', parents:[['Embroidery','embroidery']],
  title:'Embroidered Headboards for Hotels & Residences | ARTILIER',
  desc:'Embroidered headboards made to your design: complete upholstered headboards, or embroidered panels for your upholsterer. Repeat production for hotels.',
  h1:'Embroidered<br>', h1it:'headboards.',
  lead:`<p class="bd">Bespoke headboards developed from your drawing or from our embroidery, for hotel rooms and private residences. We work with interior designers and hospitality design teams from first drawing to the finished piece.</p>
    <div class="wp-meta"><span><b>Two routes</b></span><span>Hotel room schedules</span><span>No fixed minimum</span></div>`,
  service:{ name:'Bespoke embroidered headboards', serviceType:'Custom embroidered headboards and headboard panels — design development and manufacture',
    audience:'Interior designers, hospitality design teams, architects and design practices',
    description:'Complete upholstered headboards with the embroidery built in, or embroidered headboard panels supplied to the client’s upholsterer, developed from the studio’s designs or a designer’s drawing, including repeat production for hotel room schedules.' },
  body:`
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Two ways to work with us</span><h2 class="d2">The whole headboard,<br>or the <span class="it">panel.</span></h2></div>
  <p class="bd">Choose the route that fits how the project is already specified.</p></div>
  <div class="cols2">
    <div class="prose"><h3>Complete headboards</h3><p>We make the upholstered headboard with the embroidery built in.</p></div>
    <div class="prose"><h3>Embroidered headboard panels for your upholsterer</h3><p>We supply the embroidered panel; your upholsterer builds the finished headboard. Useful when the frame, foam or fixing detail is already specified by your joinery or upholstery partner.</p></div>
  </div>
  <p class="proc-note">For UK contract interiors we supply the embroidered panel to your upholsterer, who completes the headboard to the tested construction the project requires. We do not hold fire-test reports for complete headboards.</p>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Hotel room schedules</span><h2 class="d2">One room,<br>or every <span class="it">room.</span></h2></div>
  <p class="bd">${TXT.moq} This applies to complete headboards and to embroidered panels.</p></div>
  <div class="prose"><p>Hotel headboards are usually specified against a room schedule, and we can produce repeat headboards for it. Quantities, room types and the production sequence are agreed against the schedule at quotation; where a strike-off is part of the project, it is approved before production begins.</p>
  <p>Each room type is resolved once — drawing, ground and thread, and the strike-off where one is part of the project — and the repeat headboards for that room type are made to that approval. Where a scheme pairs embroidered headboards with <a href="${U2}leather/">leather-clad headboards</a>, or with rugs and wall panels for the same rooms, see <a href="${U2}hospitality/">hospitality programmes</a>.</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Sizing and timing</span><h2 class="d2">Made to the<br><span class="it">drawing.</span></h2></div>
  <p class="bd">Custom dimensions available, subject to design and technical feasibility.</p></div>
  <div class="facts">
    <div><b>Sizing</b><span>Custom dimensions, subject to design and technical feasibility</span></div>
    <div><b>Production</b><span>Typically 3–4 months; complex projects up to 6 months</span></div>
    <div><b>Strike-off</b><span>Where part of the project: typically 2–3 weeks once the design is approved</span></div>
    <div><b>Delivery date</b><span>Confirmed only after the specification is reviewed</span></div>
  </div>
  <div class="prose" style="margin-top:22px"><p>${TXT.leadPanel} ${TXT.strikeShort}</p></div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Specification and documentation</span><h2 class="d2">Agreed before<br>the <span class="it">order.</span></h2></div>
  <p class="bd">${TXT.spec} We do not hold product certifications; if your project requires testing, we will confirm before acceptance whether it can be arranged for that headboard and within the programme.</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">What to send us</span><h2 class="d2">A useful<br>first <span class="it">brief.</span></h2></div></div>
  <div class="prose"><ul>
    <li><b>Elevation or drawing</b> of the headboard, with dimensions</li>
    <li><b>Route</b> — complete headboard, or embroidered panel for your upholsterer</li>
    <li><b>Quantities by room type</b>, if for a hotel</li>
    <li><b>Fabric or ground preference</b>, if one is already specified</li>
    <li><b>Delivery country</b> and the target date</li>
    <li><b>Specification requirements</b> — any documentation or testing the project needs</li>
  </ul></div>
</section>
<section class="sec gal-sec"><div class="gal">${['e6','e8','e3','e2'].map(id => `<figure class="q">${slotImg(id, 'Embroidery on the frame', U2, false, 'quarter')}<figcaption data-mf="${id}"></figcaption></figure>`).join('')}</div></section>
${qaBlock([
  ['Do you make custom embroidered headboards for hotels?', 'Yes. Embroidered headboards are made to the designer’s drawing and the hotel’s room schedule. Each room type is resolved once, with the strike-off where one is part of the project, and the repeat headboards for that room type are made to that approval.'],
  ['Can you supply only the embroidered panel for our upholsterer?', 'Yes. We supply the embroidered headboard panel and your upholsterer builds the finished headboard. This suits projects where the frame and foam are already specified by your joinery or upholstery partner.'],
  ['How long do embroidered headboards take?', 'Production typically takes 3–4 months, depending on the design and specification; complex projects may take up to 6 months. Where a strike-off is part of the project, it typically takes 2–3 weeks once the design is approved.'],
  ['Which embroidery techniques suit a headboard?', 'Zardozi, zari, aari, raffia, hand embroidery and appliqué, often combined on one ground. We recommend the technique once we have seen the design, the scale and how the headboard will be used.'],
  ['Is there a minimum order?', 'No fixed minimum order quantity. One headboard or a full room schedule; each project is assessed on its design, technical requirements and production specification.'],
  ['Can the headboards match wall panels and rugs in the same room?', 'Yes. Embroidered headboards, <a href="'+U2+'wall-panels/">wall panels</a> and rugs are developed in the same New Delhi studio, so colour and motif can carry across the room. See <a href="'+U2+'headboards/">all headboards</a>, including leather and hide.']
], 'Questions', 'Embroidered headboards,<br>', 'answered.')}
${relatedBlock([['headboards/','All headboards'],['embroidery/','Embroidered wall panels'],['embroidery/fabrics/','Embroidered fabric by the metre'],['hospitality/','Hospitality']], { u:U2, href:'contact/?type=headboard', label:'Send a headboard brief' })}`
});

/* ── /embroidery/fabrics/ — Brief C ────────────────────────────────── */
const fabrics = page({
  slug:'embroidery/fabrics', lb:'Embroidery · Fabric', crumbName:'Fabric', parents:[['Embroidery','embroidery']],
  title:'Embroidered Upholstery & Curtain Fabric | ARTILIER',
  desc:'Embroidered furnishing fabric for upholstery and curtains, developed to your design. Widths usually up to 60 in. No fixed minimum. For the trade.',
  h1:'Embroidered furnishing<br>', h1it:'fabric.',
  lead:`<p class="bd">Embroidered fabric by the metre for upholstery, curtains and soft furnishings, developed for a specific project. Furnishing fabric only — we do not supply dress or apparel fabric.</p>
    <div class="wp-meta"><span><b>By the metre</b></span><span>Usually up to 60 in wide</span><span>No fixed minimum</span></div>`,
  service:{ name:'Custom embroidered furnishing fabric', serviceType:'Custom embroidered upholstery and curtain fabric — design development and manufacture',
    description:'Embroidered furnishing fabric by the metre for upholstery, curtains and soft furnishings, developed to a project’s design, scale, colour and placement. Furnishing fabric only.' },
  body:`
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Upholstery and curtains</span><h2 class="d2">For the chair,<br>the bed and the <span class="it">window.</span></h2></div>
  <p class="bd">Embroidered upholstery fabric for seating, cushions and upholstered headboards, and embroidered curtain fabric for curtains and leading edges. Custom embroidered fabric is developed for interior designers on a specific project, from your design or ours.</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Grounds</span><h2 class="d2">The ground<br>you <span class="it">specify.</span></h2></div>
  <p class="bd">We can consider the ground you specify, provided it supports the embroidery technique. Where it does not, we will say so at the brief and suggest alternatives.</p></div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Widths and quantities</span><h2 class="d2">By the metre,<br>to the <span class="it">project.</span></h2></div>
  <p class="bd">Usual widths are up to 60 inches; wider can sometimes be made, depending on the design and technique. There is no fixed minimum order quantity. Pricing depends on design, density and quantity.</p></div>
  <div class="facts">
    <div><b>Width</b><span>Usually up to 60 in (approximately 152 cm)</span></div>
    <div><b>Minimum</b><span>No fixed minimum order quantity</span></div>
    <div><b>Lead time</b><span>Typically 6–8 weeks; complex work up to 6 months</span></div>
    <div><b>Use</b><span>Upholstery, curtains and soft furnishings</span></div>
  </div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Designs</span><h2 class="d2">Scale, colour,<br><span class="it">placement.</span></h2></div>
  <p class="bd">Designs can be customised for individual projects — scale, colour, density and placement. Repeat and placement are agreed with you before production.</p></div>
</section>
<section class="sec">
  <div class="sec-hd"><div><span class="lb">Lead time</span><h2 class="d2">Weeks,<br>not <span class="it">seasons.</span></h2></div>
  <p class="bd">${TXT.leadFabric} ${TXT.strikeShort}</p></div>
</section>
<section class="sec dark">
  <div class="sec-hd"><div><span class="lb">Specification and documentation</span><h2 class="d2">Agreed before<br>the <span class="it">order.</span></h2></div>
  <p class="bd">${TXT.spec} Embroidered fabric is not supplied as tested or certified unless that has been agreed in writing for the project.</p></div>
</section>
${qaBlock([
  ['Can you make embroidered curtain fabric to our design?', 'Yes. Embroidered curtain fabric is developed from your drawing, or from an embroidery you would like adapted, with scale, colour, density and placement set for the project — across the full drop or on the leading edge only.'],
  ['How wide can embroidered curtain fabric be?', 'Usual widths are up to 60 inches (approximately 152 cm); wider can sometimes be made, depending on the design and technique.'],
  ['Which embroidery techniques can be used on curtains?', 'The technique is chosen with the ground and the way the curtain hangs — from hand embroidery and aari to zari, zardozi and raffia work. Where a ground will not carry the technique, we say so at the brief.'],
  ['Is there a minimum quantity?', 'No fixed minimum order quantity. Pricing depends on the design, density and quantity.'],
  ['How long does embroidered curtain fabric take?', 'Typically 6–8 weeks, depending on the design, ground and quantity; complex work may take up to 6 months. Repeat and placement are agreed with you before production.']
], 'Curtains and drapery', 'Embroidered curtain<br>', 'fabric.')}
<section class="sec">
  <div class="sec-hd"><div><span class="lb">What to send us</span><h2 class="d2">A useful<br>first <span class="it">brief.</span></h2></div></div>
  <div class="prose"><ul>
    <li><b>Design or reference</b> — your drawing, or the embroidery you would like adapted</li>
    <li><b>Use</b> — upholstery, curtains or other soft furnishings, and the pieces it is for</li>
    <li><b>Quantity</b> in metres, and the width you need</li>
    <li><b>Ground</b>, if one is already specified</li>
    <li><b>Delivery country</b> and the target date</li>
    <li><b>Specification requirements</b> — any documentation or testing the project needs</li>
  </ul></div>
</section>
${relatedBlock([['embroidery/','Embroidered wall panels'],['embroidery/headboards/','Embroidered headboards'],['hospitality/','Hospitality']], { u:U2, href:'contact/?type=fabric', label:'Send a fabric brief' })}`
});

const pages = { bespoke, trade, materials, process, craft, embroidery, 'embroidery/headboards':headboards, 'embroidery/fabrics':fabrics };
for (const [slug, html] of Object.entries(pages)) write(`${slug}/index.html`, html);
console.log(`built ${Object.keys(pages).length} commercial pages`);

/* ── pre-rendered collection ───────────────────────────────────────── */
/* Mirrors content.js card()/section() exactly, so the visual output is
   byte-identical in structure — only now it exists before JavaScript runs. */
const cUp = '../../';
const card = (d, i, eagerRow) => {
  const link = d.detail ? `<a href="../${esc(d.slug)}/">${esc(d.name)}</a>` : esc(d.name);
  return `<figure class="cgi" data-design="${esc(d.slug)}">${slotImg(d.hero, d.name + ' — full rug or in-room photograph', cUp, eagerRow && i < 3)}` +
    `<figcaption><b data-mt="${esc(d.hero)}">${link}</b><span data-mf="${esc(d.hero)}">${esc(d.label || '')}</span>` +
    `<span class="cgn">${n2(i + 1)}</span></figcaption></figure>`;
};
const live = designs.filter(d => d.published !== false && d.category === 'rugs');
const sections = collections.filter(c => c.category === 'rugs').sort(by).map((c, i) => {
  const ds = live.filter(d => d.collection === c.slug).sort(by);
  return `<section class="cgs${i % 2 ? ' alt' : ''}" id="${esc(c.slug)}" data-category="${esc(c.category)}" data-subcategory="${esc(c.slug)}">
  <div class="cgs-hd">
    <div><span class="lb">${esc(c.eyebrow || 'Collection ' + n2(i + 1))}</span><h2 class="area-t">${esc(c.title)}<span class="it">${esc(c.titleItalic)}</span></h2><p class="area-s">${esc(c.subtitle)}</p></div>
    <p class="area-t2">${esc(c.intro)}</p>
  </div>
  <div class="cg">${ds.map((d, k) => card(d, k, i === 0)).join('')}</div>
  <p class="cg-note">${esc(String(c.note || '').replace('{n}', ds.length))}</p>
</section>`;
}).join('\n');

const filtBtns = `<button data-f="all" aria-pressed="true">All designs</button>` +
  collections.filter(c=>c.category==='rugs').sort(by).map(c=>`<button data-f="${esc(c.slug)}" aria-pressed="false">${esc(c.filterLabel||c.name)}</button>`).join('') +
  `<span class="fc" id="fc" role="status" aria-live="polite"></span>`;

import { readFileSync, writeFileSync } from 'node:fs';
let ci = readFileSync('collection/designs/index.html','utf8');
/* Idempotent: matches the empty placeholder AND an already pre-rendered
   block, so re-running the build refreshes the markup instead of silently
   doing nothing. */
ci = ci.replace(/<main id="collection-root"[\s\S]*?<\/main>/,
  `<main id="collection-root" data-category="rugs" data-prerendered="1">\n${sections}\n</main>`);
ci = ci.replace(/<div class="filt-in" id="filt-in" role="group" aria-label="Filter the collection">[\s\S]*?<\/div>/,
  `<div class="filt-in" id="filt-in" role="group" aria-label="Filter the collection">${filtBtns}</div>`);
ci = ci.replace(/slots\.js\?v=[346]\b/,'slots.js?v=7').replace('content.js?v=5','content.js?v=5');
writeFileSync('collection/designs/index.html', ci);
console.log('pre-rendered collection/designs/index.html');

/* Sitemap generation moved to tools/build3.mjs (it must list the new pages too). */
