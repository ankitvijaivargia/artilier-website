# ARTILIER — SEO implementation log

Branch: `seo/global-visibility-implementation` (from `main` @ `12f0d5c`, 7 Sept 2026)
Baseline: *ARTILIER — Global SEO & International Visibility Audit*, 10 Oct 2026
Status: **PR #5 merged and live (10 Oct 2026); followed by PRs #6–#9 (merged).** The current release candidate is **PR #11** — see §13 and `SEO_LAUNCH_CHECKLIST.md`. Sections 1–12 are the historical record of PR #5.

Evidence labels: **Verified** (checked in code or a test run), **Local lab** (measured on a local server, not production), **Pending** (needs the owner, an account, or Google).

---

## 1. Repository audit (before changes)

| Item | Finding |
| --- | --- |
| Branch / tree | `main`, clean, in sync with `origin/main`; no uncommitted work to preserve |
| Production | Cloudflare Worker with static assets (`wrangler.jsonc`), auto-deploy on push to `main`. README described Cloudflare Pages — corrected |
| Page generation | Design, category and commercial pages are **generated** by `tools/build.mjs` and `tools/build2.mjs`. The generators had drifted from the live HTML (Collaborations links were hand-added later). All changes were made in the generators so a re-run cannot undo them |
| Hand-maintained pages | `index.html`, `collaborations/index.html`, `collection/index.html` (shell) |
| Already fixed since the audit | `www` → apex and `http` → `https` redirects already worked (verified in Chrome on 10 Oct); `/index.html` already 301s to `/` (the problem was the extra hop, not a duplicate) |
| Audit false positive | "Flat weave" / "Hand- knotted" H1s: the markup renders as one word (`Flat<span>weave</span>`); no change needed |
| Exposure found | `tools/` was being deployed publicly — now excluded in `.assetsignore` |

## 2. Audit issue register → implementation

| Audit item | Status | What changed | Files | Test |
| --- | --- | --- | --- | --- |
| T-01 Search Console not verified | **Pending (owner)** | Steps in §6 | — | — |
| T-02 No analytics | **Done in code, pending activation** | `analytics.js`: Cloudflare Web Analytics loader (cookieless), optional GA4 with Consent Mode v2 defaulting to denied, `dataLayer` events. IDs empty until the owner supplies them | `assets/js/analytics.js`, every page head | Events verified in browser test (§4) |
| T-03 Enquiries not tracked | **Done** | `generate_lead` fires once per accepted submission; `contact_click` / `whatsapp_click` on link clicks, de-duplicated within 4 s; no names, emails, phone numbers or message text are sent. Each enquiry email now carries landing page, referrer and UTM values (session storage, no cookies) | `assets/js/enquiry.js`, `assets/js/analytics.js` | §4 |
| T-04 Bing not verified | **Pending (owner)** | Steps in §6 | — | — |
| T-05 Google shows 5 of 32 URLs | **Code side done; indexing pending Google** | Sitemap rebuilt (40 canonical, indexable, existing URLs — the build fails if any is missing or noindexed); homepage now links directly to the three category pages, Trade, Hospitality and every market page; every design page links to all categories; 0 redirecting internal links | `tools/build3.mjs`, `sitemap.xml`, `index.html` | `tools/check.py` OK |
| T-06 380 links to `index.html` | **Done** | 0 remaining across 42 pages | all generated pages, `index.html` | `check.py` fails on any `index.html` link |
| T-07 No Contact page | **Done** | `/contact/` with sector choice, validation, honeypot, success/error states; every "Start a project" / "Enquire" CTA points to it; design pages pre-fill the design (`?design=`), hospitality and market CTAs pre-select the sector (`?type=`) | `contact/`, generators | §4 |
| T-08 Homepage title / kicker | **Done** | Title *Bespoke Rugs for Interior Designers \| Artilier, New Delhi*; audit description; kicker "Bespoke rugs for interior designers — New Delhi"; headline unchanged | `index.html` | View source |
| T-09 Inconsistent Organization | **Done** | One shared Organization (`#organization`) on every page incl. homepage, collection hub, collaborations: logo, slogan, `parentOrganization` Art Avenue Pvt. Ltd., `contactPoint`. LinkedIn not added to `sameAs` (no page exists yet) | `tools/build.mjs`, `tools/build3.mjs` | `check.py` asserts exactly one Organization per page |
| T-10 No hospitality page | **Done** | `/hospitality/` — only verified capabilities; no ratings, MOQs or lead times | `hospitality/` | — |
| T-11 No About page | **Done** | `/about/` — studio, people, Artilier / Art Avenue relationship, `AboutPage` + `Person` schema | `about/` | — |
| T-12 Working terms on Bespoke / Trade | **Partly done** | Bespoke: "Sampling and timing" section + inline CTA using confirmed process facts only. Trade: "Who we work with" + "Working internationally" with links to hospitality and markets. **Minimums, lead-time ranges and shipping terms not published — awaiting owner facts (§5)** | `tools/build2.mjs` | — |
| T-13 Long meta descriptions | **Done** | All 42 pages ≤ 160 characters, all unique | generators | `check.py` |
| T-14 Thin design template | **Improved, limited by data** | Complete (never truncated) descriptions; titles *Name — Custom Hand-Tufted Rug, Any Size*; specification block (construction, yarn options for the construction, size, colourway, sampling, lead-time policy); construction section; per-design social image; links to all categories. Unique copy per design is still one paragraph — see §5 for the data needed | `tools/build.mjs`, `tools/og.py`, `assets/og/` | — |
| T-15 Category pages lack H2s | **Done** | "When to specify …" and "Yarn, colour and specification" sections | `tools/build.mjs` | — |
| T-16/T-17 Market pages | **Done** | `/trade/uae/`, `/trade/saudi-arabia/`, `/trade/uk/`, `/trade/us/` — each with market-specific terminology, typical briefs, time-zone and working-week facts, brief checklist, FAQs. No delivery terms, duties or local presence claimed | `tools/build3.mjs` | — |
| T-18 French page | **Done** | `/fr/` in native French, `lang="fr"`, `og:locale fr_FR`; explicitly framed as luxury interior rugs (not car mats or doormats). **No hreflang**: there is no English page with equivalent content, so a pair would be incorrect | `fr/` | — |
| T-19 Hero performance | **Done (local lab)** | Hero poster preloaded; hero films start after the page has loaded; on data-saver, 2G/3G connections or reduced-motion they are not downloaded at all | `index.html`, `assets/js/slots.js` | §4 |
| T-20 Legacy template | **Done** | `/collection/design.html` stays `noindex`, out of the sitemap, unlinked | — | `check.py` |
| T-21 Spam backlinks | **Process documented** | No disavow file created (§7) | — | — |
| 404 page | **Done** | Branded `404.html`, `noindex`, root-absolute links; `wrangler.jsonc` `not_found_handling: "404-page"` | `404.html`, `wrangler.jsonc` | Renders locally; production check after deploy |
| `/about`, `/contact`, `/projects` redirects | **Done** | Now go to the real pages instead of homepage anchors | `_redirects` | — |
| Projects page | **Framework only** | `/projects/` renders `content/projects.json`; while empty it is `noindex,follow` and kept out of the sitemap — it indexes itself automatically once the first real project is added | `tools/build3.mjs` | — |

Not changed, deliberately: Google Fonts loading (moving to `media=print` swaps or self-hosting changes first-paint typography; measure in PageSpeed first). The mobile header "Start a project" button overflows at 390 px — **pre-existing on `main`**, not introduced here; worth a separate design fix.

## 3. Files changed

| File | Why |
| --- | --- |
| `tools/build.mjs` | Shared head (lang, locale, OG image, analytics), new nav/footer, Organization schema, design + category templates |
| `tools/build2.mjs` | Bespoke/Trade/Materials/Process/Craft metadata and new sections; contact CTAs; sitemap moved out |
| `tools/build3.mjs` (new) | New pages, shell sync for hand-maintained pages, homepage footer/schema, validated sitemap |
| `tools/og.py` (new) | 1200×630 social images cropped from each design's real photograph |
| `tools/check.py` (new) | Automated checks (links, metadata, schema, sitemap, discretion) |
| `assets/js/analytics.js`, `assets/js/enquiry.js` (new) | Measurement and enquiry handling |
| `assets/js/slots.js` | Film loading deferred / skipped on slow connections |
| `assets/css/pages.css` (new) | Components for new pages; five-column footer |
| `assets/og/*.jpg` (new, 21) | Per-design social previews |
| `index.html` | Metadata, nav to real pages, direct category links, form wiring, preload, shared footer |
| `collaborations/index.html`, `collection/index.html` | Shared shell, schema, descriptions |
| Generated pages (33) | Regenerated |
| `contact/`, `about/`, `projects/`, `hospitality/`, `trade/uae/`, `trade/saudi-arabia/`, `trade/uk/`, `trade/us/`, `fr/`, `404.html` | New |
| `_redirects`, `_headers`, `wrangler.jsonc`, `.assetsignore`, `README.md`, `sitemap.xml` | Routing, caching for `/assets/og/`, 404 handling, deploy exclusions, docs |

## 4. Tests run (10 Oct 2026)

| Test | Result |
| --- | --- |
| `python3 tools/check.py` | **OK** — 42 pages, 40 indexable, 40 in sitemap; 0 broken links, 0 `index.html` links, 0 duplicate titles/descriptions, all descriptions ≤ 160, one H1 per page, valid JSON-LD with one Organization per page, every image has alt text, no manufacturing location named |
| Browser test (Chromium, 390 px and 1440 px, 17 page types) | 0 JavaScript errors; no horizontal scroll on any tested page |
| Contact form | Validation message on empty submit; double-click sends **one** POST; honeypot and attribution fields present in the POST; success message only after a 200; error path shows the email fallback; `?design=reth` pre-fills the form |
| Homepage form | Posts through the shared handler; success state correct |
| Events | One `generate_lead` per submission (`form_id`, `enquiry_type`, `page_path` only); two `mailto:` clicks → one `contact_click` |
| Homepage mobile load, **local lab** (local server, 1.6 Mbps, 150 ms, 4× CPU, 3 runs each) | LCP **2.16–2.20 s on `main` → 1.11–1.12 s on this branch**. Indicative only: no CDN, Google Fonts unreachable in the test environment. Not a Core Web Vitals measurement |
| Form delivery | The endpoint is the one the live homepage already uses; delivery to studio@artilier.co **must be confirmed with one real test submission after deploy** |
| PageSpeed Insights / Rich Results Test | **Not run** — needs the deployed URL |

## 5. Business information needed from the owner

Moved to **`OWNER_INPUT_REQUIRED.md`** (working terms, WhatsApp, French replies, hospitality standards, market facts, per-design data report, access).

## 6. External setup (owner steps)

**Google Search Console**
1. search.google.com/search-console → Add property → **Domain** → `artilier.co`.
2. Copy the TXT record; in Cloudflare → DNS → add TXT on `@` → Verify.
3. Sitemaps → submit `https://artilier.co/sitemap.xml`.
4. URL Inspection → Request indexing for, in order: `/`, `/trade/`, `/bespoke/`, `/hospitality/`, `/collection/`, the three category pages, `/trade/uae/`, `/trade/saudi-arabia/`, `/fr/`, `/contact/` (daily quota applies; the rest follow via the sitemap).
5. Check Security & Manual actions → Manual actions = "No issues detected".

**Bing Webmaster Tools** — bing.com/webmasters → Import from Google Search Console → confirm sitemap.

**Cloudflare Web Analytics** (recommended, cookieless) — Cloudflare dashboard → Analytics & Logs → Web Analytics → add site `artilier.co` → enable automatic setup. Alternatively paste the token into `CF_BEACON_TOKEN` in `assets/js/analytics.js`. Note: Cloudflare Web Analytics counts page views and referrers but **does not record custom events**; enquiries are counted from the Formspree log, where each submission now includes landing page and referrer.

**GA4 (optional)** — only if event reporting is needed. Set `GA4_ID`. GA4 starts in Consent Mode with storage denied (cookieless pings). Before granting analytics storage to UK/EU visitors, a consent banner is required (UK PECR / EU ePrivacy, French CNIL guidance). Without one, leave storage denied.

**Formspree** — confirm the form `myklqvgp` delivers to studio@artilier.co, enable its spam filtering, and send one live test after deploy.

**After deploy** — PageSpeed Insights (mobile + desktop) on `/`, `/contact/`, `/collection/reth/`; Rich Results Test on `/`, `/hospitality/`, `/collection/reth/`; `curl -I https://artilier.co/does-not-exist` should return 404 with the branded page.

## 7. Backlink review (no automatic disavow)

Semrush (10 Oct 2026): 232 backlinks from 143 domains; 206 use link-farm anchors ("high quality dofollow backlinks DA 50…"); Authority Score 2.
1. Confirm nothing was purchased. If not, take no action — Google states its systems ignore spammy links.
2. Check Search Console → Manual actions monthly.
3. Only if a manual action appears: export the linking domains, review each, disavow at domain level, document the file in this repo, and file a reconsideration request.
4. Build genuine authority instead: COVER magazine pitch, BIID Industry Partner, SpecifiedBy listing, Downtown Design Dubai visit (4–8 Nov 2026), designer-client supplier credits. **None of these listings exist yet.**

## 8. URL indexation checklist

Tick after deploy: Inspected in GSC · Indexed · Shows in `site:`

| URL | Inspected | Indexed | In `site:` |
| --- | --- | --- | --- |
| `/` | [ ] | [ ] | [ ] |
| `/collection/` | [ ] | [ ] | [ ] |
| `/collection/hand-knotted/` | [ ] | [ ] | [ ] |
| `/collection/hand-tufted/` | [ ] | [ ] | [ ] |
| `/collection/flatweave/` | [ ] | [ ] | [ ] |
| `/bespoke/` | [ ] | [ ] | [ ] |
| `/hospitality/` | [ ] | [ ] | [ ] |
| `/trade/` | [ ] | [ ] | [ ] |
| `/collaborations/` | [ ] | [ ] | [ ] |
| `/contact/` | [ ] | [ ] | [ ] |
| `/about/` | [ ] | [ ] | [ ] |
| `/trade/uae/` | [ ] | [ ] | [ ] |
| `/trade/saudi-arabia/` | [ ] | [ ] | [ ] |
| `/trade/uk/` | [ ] | [ ] | [ ] |
| `/trade/us/` | [ ] | [ ] | [ ] |
| `/fr/` | [ ] | [ ] | [ ] |
| `/materials/` | [ ] | [ ] | [ ] |
| `/process/` | [ ] | [ ] | [ ] |
| `/craft/` | [ ] | [ ] | [ ] |
| `/collection/chhaya/` | [ ] | [ ] | [ ] |
| `/collection/shakti/` | [ ] | [ ] | [ ] |
| `/collection/girah/` | [ ] | [ ] | [ ] |
| `/collection/dua/` | [ ] | [ ] | [ ] |
| `/collection/parat/` | [ ] | [ ] | [ ] |
| `/collection/anhad/` | [ ] | [ ] | [ ] |
| `/collection/silai/` | [ ] | [ ] | [ ] |
| `/collection/nazm/` | [ ] | [ ] | [ ] |
| `/collection/uchaan/` | [ ] | [ ] | [ ] |
| `/collection/talab/` | [ ] | [ ] | [ ] |
| `/collection/rooh/` | [ ] | [ ] | [ ] |
| `/collection/bhanwar/` | [ ] | [ ] | [ ] |
| `/collection/zameen/` | [ ] | [ ] | [ ] |
| `/collection/ojas/` | [ ] | [ ] | [ ] |
| `/collection/mehr/` | [ ] | [ ] | [ ] |
| `/collection/ghata/` | [ ] | [ ] | [ ] |
| `/collection/seedha/` | [ ] | [ ] | [ ] |
| `/collection/vartul/` | [ ] | [ ] | [ ] |
| `/collection/rekha/` | [ ] | [ ] | [ ] |
| `/collection/kalp/` | [ ] | [ ] | [ ] |
| `/collection/reth/` | [ ] | [ ] | [ ] |

## 9. Safe deployment checklist

Moved to **`SEO_LAUNCH_CHECKLIST.md`** (pre-merge, deploy, post-deploy verification, measurement setup, rollback).

## 10. 30-day roadmap

Moved to **`SEO_30_DAY_ROADMAP.md`**.

## 11. Code changes vs outcomes that need the outside world

| Done in code (verifiable now) | Needs Google, accounts or time |
| --- | --- |
| New pages, metadata, schema, internal links, sitemap, redirects, 404 | Indexation of the 27 missing URLs |
| Event and attribution logic | Analytics data (needs activation + traffic) |
| Form with honeypot and states | Confirmed delivery from production |
| Faster first paint (local lab) | Core Web Vitals from real users |
| Market and French pages | Rankings, impressions, enquiries from those markets |
| Organization entity | Brand recognition for "artilier"; external listings and links |


## 12. Review round 2 (10 Oct 2026, afternoon) — current status

Details and evidence: `PR_REVIEW_REPORT.md`. Fixes are in the follow-up commit on `seo/global-visibility-implementation`.

**Verified and resolved**
- Contact form crash on `?type=` links (hospitality, market, bespoke, category CTAs) — submit handler now attached before pre-fill; radio pre-fill works; forms POST to Formspree even without JavaScript (never GET)
- Mobile header overflow (pre-existing) — fits from 320 px to 1440 px with real fonts, including Android enlarged text (scale 1.15 and 1.3): icon-only ≡ menu ≤ 440 px, "Start a project" wraps instead of clipping
- Design schema `CreativeWork.artMedium` → `VisualArtwork` with `artform`/`artMedium`
- Market-page copy overlap 18–27% → 2–10% (market-specific FAQs)
- Design pages: "Pattern" and "Colours shown" from each design's own description; keywords in schema
- Analytics carries no personal data; one lead event per submission; no duplicate contact-click events
- Build reproducible; `check.py` OK; 22 URLs × 4 widths with 0 JS errors and 0 horizontal scroll

**Implemented, awaiting live verification** (preview or production)
- Formspree delivery to studio@artilier.co (one real test enquiry)
- Cloudflare `_redirects`, `not_found_handling: "404-page"`, `_headers` for `/assets/og/`, `.assetsignore` exclusions
- Hero-film deferral and poster preload on real devices; PageSpeed values
- Social preview images rendering in WhatsApp/LinkedIn

**Blocked by external account access**
- Google Search Console, Bing Webmaster Tools, Cloudflare Web Analytics activation, optional GA4, Formspree settings, PageSpeed on production (quota/availability)

**Blocked by missing business information** (`OWNER_INPUT_REQUIRED.md`)
- Working terms (minimums, lead times, sampling, shipping), WhatsApp number, French-language replies, hospitality test documentation, per-design materials and sizes, Talab/Ghata descriptions, projects, LinkedIn URL

**Not yet implemented**
- Editorial guides for specifiers (planned for week 3)
- French enquiry form (depends on French replies)
- Self-hosted fonts (only if PageSpeed shows font loading as an LCP or CLS cost)
- Arabic content (only if Arabic queries appear in Search Console)

## 13. Growth-engine round (10 Oct 2026, evening) — branch `seo/growth-engine-p1`

Planning documents: `SEO_GROWTH_BASELINE.md`, `SEO_COMPETITOR_AND_KEYWORD_RESEARCH.md`, `SEO_SITE_ARCHITECTURE.md`, `SEO_EDITORIAL_ROADMAP.md`, `INTERNATIONAL_SEO_STRATEGY.md`, `SEO_AUTHORITY_BUILDING_PLAN.md`, `SEO_MEASUREMENT_FRAMEWORK.md`, `SEO_90_DAY_EXECUTION_PLAN.md`; `OWNER_INPUT_REQUIRED.md` §H–K added. All excluded from the deploy via `.assetsignore`.

| Change | Files | Test |
|---|---|---|
| Dark-section list lead-ins were ink on dark (unreadable on live `/trade/uae/`, `/trade/saudi-arabia/`, `/trade/uk/`, `/fr/`) → paper. Release review added: `/trade/` paper-on-paper grid, `/about/` names and `/craft/` facts on dark, dark-section link hover and focus ring; `pages.css?v=3` | `assets/css/pages.css`, generators, hand-maintained pages | Computed colour `rgb(247,243,235)` in Chromium |
| `/fr/`: French nav, menu (Menu/Fermer), header CTA, footer; confirmed working terms in French; heading and wording fixes | `tools/build.mjs`, `tools/build3.mjs` | Screenshot 390/1440 px |
| `/trade/uae/`, `/trade/uk/`: lead-time and minimum FAQ; UK title "Bespoke Rugs to the Trade — London & UK Designers" | `tools/build3.mjs` | `check.py` |
| New `/guides/briefing-a-bespoke-rug/` (Article schema; sitemap; footer, bespoke and market links) | `tools/build3.mjs`, `tools/build.mjs`, `tools/build2.mjs` | `check.py`; screenshots |
| Related designs rotate through siblings (inlinks 2–13 → 3–5 per design) | `tools/build.mjs` | Link count script |

`check.py`: 43 pages, 41 indexable, 41 in sitemap, OK. Chromium at 360/390/768/1440 px on 8 URLs: 0 JS errors, 0 horizontal overflow. English pages other than the above changed only by the footer guide link and CSS version.

### Release review (10 Oct 2026, late)

- Recounted on the branch: `check.py` 43 pages / 41 indexable / 41 in sitemap; build reproducible.
- Corrected the record: `/hospitality/` was **not** affected by the dark-list defect; `/fr/` was.
- Contrast audit (<3:1) over 17 pages found three more instances of the same class — `/trade/` grid (paper on paper), `/about/` names and `/craft/` facts (ink on dark). Fixed in shared CSS with dark-section hover colour and focus ring; `pages.css?v=3`. Re-audit: 0 elements below 3:1 (a defect screen, not a WCAG AA test).
- Guide: four statements tightened to match published wording (colour trials "against your scheme"; requirements confirmed "and documented, before costing"; "only some of them"; "the studio's own stages").
- French page: skip link localised ("Aller au contenu").
- Enquiry analytics: `form_start` and `enquiry_error` events; `design_reference` and `cta_page` on events and as a hidden form field; `enquiry.js?v=2`, `analytics.js?v=3`. Mocked tests 31/31.
- Public repository: payment terms and the named prospect list removed from the docs (they remain in earlier Git history).
- Docs: `SEO_LAUNCH_CHECKLIST.md` rewritten for PR #11; README host, deployment wording and brand tokens corrected; PR #5 documents marked historical.

### Final verification pass (10 Oct 2026, 22:30 IST)

- Guide: removed "checked against the strike-off before it leaves the studio" (published on `/process/` but not owner-confirmed — §A); replaced "development continues until it reads right" with "what a revision involves is agreed with you"; "any size" replaced by size limited by design and construction; hand-knotting "suited to fine detail and painterly artwork" instead of "carries painterly artwork best"; strike-off timing now "design or sketch".
- WCAG AA audit (20 pages × 1440/390 px; 4.5:1 normal text, 3:1 large text, 3:1 non-text and focus): branch 430 failing text instances vs 538 on `main`; all remaining failures come from pre-existing shared styles (see `SEO_LAUNCH_CHECKLIST.md` §2). Components added by this PR pass.
- Build reproducible at HEAD; `check.py` 43/41/41; independent count: 44 HTML files, 41 indexable = 41 sitemap URLs (same set); 44/44 responsive combinations clean; mocked enquiry tests 31/31.

### Copy correction (10 Oct 2026, 22:45 IST)

- Owner confirmed: every finished rug is checked against its approved strike-off — restored in the guide ("before dispatch") and recorded in `OWNER_INPUT_REQUIRED.md` §A.
- Removed every absolute size claim ("any size", "any dimension", "Toutes dimensions", "Any design, any dimension") from sources and regenerated output: titles (design and category pages now "Made to Size"), meta/Open Graph/Twitter descriptions, JSON-LD, page copy, spec rows, footer (EN/FR), `content/designs.json`, `content/categories.json`, `assets/js/content.js`, and the hand-maintained homepage, collection hub and collaborations pages. Wording now says rugs are made to order and sized to the project, within what the design and construction allow. Only "any size limit … is confirmed before sampling" remains (not a claim).
- `check.py` 43/41/41 OK; regeneration produces no diff; 41 indexable pages = 41 sitemap URLs; canonicals unchanged; 44/44 responsive combinations clean; mocked enquiry tests 31/31.

## 2026-10-11 — Embroidery SEO: international market pages

Keyword tools unavailable this session (Ahrefs plan excludes Keywords Explorer; Semrush out of API units), so targeting is from live SERP review, not volumes. ASSUMPTION: volumes are low but intent is high; SERPs for "embroidered wall panels" are dominated by marketplace listings and wallcovering brands, with no bespoke trade embroidery studio ranking — an open position.

- New pages: `/embroidery/uae/` (UAE + Qatar, Kuwait, Bahrain, Oman), `/embroidery/saudi-arabia/`, `/embroidery/uk/` (London), `/embroidery/us/` (New York), `/fr/broderie/` (Paris, in French).
- Each: unique lead, typical briefs, time-zone facts restated from the rug market pages, Service schema with areaServed, embroidery media, Q&A, CTA to `contact/?type=embroidery`.
- Target phrases: embroidered wall panels; bespoke / hand embroidery for interior designers + city; zardozi, zari, aari, raffia embroidery; embroidered headboards; broderie main sur mesure, panneaux muraux brodés.
- `/embroidery/` title now leads with "Embroidered Wall Panels"; new "Where we work" block links all five market pages.
- Each rug market page links to its embroidery counterpart (and back).
- Organization `knowsAbout` extended with the embroidery techniques and applications.
- Nothing claims a client, project or delivery in any market.

Next: resubmit sitemap in Search Console; request indexing for the five URLs; once data exists, check impressions per page after 4–6 weeks.

## 14. SEO audit and operating system (14 Oct 2026) — branch `seo/audit-2026-10`

Hub document: `SEO_OPERATING_SYSTEM.md` (inventory A–F, keyword-to-page map, issue tracker, routines).

**Verification of what is live (Measured, 14 Oct, GitHub Actions runner):** 51 pages crawled from the sitemap and links; 49 indexable = 49 in the sitemap; 0 broken or redirecting internal links; canonicals all self-referencing and 200; robots.txt and 404 correct; JSON-LD parses everywhere. Live HTML is identical to `main` @ `72d14d1` on 51/51 pages once Cloudflare's injected beacon is ignored.

**Lighthouse lab, mobile emulation, two runs (14 Oct):** `/` perf 60–65, LCP ≈ 6 s, 8.7 MB; `/bespoke/` 74–98 (LCP 1.8–5.4 s); `/contact/` 86 (CLS 0.22); `/collection/reth/` 78–84 (CLS 0.24); `/embroidery/` 93 (CLS 0.14–0.15); `/trade/uae/` 77–78 (LCP 3.1–5.0 s, CLS 0.20). SEO score 100 on all six. LCP element is body text on five of six pages, with long render delay → late web fonts.

| Change | Files | Why | Test |
|---|---|---|---|
| Preload Jost 300 and Cormorant Garamond 400 (same URLs as `fonts.css`, `crossorigin`) | `tools/build.mjs` (shared head), `index.html`, `collection/index.html`, `collaborations/index.html`, `collection/design.html`; all generated pages rebuilt | T-01/T-02: text LCP and font-swap layout shift | Rebuild reproducible; `check.py` OK. Effect to be measured by the monitor after merge |
| Image sitemap extension: every still photograph a page shows, from its media-slot ids via the manifest (films excluded) — 187 images | `tools/build3.mjs`, `sitemap.xml` | Homepage and embroidery photographs are rendered client-side; this makes them discoverable to image search | XML parses; `check.py` now fails if an image URL has no file |
| `tools/seo_monitor.py` — stdlib-only live crawler | new | Repeatable external checks | Ran against production on the runner |
| `.github/workflows/seo-monitor.yml` — weekly crawl + Lighthouse + deployed-vs-repo; report posted to the "SEO monitor" issue | new | Free monitoring without paid tools; the cloud sandbox cannot reach artilier.co directly | 4 runs on 14 Oct, issue #28 |
| `SEO_OPERATING_SYSTEM.md`; `OWNER_INPUT_REQUIRED.md` §M | docs (not deployed) | Single hub and short decision list | — |

Not changed (needs a decision or more evidence): homepage films on mobile (T-03), responsive image variants (T-06), filenames (T-07), any page copy.

**Pre-merge measurement (14 Oct, 14:13 UTC, same runner, production vs branch preview, one Lighthouse run each):** CLS `/contact/` 0.224 → 0.001, `/embroidery/` 0.156 → 0, `/trade/uae/` 0.198 → 0; homepage LCP 5.9 s → 1.6 s, `/collection/reth/` 5.3 → 3.3 s; fast text pages ±0.6 s (noise). The preview loads neither GA4 nor the Cloudflare beacon, so re-measure on production after merge. Details: PR #29.

## 15. Metric-matched fallback fonts (15 Oct 2026) — branch `seo/fallback-fonts`

**Why.** After #29 (font preloads), production on 15 Oct still showed CLS 0.152 on `/collection/reth/`. Diagnosis: the page header's small-capitals tag row ("Hand-tufted · Made to size · Custom colourways") wrapped onto two lines in the browser's stand-in font and onto one in Jost, moving the specification section 32 px when Jost arrived. The same mechanism (text set in a stand-in font of different proportions, then re-laid in the brand font) caused the earlier shifts on Contact, Embroidery and UAE.

| Change | Files | Why |
|---|---|---|
| 22 fallback `@font-face` rules: local Times New Roman / Liberation Serif / Tinos (and Noto Serif on Android) for each Cormorant Garamond weight and italic; local Arial / Liberation Sans / Arimo (and Roboto) for each Jost weight, plus a separate set calibrated on capitals for uppercase labels. Each has `size-adjust`, ascent/descent/line-gap overrides and a `unicode-range` equal to the brand file's own coverage | `assets/css/fonts.css` (generated block) | Text keeps its line lengths and heights when the brand font swaps in |
| `--d` / `--s` stacks name the fallbacks; new `--s-caps` used by the 48 uppercase Jost rules | `assets/css/base.css`, `layout.css`, `pages.css`, `responsive.css` | Capitals in Arial/Roboto run ~6% wider than Jost's, so labels need their own correction |
| Stylesheet versions bumped (`fonts` v2, `base` v4, `layout` v3, `pages` v7, `responsive` v3) | generators + 4 hand-maintained pages; all pages rebuilt | CSS is cached for an hour |
| `tools/font_fallbacks.py` (generator), `tools/font_fallback_calibrate.mjs` + `tools/font_fallback_calibration.txt` (Chromium calibration on all English pages' real text) | new, not deployed | Reproducible values; re-run if fonts, CSS or copy change materially |
| README: fonts are self-hosted (the old line said Google Fonts) | `README.md` | Correction |

**Tests (local Chromium, 15 Oct).**
- Calibration: all 22 faces within 0.02% of brand width over the real text of 47 English pages.
- No visual change once fonts load: all 52 pages × phone and desktop width — every element's position, size, computed font and the platform fonts used are identical to `main`. (A first version failed this: "≡" and "→", which the brand files do not contain, picked up the fallback; fixed with `unicode-range`.)
- Font-swap movement (fonts blocked vs loaded, JS off): phone — pages that move 44 → 10, worst 0.050 → 0.021; desktop — worst 0.094 (`/fr/`) → 0.019.
- Lighthouse, mobile, devtools throttling (slow 4G, 4× CPU), 3 runs, local server: CLS `/collection/reth/` 0.151/0.172/0.151 → 0/0/0; `/contact/` 0.199 ×3 → 0 ×3; `/trade/uae/` 0 ×3 → 0.033/0/0.032; `/collection/nazm/` 0 ×3 → 0/0/0.018; `/embroidery/`, `/bespoke/` 0 → 0. Remaining small shifts are single short lines sitting on a wrap point (e.g. "Dubai and Abu Dhabi."), which no fallback can match exactly.
- Cost: `fonts.css` 0.3 KB → 1.5 KB compressed (render-blocking). Text LCP +0.2–0.4 s on some pages on the local server, which serves CSS uncompressed (14 KB); to be confirmed on the Cloudflare preview.

## 16. Responsive image variants and headboard internal links (16 Oct 2026) — branch `seo/week2-images-links`

Week-2 items from the 14 Oct audit roadmap that need no owner decision (T-06 and the `/embroidery/headboards/` link count). No page copy changes beyond six words-into-links listed below.

| Change | Files | Why |
|---|---|---|
| `tools/images.py`: writes 480/800/1200 px WebP copies of every still photograph to `assets/media/r/` (109 files, 14 MB) and records `w`, `h`, `variants` in the manifest; `--check` mode fails if a variant is missing or stale | new; `assets/media/manifest.json`; `assets/media/r/*` | T-06: phones downloaded 1,300–2,000 px originals (25 of 64 over 300 KB) |
| Pre-rendered `<img>` now carries `srcset`, layout-aware `sizes` (hero 57vw / grid 33vw / gallery variants, scaled by any authored zoom `view.s`) and `width`/`height` | `tools/build.mjs` (`slotImg`), `build2.mjs`, `build3.mjs`; all generated pages | Browser picks the 480 or 800 px copy on phones; explicit dimensions remove the "media element lacking an explicit size" note |
| `slots.js` v6: JavaScript-rendered slots (homepage, hospitality) get the same `srcset`, with `sizes` computed from the frame and zoom; `data-sizes` can override | `assets/js/slots.js`; `slots.js?v=6` on all pages | Homepage photographs were all originals |
| `check.py`: every `srcset` candidate must exist; runs `images.py --check`. `release_check.sh` runs it too | `tools/check.py`, `tools/release_check.sh` | Regression guard |
| In-content links to `/embroidery/headboards/` from `/embroidery/uae/`, `/embroidery/saudi-arabia/`, `/embroidery/uk/`, `/embroidery/us/` (the existing "headboards" word in each "Where it is used" list), `/hospitality/` intro and `/craft/` embroidery paragraph | `tools/build3.mjs`, `tools/build2.mjs` | Only 6 in-content links on 3 pages before; now 12 on 8 pages. US demand for "embroidered headboards" is the one commercial embroidery term with volume (100–1k) |
| README: image step documented | `README.md` | — |

**Tests (local, 16 Oct).** `check.py` OK; `images.py --check` OK; builds reproducible. Lighthouse mobile (local server, 2 runs each, `main` → branch): `/collection/hand-tufted/` 3,725 KB → 1,002 KB, LCP 6.5–10.0 s → 3.2–3.5 s; `/collection/` 2,640 KB → 1,096 KB, LCP 6.3–6.9 s → 4.6–5.6 s; `/collection/reth/` 397 → 302 KB; homepage 4.7–4.9 MB → 1.4–3.3 MB (films dominate and vary). CLS 0 everywhere. Candidate check in Chromium at 412 px × 1.75: grid tiles take the 480 copy, heroes the 800 copy, the 4.5×-zoomed homepage `fo1` correctly keeps the original. Layout and fonts identical to `main` on 52 pages × 2 widths (positions unchanged; only image resolution differs).

## 17. robots.txt check (11 Nov 2026) — branch `seo/robots-check`

**Finding (Verified, 11 Nov).** Live `/robots.txt` is no longer the repository file. It is Cloudflare's managed robots.txt: `User-agent: *` with `Content-Signal: search=yes,ai-train=no,use=reference` and `Allow: /`, then `Disallow: /` for about 30 AI-training and other crawlers. The repository's `Sitemap: https://artilier.co/sitemap.xml` line is not served. Search engines are not blocked. The 9 Nov monitor run reported "Disallow: / blocks the whole site", which was a false alarm: the check matched any `Disallow: /` line regardless of user-agent group.

| Change | Files | Why | Test |
|---|---|---|---|
| robots.txt check parses user-agent groups (`urllib.robotparser`); ERROR only if Googlebot or Bingbot cannot fetch `/`; WARN if no `Sitemap:` line | `tools/seo_monitor.py` | Removes the false alarm and catches the real regression (missing Sitemap line) | Live text → no error, one warning; repository file → clean; `User-agent: * / Disallow: /` → errors for both bots |

**Owner action (Cloudflare dashboard, not code).** Either keep the managed robots.txt and accept the missing Sitemap line (the sitemap stays submitted in Search Console and Bing, so discovery is unaffected), or turn the managed robots.txt off and serve the repository file. Lighthouse's `robots-txt` audit also fails on the managed file because `Content-Signal` is not a standard directive; that lowers the lab SEO score but does not affect Google crawling.

## 18. Brand entity: ARTILIER naming, logo, verified profiles (11 Nov 2026) — branch `brand/organization-naming`

**Why (Measured, 11 Nov):** Google rewrites "artilier" to "atelier" in UK and UAE checks; Search Console shows 1 external link. The site called the brand "Artilier" while outreach, LinkedIn and Instagram say "ARTILIER". Organization `sameAs` listed Instagram only; the logo was the 180 px app icon.

| Change | Files | Evidence |
|---|---|---|
| Brand name "ARTILIER" in all titles, Open Graph site name, breadcrumbs, schema and copy (the header logo already displayed in capitals through CSS). `alternateName` keeps "Artilier" | generators, `content/*.json`, hand-maintained pages, `content.js` (document title), `enquiry.js` (email subject) | No URL, email or file name changes |
| Organization `sameAs`: LinkedIn company page added | `tools/build.mjs` | Verified 11 Nov: linkedin.com/company/artilier, website artilier.co, 46 followers, Ankit admin |
| Founder `sameAs`: Ankit's LinkedIn profile | `tools/build.mjs`, `tools/build3.mjs` (About page) | Profile appears in Google for "artilier" |
| Logo: the site's own "A" mark at 512 × 512 px, with width and height | `assets/brand/artilier-logo-512.png` (rendered from `favicon.svg`) | Same mark as the favicon and app icon; nothing new drawn |
| WebSite `name` ARTILIER, `alternateName` Artilier | `tools/build.mjs` | Helps Google's site-name display |
| Leather and stone pages now share the build's nav, footer and Organization entity (`syncShell`) | `tools/build3.mjs` | Diff on both pages limited to the name and the schema |
| JS cache versions: `content.js` v5, `enquiry.js` v6 | generators, hand-maintained pages | — |

**Not added:** Pinterest (no ARTILIER account could be confirmed; owner to check). Instagram already reads "ARTILIER · Bespoke Craft" with artilier.co in the bio.

## 19. Saudi and UAE trade pages (11 Nov 2026) — branch `seo/gulf-trade-pages` (stacked on §18)

**Why (Measured, Search Console 4 Sep–9 Nov):** /trade/saudi-arabia/ — "custom rugs riyadh" 30 impressions at 18.1, "tailor made carpets" 8 at 21.6. /trade/uae/ — 69 UAE impressions at 40.3 for "bespoke rugs" (30.2), "made to measure rugs", "bespoke carpets", "tailor made carpets". Neither page had a majlis, production or shipping section.

| Change | Pages | Source of every claim |
|---|---|---|
| Titles: "Custom Rugs & Carpets in Riyadh and Saudi Arabia"; "Bespoke Rugs & Tailor-Made Carpets, Dubai & UAE"; descriptions name majlis and tailor-made carpets | both | Search Console queries |
| Gulf terminology paragraph: tailor-made carpet, bespoke carpet, made-to-measure rug, bespoke rug; wall-to-wall only "confirmed at brief" | both | Existing UK/UAE wording; broadloom not claimed (owner §I open) |
| "Majlis rugs" section: drawn from the floor plan and seating layout, construction from traffic, what to send, three designs linked | both | Existing published statements (made to the room, size limits confirmed before sampling, unsuitable materials named) |
| "Working with your studio": collection, own artwork, co-authored design; contracting through Art Avenue Pvt. Ltd. | both | /collaborations/, /trade/ |
| "Production and shipping": strike-off 2–3 weeks; 6–12 weeks, up to 6 months; checked against the strike-off; rolled and wrapped; USD/EUR ex-works, FOB/DDP on request; duties depend on the importer of record | both | /hospitality/, /process/, OWNER_INPUT_REQUIRED §A |
| Saudi FAQ: majlis in Riyadh | Saudi | as above |

No shipping costs, customs arrangements or delivery dates are stated.

## 20. Stone page (11 Nov 2026) — branch `seo/stone-page` (stacked on §19)

**Why:** /stone/ had no Search Console impressions (live after 26 Oct). Google autocomplete in the UK, US and UAE (11 Nov) shows demand for stone inlay table tops, semi-precious stone table tops and mother-of-pearl inlay furniture; Google Trends UK puts "mother of pearl inlay" highest of the stone and embroidery terms compared.

| Change | Source of every claim |
|---|---|
| Work grid renamed to the searched terms: inlaid table tops, furniture surfaces, door and cabinet panels (stone, mother-of-pearl or abalone), wall panels, relief pieces, objects | Same items as before |
| New "Mother-of-pearl inlay" section | Materials list and the page's own photographs (st3, st10, st11 captions) |
| New "Architectural applications" section: walls, door leaves, joinery; installation by the client's contractor | Existing work grid and installation statement |
| FAQ: mother-of-pearl; bespoke inlaid table tops | As above |
| Meta description names mother-of-pearl, table tops, furniture surfaces, walls, doors, joinery | — |

No new URL. No size, weight, price or project claims. Owner still to confirm: largest single piece, who cuts and sets the stone, finished pieces that may be named.

## 21. Pinterest: website claim tag and sameAs (12 Nov 2026) — branch `brand/pinterest-claim` (stacked on §20)

- Pinterest business account set up 12 Nov: pinterest.com/artilierco, name ARTILIER, website artilier.co, email studio@artilier.co confirmed, "A" mark as profile photo.
- `index.html`: `<meta name="p:domain_verify" content="6ab79f36496886481840cf7a15b36fe5">` beside the Bing tag. Pinterest needs it on the homepage only.
- Organization `sameAs`: pinterest.com/artilierco added (now LinkedIn, Instagram, Pinterest).
- After merge: Pinterest → Settings → Link to Pinterest → Websites → Claim → "Claim your website".

## 22. First published project: hotel suite, Munich (12 Nov 2026)

- Owner confirmed (12 Nov 2026): wall panels in metallic-thread zardozi and dabka, made in 2025 under ARTILIER for a design studio in India. Neither the studio nor the hotel is named (owner decision, 12 Nov).
- `content/projects.json`: record `hotel-suite-munich` (permission and published true). /projects/ stays noindex until a second project (INDEX_PROJECTS_MIN = 2).
- Media `pj-munich-1..4` and film `pj-munich-v1` from the owner's workshop photos and video, cropped so no faces appear. No hotel or press photography.
- /embroidery/: the "studios we do not name" paragraph links to the project.
- The first version (PR #39) used a different slug; it was live for under an hour, never indexed, and returns 404.
- 12 Nov (later): owner asked for the photographs of the team at work. Added `pj-munich-5..9` (embroiderers at the frame, and the team with the finished panel). Project galleries now follow a seven-item rhythm (wide+narrow, narrow+wide, three narrow) so no row is left with a gap.

## Project location shown as Germany (21 Nov 2026)

- Owner decision: the city is not mentioned; the hotel suite project is described as in Germany.
- Slug `hotel-suite-munich` → `hotel-suite-germany`; `/projects/hotel-suite-munich/` 301-redirects to the new URL (`_redirects`).
- Media renamed `pj-munich-*` → `pj-germany-*` (files, responsive variants, manifest); location, summary and brief in `content/projects.json` and the embroidery-page link text in `tools/build2.mjs` now say Germany.

## 23. Rug category Q&A: flatweave and hand-tufted (21 Nov 2026) — branch `seo/rug-category-faq`

**Why (measured, Search Console 19 Sep–13 Nov, India excluded):** /collection/flatweave/ is the site's most-shown non-brand page — "custom flat weave rugs" 54 impressions, average position 23.0, no clicks. /collection/hand-tufted/ — "custom hand tufted rugs" 4 impressions at 44.5. Both pages answered only two questions ("when to specify", "yarn and sampling"). Conversational queries already reach the site (e.g. "can i create a custom rug from cad drawings?" at 2.3, "how does the designer rug sampling process work?" at 29.2), so direct question-and-answer copy suits both Google and AI answers.

| Change | Source of every claim |
|---|---|
| `tools/build.mjs`: optional `faq` list per rug category in `CAT_COPY`, rendered as a "Questions" section with the existing `dl.qa` pattern (as on the Saudi trade page) | — |
| Flatweave: 6 questions (custom from own design, flatweave vs pile, yarns, sizes, lead time, minimum order) | Bespoke service description (build2.mjs), the page's own "when" and "yarn" copy, Saudi trade page (size limit confirmed before sampling), published lead times and "no minimum order" |
| Hand-tufted: 5 questions (custom from own design, when to tuft, sizes, lead time, minimum order) | Same sources; "when" copy from the page |
| Hand-knotted: unchanged (no measured demand yet) | — |

No new URL, no FAQPage schema (none elsewhere on the site), no prices, no new facts. `check.py`: no new warnings on the two pages; the image-variant errors and index.html warnings exist on main before this change.

## 24. Rugs page: text index of every design (21 Nov 2026) — branch `seo/design-internal-links`

**Why (measured, Search Console Pages report, 21 Nov 2026):** 18 design pages (/collection/<design>/) are "Discovered – currently not indexed". Each already has 6 internal links (its category page, /collection/designs/ and sibling design pages), but since 10 Nov (commit e77ea00) the design grid sits on /collection/designs/, so every design page is three clicks from the homepage. Click depth is one signal Google uses to decide crawl priority on a small, new site.

| Change | Detail |
|---|---|
| `tools/build3.mjs`: after the Rugs page shell sync, writes a `<nav class="dindex">` between `<!-- design-index -->` markers in the "The collection" section of `/collection/` | Built from `indexable` and `CATS`, so it follows the data: a design added to or removed from the indexable set updates the list on the next build |
| `/collection/`: one line per construction — category link, then each indexable design name as a text link (7 hand-knotted, 12 hand-tufted, 2 flatweave = 21) | No images, no new copy, no new claims; names only |

Every design page is now two clicks from the homepage (Home → Rugs → design). No new URL, no schema change, sitemap unchanged (54 URLs). Indexing requests for the 18 pages are being sent in batches (10/day quota). `check.py`: no new warnings; the 21 image-variant errors exist on main before this change.

## 25. Audit fixes from the 27 Nov 2026 SEO audit (28 Nov 2026) — branch `seo/audit-fixes-2026-11-28`

**Why:** the full audit (claude-seo, 27 Nov) scored the site 75/100. These are the fixes that need no new facts from the owner.

| Change | Detail |
|---|---|
| `tools/prerender.mjs` (runs at the end of `build3.mjs`) | Every empty media slot whose manifest entry is a photograph gets `<img data-pre>` (srcset, `sizes="auto, …"` when lazy, width/height, manifest alt). Video slots get their poster as `<img data-pre data-poster>`. Homepage, /collection/, /leather/, /stone/, /inlay/ and /wall-works/ now have images in the HTML; 150 slots in all. Only the first eager slot on a page gets `fetchpriority="high"` |
| `assets/js/slots.js` | Keeps a pre-rendered poster over the film until the film plays, then removes it. Posters below the fold now load lazily instead of all at once |
| Films | Unused AAC tracks stripped from b1, hero-3, m1, w20, w3, w6 (films always play muted). Video copied, not re-encoded; 1.5 MB saved. Manifest `?v` bumped |
| `/guides/` | New hub (was 404): six guides, each summarised by its own meta description; ItemList schema; in the sitemap (61 URLs). Footer "Briefing guides" link replaces three single-guide links. Guide breadcrumbs include Guides |
| /stone/ vs /inlay/ | /stone/ meta says "stone and shell inlay"; "mother-of-pearl inlay" belongs to /inlay/ |
| /collection/ and /collection/designs/ | Distinct titles ("Custom Rugs Made to Order: How We Make Them", "Rug Designs Collection, Woven to Your Size"); twitter:title fixed; broken `#knotted` skip link fixed |
| hreflang | Reciprocal en/fr/x-default on `/` ↔ `/fr/` and `/embroidery/` ↔ `/fr/broderie/` |
| Homepage | `<main id="main">`; skip link targets it |
| /contact/ | Sticky "Start a project" bar removed (it linked to the page itself and covered the form on phones) |
| `tools/assethash.mjs` + `_headers` | CSS/JS references carry a content hash; /assets/css/* and /assets/js/* cached one year, immutable (was one hour) |

**Not done here (owner input or Cloudflare dashboard):** AI crawler 403s for PerplexityBot/YouBot (Cloudflare AI Crawl Control); MP4 byte-range (206) responses (needs a Worker or R2; the blob fallback in slots.js keeps iOS playback working meanwhile); 21 thin design pages; proof (case studies, bylines); directory listings; terms-of-trade page and registration details.

`check.py`: no new warnings; the `images.py --check` error exists on main before this change.

## 24. AI visibility: FAQPage schema and llms-full.txt (2 Dec 2026) — branch `geo/faq-schema-llms-full`

| Change | Where | Check |
|---|---|---|
| FAQPage node added to the existing JSON-LD `@graph` on the 20 pages that show a `dl.qa` Questions section (123 questions). Built only from the visible `<dt>`/`<dd>` text; entries not phrased as questions are skipped, so the guides hub list is not marked up. Re-runnable: the node's `@id` ends in `#faq` and is replaced each run | `tools/faq_schema.mjs` | `check.py`: no new errors; every other JSON-LD node unchanged |
| `/llms-full.txt`: readable Markdown of 32 core pages from each page's `<main>`, nothing added; linked from `/llms.txt` | `tools/llms_full.mjs`, `llms.txt` | — |

This reverses the earlier "no FAQPage schema" choice in §23 for pages whose questions are already visible. Cloudflare's "Markdown for Agents" (Accept: text/markdown) needs the Pro plan and was not enabled.

## 26. Search Console-led page targeting (2 Dec 2026) — branch `seo/leads-2026-12-02`

**Why:** Search Console (29 Aug – 29 Nov): 44 clicks, 2,120 impressions, average position 20. Generic rug searches ("bespoke rugs", "made to measure rugs", "tailor made carpets", "custom rugs") were landing on the UAE, Saudi and UK pages at positions 29–48, and no single page carried them.

| Change | Detail |
|---|---|
| `/bespoke/` | Title "Bespoke & Made-to-Measure Rugs for Designers"; H1 "Bespoke rugs, made to measure."; new "Sized to the room" section naming bespoke / custom / made to measure / tailor-made; 7 visible Q&As (CAD drawings, sizing, constructions, timing, minimum, shipping, trade only) — FAQPage schema via `faq_schema.mjs` |
| Country pages (UAE, Saudi Arabia, UK, US) | Studio section links to `/bespoke/` as "bespoke and made-to-measure rugs", so the generic intent consolidates on one page |
| Category pages | H1s state the search: "Custom hand-knotted rugs", "Custom hand-tufted rugs", "Custom flatweave rugs" (`CAT_COPY.h1/h1it` in build.mjs) |
| `/embroidery/fabrics/` | "Curtains and drapery" Q&A: curtain fabric to your design, widths, techniques, minimum, lead time (all restating published facts) |
| `/guides/strike-offs-and-sampling/` | New guide from the 10 Nov draft; every [CONFIRM] item left out (no fee, size example or revision count). Linked from the guides hub, the rug guide and `/bespoke/`; in the sitemap and llms-full.txt |
| `tools/build2.mjs` | `qaBlock` moved above `/bespoke/` so both pages can use it |

`check.py`: no new errors. New R-06 warnings are the known open question B1 (is a strike-off always required?).

## 27. Facebook added to Organization sameAs (2 Dec 2026)

- `tools/build.mjs`: Organization `sameAs` now lists https://www.facebook.com/artilier.co alongside LinkedIn, Instagram and Pinterest, so search engines tie the Facebook page to the brand entity. Regenerated pages carry the change.
- `check.py`: one error remains, `images.py --check` (responsive variants stale). It is present on `main` before this change and is not caused by it.

## 28. Search Console fixes, Gulf headboards page, IndexNow (9 Dec 2026)

**Why:** URL Inspection (9 Dec) showed `/wall-panels/` (6) and `/headboards/` (3) with invalid Product snippets: "Either 'offers', 'review', or 'aggregateRating' should be specified." Perplexity named only Dubai-local workshops for "custom embroidered or leather headboards supplier for a hotel project in Dubai". Bing Webmaster flagged IndexNow as not set up. Perplexity cited this README's old "current collection is rugs" line.

| Change | Detail |
|---|---|
| `offerCatalog()` in build3.mjs | Catalog items typed `Service` with `provider`, not `Product` with brand/manufacturer. Quote-only commissions have no honest price or rating, so they are no longer tested as products |
| `/headboards/uae-gulf/` | New page: custom hotel headboards for Dubai, the UAE and the Gulf. Every fact restates `/headboards/`, `/trade/uae/`, `/embroidery/uae/` or the Saudi import note. Linked from `/headboards/` and `/embroidery/uae/`; in sitemap, llms.txt and llms-full.txt |
| IndexNow | Key file `c226252ab91ef92f72c05c0ffc8db396.txt` at root; `tools/indexnow.py` pings api.indexnow.org with sitemap URLs (run after a deploy is live) |
| README | Intro now describes every discipline, not rugs only |
