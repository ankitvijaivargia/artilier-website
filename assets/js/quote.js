/**
 * ARTILIER — "Request a project quote" drawer.
 *
 * The drawer markup is in the shared footer (tools/build.mjs) on every page,
 * and its form is an ordinary <form data-enquiry>, so enquiry.js sends it
 * (validation, honeypot, attribution fields, GA4 events, confirmation view).
 *
 * This file only opens and closes it. It takes over clicks on the nav and
 * sticky "Start a project" links and on anything marked [data-quote]; the
 * links still point at /contact/, so without JavaScript, without <dialog>,
 * or with a modified click (new tab) the visitor reaches the full form.
 * Not taken over on /contact/, where the full form is already on the page.
 */
(() => {
  const dlg = document.getElementById('quoteDrawer');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  if (/^\/contact\/?$/.test(location.pathname)) return;
  let opener = null;
  const open = (e, el) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
    if (e) e.preventDefault();
    opener = el || document.activeElement;
    const mn = document.getElementById('mnav');
    if (mn && !mn.hasAttribute('hidden')) { const b = document.getElementById('burger'); if (b) b.click(); }
    const need = el && el.getAttribute('data-quote');
    /* data-quote="strike-off" (or "sample-kit") switches the request to a paid
       strike-off; any other value preselects the craft. */
    const rt = v => { const r = dlg.querySelector(`input[name=request_type][value="${v}"]`); if (r) r.checked = true; };
    if (need === 'strike-off' || need === 'sample-kit') rt('Paid strike-off or sample kit');
    else if (need) { rt('Free make-ability review'); const sel = dlg.querySelector('select[name=sector]'); if (sel && [...sel.options].some(o => o.value === need)) sel.value = need; }
    dlg.showModal();
    document.body.classList.add('qd-open');
    const first = dlg.querySelector('input[name=request_type]:checked') || dlg.querySelector('input[name=name]'); if (first) first.focus();
    if (window.artilierTrack) window.artilierTrack('quote_drawer_open', { cta_page: location.pathname.slice(0, 100), need: need || undefined }, 'qd|' + Date.now());
  };
  const close = () => { dlg.close(); };
  dlg.addEventListener('close', () => { document.body.classList.remove('qd-open'); if (opener && opener.focus) opener.focus(); });
  dlg.querySelectorAll('[data-qd-close]').forEach(b => b.addEventListener('click', close));
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });   // backdrop
  const sel = 'nav#nav a.cta, #mnav a.cta, a.mcta, [data-quote]';
  document.addEventListener('click', e => {
    const el = e.target.closest(sel);
    if (el && !dlg.contains(el)) open(e, el);
  });
})();
