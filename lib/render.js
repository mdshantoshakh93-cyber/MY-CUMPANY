// Server-side rendering of every public page (fast + SEO friendly).
const subUtils = require('./sub-utils');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
const paras = (s) => String(s || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const fmt = (s) => paras(s).map((p) => (p.startsWith('## ')
  ? `<h2>${esc(p.split('\n')[0].slice(3))}</h2>${p.split('\n').slice(1).join('\n').trim() ? `<p>${esc(p.split('\n').slice(1).join('\n').trim()).replace(/\n/g, '<br>')}</p>` : ''}`
  : `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)).join('');
const pub = (arr) => (arr || []).filter((x) => x.published !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
const color = (c, d) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : d);
const url = (u) => { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u) ? esc(u) : ''; };
const ytId = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
const dateFmt = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); };
const digits = (s) => String(s || '').replace(/[^\d]/g, '');
const initials = (s) => esc(String(s || '?').trim().slice(0, 1).toUpperCase());

const imgOrPh = (src, alt, text) => (src
  ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`
  : `<div class="ph" aria-hidden="true"><span>${initials(text || alt)}</span></div>`);

/* ---------- layout ---------- */
function renderHeroTitle(title) {
  if (!title) return '';
  if (/\*([^*]+)\*/.test(title)) {
    return esc(title).replace(/\*([^*]+)\*/g, '<span class="grad-text">$1</span>');
  }
  const match = String(title).match(/^(.*?\bwith\s+)(.+)$/i);
  if (match) {
    return `${esc(match[1])}<span class="grad-text">${esc(match[2])}</span>`;
  }
  if (/Digital Products/i.test(title)) {
    return esc(title).replace(/(Digital Products.*$)/i, '<span class="grad-text">$1</span>');
  }
  return esc(title);
}

function header(d, path) {
  const s = d.settings;
  const services = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad');
  const active = (p, exact) => {
    if (p === '/services') {
      if (path === '/services/video-boost' || path === '/video-boost') return '';
      return (path === '/services' || path.startsWith('/services/')) ? ' class="active"' : '';
    }
    if (p === '/portfolio') {
      return (path === '/portfolio' || path === '/case-studies' || path === '/clients' || path.startsWith('/media') || path.startsWith('/blog')) ? ' class="active"' : '';
    }
    if (p === '/team') {
      return (path === '/team' || path === '/team-members') ? ' class="active"' : '';
    }
    if (p === '/google-ads-recovery') {
      return (path === '/google-ads-recovery' || path === '/google-ads-account-recovery' || path === '/services/google-ads-account-recovery' || path === '/services/google-ads-recovery') ? ' class="active"' : '';
    }
    if (p === '/video-boost') {
      return (path === '/video-boost' || path === '/services/video-boost') ? ' class="active"' : '';
    }
    return ((exact ? path === p : path === p || path.startsWith(p + '/')) ? ' class="active"' : '');
  };
  const nameParts = String(s.siteName || 'Growth IT Solution').toUpperCase().split(' ');
  const mainName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : nameParts[0];
  const subName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
  const brandHtml = `<div class="logo-brand-text"><span class="lbt-top">${esc(mainName)}</span>${subName ? `<span class="lbt-sub">${esc(subName)}</span>` : ''}</div>`;
  const logo = s.logoImage
    ? `<img src="${esc(s.logoImage)}" alt="${esc(s.siteName)}">${brandHtml}`
    : `<span class="logo-mark">${initials(s.siteName)}</span><span class="logo-text">${esc(s.siteName)}</span>`;
  const mega = services.map((sv) => `<div class="col"><a class="dd-h" href="/services/${esc(sv.slug)}">${esc(sv.title)}</a>${lines(sv.items).map((i) => `<a href="/services/${esc(sv.slug)}">${esc(i)}</a>`).join('')}</div>`).join('');
  return `<header class="site-header" id="top">
<div class="container nav-wrap">
  <a class="logo" href="/" aria-label="${esc(s.siteName)}">${logo}</a>
  <button class="burger" type="button" aria-label="Toggle navigation menu" aria-controls="nav" aria-expanded="false"><span></span><span></span><span></span></button>
  <nav class="nav" id="nav" aria-label="Main navigation">
    <ul>
      <li><a href="/"${active('/', true)}>Home</a></li>
      <li class="has-dd"><a href="/services"${active('/services')}>Services <i class="caret" aria-hidden="true"></i></a><div class="dd mega">${mega}</div></li>
      <li><a href="/team"${active('/team')}>Team Members</a></li>
      <li class="has-dd"><a href="/portfolio"${active('/portfolio')}>Portfolio <i class="caret" aria-hidden="true"></i></a><div class="dd"><a href="/portfolio">Portfolio</a><a href="/case-studies">Case Studies</a><a href="/clients">Our Clients</a><a href="/media/newsroom">Media Center</a><a href="/blog">Blog</a></div></li>
      <li class="has-dd"><a href="/about"${active('/about')}>About us <i class="caret" aria-hidden="true"></i></a><div class="dd"><a href="/about">Who we are</a>${s.companyProfileUrl ? `<a href="${url(s.companyProfileUrl)}" target="_blank" rel="noopener">Company Profile</a>` : ''}<a href="/career">Career</a></div></li>
      <li><a href="/google-ads-recovery"${active('/google-ads-recovery')}>Google Ads Recovery</a></li>
      <li><a href="/premium-services"${active('/premium-services')}>Premium Store</a></li>
      <li><a href="/video-boost"${active('/video-boost')}>Video Boost</a></li>
      <li><a href="/contact"${active('/contact')}>Contact Us</a></li>
    </ul>
    <button class="btn btn-primary nav-cta" type="button" data-modal="quote">Request a Quote</button>
  </nav>
</div></header>`;
}

function leadForm(type, services, extra = '') {
  const opts = services.filter((x) => x.slug !== 'celebrity-model-ad').map((x) => `<option value="${esc(x.title)}">${esc(x.title)}</option>`).join('');
  return `<form class="lead-form" data-type="${type}" novalidate>
  <div class="row2"><label>Full Name *<input name="name" required autocomplete="name" placeholder="Your Full Name"></label><label>Phone / WhatsApp *<input name="phone" type="tel" required autocomplete="tel" placeholder="+1 555-234-5678 or +880 1XXX"></label></div>
  <div class="row2"><label>Work Email<input name="email" type="email" autocomplete="email" placeholder="you@company.com"></label><label>Country / Region<select name="country" autocomplete="country-name"><option value="">Select country / region</option><option value="United States">United States</option><option value="United Kingdom">United Kingdom</option><option value="Canada">Canada</option><option value="Australia">Australia</option><option value="Europe">European Union / Europe</option><option value="Middle East (UAE / Saudi Arabia / GCC)">Middle East (UAE / GCC)</option><option value="Bangladesh">Bangladesh</option><option value="Other International">Other Country Worldwide</option></select></label></div>
  <div class="row2"><label>Service<select name="service"><option value="">Select a service</option>${opts}<option value="Premium Subscription Store">Premium Subscription Store</option></select></label><label>Preferred Currency<select name="currency"><option value="USD">USD ($) — International</option><option value="BDT">BDT (৳) — Local</option></select></label></div>
  <label>Project details<textarea name="message" rows="4" placeholder="Tell us about your scope, timeline, and goals"></textarea></label>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  ${extra}
  <button class="btn btn-primary btn-block" type="submit">Send Request →</button>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>`;
}

function footer(d) {
  const s = d.settings;
  const services = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad');
  const nameParts = String(s.siteName || 'Growth IT Solution').toUpperCase().split(' ');
  const mainName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : nameParts[0];
  const subName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
  const brandHtml = `<div class="logo-brand-text"><span class="lbt-top">${esc(mainName)}</span>${subName ? `<span class="lbt-sub">${esc(subName)}</span>` : ''}</div>`;
  const logo = s.logoImage
    ? `<img src="${esc(s.logoImage)}" alt="${esc(s.siteName)}">${brandHtml}`
    : `<span class="logo-mark">${initials(s.siteName)}</span><span class="logo-text">${esc(s.siteName)}</span>`;
  const soc = [['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['twitter', 'X / Twitter']]
    .filter(([k]) => s[k]).map(([k, n]) => `<a href="${url(s[k])}" target="_blank" rel="noopener">${n}</a>`).join('');
  return `<footer class="site-footer"><div class="container">
  <div class="footer-grid">
    <div><a class="logo light" href="/">${logo}</a>
      <p class="muted-l">${esc(s.footerAbout)}</p>
      <ul class="contact-list"><li>Global Operations: ${esc(s.address)}</li><li><a href="tel:${esc(s.phone)}">📞 Global Desk: ${esc(s.phone)}</a></li>${digits(s.whatsapp) ? `<li><a href="https://wa.me/${digits(s.whatsapp)}" target="_blank" rel="noopener">💬 WhatsApp: ${esc(s.phone || s.whatsapp)}</a></li>` : ''}<li><a href="${url(s.messenger || 'https://m.me/growthitsolution')}" target="_blank" rel="noopener">⚡ Messenger: Chat Online</a></li><li><a href="mailto:${esc(s.email)}">✉️ ${esc(s.email)}</a></li></ul>
      <div class="social">${soc}</div></div>
    <div><h4>IT Solutions</h4><ul><li><a href="/premium-services">Premium Subscription Store</a></li>${services.map((x) => `<li><a href="/services/${esc(x.slug)}">${esc(x.title)}</a></li>`).join('')}</ul></div>
    <div><h4>Company</h4><ul><li><a href="/about">About us</a></li><li><a href="/team">Team Members</a></li><li><a href="/case-studies">Case Studies</a></li><li><a href="/media/newsroom">Newsroom</a></li><li><a href="/career">Career</a></li><li><a href="/contact">Contact Us</a></li><li><a href="/terms">Terms &amp; Conditions</a></li></ul></div>
    <div><h4>Global Consultation</h4><p class="muted-l">Serving clients worldwide across US, UK, Canada, Australia, Europe, the Middle East, Asia-Pacific, and beyond.</p>
      <p class="footer-pay-note">Primary billing in <strong>USD ($)</strong> via Stripe &amp; international wire; optional <strong>BDT (৳)</strong> regional wallet support.</p>
      ${s.mapUrl ? `<a class="btn btn-ghost" href="${url(s.mapUrl)}" target="_blank" rel="noopener" style="margin-bottom:10px">Office Location Map</a>` : ''}
      <button class="btn btn-primary" type="button" style="margin-top:8px" data-modal="consult">Book Global Consultation</button></div>
  </div>
  <div class="copy">© 2026 ${esc(s.siteName)}. Worldwide IT &amp; Digital Solutions. All Rights Reserved.</div>
</div></footer>`;
}

function layout(d, { title, desc, path, body, og, schema }) {
  const s = d.settings;
  const services = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad');
  const t = title ? `${title} | ${s.siteName}` : s.metaTitle;
  const ds = desc || s.metaDescription;
  const base = (s.siteUrl || '').replace(/\/$/, '');
  const fav = s.favicon ? esc(s.favicon)
    : `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color(s.primaryColor, '#2563eb')}"/><text x="32" y="44" font-size="34" font-family="Arial" font-weight="700" text-anchor="middle" fill="#fff">${String(s.siteName || 'G').slice(0, 1).toUpperCase()}</text></svg>`)}`;
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: s.siteName,
    description: ds,
    url: base || undefined,
    email: s.email,
    telephone: s.phone,
    areaServed: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Europe', 'Middle East', 'Asia-Pacific', 'Worldwide'],
    address: s.address ? { '@type': 'PostalAddress', streetAddress: s.address } : undefined
  };
  return `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)}</title><meta name="description" content="${esc(ds)}">
<meta name="keywords" content="global IT solutions, custom software development, enterprise web development, mobile app development, digital marketing agency worldwide, Google Ads account recovery, AI software subscriptions, Growth IT Solution">
${base ? `<link rel="canonical" href="${esc(base + path)}">` : ''}
<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(ds)}"><meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:site_name" content="${esc(s.siteName)}">
${(og || s.ogImage) ? `<meta property="og:image" content="${esc(og || s.ogImage)}">` : ''}
<meta name="theme-color" content="${color(s.darkColor, '#050b24')}">
<link rel="icon" href="${fav}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css?v=${Date.now()}">
<style>:root{--primary:${color(s.primaryColor, '#ea1e24')};--accent:${color(s.accentColor, '#f97316')};--dark:${color(s.darkColor, '#050819')}}</style>
<script type="application/ld+json">${JSON.stringify(schema || orgLd).replace(/</g, '\\u003c')}</script>
</head><body data-currency="${esc(s.defaultCurrency || 'USD')}">
${header(d, path)}
<main>${body}</main>
${footer(d)}
<button class="side-tab" type="button" data-modal="consult" aria-label="Free Consultation"><span>FREE CONSULTATION</span></button>
<div class="modal" id="modal-quote" role="dialog" aria-modal="true" aria-labelledby="modal-quote-h" aria-hidden="true"><div class="modal-box"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-quote-h">Get a Customized Proposal</h3><p class="muted">Fill in the form and we will send you a proposal for your project.</p>${leadForm('quote', services)}</div></div>
<div class="modal" id="modal-consult" role="dialog" aria-modal="true" aria-labelledby="modal-consult-h" aria-hidden="true"><div class="modal-box"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-consult-h">Free Project Consultation</h3><p class="muted">Tell us about your project and our team will reach out within 24 hours.</p>${leadForm('consultation', services)}</div></div>
<div class="modal" id="modal-message" role="dialog" aria-modal="true" aria-labelledby="modal-message-h" aria-hidden="true"><div class="modal-box"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-message-h">Send Us a Direct Message</h3><p class="muted">Chat with our team directly or leave a quick message below.</p><div class="quick-channels" style="display:flex;gap:10px;margin-bottom:18px;flex-wrap:wrap"><a class="btn" href="${url(s.messenger || 'https://m.me/growthitsolution')}" target="_blank" rel="noopener" style="flex:1;min-width:130px;justify-content:center;padding:10px 14px;background:#0084ff;color:#fff">⚡ Messenger</a>${s.showWhatsApp && digits(s.whatsapp) ? `<a class="btn btn-whatsapp" href="https://wa.me/${digits(s.whatsapp)}" target="_blank" rel="noopener" style="flex:1;min-width:130px;justify-content:center;padding:10px 14px">💬 WhatsApp</a>` : ''}<a class="btn btn-ghost" href="tel:${esc(s.phone)}" style="flex:1;min-width:130px;justify-content:center;padding:10px 14px">📞 Call Us</a></div>${leadForm('message', services)}</div></div>
<div class="modal" id="modal-reviews" role="dialog" aria-modal="true" aria-labelledby="modal-reviews-h" aria-hidden="true"><div class="modal-box wide"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-reviews-h">All Verified Client Reviews (${pub(d.testimonials).length})</h3><p class="muted">Honest feedback from businesses, founders, and marketing teams we work with.</p><div class="reviews-modal-grid">${pub(d.testimonials).map((t, i) => testimonialCard(t, i)).join('')}</div></div></div>
<div class="modal" id="modal-write-review" role="dialog" aria-modal="true" aria-labelledby="modal-write-review-h" aria-hidden="true"><div class="modal-box"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-write-review-h">Write a Client Review</h3><p class="muted">Share your experience working with ${esc(s.siteName)}. Verified reviews appear on our site.</p>${leadForm('review', services)}</div></div>
<div class="modal" id="modal-sub-checkout" role="dialog" aria-modal="true" aria-labelledby="sub-checkout-h" aria-hidden="true">
  <div class="modal-box sub-checkout-box">
    <button class="modal-x" type="button" data-close aria-label="Close checkout dialog">×</button>
    <div id="sub-checkout-form-wrap">
      <div class="sub-co-head">
        <div class="sub-co-logo" id="sub-co-logo"></div>
        <div>
          <span class="sub-co-eyebrow">Authorized Subscription Checkout</span>
          <h3 id="sub-checkout-h">Order Subscription</h3>
          <p class="muted small" id="sub-co-avail" style="margin:0"></p>
        </div>
      </div>
      <form class="lead-form sub-checkout-form" id="sub-checkout-form" novalidate>
        <input type="hidden" name="productId" id="sub-co-pid">
        <div class="row2">
          <label>Subscription Duration *
            <select name="duration" id="sub-co-duration" required></select>
          </label>
          <label>Billing Currency *
            <select name="currency" id="sub-co-currency">
              <option value="USD">USD ($) — International</option>
              <option value="BDT">BDT (৳) — Regional Currency</option>
            </select>
          </label>
        </div>
        <div class="sub-co-summary" aria-live="polite">
          <div>
            <span class="sub-co-sum-lbl">Final Payment Amount</span>
            <small class="sub-co-fx-note" id="sub-co-fx-note"></small>
          </div>
          <strong class="sub-co-final-amt" id="sub-co-final-amt">$0</strong>
        </div>
        <div class="row2">
          <label>Full Name *
            <input type="text" name="customerName" required autocomplete="name" placeholder="Your Full Name">
          </label>
          <label>Email Address (Activation Email) *
            <input type="email" name="email" required autocomplete="email" placeholder="you@gmail.com">
          </label>
        </div>
        <label>WhatsApp Number (with Country Code) *
          <input type="tel" name="whatsapp" required autocomplete="tel" placeholder="+8801XXXXXXXXX or +1...">
        </label>
        <fieldset class="sub-co-pay-fs">
          <legend>Payment Method *</legend>
          <div class="sub-co-pay-opts" id="sub-co-pay-opts">
            <label class="sub-pay-opt"><input type="radio" name="paymentMethod" value="stripe" checked><span><b>Stripe (USD Card / International)</b><small id="sub-stripe-status">Redirects to Stripe hosted checkout when enabled — we never collect or store card numbers.</small></span></label>
            <label class="sub-pay-opt" data-bd-pay><input type="radio" name="paymentMethod" value="bkash"><span><b>bKash (BDT ৳)</b><small id="sub-bkash-num">Regional BDT mobile wallet payment</small></span></label>
            <label class="sub-pay-opt" data-bd-pay><input type="radio" name="paymentMethod" value="nagad"><span><b>Nagad (BDT ৳)</b><small id="sub-nagad-num">Regional BDT mobile wallet payment</small></span></label>
          </div>
        </fieldset>
        <div id="sub-local-ref-wrap" hidden>
          <label>bKash / Nagad Transaction ID or Sender Number (Optional if paying after order)
            <input type="text" name="paymentReference" placeholder="e.g. TrxID 9X8K2L1P or sender 017...">
          </label>
        </div>
        <div class="sub-co-terms-box" id="sub-co-terms-box"></div>
        <label class="sub-co-agree">
          <input type="checkbox" name="termsAccepted" id="sub-co-agree-cb" required>
          <span>I confirm this order is for an authorized subscription and accept the plan terms, customer-owned email policy, eligibility, and renewal rules.</span>
        </label>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="btn btn-primary btn-block" type="submit" id="sub-co-submit">Confirm Order →</button>
        <p class="form-msg" id="sub-co-msg" role="status" aria-live="polite"></p>
      </form>
    </div>
    <div id="sub-order-confirm" class="sub-order-confirm" hidden>
      <div class="sub-conf-icon" aria-hidden="true">✓</div>
      <h3>Order Confirmed</h3>
      <p class="muted" id="sub-conf-sub">Your subscription order has been received.</p>
      <div class="sub-conf-receipt" id="sub-conf-receipt"></div>
      <div class="sub-conf-actions">
        <a class="btn btn-whatsapp" id="sub-conf-wa" href="#" target="_blank" rel="noopener">Notify Us on WhatsApp →</a>
        <button class="btn btn-outline-light" type="button" data-close>Done</button>
      </div>
    </div>
  </div>
</div>
<div class="float-btns" aria-label="Quick contact buttons">
  ${s.showWhatsApp && digits(s.whatsapp) ? `<a class="fb wa" href="https://wa.me/${digits(s.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp" data-tooltip="WhatsApp: ${esc(s.phone || s.whatsapp)}" title="Chat on WhatsApp"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.37 7.34 9.1 7.4 8.88 7.65C8.65 7.89 8.02 8.49 8.02 9.71C8.02 10.93 8.91 12.11 9.03 12.27C9.15 12.44 10.74 14.91 13.22 15.96C15.28 16.84 15.7 16.66 16.14 16.62C16.59 16.58 17.58 16.03 17.78 15.45C17.99 14.87 17.99 14.38 17.93 14.28C17.87 14.17 17.71 14.11 17.47 13.99C17.22 13.86 16.03 13.28 15.81 13.2C15.58 13.11 15.42 13.07 15.25 13.32C15.09 13.56 14.61 14.11 14.47 14.28C14.33 14.44 14.18 14.46 13.94 14.34C13.7 14.21 12.92 13.96 11.99 13.13C11.27 12.49 10.78 11.69 10.64 11.45C10.5 11.21 10.62 11.07 10.75 10.95C10.86 10.84 11 10.65 11.12 10.5C11.24 10.36 11.29 10.25 11.37 10.09C11.45 9.92 11.41 9.78 11.35 9.66C11.29 9.53 10.79 8.32 10.59 7.82C10.39 7.34 10.18 7.4 10.02 7.4L9.53 7.34Z"/></svg></a>` : ''}
  <a class="fb call" href="tel:${esc(s.phone)}" aria-label="Call" data-tooltip="Call: ${esc(s.phone)}" title="Call Us"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6.62 10.79C8.06 13.62 10.38 15.94 13.21 17.38L15.41 15.18C15.69 14.9 16.08 14.82 16.43 14.93C17.55 15.3 18.75 15.5 20 15.5C20.55 15.5 21 15.95 21 16.5V20C21 20.55 20.55 21 20 21C10.61 21 3 13.39 3 4C3 3.45 3.45 3 4 3H7.5C8.05 3 8.5 3.45 8.5 4C8.5 5.25 8.7 6.45 9.07 7.57C9.18 7.92 9.1 8.31 8.82 8.59L6.62 10.79Z"/></svg></a>
</div>
<script src="/js/site.js?v=${Date.now()}" defer></script>
</body></html>`;
}

/* ---------- building blocks ---------- */
const head = (eyebrow, title, sub, cls = '') => `<div class="sec-head ${cls} reveal">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
const pageHero = (title, sub, crumb, _heroImg = '', tags = []) => {
  const tagList = Array.isArray(tags) && tags.length ? tags : [];
  return `<section class="page-hero">
    <div class="blobs"><i></i><i></i></div>
    <div class="container page-hero-center">
      <nav class="crumbs"><a href="/">Home</a> / <span>${esc(crumb || title)}</span></nav>
      <h1>${esc(title)}</h1>
      ${sub ? `<p>${esc(sub)}</p>` : ''}
      ${tagList.length ? `<div class="hero-art-tags">${tagList.map((t) => `<span class="hat-tag"><span class="hat-dot"></span> ${esc(t)}</span>`).join('')}</div>` : ''}
    </div>
  </section>`;
};
const empty = (msg) => `<div class="empty reveal">${esc(msg)}</div>`;

const serviceCard = (s, i) => {
  const delay = ((i % 8) * 1.1).toFixed(1);
  return `<a class="card service service-glass reveal" href="/services/${esc(s.slug)}" style="--d:${i * 60}ms; --g-delay:${delay}s;"><span class="service-glass-sheen" aria-hidden="true"></span><span class="num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="more">Learn more <b>→</b></span></a>`;
};

const projectCard = (p, i) => {
  const delay = ((i % 8) * 1.0).toFixed(1);
  return `<article class="card project card-glass reveal" data-cat="${esc(p.category)}" style="--d:${(i % 3) * 70}ms; --g-delay:${delay}s;">
    <span class="card-glass-sheen" aria-hidden="true"></span>
    ${p.category ? `<div class="project-cat-bar"><span class="badge project-cat-pill">${esc(p.category)}</span></div>` : ''}
    <div class="thumb">${imgOrPh(p.image, p.title, p.title)}</div>
    <div class="pbody"><h3>${esc(p.title)}</h3>${p.description ? `<p>${esc(p.description)}</p>` : ''}${url(p.url) ? `<a class="more btn-live-site" href="${url(p.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg><span>Visit Live Site</span><b>→</b></a>` : ''}</div>
  </article>`;
};

const featureCard = (f, i) => {
  const delay = ((i % 8) * 0.9).toFixed(1);
  return `<div class="card feat card-glass reveal" style="--d:${(i % 4) * 60}ms; --g-delay:${delay}s;"><span class="card-glass-sheen" aria-hidden="true"></span><span class="dot">${i + 1}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`;
};

const testimonialCard = (t, i) => {
  const plat = String(t.platform || (i % 2 === 0 ? 'Facebook' : 'Google'));
  const isFb = /facebook/i.test(plat);
  const avatarColors = [
    'linear-gradient(135deg,#f97316,#ea1e24)',
    'linear-gradient(135deg,#ec4899,#8b5cf6)',
    'linear-gradient(135deg,#2563eb,#06b6d4)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
    'linear-gradient(135deg,#10b981,#0284c7)'
  ];
  const bg = avatarColors[i % avatarColors.length];
  const starsCount = Math.max(1, Math.min(5, Number(t.rating) || 5));
  const cat = t.category || 'IT & Digital Growth Services';
  const verifiedBadge = `<svg class="rc-verified" viewBox="0 0 20 20" width="15" height="15" aria-label="Verified Client" role="img"><circle cx="10" cy="10" r="9" fill="#3b82f6"/><path d="M6.2 10.3l2.5 2.5 5.1-5.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const platBadge = isFb
    ? `<span class="rc-platform plat-fb"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-1.56 19.88v-7h-2.54v-2.88h2.54V9.8c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.88h-2.34v7A10 10 0 0 0 12 2Z"/></svg>Facebook</span>`
    : `<span class="rc-platform plat-gg"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"/></svg>Google</span>`;
  return `<article class="review-card">
    <div class="rc-top">
      <div class="rc-user">
        <span class="rc-avatar" style="background:${bg}" aria-hidden="true">${initials(t.name)}</span>
        <div class="rc-meta">
          <div class="rc-name-row"><strong>${esc(t.name)}</strong>${verifiedBadge}</div>
          <span class="rc-role">${esc(t.role || (isFb ? 'Facebook Customer' : 'Google Reviewer'))}</span>
        </div>
      </div>
      ${platBadge}
    </div>
    <div class="rc-stars" aria-label="${starsCount} out of 5 stars">${'★'.repeat(starsCount)}</div>
    <blockquote class="rc-quote">“${esc(t.text)}”</blockquote>
    <div class="rc-foot"><span class="rc-cat-dot" aria-hidden="true">📦</span><span>${esc(cat)}</span></div>
  </article>`;
};

const teamCard = (m, i) => {
  const dept = esc(m.department || (m.role && m.role.toLowerCase().includes('engineer') ? 'DEVELOPMENT' : 'MANAGEMENT'));
  const photo = m.image
    ? `<img src="${esc(m.image)}" alt="${esc(m.name)}" loading="lazy">`
    : `<div class="team-ph" aria-hidden="true"><span>${initials(m.name)}</span></div>`;
  const delay = ((i % 4) * 1.5).toFixed(1);

  return `<article class="card team-card-3d reveal" style="--d:${(i % 4) * 60}ms; --f-delay: -${delay}s;" role="button" tabindex="0" data-modal="consult" data-note="I would like to consult with ${esc(m.name)} (${esc(m.role)})." title="Click to consult with ${esc(m.name)}">
    <div class="team-card-inner">
      <div class="team-photo-frame">
        ${photo}
        <div class="team-photo-glow"></div>
      </div>
      <div class="team-content-layer">
        <div class="team-dept-header">
          <span class="team-dept-tag">${dept}</span>
          <span class="team-live-indicator" title="Active">
            <span class="team-live-dot"></span>
            <span class="team-live-ring"></span>
          </span>
        </div>
        <h3 class="team-name-3d">${esc(m.name).toUpperCase()}</h3>
        <p class="team-role-3d">${esc(m.role || '').toUpperCase()}</p>
      </div>
      <div class="team-sheen"></div>
    </div>
  </article>`;
};

const ctaBand = (d, text) => `<section class="cta-band"><div class="blobs"><i></i><i></i></div><div class="container reveal"><h2>${esc(text || 'Ready to build or scale your digital product worldwide?')}</h2><p>Partner with our global engineering, cloud, and digital growth team across your timezone.</p><div class="btn-row"><button class="btn btn-light" type="button" data-modal="consult">Free Global Consultation</button><a class="btn btn-outline-light" href="tel:${esc(d.settings.phone)}">${esc(d.settings.phone)}</a></div></div></section>`;

const faqBlock = (d) => { const f = pub(d.faqs); return f.length ? `<div class="faq-list">${f.map((x, i) => `<details class="faq reveal" style="--d:${i * 40}ms"><summary>${esc(x.q)}</summary><div><p>${esc(x.a)}</p></div></details>`).join('')}</div>` : ''; };

const pricingBlock = (d, limit) => {
  const plans = pub(d.pricing).slice(0, limit || 99);
  if (!plans.length) return empty('Pricing plans will appear here soon.');
  const cur = d.settings.defaultCurrency || 'USD';
  return `<div class="cur-toggle reveal"><button type="button" data-cur="USD" class="${cur === 'USD' ? 'on' : ''}">USD $</button><button type="button" data-cur="BDT" class="${cur === 'BDT' ? 'on' : ''}">BDT ৳</button></div>
<div class="grid plans">${plans.map((p, i) => `<div class="card plan reveal${p.popular ? ' popular' : ''}" style="--d:${i * 70}ms">
  ${p.popular ? '<span class="pop-tag">Most Popular</span>' : ''}
  <h3>${esc(p.name)}</h3><p class="muted">${esc(p.tag)}</p>
  <div class="price"><span data-usd="${esc(p.priceUSD)}" data-bdt="${esc(p.priceBDT)}">${esc(cur === 'BDT' ? p.priceBDT : p.priceUSD)}</span>${p.period && p.period !== 'quote' ? `<small> / ${esc(p.period)}</small>` : ''}</div>
  <ul class="checks">${lines(p.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  <button class="btn ${p.popular ? 'btn-primary' : 'btn-dark'} btn-block" type="button" data-modal="quote" data-note="I am interested in the ${esc(p.name)} plan.">${esc(p.cta || 'Get Started')}</button></div>`).join('')}</div>`;
};

const subscriptionCatalogJson = (subs) => JSON.stringify(subs.map((x) => ({
  id: x.id,
  name: x.name,
  category: x.category || 'AI & Software',
  logo: x.logo || '',
  badge: x.badge || '',
  availability: x.availability || 'Available · Authorized Fulfillment',
  description: x.description || '',
  terms: x.terms || 'Activated legitimately on customer-owned email via authorized billing or team seat. No shared accounts.',
  durations: subUtils.parseDurations(x)
}))).replace(/</g, '\\u003c');

const subscriptionCard = (sub, i) => {
  const durs = subUtils.parseDurations(sub);
  const first = durs[0];
  const usdPrice = subUtils.computePrice({ option: first, sub, currency: 'USD' });
  const explicitBdt = subUtils.computePrice({ option: first, sub, currency: 'BDT', fxRate: null });
  const delay = ((i % 6) * 0.9).toFixed(1);
  const logoHtml = sub.logo
    ? `<img src="${esc(sub.logo)}" alt="${esc(sub.name)} logo" loading="lazy">`
    : `<span class="sub-logo-ph">${initials(sub.name)}</span>`;

  return `<article class="card sub-card card-glass reveal" data-sub-card="${esc(sub.id)}" data-sub-cat="${esc(sub.category || 'Other')}" style="--d:${(i % 3) * 80}ms; --g-delay:${delay}s;">
    <span class="card-glass-sheen" aria-hidden="true"></span>
    <div class="sub-card-top">
      <div class="sub-logo-box">${logoHtml}</div>
      <div class="sub-badges-col">
        ${sub.badge ? `<span class="sub-pill">${esc(sub.badge)}</span>` : ''}
        <span class="sub-cat-tag">${esc(sub.category || 'Software')}</span>
      </div>
    </div>
    <h3 class="sub-title">${esc(sub.name)}</h3>
    <div class="sub-avail-line"><span class="sub-avail-dot" aria-hidden="true"></span><span>${esc(sub.availability || 'Available · Authorized Fulfillment')}</span></div>
    <p class="sub-desc">${esc(sub.description)}</p>
    <div class="sub-dur-group" role="group" aria-label="Select duration for ${esc(sub.name)}">
      ${durs.map((opt, idx) => `<button type="button" class="sub-dur-pill${idx === 0 ? ' on' : ''}" data-sub-dur="${esc(opt.label)}" data-usd="${opt.priceUSD != null ? esc(opt.priceUSD) : ''}" data-bdt="${opt.priceBDT != null ? esc(opt.priceBDT) : ''}">${esc(opt.label)}</button>`).join('')}
    </div>
    <div class="sub-price-box">
      <div class="sub-price-val" data-sub-price-display data-usd="${usdPrice.unitPriceUSD != null ? esc(usdPrice.unitPriceUSD) : ''}" data-bdt="${explicitBdt.ok ? esc(explicitBdt.amount) : ''}">${esc(usdPrice.ok ? usdPrice.formatted : 'Contact')}</div>
      <span class="sub-price-period" data-sub-dur-lbl>/ ${esc(first.label)}</span>
    </div>
    <p class="sub-terms-micro">${esc(sub.terms || 'Authorized individual activation on your own email. No shared logins.')}</p>
    <div class="sub-card-actions">
      <button class="btn btn-primary btn-block" type="button" data-sub-order="${esc(sub.id)}">Order Now →</button>
    </div>
  </article>`;
};

const subscriptionStoreBlock = (d, opts = {}) => {
  const allSubs = pub(d.subscriptions);
  if (!allSubs.length) return '';
  const limit = opts.limit || allSubs.length;
  const shown = allSubs.slice(0, limit);
  const categories = [...new Set(allSubs.map((x) => String(x.category || 'Other').trim()).filter(Boolean))];
  return `<div class="sub-store-wrap" data-sub-store>
    <script type="application/json" id="sub-catalog-data">${subscriptionCatalogJson(allSubs)}</script>
    <div class="sub-toolbar reveal">
      ${opts.showFilters ? `<div class="filters sub-cat-filters" role="group" aria-label="Filter subscriptions by category">
        <button type="button" class="on" data-sub-filter="*">All (${allSubs.length})</button>
        ${categories.map((cat) => `<button type="button" data-sub-filter="${esc(cat)}">${esc(cat)}</button>`).join('')}
      </div>` : '<div></div>'}
      <div class="sub-cur-wrap">
        <div class="cur-toggle sub-cur-toggle" role="group" aria-label="Select store currency">
          <button type="button" data-sub-cur="USD" class="on">USD $</button>
          <button type="button" data-sub-cur="BDT">BDT ৳</button>
        </div>
        <span class="sub-fx-pill" data-fx-status>International default: USD ($)</span>
      </div>
    </div>
    <div class="grid g3 sub-grid" id="sub-grid">
      ${shown.map(subscriptionCard).join('')}
    </div>
  </div>`;
};

const GOOGLE_ADS_VIOLATIONS = [
  {
    code: 'Circumventing Systems',
    icon: '🛡️',
    title: 'Circumventing Systems Policy',
    desc: 'One of Google’s most severe automated flags. Triggered by redirect loops, domain changes, tracking script conflicts, cloaking alerts, or multiple accounts sharing billing/IP data.',
    solution: 'Full forensic code & server audit, canonical link consolidation, removing conflicting scripts, server IP isolation, and crafting an executive compliance dossier.'
  },
  {
    code: 'Suspicious Payment',
    icon: '💳',
    title: 'Suspicious Payment Activity',
    desc: 'Triggered when credit card names don’t match business entities, international 3D-Secure dropouts occur, virtual cards are used, or rapid card switches raise security alarms.',
    solution: 'Bank statement & utility bill reconciliation, restructuring Google Payments profile, compiling bank verification letters, and formal financial clearance appeals.'
  },
  {
    code: 'Misrepresentation',
    icon: '⚖️',
    title: 'Misrepresentation & Untrustworthy Claims',
    desc: 'Commonly hits eCommerce & service brands lacking transparent refund policies, clear business contact info, physical address verification, or having exaggerated marketing claims.',
    solution: 'Full store compliance overhaul: adding missing legal policies (Return/Refund, Shipping, Terms, Privacy), company registration footer, and schema structured data.'
  },
  {
    code: 'Malware / Compromised',
    icon: '🔒',
    title: 'Malware & Compromised Site',
    desc: 'Occurs when WordPress or eCommerce websites have hidden malicious scripts, nulled plugin backdoors, hacked redirect links, or SSL certificate mismatches.',
    solution: 'Complete server-level malware deep scan & removal, hardening security firewalls, Google Search Console clean report generation, and formal security reinstatement.'
  },
  {
    code: 'Unacceptable Business',
    icon: '📋',
    title: 'Unacceptable Business Practices',
    desc: 'Flags deceptive pricing, unrealistic guarantees, countdown scarcity timers, or misleading affiliate funnels that violate Google’s Trust & Safety rules.',
    solution: 'Landing page copy & asset rewriting, removing misleading hooks, providing verified business documentation and genuine product proofs to Google.'
  },
  {
    code: 'Advertiser Verification',
    icon: '🆔',
    title: 'Advertiser Identity & Operations Verification',
    desc: 'Failed identity verification due to mismatched corporate registration names, rejected passport/ID uploads, DUNS number mismatches, or operating model questions.',
    solution: 'Correct entity categorization (Individual vs Organization), official incorporation registry preparation, utility verification, and direct verification escalation.'
  },
  {
    code: 'Counterfeit / Trademark',
    icon: '🏷️',
    title: 'Trademark Infringement & Brand Restrictions',
    desc: 'Triggered when reselling branded goods without documented authorization, using competitor trademark keywords in ads, or receiving DMCA notices.',
    solution: 'Brand authorization letters, supplier invoice verification dossiers, authorized reseller documentation, and trademark clearance appeals.'
  },
  {
    code: 'Merchant Center (GMC)',
    icon: '🛒',
    title: 'Google Merchant Center Suspension',
    desc: 'Suspensions impacting Google Shopping and Performance Max campaigns due to product feed errors, checkout discrepancies, or untrustworthy promotions flags.',
    solution: 'Feed attribute alignment, GTIN/tax/shipping synchronization with website checkout, Merchant Center policy fix, and GMC re-review request.'
  }
];

const violationCard = (v, i) => `
  <div class="card feat card-glass gads-vcard reveal" style="--d:${(i % 4) * 60}ms">
    <div class="gads-vcard-top">
      <div class="gads-vcard-icon" aria-hidden="true">${v.icon}</div>
      <span class="gads-vcard-code">${esc(v.code)}</span>
    </div>
    <h3 class="gads-vcard-title">${esc(v.title)}</h3>
    <p class="gads-vcard-desc">${esc(v.desc)}</p>
    <div class="gads-vcard-fix">
      <b class="gads-vcard-fix-lbl">How We Fix It:</b>
      <span class="gads-vcard-fix-txt">${esc(v.solution)}</span>
    </div>
  </div>`;

const CONSTELLATION_NODES = [
  { name: 'Next.js', tag: 'WEB APPLICATIONS', href: '/services/web-development', tone: 'dark', icon: '<text x="12" y="18" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" font-family="Plus Jakarta Sans,sans-serif">N</text>' },
  { name: 'Three.js', tag: 'SPATIAL & 3D WEB', href: '/services/web-development', tone: 'gold', icon: '<polygon points="12,4 21,19 3,19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
  { name: 'Node.js', tag: 'CLOUD & SERVICES', href: '/services/software-development', tone: 'gold', icon: '<path d="M7 17L17 7M17 7H9M17 7V15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' },
  { name: 'Shopify', tag: 'E-COMMERCE', href: '/services/web-development', tone: 'dark', icon: '<text x="12" y="18" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" font-family="Plus Jakarta Sans,sans-serif">S</text>' },
  { name: 'Flutter', tag: 'IOS & ANDROID', href: '/services/app-development', tone: 'dark', icon: '<rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="18" r="1" fill="currentColor"/>' },
  { name: 'Motion', tag: 'INTERACTION', href: '/services/graphic-design', tone: 'dark', icon: '<path d="M4 9c2.5-2.5 5-2.5 8 0s5.5 2.5 8 0M4 15c2.5-2.5 5-2.5 8 0s5.5 2.5 8 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { name: 'APIs', tag: 'ENTERPRISE SYSTEMS', href: '/services/corporate-solution', tone: 'dark', icon: '<path d="M8 5C6 5 5.5 6 5.5 7.8v2.4C5.5 11.2 4.5 12 4 12c.5 0 1.5.8 1.5 1.8v2.4C5.5 18 6 19 8 19M16 5c2 0 2.5 1 2.5 2.8v2.4c0 1 1 1.8 1.5 1.8-.5 0-1.5.8-1.5 1.8v2.4c0 1.8-.5 2.8-2.5 2.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { name: 'Paid Ads', tag: 'META & GOOGLE', href: '/services/digital-marketing', tone: 'gold', icon: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>' },
  { name: 'Video Boost', tag: 'VIRAL REACH', href: '/video-boost', tone: 'dark', icon: '<polygon points="7,5 19,12 7,19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
  { name: 'WordPress', tag: 'CUSTOM WEBSITES', href: '/services/web-development', tone: 'dark', icon: '<text x="12" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor" font-family="Plus Jakarta Sans,sans-serif">W</text>' }
];

function constellationSection(siteName) {
  return `<section class="sec dark constellation-sec" aria-label="Technologies and Platforms We Build With">
  <div class="container">
    ${head('Tech Ecosystem', 'Technologies & Platforms We Build With', 'The modern tools behind our web, mobile app, software, and digital growth solutions. Drag to rotate or click any platform.')}
    <div class="constellation-stage" data-constellation tabindex="0" role="region" aria-label="Interactive rotating technology and service constellation">
      <svg class="constellation-rings" viewBox="0 0 600 600" aria-hidden="true">
        <circle cx="300" cy="300" r="248" />
        <ellipse cx="300" cy="300" rx="248" ry="118" transform="rotate(-24 300 300)" />
        <ellipse cx="300" cy="300" rx="248" ry="132" transform="rotate(32 300 300)" />
        <ellipse cx="300" cy="300" rx="145" ry="248" transform="rotate(-14 300 300)" />
        <circle cx="300" cy="300" r="172" class="ring-soft" />
      </svg>
      <div class="constellation-center" aria-hidden="true">
        <span class="cc-mark">GIS</span>
        <span class="cc-name">${esc(String(siteName || 'GROWTH IT SOLUTION').toUpperCase())}</span>
      </div>
      <div class="constellation-orbit" data-constellation-orbit>
        ${CONSTELLATION_NODES.map((n, i) => `<a class="constellation-node tone-${n.tone}" href="${esc(n.href)}" data-node-idx="${i}" draggable="false">
          <span class="cn-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22">${n.icon}</svg></span>
          <strong class="cn-name">${esc(n.name)}</strong>
          <span class="cn-tag">${esc(n.tag)}</span>
        </a>`).join('')}
      </div>
    </div>
    <div class="constellation-controls">
      <button class="constellation-toggle" type="button" data-constellation-toggle aria-label="Pause rotating constellation">Pause Orbit</button>
    </div>
  </div>
</section>`;
}

/* ---------- pages ---------- */
const GLOBAL_REGIONS = [
  { code: 'US · CA', title: 'United States & Canada', meta: 'EST · CST · PST Overlap · USD ($) Billing', desc: 'Dedicated software engineering, SaaS web builds, Google Ads policy recovery, and cloud automation for North American companies.' },
  { code: 'UK · EU', title: 'United Kingdom & Europe', meta: 'GMT · CET Collaboration · Privacy-Conscious', desc: 'Fast, SEO-structured web platforms, e-commerce engineering, and managed IT support aligned with European market standards.' },
  { code: 'AU · APAC', title: 'Australia & Asia-Pacific', meta: 'AEST · SGT Alignment · Remote Agile Pods', desc: 'Full-stack web and cross-platform Flutter/React Native apps tailored for retail, fintech, and service enterprises across APAC.' },
  { code: 'UAE · GCC', title: 'Middle East (UAE, KSA & GCC)', meta: 'GST Overlap · Enterprise Corporate Systems', desc: 'High-trust corporate portals, scalable booking platforms, and ROI-driven paid acquisition campaigns across the Gulf region.' },
  { code: 'ASIA · INTL', title: 'South Asia & Emerging Markets', meta: 'Cross-Border Delivery · USD & BDT (৳)', desc: 'Supporting fast-growing enterprises and digital agencies across South Asia with global engineering, USD billing, and optional regional BDT settlement.' },
  { code: 'GLOBAL', title: 'Worldwide Remote Delivery', meta: 'All Timezones · Stripe · Wire · WhatsApp', desc: 'Seamless milestone tracking, Slack/Teams/WhatsApp communication, and transparent USD pricing for clients in any country.' }
];

function globalRegionsSection() {
  return `<section class="sec dark global-regions-sec" aria-labelledby="global-regions-h">
  <div class="container">
    <div class="sec-head reveal"><span class="eyebrow">Global Presence &amp; Delivery</span><h2 id="global-regions-h">Engineering Digital Solutions for Clients Worldwide</h2><p>Delivering scalable web platforms, cloud software, and performance growth for businesses and agencies across North America, Europe, the UK, Australia, the Middle East, and worldwide.</p></div>
    <div class="grid g3 global-regions-grid">
      ${GLOBAL_REGIONS.map((r, i) => `<article class="card card-glass region-card reveal" style="--d:${(i % 3) * 60}ms">
        <div class="region-top"><span class="region-flag">${esc(r.code)}</span><span class="region-tz">${esc(r.meta)}</span></div>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.desc)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>`;
}

function home(d) {
  const h = d.hero; const s = d.settings;
  const services = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad'); const stats = pub(d.stats); const feats = pub(d.features);
  const projects = pub(d.portfolio).slice(0, 6); const clients = pub(d.clients); const tests = pub(d.testimonials);
  const posts = pub(d.posts).sort((a, b) => (a.order || 0) - (b.order || 0) || String(b.date).localeCompare(String(a.date))).slice(0, 3);
  const body = `
<section class="hero"><div class="blobs"><i></i><i></i><i></i></div><div class="container hero-content">
  <div class="hero-copy">${h.eyebrow ? `<span class="eyebrow light">${esc(h.eyebrow)}</span>` : ''}<h1>${renderHeroTitle(h.title)}</h1><p>${esc(h.subtitle)}</p>
    <div class="btn-row"><button class="btn btn-primary" type="button" data-modal="quote">${esc(h.primaryBtn || 'Request a Quote →')}</button><button class="btn btn-outline-light" type="button" data-modal="consult">${esc(h.secondaryBtn || 'Free Consultation')}</button></div>
  </div></div>
  ${stats.length ? `<div class="container hero-stats-container"><div class="stats hero-stats">${stats.map((x) => `<div class="stat reveal"><strong><span class="count" data-to="${Number(x.value) || 0}">0</span><span class="stat-plus">${esc(x.suffix || '+')}</span></strong><span class="stat-lbl">${esc(x.label)}</span></div>`).join('')}</div></div>` : ''}
</section>
${clients.length ? `<section class="trust"><div class="container"><p class="trust-t">Trusted by Ambitious Businesses &amp; Technology Partners Worldwide</p></div><div class="marquee"><div class="track">${[...clients, ...clients].map((c) => `<span class="logo-chip">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : esc(c.name)}</span>`).join('')}</div></div></section>` : ''}
<section class="sec dark"><div class="container">${head('Global Engineering & Growth', 'Enterprise Digital & IT Solutions Worldwide', 'Full-cycle web engineering, custom software, mobile applications, cloud automation, and measurable digital growth for teams globally.')}
  <div class="grid g3 services-grid">${services.map(serviceCard).join('')}</div></div></section>
${pub(d.subscriptions).length ? `<section class="sec dark sub-home-sec" aria-labelledby="home-sub-store-h">
  <div class="container">
    <div class="sec-head reveal"><span class="eyebrow">Premium Subscription Store</span><h2 id="home-sub-store-h">Authorized AI &amp; Software Subscriptions</h2><p>Legitimate individual plans for ChatGPT Pro, Google Gemini AI Pro, Claude Pro, CapCut Pro, and productivity tools — activated on your own email with USD ($) primary international pricing and live BDT (৳) support.</p></div>
    ${subscriptionStoreBlock(d, { limit: 6, showFilters: false })}
    <div class="center reveal"><a class="btn btn-outline-light" href="/premium-services">View All Premium Services →</a></div>
  </div>
</section>` : ''}
${globalRegionsSection()}
${constellationSection(s.siteName)}
${projects.length ? `<section class="sec dark"><div class="container">${head('Global Portfolio', 'Selected Client Platforms & Systems', 'Web applications, commerce storefronts, and enterprise platforms engineered for scalability and conversion worldwide.')}<div class="grid g3 portfolio-grid">${projects.map(projectCard).join('')}</div><div class="center reveal"><a class="btn btn-outline-light" href="/portfolio">View full portfolio</a></div></div></section>` : ''}
<section class="sec dark"><div class="container">
  ${head('Violation Diagnostics', 'Suspension Reasons We Successfully Solve Worldwide', 'Google’s AI frequently flags legitimate accounts by mistake. Our certified policy specialists analyze the exact technical violation and overturn the suspension.')}
  <div class="grid g4 features-grid gads-violations-grid">
    ${GOOGLE_ADS_VIOLATIONS.map(violationCard).join('')}
  </div>
  <div class="center reveal" style="margin-top:28px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
    <a class="btn btn-primary" href="/google-ads-recovery#recovery-form">Submit Suspended Account for Free Audit →</a>
    <a class="btn btn-outline-light" href="/google-ads-recovery">Explore Full Recovery Service →</a>
  </div>
</div></section>
<section class="sec dark"><div class="container narrow">${head('Got questions?', 'Frequently Asked Questions')}${faqBlock(d)}</div></section>
${feats.length ? `<section class="sec dark"><div class="container">${head('Why choose us', 'Built for Global Standards & Reliability', 'Transparent milestone execution, senior engineering oversight, and responsive cross-timezone support.')}<div class="grid g4 features-grid">${feats.map(featureCard).join('')}</div></div></section>` : ''}
${posts.length ? `<section class="sec dark"><div class="container">${head('Insights', 'Latest From Our Engineering & Growth Blog')}<div class="grid g3 blog-grid">${posts.map(postCard).join('')}</div></div></section>` : ''}
<section class="sec dark"><div class="container split">
  <div class="about-media reveal">${d.about.image ? `<img src="${esc(d.about.image)}" alt="About ${esc(s.siteName)}">` : `<div class="about-ph"><span>${initials(s.siteName)}</span><small>${esc(s.siteName)}</small></div>`}</div>
  <div class="reveal"><span class="eyebrow">Global Technology Partner</span><h2>${esc(d.about.title)}</h2>${fmt(d.about.text)}
  <ul class="checks two">${lines(d.about.bullets).map((b) => `<li>${esc(b)}</li>`).join('')}</ul><a class="btn btn-primary" href="/about">More about us</a></div></div></section>
${tests.length ? `<section class="sec dark reviews-sec" aria-labelledby="reviews-heading">
  <div class="container">
    <div class="reviews-head reveal">
      <h2 id="reviews-heading">Trusted by 2,000+ Businesses &amp; Agencies Worldwide</h2>
      <p>See how our custom software, web platforms, cloud integrations, and 24/7 global support help organizations scale across continents.</p>
      <div class="reviews-summary-pill">
        <span class="rsp-stars" aria-hidden="true">★★★★★</span>
        <strong>${(tests.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / tests.length).toFixed(1)} / 5.0</strong>
        <span class="rsp-dot" aria-hidden="true">•</span>
        <span>Based on ${tests.length} Verified Reviews</span>
      </div>
    </div>
  </div>
  <div class="reviews-marquee" data-reviews-marquee role="region" aria-label="Verified client reviews chain">
    <div class="reviews-track">
      ${tests.map((t, i) => testimonialCard(t, i)).join('')}
      <div class="reviews-dup" aria-hidden="true" style="display:contents">${tests.map((t, i) => testimonialCard(t, i)).join('')}</div>
    </div>
  </div>
  <div class="container">
    <div class="reviews-actions reveal">
      <button class="btn btn-amber" type="button" data-modal="reviews">★ Read All Verified Client Reviews →</button>
      <button class="btn btn-outline-light" type="button" data-modal="write-review">💬 Write a Review</button>
      <button class="constellation-toggle" type="button" data-reviews-toggle aria-label="Pause scrolling client reviews">Pause Chain</button>
    </div>
  </div>
</section>` : ''}
${ctaBand(d)}`;
  return { html: layout(d, { path: '/', body }) };
}

function premiumServicesPage(d) {
  const subs = pub(d.subscriptions);
  const storeTags = ['Authorized Purchasing Only', 'Customer-Owned Email', 'International USD ($) & BDT (৳)', 'Stripe · bKash · Nagad'];
  const body = `${pageHero('Premium Subscription Store', 'Legitimate, authorized subscriptions for ChatGPT Pro, Google Gemini AI Pro, Claude Pro, CapCut Pro, and essential creative & AI tools.', 'Premium Store', '', storeTags)}
<section class="sec dark">
  <div class="container">
    <div id="sub-return-banner" class="sub-return-banner" hidden></div>
    ${subs.length ? subscriptionStoreBlock(d, { showFilters: true }) : empty('Subscription plans will appear here soon. Add them from the admin panel.')}
    <div class="sub-compliance-grid reveal" style="margin-top:48px">
      <div class="card feat card-glass">
        <span class="dot">✓</span>
        <h3>Authorized Activation Only</h3>
        <p>All subscriptions are fulfilled strictly via legitimate provider billing, official team seat invitations, or authorized gift/license methods using your own email. Zero unauthorized or shared accounts.</p>
      </div>
      <div class="card feat card-glass">
        <span class="dot">⟳</span>
        <h3>Clear Terms, Eligibility &amp; Renewal</h3>
        <p>Regional provider rules and usage limits apply. Before checkout you see the exact subscription duration, final payment amount, and renewal policy—no hidden charges or false guarantees.</p>
      </div>
      <div class="card feat card-glass">
        <span class="dot">🔒</span>
        <h3>Safe Global &amp; Local Payments</h3>
        <p>International USD checkout uses Stripe hosted checkout (when merchant-enabled) and never collects card details here. Bangladesh customers may also pay transparently in BDT via bKash or Nagad.</p>
      </div>
    </div>
  </div>
</section>
${ctaBand(d, 'Need team licenses or bulk enterprise seats?')}`;
  return {
    html: layout(d, {
      title: 'Premium Subscription Store — ChatGPT Pro, Gemini AI Pro, Claude Pro & Software',
      desc: 'Order legitimate AI and software subscriptions including ChatGPT Pro, Google Gemini AI Pro, Claude Pro, and CapCut Pro in USD or BDT.',
      path: '/premium-services',
      body
    })
  };
}

function servicesPage(d) {
  const list = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad');
  const heroImg = '/uploads/services-hero.jpg';
  const servicesTags = ['Global Remote Delivery', 'End-to-End Engineering', 'USD ($) & BDT (৳) Billing'];
  const body = `${pageHero('Global IT & Digital Services', 'End-to-end engineering, software, design, cloud solutions, and growth marketing for clients worldwide.', 'Our Services', heroImg, servicesTags)}
<section class="sec dark"><div class="container"><div class="grid g3 services-grid">${list.map(serviceCard).join('')}</div></div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Global IT & Digital Services', path: '/services', body }) };
}

function serviceDetail(d, req) {
  const list = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad'); const s = list.find((x) => x.slug === req.params.slug);
  if (!s) return notFound(d);
  const others = list.filter((x) => x.id !== s.id);

  const heroImg = s.heroImage || (s.slug === 'web-development' ? '/uploads/web-dev-hero.jpg' : (s.slug === 'software-development' ? '/uploads/software-dev-hero.jpg' : (s.slug === 'app-development' ? '/uploads/app-dev-hero.jpg' : (s.slug === 'graphic-design' ? '/uploads/graphic-design-hero.jpg' : (s.slug === 'digital-marketing' ? '/uploads/digital-marketing-hero.jpg' : (s.slug === 'corporate-solution' ? '/uploads/corporate-solution-hero.jpg' : (s.slug === 'video-boost' ? '/uploads/video-boost-hero.jpg' : '')))))));
  const serviceTags = s.slug === 'software-development'
    ? ['Custom Architecture', 'Enterprise Scalability', 'API & Cloud Ready']
    : (s.slug === 'web-development'
      ? ['Custom UI/UX', 'Fast & Responsive', 'SEO Architecture']
      : (s.slug === 'app-development'
        ? ['iOS & Android Native', 'Flutter & React Native', 'Offline-Ready & Fast']
        : (s.slug === 'graphic-design'
          ? ['Brand Identity & Logo', 'Social & Ad Creatives', 'Packaging & Print Ready']
          : (s.slug === 'digital-marketing'
            ? ['Google & Meta Ads', 'Data-Driven SEO', 'High-ROAS Scaling']
            : (s.slug === 'corporate-solution'
              ? ['Enterprise Business Email', 'Cloud & Dedicated Servers', '24/7 Managed IT SLA']
              : (s.slug === 'video-boost'
                ? ['Facebook & Instagram Boost', 'YouTube In-Stream & Shorts', 'TikTok Viral Video Ads']
                : ['Custom Solutions', 'Modern Tech Stack', 'Scalable & Secure']))))));
  const demos = s.demos || [];
  const isSoftware = s.slug === 'software-development';
  const isApp = s.slug === 'app-development';
  const isDesign = s.slug === 'graphic-design';
  const isMarketing = s.slug === 'digital-marketing';
  const isCorporate = s.slug === 'corporate-solution';
  const isVideo = s.slug === 'video-boost';
  const badgeLabel = isVideo ? 'VIDEO BOOST DEMOS' : (isCorporate ? 'CORPORATE IT DEMOS' : (isMarketing ? 'CAMPAIGN SHOWCASE' : (isDesign ? 'DESIGN SHOWCASE' : (isApp ? 'MOBILE APP DEMOS' : (isSoftware ? 'SOFTWARE DEMOS' : 'LIVE DEMOS')))));
  const headLabel = isVideo ? 'Live Video Boost Campaign Showcase' : (isCorporate ? 'Live Corporate IT Solutions Showcase' : (isMarketing ? 'Live Digital Marketing Showcase' : (isDesign ? 'Live Graphic Design Showcase' : (isApp ? 'Live Mobile App Demos' : (isSoftware ? 'Live Software Demos' : 'Live Website Demos')))));
  const subLabel = isVideo ? 'Explore high-performing video boosting campaigns across Facebook, Instagram, YouTube and TikTok.' : (isCorporate ? 'Explore enterprise business email setups, corporate intranet portals and managed cloud SLA systems.' : (isMarketing ? 'Explore live campaign dashboards, SEO ranking reports and high-ROAS marketing results.' : (isDesign ? 'Explore real brand identities, social ad kits and packaging designs crafted by our studio.' : (isApp ? 'Explore interactive mobile app demos built for iOS & Android. Click to launch live demos.' : (isSoftware ? 'Explore interactive software & system demos built and deployed by our engineering team. Click to launch live demos.' : 'Explore interactive demo websites built and deployed by our team. Click to visit live sites.')))));
  const overlayLabel = (isVideo || isMarketing) ? 'Explore Campaign ↗' : (isCorporate ? 'Explore Solution ↗' : (isDesign ? 'Explore Design Kit ↗' : (isApp ? 'Explore App Demo ↗' : (isSoftware ? 'Explore Software Demo ↗' : 'Visit Live Website ↗'))));
  const btnLabel = (isVideo || isMarketing) ? 'Explore Campaign' : (isCorporate ? 'Explore Solution' : (isDesign ? 'Explore Design' : (isApp ? 'Explore App Demo' : (isSoftware ? 'Explore Demo' : 'Visit Website'))));
  const demosBlock = demos.length ? `
    <div class="web-demos-wrap">
      <div class="web-demos-head">
        <span class="sub-badge">${badgeLabel}</span>
        <h3>${headLabel}</h3>
        <p class="muted">${subLabel}</p>
      </div>
      <div class="web-demos-grid">
        ${demos.map((dm) => `
          <div class="demo-card">
            <a href="${esc(dm.url)}" target="_blank" rel="noopener noreferrer" class="demo-card-preview" title="Visit ${esc(dm.name)}">
              <div class="demo-bar">
                <span class="dot d-r"></span>
                <span class="dot d-y"></span>
                <span class="dot d-g"></span>
                <span class="demo-domain">${esc(dm.url.replace(/^https?:\/\//, ''))}</span>
              </div>
              <div class="demo-img-box">
                <img src="${esc(dm.preview)}" alt="${esc(dm.name)}" loading="lazy" />
              </div>
              <div class="demo-overlay-pill"><span>${overlayLabel}</span></div>
            </a>
            <div class="demo-card-info">
              <h4 class="demo-card-name">${esc(dm.name)}</h4>
              <a href="${esc(dm.url)}" target="_blank" rel="noopener noreferrer" class="demo-card-btn">
                <span>${btnLabel}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l10-10M7 7h10v10"/></svg>
              </a>
            </div>
          </div>
        `).join('')}
      </div>
    </div>` : '';
  const body = `${pageHero(s.title, s.short, s.title, heroImg, serviceTags)}
<section class="sec dark"><div class="container detail">
  <div class="detail-main reveal">
    ${demosBlock}
    ${fmt(s.description)}
    ${lines(s.items).length ? `<h3>What we build</h3><div class="tags">${lines(s.items).map((i) => `<span>${esc(i)}</span>`).join('')}</div>` : ''}
    ${lines(s.features).length ? `<h3>What you get</h3><ul class="checks two">${lines(s.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
  </div>
  <aside class="detail-side reveal"><div class="card side-card"><h3>Start your ${esc(s.title)} project</h3><p class="muted">Free consultation and a clear quote within 24 hours.</p><button class="btn btn-primary btn-block" type="button" data-modal="quote" data-service="${esc(s.title)}">Request a Quote</button><a class="btn btn-ghost btn-block" href="tel:${esc(d.settings.phone)}">Call ${esc(d.settings.phone)}</a></div>
  <div class="card side-card"><h3>Other services</h3><ul class="side-links">${others.map((o) => `<li><a href="/services/${esc(o.slug)}">${esc(o.title)}</a></li>`).join('')}</ul></div></aside>
</div></section>
${ctaBand(d)}`;
  return { html: layout(d, { title: s.title, desc: s.short, path: '/services/' + s.slug, body }) };
}

function googleAdsRecoveryPage(d) {
  const s = d.settings || {};
  const wa = digits(s.whatsapp || '8801999281162');
  const waLink = `https://wa.me/${wa}?text=Hello%20Growth%20IT%20Solution,%20my%20Google%20Ads%20account%20is%20suspended.%20I%20need%20urgent%20recovery%20help.`;

  const violations = GOOGLE_ADS_VIOLATIONS;

  const steps = [
    {
      num: '01',
      title: '24-Hour Forensic Diagnostic Audit',
      time: 'Day 1 · Rapid Diagnostic',
      desc: 'We inspect your Google Ads change history, policy violation notices, Google Analytics, website source code, and server headers to pinpoint the exact algorithmic trigger that caused the ban.'
    },
    {
      num: '02',
      title: '100% Policy Compliance Remediation',
      time: 'Day 1–2 · Technical Cleanup',
      desc: 'Our technical team repairs all underlying violations: adding missing legal disclosures, fixing checkout redirects, securing server SSL, removing flagged scripts, and aligning payment profiles.'
    },
    {
      num: '03',
      title: 'Executive Legal-Grade Appeal Dossier',
      time: 'Day 2–3 · Appeal Preparation',
      desc: 'We draft an authoritative, evidence-backed appeal dossier citing specific Google Advertising Policies, business incorporation proofs, remediation logs, and compliance guarantees.'
    },
    {
      num: '04',
      title: 'Official Channel Escalation & Ticket Tracking',
      time: 'Day 3–4 · Official Submission',
      desc: 'We submit the appeal through official Google Ads and Google Partner escalation channels, managing ticket correspondence and following up until a human policy specialist reviews your case.'
    },
    {
      num: '05',
      title: 'Account Reinstatement & Safe Relaunch',
      time: 'Day 4–7 · Full Reinstatement',
      desc: 'Upon reinstatement approval, we supervise campaign reactivation with gradual budget pacing to prevent triggering automated algorithmic re-checks and ensure long-term account health.'
    }
  ];

  const caseStudies = [
    {
      flag: '🇺🇸',
      country: 'United States',
      industry: 'Fashion eCommerce Store',
      violation: 'Circumventing Systems Policy',
      time: 'Reinstated in 72 Hours',
      revenue: '$85,000 / month ad revenue restored',
      quote: 'Growth IT Solution pinpointed tracking redirect chains our previous agency missed. Reinstated in 3 days!'
    },
    {
      flag: '🇬🇧',
      country: 'United Kingdom',
      industry: 'B2B Enterprise SaaS',
      violation: 'Suspicious Payment Activity',
      time: 'Reinstated in 48 Hours',
      revenue: '$10,000 daily lead pipeline unlocked',
      quote: 'Our enterprise account was frozen right before product launch. Their financial appeal dossier unlocked it within 48 hours.'
    },
    {
      flag: '🇦🇺',
      country: 'Australia',
      industry: 'Healthcare & Dental Network',
      violation: 'Misrepresentation & Verification',
      time: 'Reinstated in 4 Days',
      revenue: '45+ daily patient bookings resumed',
      quote: 'We had 2 appeals rejected before contacting Growth IT Solution. Their team rebuilt our policies and got us approved.'
    },
    {
      flag: '🇦🇪',
      country: 'United Arab Emirates',
      industry: 'Luxury Real Estate Agency',
      violation: 'Unacceptable Business Practices',
      time: 'Reinstated in 5 Days',
      revenue: '$25,000 weekly high-ticket ad spend restored',
      quote: 'Professional, responsive, and 100% white-hat. They handled our Dubai corporate verification smoothly.'
    }
  ];

  const faqs = [
    {
      q: 'Do I need to give you my Google account password?',
      a: 'No, absolutely not. We never ask for your email password. We connect securely through Google Ads official Manager Account (MCC) link invitation. You remain in complete control of your account at all times.'
    },
    {
      q: 'Can you guarantee that my suspended Google Ads account will be reinstated?',
      a: 'While Google has the final legal discretion, our 95.4% reinstatement success rate across 350+ accounts reflects our deep expertise in official policy compliance. If your business is legitimate and complies with our remediation steps, the probability of reinstatement is extremely high.'
    },
    {
      q: 'What if Google has already rejected my first or second appeal?',
      a: 'Many of our global clients come to us after submitting 1 or 2 failed self-appeals. While multiple rejections require a deeper forensic dossier, we regularly overturn rejected cases by identifying the root technical cause that was previously overlooked.'
    },
    {
      q: 'How long does the entire recovery process take?',
      a: 'Our diagnostic audit and remediation dossier are completed within 24 to 48 hours. Once submitted, Google’s Trust & Safety review typically takes between 2 to 7 business days, depending on account complexity.'
    },
    {
      q: 'Do you work with international clients worldwide?',
      a: 'Yes! Over 80% of our clients are based across the United States, United Kingdom, Canada, Australia, Europe, the Middle East (UAE/GCC), Asia-Pacific, and worldwide. We collaborate across global timezones and support international USD billing (Stripe & Bank Wire) plus optional regional wallets.'
    },
    {
      q: 'Will my historical advertising data and Quality Scores be saved?',
      a: 'Yes. Reinstatement restores your existing Google Ads Customer ID (CID) completely. All your past campaigns, conversion tracking history, audience lists, and Quality Scores remain 100% intact.'
    }
  ];

  const body = `
<header class="page-hero gads-hero">
  <div class="container">
    <div class="gads-hero-box reveal">
      <div class="gads-pill">
        <span class="live-dot" style="background:#00ff66;box-shadow:0 0 10px #00ff66;display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px"></span>
        <span>GOOGLE CERTIFIED POLICY SPECIALISTS · 24/7 WORLDWIDE SERVICE</span>
      </div>
      <h1 class="gads-title">Google Ads Account Suspended? <br><span style="color:#ff4d4f">We Get It Reinstated.</span></h1>
      <p class="gads-sub">Rapid, 100% white-hat account recovery for businesses and agencies worldwide. We identify algorithmic policy violations, fix landing page and billing compliance issues, draft legal-grade executive appeal dossiers, and restore your suspended Google Ads account.</p>
      
      <div class="btn-row" style="margin:28px 0 32px;justify-content:center">
        <a class="btn btn-primary" href="#recovery-form" style="padding:14px 28px;font-size:1.02rem">Start Emergency Recovery →</a>
        <a class="btn btn-whatsapp" href="${waLink}" target="_blank" rel="noopener" style="padding:14px 28px;font-size:1.02rem"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.41 1.3-1.96 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.51-.1.2-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.19-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.7-.17 1.38z"/></svg> Chat on WhatsApp</a>
      </div>

      <div class="gads-trust-strip">
        <span class="gads-trust-item"><span style="color:#22c55e">✓</span> No Password Required (MCC Link)</span>
        <span class="gads-trust-item"><span style="color:#22c55e">✓</span> 100% White-Hat Policy Compliance</span>
        <span class="gads-trust-item"><span style="color:#22c55e">✓</span> Strict Client NDA &amp; Privacy</span>
        <span class="gads-trust-item"><span style="color:#22c55e">✓</span> Global Timezones (US, UK, AU, EU)</span>
      </div>
    </div>

    <!-- Stats Band -->
    <div class="grid g4 gads-stats-grid reveal" style="margin-top:36px">
      <div class="card feat card-glass">
        <strong style="font-size:2.2rem;color:#fff;display:block;margin-bottom:4px">95.4%</strong>
        <span style="font-size:.84rem;font-weight:700;color:#ff4d4f;text-transform:uppercase;letter-spacing:.03em;display:block;margin-bottom:4px">Reinstatement Rate</span>
        <p class="small muted" style="margin:0">Over 350+ accounts unlocked</p>
      </div>
      <div class="card feat card-glass">
        <strong style="font-size:2.2rem;color:#fff;display:block;margin-bottom:4px">24–48h</strong>
        <span style="font-size:.84rem;font-weight:700;color:#ff4d4f;text-transform:uppercase;letter-spacing:.03em;display:block;margin-bottom:4px">Rapid Diagnostic</span>
        <p class="small muted" style="margin:0">Fast forensic audit turnaround</p>
      </div>
      <div class="card feat card-glass">
        <strong style="font-size:2.2rem;color:#fff;display:block;margin-bottom:4px">25+</strong>
        <span style="font-size:.84rem;font-weight:700;color:#ff4d4f;text-transform:uppercase;letter-spacing:.03em;display:block;margin-bottom:4px">Countries Served</span>
        <p class="small muted" style="margin:0">USA, UK, CA, AU, EU, UAE</p>
      </div>
      <div class="card feat card-glass">
        <strong style="font-size:2.2rem;color:#fff;display:block;margin-bottom:4px">$12M+</strong>
        <span style="font-size:.84rem;font-weight:700;color:#ff4d4f;text-transform:uppercase;letter-spacing:.03em;display:block;margin-bottom:4px">Ad Revenue Saved</span>
        <p class="small muted" style="margin:0">Protecting business cashflow</p>
      </div>
    </div>
  </div>
</header>

<!-- Violations We Fix Section -->
<section class="sec dark">
  <div class="container">
    ${head('Violation Diagnostics', 'Suspension Reasons We Successfully Solve Worldwide', 'Google’s AI frequently flags legitimate accounts by mistake. Our certified policy specialists analyze the exact technical violation and overturn the suspension.')}
    <div class="grid g4 features-grid gads-violations-grid">
      ${violations.map(violationCard).join('')}
    </div>
  </div>
</section>

<!-- 5-Step Worldwide Process -->
<section class="sec dark">
  <div class="container">
    ${head('Proven Methodology', 'Our 5-Step Worldwide Reinstatement Blueprint', 'We do not submit generic appeals that get auto-rejected. We follow a strict legal and technical remediation procedure designed to satisfy Google’s Trust & Safety standards.')}
    <div class="grid g3 features-grid">
      ${steps.map((st, i) => `
        <div class="card feat card-glass reveal" style="--d:${i * 80}ms">
          <span class="dot" style="width:38px;height:38px;border-radius:10px;font-size:1.05rem;font-weight:900">${st.num}</span>
          <span style="font-size:.74rem;font-weight:800;color:#ff4d4f;text-transform:uppercase;letter-spacing:.05em;display:block;margin-bottom:6px">${esc(st.time)}</span>
          <h3 style="font-size:1.05rem;margin-bottom:8px">${esc(st.title)}</h3>
          <p style="font-size:.84rem;line-height:1.5;color:#9fb0dc;margin:0">${esc(st.desc)}</p>
        </div>
      `).join('')}
      <!-- 6th card is summary & CTA -->
      <div class="card feat card-glass reveal" style="background:linear-gradient(145deg,rgba(234,30,36,.18) 0%,rgba(14,21,48,.85) 100%)!important;border-color:rgba(234,30,36,.4)!important">
        <span style="font-size:2rem;margin-bottom:12px;display:block">⚡</span>
        <h3 style="font-size:1.15rem;margin-bottom:8px">Ready for Reinstatement?</h3>
        <p style="font-size:.84rem;line-height:1.5;color:#e2e8f0;margin-bottom:18px">Every hour your ads are down means lost revenue and missed market share. Get your account audited by specialists today.</p>
        <a class="btn btn-primary" href="#recovery-form" style="align-self:flex-start">Submit Your Case →</a>
      </div>
    </div>
  </div>
</section>

<!-- Worldwide Capabilities & Trust -->
<section class="sec dark">
  <div class="container">
    ${head('Global Operations', 'Why International Brands Trust Growth IT Solution', 'We deliver world-class B2B digital engineering and compliance solutions to clients across North America, Europe, Australia, and the Middle East.')}
    <div class="grid g4 features-grid">
      <div class="card feat card-glass reveal">
        <div style="font-size:2rem;margin-bottom:10px">🔐</div>
        <h3 style="font-size:1.05rem;margin-bottom:6px">Zero Password Access</h3>
        <p style="font-size:.82rem;line-height:1.45;color:#9fb0dc;margin:0">You never share your Google credentials. We connect securely through official Google Ads Manager Account (MCC) link invitations. Access can be revoked anytime.</p>
      </div>
      <div class="card feat card-glass reveal">
        <div style="font-size:2rem;margin-bottom:10px">🌍</div>
        <h3 style="font-size:1.05rem;margin-bottom:6px">24/7 Global Timezones</h3>
        <p style="font-size:.82rem;line-height:1.45;color:#9fb0dc;margin:0">Our account recovery team covers US (EST/PST), UK (GMT), Europe (CET), Australia (AEST), and Middle East (GST) business hours with rapid response times.</p>
      </div>
      <div class="card feat card-glass reveal">
        <div style="font-size:2rem;margin-bottom:10px">💳</div>
        <h3 style="font-size:1.05rem;margin-bottom:6px">Multi-Currency Payments</h3>
        <p style="font-size:.82rem;line-height:1.45;color:#9fb0dc;margin:0">We support worldwide frictionless payments: Stripe (Credit/Debit Card), International Wire (SWIFT/SEPA), Wise, PayPal, Crypto (USDT), and Local BDT.</p>
      </div>
      <div class="card feat card-glass reveal">
        <div style="font-size:2rem;margin-bottom:10px">📜</div>
        <h3 style="font-size:1.05rem;margin-bottom:6px">Strict NDA &amp; Privacy</h3>
        <p style="font-size:.82rem;line-height:1.45;color:#9fb0dc;margin:0">Your advertising data, past billing information, and proprietary campaigns are protected under binding non-disclosure agreements with zero third-party disclosure.</p>
      </div>
    </div>
  </div>
</section>

<!-- Real Worldwide Case Proofs -->
<section class="sec dark">
  <div class="container">
    ${head('Proven Track Record', 'Recent Worldwide Reinstatement Case Studies', 'Real Google Ads accounts rescued from permanent suspension across diverse global industries.')}
    <div class="grid g2 features-grid">
      ${caseStudies.map((cs, i) => `
        <div class="card feat card-glass reveal" style="--d:${i * 80}ms">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px">
            <span style="font-size:1.6rem">${cs.flag} <b style="font-size:1rem;color:#fff;margin-left:6px">${esc(cs.country)}</b></span>
            <span class="gads-case-badge" style="display:inline-flex;align-items:center;background:rgba(34,197,94,.18);color:#4ade80;border:1px solid rgba(34,197,94,.36);font-size:.72rem;padding:4px 10px;border-radius:99px;font-weight:700;white-space:nowrap">✓ ${esc(cs.time)}</span>
          </div>
          <span style="font-size:.82rem;font-weight:700;color:#9fb0dc;text-transform:uppercase;letter-spacing:.03em;display:block;margin-bottom:4px">${esc(cs.industry)}</span>
          <h3 style="font-size:1.1rem;color:#ff4d4f;margin-bottom:8px">Violation: ${esc(cs.violation)}</h3>
          <p style="font-size:.88rem;color:#fff;font-weight:600;margin-bottom:10px">Outcome: ${esc(cs.revenue)}</p>
          <blockquote style="font-size:.80rem;line-height:1.45;color:#94a3b8;font-style:italic;margin:0;padding-left:12px;border-left:2px solid var(--primary)">"${esc(cs.quote)}"</blockquote>
        </div>
      `).join('')}
    </div>
  </div>
</section>

<!-- Dedicated Urgent Recovery Intake Form Section -->
<section class="sec dark" id="recovery-form">
  <div class="container split top">
    <div class="reveal">
      <span class="eyebrow">Emergency Intake</span>
      <h2>Submit Your Google Ads Account for Urgent Review</h2>
      <p style="font-size:1.02rem;line-height:1.65;color:#cbd5e1;margin-bottom:20px">Every submission is reviewed directly by our Google Certified Policy Specialists. We analyze your Customer ID (CID) and provide an honest assessment of your reinstatement feasibility within 2 to 4 hours.</p>
      
      <div class="info-cards" style="margin-top:24px">
        <div class="card info card-glass">
          <b>⚡ Response Time</b>
          <span>Initial audit feedback in 2–4 hours</span>
        </div>
        <div class="card info card-glass">
          <b>🔒 Confidentiality</b>
          <span>100% private &amp; protected under strict NDA</span>
        </div>
        <div class="card info card-glass">
          <b>💬 Direct WhatsApp Support</b>
          <a href="${waLink}" target="_blank" rel="noopener">${esc(s.phone || '+8801999281162')} (24/7 International)</a>
        </div>
        <div class="card info card-glass">
          <b>📧 Direct Compliance Email</b>
          <a href="mailto:${esc(s.email || 'info@growthitsolution.com')}">${esc(s.email || 'info@growthitsolution.com')}</a>
        </div>
      </div>
    </div>

    <!-- Intake Form Card -->
    <div class="card form-card card-glass reveal">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
        <span style="font-size:1.6rem">🛡️</span>
        <div>
          <h3 style="margin:0;font-size:1.25rem">Case Assessment Request</h3>
          <p class="small muted" style="margin:0">Free eligibility check · No password required</p>
        </div>
      </div>

      <form class="lead-form" data-type="google-ads-recovery" novalidate>
        <div class="row2">
          <label>Your Name *
            <input name="name" required autocomplete="name" placeholder="John Doe">
          </label>
          <label>WhatsApp / Phone (with Country Code) *
            <input name="phone" required autocomplete="tel" placeholder="+1 (555) 000-0000">
          </label>
        </div>

        <div class="row2">
          <label>Business Email *
            <input name="email" type="email" required autocomplete="email" placeholder="john@company.com">
          </label>
          <label>Google Ads Customer ID (CID) *
            <input name="cid" required placeholder="XXX-XXX-XXXX (10 digits)">
          </label>
        </div>

        <label>Primary Suspension Reason *
          <select name="service" required>
            <option value="Google Ads: Circumventing Systems">Circumventing Systems Policy Violation</option>
            <option value="Google Ads: Suspicious Payment">Suspicious Payment Activity / Billing Flag</option>
            <option value="Google Ads: Misrepresentation">Misrepresentation &amp; Untrustworthy Promotions</option>
            <option value="Google Ads: Malware / Compromised">Malware &amp; Compromised Site Violation</option>
            <option value="Google Ads: Advertiser Verification">Advertiser Identity Verification Failure</option>
            <option value="Google Ads: Unacceptable Business">Unacceptable Business Practices</option>
            <option value="Google Ads: Merchant Center (GMC)">Google Merchant Center (GMC) Suspension</option>
            <option value="Google Ads: Other Policy">Other Violation / Multiple Policy Flags</option>
          </select>
        </label>

        <div class="row2">
          <label>Website / Landing Page URL *
            <input name="website_url" type="url" required placeholder="https://yourwebsite.com">
          </label>
          <label>Previous Appeals Submitted?
            <select name="appeal_history">
              <option value="None">None (Fresh suspension)</option>
              <option value="1 Rejected Appeal">1 Appeal Rejected</option>
              <option value="2-3 Rejected Appeals">2 to 3 Appeals Rejected</option>
              <option value="Multiple Appeals Rejected">Multiple Appeals Rejected</option>
            </select>
          </label>
        </div>

        <label>Case Details / Paste Google's Suspension Message
          <textarea name="message" rows="4" placeholder="Briefly describe what happened, when the account was suspended, and paste any message from Google Support..."></textarea>
        </label>

        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="btn btn-primary btn-block" type="submit" style="padding:14px;font-size:1rem;font-weight:800">Submit Account for Urgent Review →</button>
        <div class="form-msg" aria-live="polite"></div>
      </form>
    </div>
  </div>
</section>

<!-- Frequently Asked Questions -->
<section class="sec dark">
  <div class="container narrow">
    ${head('FAQ', 'Frequently Asked Questions', 'Everything you need to know about our Google Ads account recovery and reinstatement service.')}
    <div class="faq-list">
      ${faqs.map((f, i) => `
        <details class="card faq card-glass reveal" style="--d:${i * 40}ms;margin-bottom:12px">
          <summary style="font-weight:700;font-size:1.02rem;padding:16px 20px;cursor:pointer">${esc(f.q)}</summary>
          <div style="padding:0 20px 20px;color:#cbd5e1;font-size:.92rem;line-height:1.6">${esc(f.a)}</div>
        </details>
      `).join('')}
    </div>
  </div>
</section>

${ctaBand(d, 'Get Your Google Ads Account Back Online Today')}`;

  return {
    html: layout(d, {
      title: 'Google Ads Account Recovery & Suspension Reinstatement',
      desc: 'Expert Google Ads account suspension recovery worldwide. Certified policy specialists resolve Circumventing Systems, Suspicious Payment, and Misrepresentation bans.',
      path: '/google-ads-recovery',
      body
    })
  };
}


function teamPage(d) {
  const list = pub(d.team);
  const heroImg = '/uploads/team-members-hero.jpg';
  const teamTags = ['Senior IT Engineers', 'Creative UI/UX Designers', 'Certified Growth Marketers'];
  const body = `${pageHero('Team Members', 'Meet the passionate engineers, designers and strategists driving digital growth at Growth IT Solution.', 'Team Members', heroImg, teamTags)}
<section class="sec dark">
  <div class="container">
    ${head('Our Leadership & Specialists', 'The Experts Behind Every Solution', 'Experienced IT professionals dedicated to building high-performance websites, scalable software, and powerful brand campaigns.')}
    ${list.length ? `<div class="grid g4 team-grid">${list.map(teamCard).join('')}</div>` : empty('Team members will appear here soon.')}
  </div>
</section>
${ctaBand(d, 'Want to collaborate with our team?')}`;
  return { html: layout(d, { title: 'Team Members', path: '/team', body }) };
}

function portfolioPage(d, req) {
  const list = pub(d.portfolio);
  const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
  const rawCat = String((req && ((req.params && req.params.cat) || (req.query && (req.query.cat || req.query.category)))) || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const activeCat = cats.find((c) => c.toLowerCase().replace(/[^a-z0-9]/g, '') === rawCat) || '*';
  const clients = pub(d.clients);
  const posts = pub(d.posts).slice(0, 3);
  const media = pub(d.media).slice(0, 3);
  const portfolioTags = ['Custom Web & Software', 'Mobile Apps & UI/UX', 'Enterprise Cloud Systems'];
  const cardsHtml = list.map((p, i) => {
    const html = projectCard(p, i);
    return (activeCat !== '*' && p.category !== activeCat)
      ? html.replace('class="card project', 'class="card project hide')
      : html;
  }).join('');
  const body = `${pageHero('Our Portfolio', 'Selected websites, platforms and software we have delivered.', 'Portfolio', '', portfolioTags)}
<section class="sec dark"><div class="container">
  ${cats.length ? `<div class="filters reveal"><button type="button" class="${activeCat === '*' ? 'on' : ''}" data-filter="*">All</button>${cats.map((c) => `<button type="button" class="${activeCat === c ? 'on' : ''}" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  ${list.length ? `<div class="grid g3 portfolio-grid" id="pf">${cardsHtml}</div>` : empty('Projects will appear here soon.')}
</div></section>
${clients.length ? `<section class="sec dark"><div class="container">${head('Our Clients', 'Trusted by Growing Businesses', 'Companies and organizations that rely on Growth IT Solution.')}<div class="grid g4 clients">${clients.map((c, i) => `<div class="card client reveal" style="--d:${(i % 4) * 50}ms">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : `<span>${esc(c.name)}</span>`}</div>`).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn btn-outline-light" href="/clients">View All Clients</a></div></div></section>` : ''}
${media.length ? `<section class="sec dark"><div class="container">${head('Media Center', 'News, Highlights & Moments', 'Recent stories and updates from our agency.')}<div class="grid g3">${media.map((m, i) => `<article class="card post reveal" style="--d:${(i % 3) * 70}ms"><div class="thumb">${imgOrPh(m.image, m.title, m.title)}</div><div class="pbody"><span class="muted small">${esc(dateFmt(m.date))}</span><h3>${esc(m.title)}</h3><p>${esc(m.description)}</p></div></article>`).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn btn-outline-light" href="/media/newsroom">Explore Media Center →</a></div></div></section>` : ''}
${posts.length ? `<section class="sec dark"><div class="container">${head('Our Blog', 'Insights & Industry Trends', 'Expert articles on web development, software engineering, and digital growth.')}<div class="grid g3 blog-grid">${posts.map(postCard).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn btn-outline-light" href="/blog">Browse All Blog Posts →</a></div></div></section>` : ''}
${ctaBand(d)}`;
  return { html: layout(d, { title: activeCat !== '*' ? `${activeCat} Portfolio` : 'Portfolio', path: '/portfolio', body }) };
}

function caseStudiesPage(d) {
  const list = pub(d.caseStudies);
  const heroImg = '/uploads/case-studies-hero.jpg';
  const caseTags = ['Proven Client Results', 'Measurable Business ROI', 'Enterprise Engineering'];
  const body = `${pageHero('Case Studies', 'Real problems, real solutions, measurable results.', 'Case Studies', heroImg, caseTags)}
<section class="sec dark"><div class="container">
  <div class="port-hub-tabs reveal">
    <a href="/portfolio">Portfolio Projects</a>
    <a href="/case-studies" class="on">Case Studies</a>
    <a href="/clients">Our Clients</a>
    <a href="/media/newsroom">Media Center</a>
    <a href="/blog">Our Blog</a>
  </div>
  ${list.length ? list.map((c, i) => `<article class="case reveal ${i % 2 ? 'rev' : ''}"><div class="case-img">${imgOrPh(c.image, c.title, c.title)}</div><div class="case-body">${c.category ? `<span class="badge">${esc(c.category)}</span>` : ''}<h3>${esc(c.title)}</h3>${c.client ? `<p class="muted">Client: ${esc(c.client)}</p>` : ''}
<div class="csr"><div><b>Challenge</b><p>${esc(c.challenge)}</p></div><div><b>Solution</b><p>${esc(c.solution)}</p></div><div><b>Result</b><p>${esc(c.result)}</p></div></div></div></article>`).join('') : empty('Case studies will appear here soon.')}
</div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Case Studies', path: '/case-studies', body }) };
}

function clientsPage(d) {
  const list = pub(d.clients);
  const heroImg = '/uploads/our-clients-hero.jpg';
  const clientTags = ['Global Enterprise Partners', '99.8% Client Retention', 'Multi-Industry Trust'];
  const body = `${pageHero('Our Clients', 'Businesses that trust us with their digital growth.', 'Our Clients', heroImg, clientTags)}
<section class="sec dark"><div class="container">
  <div class="port-hub-tabs reveal">
    <a href="/portfolio">Portfolio Projects</a>
    <a href="/case-studies">Case Studies</a>
    <a href="/clients" class="on">Our Clients</a>
    <a href="/media/newsroom">Media Center</a>
    <a href="/blog">Our Blog</a>
  </div>

  <div class="web-demos-wrap" style="margin-bottom:48px">
    <div class="web-demos-head">
      <span class="sub-badge">CLIENT SUCCESS HIGHLIGHTS</span>
      <h3>Trusted By Global Brands &amp; Enterprises</h3>
      <p class="muted">Explore how our engineering, cloud infrastructure, and marketing expertise drive scalable growth for our partners.</p>
    </div>
    <div class="web-demos-grid">
      <div class="demo-card">
        <a href="https://cloud.demo.growthitsolution.com" target="_blank" rel="noopener noreferrer" class="demo-card-preview" title="Explore Global Cloud &amp; Infrastructure Partnerships">
          <div class="demo-bar">
            <span class="dot d-r"></span><span class="dot d-y"></span><span class="dot d-g"></span>
            <span class="demo-domain">partners.cloud.growthitsolution.com</span>
          </div>
          <div class="demo-img-box">
            <img src="/uploads/demos/demo-corp-infra.jpg" alt="Global Cloud &amp; Infrastructure Partnerships" loading="lazy" />
          </div>
          <div class="demo-overlay-pill"><span>Explore Partnership ↗</span></div>
        </a>
        <div class="demo-card-info">
          <h4 class="demo-card-name">Global Cloud &amp; Infrastructure Partnerships</h4>
          <a href="https://cloud.demo.growthitsolution.com" target="_blank" rel="noopener noreferrer" class="demo-card-btn">
            <span>Explore Partner</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l10-10M7 7h10v10"/></svg>
          </a>
        </div>
      </div>

      <div class="demo-card">
        <a href="https://media.demo.growthitsolution.com" target="_blank" rel="noopener noreferrer" class="demo-card-preview" title="Explore Performance Growth &amp; Certified Ad Buying">
          <div class="demo-bar">
            <span class="dot d-r"></span><span class="dot d-y"></span><span class="dot d-g"></span>
            <span class="demo-domain">partners.media.growthitsolution.com</span>
          </div>
          <div class="demo-img-box">
            <img src="/uploads/demos/demo-marketing-roas.jpg" alt="Performance Growth &amp; Certified Ad Buying" loading="lazy" />
          </div>
          <div class="demo-overlay-pill"><span>Explore Partnership ↗</span></div>
        </a>
        <div class="demo-card-info">
          <h4 class="demo-card-name">Performance Growth &amp; Certified Ad Buying</h4>
          <a href="https://media.demo.growthitsolution.com" target="_blank" rel="noopener noreferrer" class="demo-card-btn">
            <span>Explore Partner</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l10-10M7 7h10v10"/></svg>
          </a>
        </div>
      </div>

      <div class="demo-card">
        <a href="https://ecommerce.demo.growthitsolution.com" target="_blank" rel="noopener noreferrer" class="demo-card-preview" title="Explore E-Commerce &amp; Headless Retail Scale">
          <div class="demo-bar">
            <span class="dot d-r"></span><span class="dot d-y"></span><span class="dot d-g"></span>
            <span class="demo-domain">partners.retail.growthitsolution.com</span>
          </div>
          <div class="demo-img-box">
            <img src="/uploads/demos/demo-ecommerce.jpg" alt="E-Commerce &amp; Headless Retail Scale" loading="lazy" />
          </div>
          <div class="demo-overlay-pill"><span>Explore Partnership ↗</span></div>
        </a>
        <div class="demo-card-info">
          <h4 class="demo-card-name">E-Commerce &amp; Headless Retail Scale</h4>
          <a href="https://ecommerce.demo.growthitsolution.com" target="_blank" rel="noopener noreferrer" class="demo-card-btn">
            <span>Explore Partner</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l10-10M7 7h10v10"/></svg>
          </a>
        </div>
      </div>
    </div>
  </div>

  ${head('Client Network', 'Official Brand Ecosystem', 'Proud to collaborate with innovative technology vendors, global platforms, and market leaders.')}
  ${list.length ? `<div class="grid g4 clients">${list.map((c, i) => `<div class="card client reveal" style="--d:${(i % 4) * 50}ms">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : `<span>${esc(c.name)}</span>`}</div>`).join('')}</div>` : empty('Our client list will appear here soon.')}
</div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Our Clients', path: '/clients', body }) };
}

function pricingPage(d) {
  const body = `${pageHero('Pricing', 'Clear packages for every stage of your business. Need something special? Ask for a custom quote.')}
<section class="sec dark"><div class="container">${pricingBlock(d)}</div></section>
<section class="sec dark"><div class="container narrow">${head('Got questions?', 'Frequently Asked Questions')}${faqBlock(d)}</div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Pricing', path: '/pricing', body }) };
}

function aboutPage(d) {
  const a = d.about; const stats = pub(d.stats); const feats = pub(d.features);
  const heroImg = '/uploads/about-us-hero.jpg';
  const aboutTags = ['Trusted Technology Partner', 'Enterprise Architecture', 'Global Delivery Standards'];
  const body = `${pageHero(a.whoTitle || 'Who we are', 'Meet the team behind your next digital product.', 'About us', heroImg, aboutTags)}
<section class="sec dark"><div class="container split"><div class="about-media reveal">${a.image ? `<img src="${esc(a.image)}" alt="About">` : `<div class="about-ph"><span>${initials(d.settings.siteName)}</span><small>${esc(d.settings.siteName)}</small></div>`}</div>
<div class="reveal"><span class="eyebrow">About us</span><h2>${esc(a.title)}</h2>${fmt(a.text)}<ul class="checks two">${lines(a.bullets).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>${d.settings.companyProfileUrl ? `<a class="btn btn-outline-light" href="${url(d.settings.companyProfileUrl)}" target="_blank" rel="noopener">Download Company Profile</a>` : ''}</div></div></section>
<section class="sec dark"><div class="container grid g2"><div class="card mv reveal"><h3>Our Mission</h3><p>${esc(a.mission)}</p></div><div class="card mv reveal"><h3>Our Vision</h3><p>${esc(a.vision)}</p></div></div></section>
${stats.length ? `<section class="stats-band"><div class="container stats">${stats.map((x) => `<div class="stat reveal"><strong><span class="count" data-to="${Number(x.value) || 0}">0</span>${esc(x.suffix)}</strong><span>${esc(x.label)}</span></div>`).join('')}</div></section>` : ''}
${feats.length ? `<section class="sec dark"><div class="container">${head('Why us', 'Why clients choose us')}<div class="grid g4 features-grid">${feats.map(featureCard).join('')}</div></div></section>` : ''}
${pub(d.team).length ? `<section class="sec dark"><div class="container">${head('Our Team', 'Meet Our Leadership & Specialists', 'The experts behind every solution we deliver.')}<div class="grid g4 team-grid">${pub(d.team).map(teamCard).join('')}</div></div></section>` : ''}
${ctaBand(d)}`;
  return { html: layout(d, { title: 'About us', path: '/about', body }) };
}

const jobCard = (j, i) => {
  const tagsList = j.tags ? lines(String(j.tags).replace(/,/g, '\n')) : [];
  const applyHref = j.applyEmail
    ? `mailto:${esc(j.applyEmail)}?subject=${encodeURIComponent('Application: ' + j.title)}`
    : `mailto:career@growthitsolution.com?subject=${encodeURIComponent('Application: ' + j.title)}`;
  return `<div class="card job-card reveal" style="--d:${(i % 3) * 80}ms">
    <div class="job-card-top">
      <div class="job-badges">
        <span class="badge-role">${esc(j.department || 'Full-time')}</span>
        ${j.experience ? `<span class="badge-exp">${esc(j.experience)}</span>` : ''}
      </div>
      <h3 class="job-title">${esc(j.title)}</h3>
      <div class="job-loc-row">
        <span class="job-loc">📍 ${esc(j.location || 'Remote Worldwide')}</span>
        <span class="job-type">💼 ${esc(j.jobType || 'Full-time')}</span>
      </div>
      ${j.salary ? `<div class="job-salary-pill"><span class="sal-label">Package:</span> <strong>${esc(j.salary)}</strong></div>` : ''}
    </div>
    <div class="job-card-body">
      <p class="job-desc">${esc(j.description)}</p>
      ${tagsList.length ? `<div class="job-skills">${tagsList.map((t) => `<span class="skill-tag">${esc(t)}</span>`).join('')}</div>` : ''}
    </div>
    <div class="job-card-footer">
      <a class="btn btn-primary btn-block" href="${applyHref}">Apply for Position <b>→</b></a>
    </div>
  </div>`;
};

function careerPage(d) {
  const jobs = pub(d.jobs); const s = d.settings;
  const heroImg = '/uploads/career-hero.jpg';
  const careerTags = ['Competitive Compensation', 'Global Tech Exposure', 'High-Growth Culture'];
  const body = `${pageHero('Career', 'Join a team that builds things people use every day.', 'Career', heroImg, careerTags)}
<section class="sec dark"><div class="container">
  ${head('Career Opportunities', 'Open Positions at Growth IT Solution', 'We are looking for passionate engineers, designers, and marketers to build world-class products.')}
  ${jobs.length ? `<div class="grid g3 jobs-grid">${jobs.map(jobCard).join('')}</div>` : empty('There are no open positions right now. Send your CV to ' + s.email + ' and we will keep it on file.')}
  <div class="career-spontaneous reveal">
    <div class="career-spont-card">
      <div>
        <h3>Don't see a role that fits your profile?</h3>
        <p class="muted">We are always open to meeting exceptional talents. Send your CV and portfolio to us anytime.</p>
      </div>
      <a class="btn btn-outline-light" href="mailto:${esc(s.email || 'career@growthitsolution.com')}?subject=Spontaneous%20Application">Drop Your CV</a>
    </div>
  </div>
</div></section>
${ctaBand(d)}`;
  return { html: layout(d, { title: 'Career', path: '/career', body }) };
}

const postCard = (p, i) => {
  const delay = ((i % 8) * 1.3).toFixed(1);
  return `<a class="card post card-glass reveal" href="/blog/${esc(p.slug)}" style="--d:${(i % 3) * 70}ms; --g-delay:${delay}s;"><span class="card-glass-sheen" aria-hidden="true"></span><div class="thumb">${imgOrPh(p.image, p.title, p.title)}</div><div class="pbody"><span class="muted small">${esc(dateFmt(p.date))}${p.tags ? ' · ' + esc(lines(String(p.tags).replace(/,/g, '\n'))[0]) : ''}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="more">Read more <b>→</b></span></div></a>`;
};

function blogPage(d) {
  const list = pub(d.posts).sort((a, b) => (a.order || 0) - (b.order || 0) || String(b.date).localeCompare(String(a.date)));
  const heroImg = '/uploads/blog-hero.jpg';
  const blogTags = ['Industry Insights & Trends', 'Web & App Engineering', 'Performance Marketing'];
  const body = `${pageHero('Blog', 'Tips, guides and news about websites, software and digital growth.', 'Blog', heroImg, blogTags)}
<section class="sec dark"><div class="container">
  <div class="port-hub-tabs reveal">
    <a href="/portfolio">Portfolio Projects</a>
    <a href="/case-studies">Case Studies</a>
    <a href="/clients">Our Clients</a>
    <a href="/media/newsroom">Media Center</a>
    <a href="/blog" class="on">Our Blog</a>
  </div>
  ${list.length ? `<div class="grid g3 blog-grid">${list.map(postCard).join('')}</div>` : empty('Blog posts will appear here soon.')}
</div></section>`;
  return { html: layout(d, { title: 'Blog', path: '/blog', body }) };
}

function postPage(d, req) {
  const list = pub(d.posts); const p = list.find((x) => x.slug === req.params.slug);
  if (!p) return notFound(d);
  const more = list.filter((x) => x.id !== p.id).slice(0, 3);
  const body = `${pageHero(p.title, '', 'Blog')}
<section class="sec dark"><div class="container narrow article reveal"><p class="muted">${esc(dateFmt(p.date))}${p.author ? ' · By ' + esc(p.author) : ''}${p.tags ? ' · ' + esc(p.tags) : ''}</p>${p.image ? `<img class="cover" src="${esc(p.image)}" alt="${esc(p.title)}">` : ''}${fmt(p.content)}</div></section>
${more.length ? `<section class="sec dark"><div class="container">${head('', 'More articles')}<div class="grid g3 blog-grid">${more.map(postCard).join('')}</div></div></section>` : ''}${ctaBand(d)}`;
  const schema = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, author: { '@type': 'Organization', name: p.author || d.settings.siteName }, image: p.image || undefined };
  return { html: layout(d, { title: p.title, desc: p.excerpt, path: '/blog/' + p.slug, body, og: p.image, schema }) };
}

function mediaPage(d, req) {
  const T = { newsroom: 'Newsroom', 'photo-gallery': 'Photo Gallery', 'video-gallery': 'Video Gallery', events: 'All Events' };
  const type = req.params.type; if (!T[type]) return notFound(d);
  const list = pub(d.media).filter((m) => (m.type || 'newsroom') === type).sort((a, b) => (a.order || 0) - (b.order || 0) || String(b.date).localeCompare(String(a.date)));
  let inner;
  if (!list.length) inner = empty('Nothing here yet. Please check back soon.');
  else if (type === 'photo-gallery') inner = `<div class="gallery">${list.map((m) => `<a class="gitem reveal" href="${esc(m.image)}" data-lightbox title="${esc(m.title)}">${imgOrPh(m.image, m.title, m.title)}<span>${esc(m.title)}</span></a>`).join('')}</div>`;
  else if (type === 'video-gallery') inner = `<div class="grid g3">${list.map((m) => { const id = ytId(m.url); return `<div class="card vid reveal"><div class="thumb vthumb" ${id ? `data-video="${id}"` : ''}>${m.image ? `<img src="${esc(m.image)}" alt="${esc(m.title)}" loading="lazy">` : (id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${esc(m.title)}" loading="lazy">` : imgOrPh('', m.title, m.title))}${id ? '<span class="play big">▶</span>' : ''}</div><div class="pbody"><h3>${esc(m.title)}</h3><p>${esc(m.description)}</p></div></div>`; }).join('')}</div>`;
  else inner = `<div class="grid g3">${list.map((m, i) => `<article class="card post reveal" style="--d:${(i % 3) * 70}ms"><div class="thumb">${imgOrPh(m.image, m.title, m.title)}</div><div class="pbody"><span class="muted small">${esc(dateFmt(m.date))}</span><h3>${esc(m.title)}</h3><p>${esc(m.description)}</p>${url(m.url) ? `<a class="more" href="${url(m.url)}" target="_blank" rel="noopener">Read more <b>→</b></a>` : ''}</div></article>`).join('')}</div>`;
  const tabs = Object.entries(T).map(([k, v]) => `<a href="/media/${k}" class="${k === type ? 'on' : ''}">${v}</a>`).join('');
  const heroImg = '/uploads/media-center-hero.jpg';
  const mediaTags = ['Official Press Releases', 'Global Agency Milestones', 'Tech Media & Events'];
  const body = `${pageHero(T[type], 'Stories, moments and milestones from our team.', 'Media Center', heroImg, mediaTags)}<section class="sec dark"><div class="container"><div class="filters tabs reveal">${tabs}</div>${inner}</div></section>`;
  return { html: layout(d, { title: T[type], path: '/media/' + type, body }) };
}

function contactPage(d) {
  const s = d.settings; const services = pub(d.services).filter((sv) => sv.slug !== 'celebrity-model-ad');
  const map = /^https:\/\/www\.google\.com\/maps\/embed/i.test(s.mapEmbed || '') ? `<iframe class="map" src="${esc(s.mapEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe>` : '';
  const heroImg = '/uploads/contact-us-hero.jpg';
  const contactTags = ['Global Remote Consultation', '24-Hour Response SLA', 'USD ($) & BDT (৳) Billing'];
  const body = `${pageHero('Contact Our Global Team', 'Start your web, software, cloud, or digital growth project from anywhere in the world.', 'Contact Us', heroImg, contactTags)}
<section class="sec dark"><div class="container split top">
  <div class="reveal"><span class="eyebrow">Global Inquiry Desk</span><h2>Let's discuss your project</h2>
    <div class="info-cards"><div class="card info"><b>Global Operations</b><span>${esc(s.address)}</span></div><div class="card info"><b>Countries &amp; Regions Served</b><span>US · UK · Canada · Australia · Europe · Middle East · Asia-Pacific · Worldwide</span></div><div class="card info"><b>Phone / Global Call</b><a href="tel:${esc(s.phone)}">${esc(s.phone)}</a></div>${digits(s.whatsapp) ? `<div class="card info"><b>WhatsApp Business</b><a href="https://wa.me/${digits(s.whatsapp)}" target="_blank" rel="noopener">${esc(s.phone || s.whatsapp)} (Instant Chat)</a></div>` : ''}<div class="card info"><b>Email Desk</b><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></div>${s.facebook ? `<div class="card info"><b>Facebook</b><a href="${url(s.facebook)}" target="_blank" rel="noopener">fb.com/growthitsolution</a></div>` : ''}</div>${s.mapUrl ? `<a class="btn btn-ghost" href="${url(s.mapUrl)}" target="_blank" rel="noopener">Open in Google Maps</a>` : ''}</div>
  <div class="card form-card reveal"><h3>Send an International Inquiry</h3>${leadForm('contact', services)}</div></div>${map ? `<div class="container" style="margin-top:40px">${map}</div>` : ''}</section>`;
  return { html: layout(d, { title: 'Contact Our Global Team', desc: 'Get in touch with Growth IT Solution for global web development, custom software, mobile apps, digital marketing, and subscription services.', path: '/contact', body }) };
}

function termsPage(d) {
  const t = d.terms;
  const body = `${pageHero(t.title, '', 'Terms & Conditions')}<section class="sec dark"><div class="container narrow article reveal">${fmt(t.content)}</div></section>`;
  return { html: layout(d, { title: t.title, path: '/terms', body }) };
}

function notFound(d) {
  const body = `<section class="sec dark" style="min-height:60vh;display:grid;place-items:center;text-align:center"><div class="container"><h1 style="font-size:5rem;margin:0;color:var(--primary)">404</h1><h2>Page not found</h2><p class="muted">The page you are looking for does not exist or was moved.</p><a class="btn btn-primary" href="/">Back to home</a></div></section>`;
  return { status: 404, html: layout(d, { title: 'Page not found', path: '/404', body }) };
}

function sitemap(d, base) {
  const paths = ['/', '/services', '/premium-services', '/google-ads-recovery', '/team', '/portfolio', '/case-studies', '/clients', '/about', '/career', '/blog', '/contact', '/terms', '/media/newsroom', '/media/photo-gallery', '/media/video-gallery', '/media/events',
    ...pub(d.services).filter((s) => s.slug !== 'celebrity-model-ad').map((s) => '/services/' + s.slug), ...pub(d.posts).map((p) => '/blog/' + p.slug)];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${esc(base + p)}</loc></url>`).join('')}</urlset>`;
}

module.exports = { home, servicesPage, premiumServicesPage, serviceDetail, googleAdsRecoveryPage, teamPage, portfolioPage, caseStudiesPage, clientsPage, pricingPage, aboutPage, careerPage, blogPage, postPage, mediaPage, contactPage, termsPage, notFound, sitemap };
