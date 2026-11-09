// Server-side rendering of every public page (fast + SEO friendly).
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
  const services = pub(d.services);
  const active = (p, exact) => {
    if (p === '/services') {
      if (path === '/services/video-boost' || path === '/services/celebrity-model-ad' || path === '/video-boost' || path === '/celebrity-model-ad') return '';
      return (path === '/services' || path.startsWith('/services/')) ? ' class="active"' : '';
    }
    if (p === '/portfolio') {
      return (path === '/portfolio' || path === '/case-studies' || path === '/clients' || path.startsWith('/media') || path.startsWith('/blog')) ? ' class="active"' : '';
    }
    if (p === '/team') {
      return (path === '/team' || path === '/team-members') ? ' class="active"' : '';
    }
    if (p === '/video-boost') {
      return (path === '/video-boost' || path === '/services/video-boost') ? ' class="active"' : '';
    }
    if (p === '/celebrity-model-ad') {
      return (path === '/celebrity-model-ad' || path === '/services/celebrity-model-ad') ? ' class="active"' : '';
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
      <li><a href="/pricing"${active('/pricing')}>Pricing</a></li>
      <li class="has-dd"><a href="/about"${active('/about')}>About us <i class="caret" aria-hidden="true"></i></a><div class="dd"><a href="/about">Who we are</a>${s.companyProfileUrl ? `<a href="${url(s.companyProfileUrl)}" target="_blank" rel="noopener">Company Profile</a>` : ''}<a href="/career">Career</a></div></li>
      <li><a href="/video-boost"${active('/video-boost')}>Video Boost</a></li>
      <li><a href="/celebrity-model-ad"${active('/celebrity-model-ad')}>Celebrity Model Ad</a></li>
      <li><a href="/contact"${active('/contact')}>Contact Us</a></li>
    </ul>
    <button class="btn btn-primary nav-cta" type="button" data-modal="quote">Request a Quote</button>
  </nav>
</div></header>`;
}

function leadForm(type, services, extra = '') {
  const opts = services.map((x) => `<option value="${esc(x.title)}">${esc(x.title)}</option>`).join('');
  return `<form class="lead-form" data-type="${type}" novalidate>
  <div class="row2"><label>Name *<input name="name" required autocomplete="name" placeholder="Your Full Name"></label><label>Phone *<input name="phone" required autocomplete="tel" placeholder="+880 1XXX-XXXXXX"></label></div>
  <label>Email<input name="email" type="email" autocomplete="email" placeholder="you@company.com"></label>
  <label>Service<select name="service"><option value="">Select a service</option>${opts}</select></label>
  <label>Project details<textarea name="message" rows="4" placeholder="Tell us briefly about your project"></textarea></label>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  ${extra}
  <button class="btn btn-primary btn-block" type="submit">Send Request</button>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>`;
}

function footer(d) {
  const s = d.settings;
  const services = pub(d.services);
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
      <ul class="contact-list"><li>${esc(s.address)}</li><li><a href="tel:${esc(s.phone)}">${esc(s.phone)}</a></li><li><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li></ul>
      <div class="social">${soc}</div></div>
    <div><h4>IT Services</h4><ul>${services.map((x) => `<li><a href="/services/${esc(x.slug)}">${esc(x.title)}</a></li>`).join('')}</ul></div>
    <div><h4>Important Links</h4><ul><li><a href="/about">About us</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/media/newsroom">Newsroom</a></li><li><a href="/career">Career</a></li><li><a href="/contact">Contact Us</a></li><li><a href="/terms">Terms &amp; Conditions</a></li></ul></div>
    <div><h4>Find us</h4>${s.mapUrl ? `<a class="btn btn-ghost" href="${url(s.mapUrl)}" target="_blank" rel="noopener">Open in Google Maps</a>` : '<p class="muted-l">Visit us or book a meeting.</p>'}
      <button class="btn btn-primary" type="button" style="margin-top:14px" data-modal="consult">Free Consultation</button></div>
  </div>
  <div class="copy">© 2026 ${esc(s.siteName)}. All Rights Reserved.</div>
</div></footer>`;
}

function layout(d, { title, desc, path, body, og, schema }) {
  const s = d.settings;
  const services = pub(d.services);
  const t = title ? `${title} | ${s.siteName}` : s.metaTitle;
  const ds = desc || s.metaDescription;
  const base = (s.siteUrl || '').replace(/\/$/, '');
  const fav = s.favicon ? esc(s.favicon)
    : `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color(s.primaryColor, '#2563eb')}"/><text x="32" y="44" font-size="34" font-family="Arial" font-weight="700" text-anchor="middle" fill="#fff">${String(s.siteName || 'G').slice(0, 1).toUpperCase()}</text></svg>`)}`;
  const orgLd = { '@context': 'https://schema.org', '@type': 'Organization', name: s.siteName, url: base || undefined, email: s.email, telephone: s.phone, address: s.address };
  return `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)}</title><meta name="description" content="${esc(ds)}">
${base ? `<link rel="canonical" href="${esc(base + path)}">` : ''}
<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(ds)}"><meta property="og:type" content="website">
${(og || s.ogImage) ? `<meta property="og:image" content="${esc(og || s.ogImage)}">` : ''}
<meta name="theme-color" content="${color(s.darkColor, '#050b24')}">
<link rel="icon" href="${fav}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css">
<style>:root{--primary:${color(s.primaryColor, '#ea1e24')};--accent:${color(s.accentColor, '#f97316')};--dark:${color(s.darkColor, '#050819')}}</style>
<script type="application/ld+json">${JSON.stringify(schema || orgLd).replace(/</g, '\\u003c')}</script>
</head><body data-currency="${esc(s.defaultCurrency || 'USD')}">
${header(d, path)}
<main>${body}</main>
${footer(d)}
<button class="side-tab" type="button" data-modal="consult" aria-label="Free Consultation"><span>FREE CONSULTATION</span></button>
<div class="modal" id="modal-quote" role="dialog" aria-modal="true" aria-labelledby="modal-quote-h" aria-hidden="true"><div class="modal-box"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-quote-h">Get a Customized Proposal</h3><p class="muted">Fill in the form and we will send you a proposal for your project.</p>${leadForm('quote', services)}</div></div>
<div class="modal" id="modal-consult" role="dialog" aria-modal="true" aria-labelledby="modal-consult-h" aria-hidden="true"><div class="modal-box"><button class="modal-x" type="button" data-close aria-label="Close dialog">×</button><h3 id="modal-consult-h">Free Project Consultation</h3><p class="muted">Tell us about your project and our team will reach out within 24 hours.</p>${leadForm('consultation', services)}</div></div>
<div class="float-btns" aria-label="Quick contact buttons">
  ${s.showWhatsApp && digits(s.whatsapp) ? `<a class="fb wa" href="https://wa.me/${digits(s.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.37 7.34 9.1 7.4 8.88 7.65C8.65 7.89 8.02 8.49 8.02 9.71C8.02 10.93 8.91 12.11 9.03 12.27C9.15 12.44 10.74 14.91 13.22 15.96C15.28 16.84 15.7 16.66 16.14 16.62C16.59 16.58 17.58 16.03 17.78 15.45C17.99 14.87 17.99 14.38 17.93 14.28C17.87 14.17 17.71 14.11 17.47 13.99C17.22 13.86 16.03 13.28 15.81 13.2C15.58 13.11 15.42 13.07 15.25 13.32C15.09 13.56 14.61 14.11 14.47 14.28C14.33 14.44 14.18 14.46 13.94 14.34C13.7 14.21 12.92 13.96 11.99 13.13C11.27 12.49 10.78 11.69 10.64 11.45C10.5 11.21 10.62 11.07 10.75 10.95C10.86 10.84 11 10.65 11.12 10.5C11.24 10.36 11.29 10.25 11.37 10.09C11.45 9.92 11.41 9.78 11.35 9.66C11.29 9.53 10.79 8.32 10.59 7.82C10.39 7.34 10.18 7.4 10.02 7.4L9.53 7.34Z"/></svg></a>` : ''}
  <a class="fb call" href="tel:${esc(s.phone)}" aria-label="Call"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6.62 10.79C8.06 13.62 10.38 15.94 13.21 17.38L15.41 15.18C15.69 14.9 16.08 14.82 16.43 14.93C17.55 15.3 18.75 15.5 20 15.5C20.55 15.5 21 15.95 21 16.5V20C21 20.55 20.55 21 20 21C10.61 21 3 13.39 3 4C3 3.45 3.45 3 4 3H7.5C8.05 3 8.5 3.45 8.5 4C8.5 5.25 8.7 6.45 9.07 7.57C9.18 7.92 9.1 8.31 8.82 8.59L6.62 10.79Z"/></svg></a>
  <button class="fb up" type="button" aria-label="Back to top" data-top>↑</button>
</div>
<script src="/js/site.js" defer></script>
</body></html>`;
}

/* ---------- building blocks ---------- */
const head = (eyebrow, title, sub, cls = '') => `<div class="sec-head ${cls} reveal">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
const pageHero = (title, sub, crumb) => `<section class="page-hero"><div class="blobs"><i></i><i></i></div><div class="container"><nav class="crumbs"><a href="/">Home</a> / <span>${esc(crumb || title)}</span></nav><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></section>`;
const empty = (msg) => `<div class="empty reveal">${esc(msg)}</div>`;

const serviceCard = (s, i) => `<a class="card service reveal" href="/services/${esc(s.slug)}" style="--d:${i * 60}ms"><span class="num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="more">Learn more <b>→</b></span></a>`;

const projectCard = (p, i) => `<article class="card project reveal" data-cat="${esc(p.category)}" style="--d:${(i % 3) * 70}ms">
  <div class="thumb">${imgOrPh(p.image, p.title, p.title)}${p.category ? `<span class="badge">${esc(p.category)}</span>` : ''}</div>
  <div class="pbody"><h3>${esc(p.title)}</h3>${p.description ? `<p>${esc(p.description)}</p>` : ''}${url(p.url) ? `<a class="more" href="${url(p.url)}" target="_blank" rel="noopener">Visit live site <b>→</b></a>` : ''}</div></article>`;

const teamCard = (m, i) => {
  const photo = m.image
    ? `<img src="${esc(m.image)}" alt="${esc(m.name)}" loading="lazy">`
    : `<div class="team-ph" aria-hidden="true"><span>${initials(m.name)}</span></div>`;
  const skillsList = lines(String(m.skills || '').replace(/,/g, '\n')).slice(0, 4);
  const skillTags = skillsList.map((s) => `<span class="team-tag">${esc(s)}</span>`).join('');
  const soc = [
    m.linkedin ? `<a href="${url(m.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg></a>` : '',
    m.facebook ? `<a href="${url(m.facebook)}" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z"/></svg></a>` : '',
    m.email ? `<a href="mailto:${esc(m.email)}" aria-label="Email" title="Email"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg></a>` : ''
  ].filter(Boolean).join('');

  return `<article class="card team-card reveal" style="--d:${(i % 4) * 60}ms">
    <div class="team-photo-wrap">
      ${photo}
      <span class="team-verified" title="Verified Expert">✓ Verified Expert</span>
    </div>
    <div class="team-card-body">
      <div class="team-role-badge">${esc(m.role || 'IT Specialist')}</div>
      <h3 class="team-name">${esc(m.name)}</h3>
      ${m.bio ? `<p class="team-bio">${esc(m.bio)}</p>` : ''}
      ${skillTags ? `<div class="team-tags">${skillTags}</div>` : ''}
      <div class="team-card-footer">
        <div class="team-social">${soc}</div>
        <button class="btn btn-outline-primary-sm" type="button" data-modal="quote" data-note="I would like to consult with ${esc(m.name)} (${esc(m.role)}).">Consult</button>
      </div>
    </div>
  </article>`;
};

const celebrityCard = (c, i) => {
  const vid = ytId(c.videoUrl);
  const photo = c.image
    ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">`
    : `<div class="team-ph" aria-hidden="true"><span>${initials(c.name)}</span></div>`;

  return `<article class="card celeb-card reveal" style="--d:${(i % 4) * 120}ms">
    <div class="celeb-img-box">
      ${photo}
    </div>
    <div class="celeb-content">
      <h3 class="celeb-title">${esc(c.name)}</h3>
      <div class="celeb-price">${esc(c.budget || c.price || 'Contact for Price')}</div>
      <div class="celeb-btns">
        ${c.videoUrl ? (vid
          ? `<button class="btn btn-celeb-watch" type="button" data-video="${vid}"><span class="celeb-play-icon">▶</span> Watch Celebrity Ad</button>`
          : `<a class="btn btn-celeb-watch" href="${url(c.videoUrl)}" target="_blank" rel="noopener"><span class="celeb-play-icon">▶</span> Watch Celebrity Ad</a>`
        ) : `<button class="btn btn-celeb-watch" type="button" data-modal="consult" data-note="Please provide video demo for ${esc(c.name)}"><span class="celeb-play-icon">▶</span> Watch Celebrity Ad</button>`}
        <button class="btn btn-celeb-book" type="button" data-modal="quote" data-service="Celebrity Model Ad" data-note="I want to book celebrity ${esc(c.name)}. Price: ${esc(c.budget || c.price || '')}.">Book Celebrity</button>
      </div>
    </div>
  </article>`;
};

const ctaBand = (d, text) => `<section class="cta-band"><div class="blobs"><i></i><i></i></div><div class="container reveal"><h2>${esc(text || 'Have a project in mind?')}</h2><p>Let's build something great together.</p><div class="btn-row"><button class="btn btn-light" type="button" data-modal="consult">Free Consultation</button><a class="btn btn-outline-light" href="tel:${esc(d.settings.phone)}">${esc(d.settings.phone)}</a></div></div></section>`;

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

/* ---------- pages ---------- */
function home(d) {
  const h = d.hero; const s = d.settings;
  const services = pub(d.services); const stats = pub(d.stats); const feats = pub(d.features);
  const projects = pub(d.portfolio).slice(0, 6); const clients = pub(d.clients); const tests = pub(d.testimonials);
  const celebs = pub(d.celebrities).slice(0, 4);
  const posts = pub(d.posts).sort((a, b) => (a.order || 0) - (b.order || 0) || String(b.date).localeCompare(String(a.date))).slice(0, 3);
  const vid = ytId(h.videoUrl);
  const heroVisual = h.image
    ? `<div class="hero-art"><img src="${esc(h.image)}" alt="${esc(s.siteName)}"></div>`
    : `<div class="hero-art">
      <div class="hero-showcase-box">
        <div class="hero-video-preview">
          <div class="hvp-overlay"></div>
          <div class="hvp-brand">
            <img src="/uploads/gis-logo-light.png" alt="Growth IT Solution" class="hvp-logo">
            <span class="hvp-tag">Enterprise IT &amp; Digital Engineering</span>
          </div>
          <button class="play-pulse-btn" type="button" ${vid ? `data-video="${vid}"` : `data-modal="consult"`} aria-label="Watch Presentation">
            <span class="play-pulse-tri">▶</span>
          </button>
        </div>
        <div class="hero-float-badge badge-top">
          <span class="badge-icon-check">✓</span>
          <div>
            <strong>Project delivered</strong>
            <small>On time, on budget</small>
          </div>
        </div>
        <div class="hero-float-badge badge-bottom">
          <div class="badge-avatars">
            <span style="background:#ea1e24">G</span>
            <span style="background:#2563eb">I</span>
            <span style="background:#059669">S</span>
            <span style="background:#7c3aed">+</span>
          </div>
          <div>
            <strong>2000+ clients</strong>
            <small>across the globe</small>
          </div>
        </div>
      </div>
      <div class="hero-trust-row">
        <div class="trust-badge-tile" title="Top Rated Agency">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="#10b981"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
          <span>Top Rated</span>
        </div>
        <div class="trust-badge-tile" title="ISO 9001 Quality Standard">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="#2563eb"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          <span>ISO Certified</span>
        </div>
        <div class="trust-badge-tile" title="Member BASIS IT Association">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="#ea1e24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l7.59-7.59L21 8l-9 9z"/></svg>
          <span>Member BASIS</span>
        </div>
      </div>
    </div>`;
  const body = `
<section class="hero"><div class="blobs"><i></i><i></i><i></i></div><div class="container hero-grid">
  <div class="hero-copy">${h.eyebrow ? `<span class="eyebrow light">${esc(h.eyebrow)}</span>` : ''}<h1>${renderHeroTitle(h.title)}</h1><p>${esc(h.subtitle)}</p>
    <div class="btn-row"><button class="btn btn-primary" type="button" data-modal="quote">${esc(h.primaryBtn || 'Request a Quote →')}</button><button class="btn btn-outline-light" type="button" data-modal="consult">${esc(h.secondaryBtn || 'Free Consultation')}</button></div>
    ${vid ? `<button class="watch" type="button" data-video="${vid}"><span class="play">▶</span>${esc(h.videoText || 'Watch our story')}</button>` : ''}
  </div>${heroVisual}</div>
  ${stats.length ? `<div class="container hero-stats-container"><div class="stats hero-stats">${stats.map((x) => `<div class="stat reveal"><strong><span class="count" data-to="${Number(x.value) || 0}">0</span><span class="stat-plus">${esc(x.suffix || '+')}</span></strong><span class="stat-lbl">${esc(x.label)}</span></div>`).join('')}</div></div>` : ''}
</section>
${clients.length ? `<section class="trust"><div class="container"><p class="trust-t">Trusted by growing businesses</p></div><div class="marquee"><div class="track">${[...clients, ...clients].map((c) => `<span class="logo-chip">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : esc(c.name)}</span>`).join('')}</div></div></section>` : ''}
<section class="sec dark"><div class="container">${head('What we do', 'Services We Provide', 'From a single landing page to enterprise software, one team handles design, development, launch and growth.')}
  <div class="grid g3">${services.map(serviceCard).join('')}</div></div></section>
${celebs.length ? `<section class="sec"><div class="container">
  ${head('Celebrity & Model Roster', 'Select Your Brand Ambassador', 'Review verified commercial models, popular actors and viral influencers. Check their starting budgets, watch sample promo ad demos, and book directly.')}
  <div class="grid g4 celeb-grid">${celebs.map(celebrityCard).join('')}</div>
  <div class="center reveal"><a class="btn btn-dark" href="/celebrity-model-ad">View all celebrities &amp; models →</a></div>
</div></section>` : ''}
${projects.length ? `<section class="sec dark"><div class="container">${head('Portfolio', 'Our Recent Work', 'A few of the websites and platforms we have designed and built.')}<div class="grid g3">${projects.map(projectCard).join('')}</div><div class="center reveal"><a class="btn btn-dark" href="/portfolio">View full portfolio</a></div></div></section>` : ''}
${pub(d.pricing).length ? `<section class="sec"><div class="container">${head('Pricing', 'Simple, transparent pricing', 'Choose a package or ask for a custom quote. No hidden costs.')}${pricingBlock(d, 4)}</div></section>` : ''}
${tests.length ? `<section class="sec dark"><div class="container">${head('Testimonials', 'What our clients say')}<div class="grid g3">${tests.map((t, i) => `<figure class="card quote reveal" style="--d:${i * 70}ms"><div class="stars">${'★'.repeat(Math.max(1, Math.min(5, Number(t.rating) || 5)))}</div><blockquote>${esc(t.text)}</blockquote><figcaption><b>${esc(t.name)}</b><span>${esc(t.role)}</span></figcaption></figure>`).join('')}</div></div></section>` : ''}
<section class="sec dark"><div class="container narrow">${head('Got questions?', 'Frequently Asked Questions')}${faqBlock(d)}</div></section>
${feats.length ? `<section class="sec"><div class="container">${head('Why choose us', 'The way we work for your success', 'A simple, transparent process focused on one thing: growing your business.')}<div class="grid g4">${feats.map((f, i) => `<div class="card feat reveal" style="--d:${(i % 4) * 60}ms"><span class="dot">${i + 1}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div></div></section>` : ''}
${posts.length ? `<section class="sec dark"><div class="container">${head('Blog', 'Latest from our blog')}<div class="grid g3">${posts.map(postCard).join('')}</div></div></section>` : ''}
<section class="sec"><div class="container split">
  <div class="about-media reveal">${d.about.image ? `<img src="${esc(d.about.image)}" alt="About ${esc(s.siteName)}">` : `<div class="about-ph"><span>${initials(s.siteName)}</span><small>${esc(s.siteName)}</small></div>`}</div>
  <div class="reveal"><span class="eyebrow">About us</span><h2>${esc(d.about.title)}</h2>${fmt(d.about.text)}
  <ul class="checks two">${lines(d.about.bullets).map((b) => `<li>${esc(b)}</li>`).join('')}</ul><a class="btn btn-primary" href="/about">More about us</a></div></div></section>
${ctaBand(d)}`;
  return { html: layout(d, { path: '/', body }) };
}

function servicesPage(d) {
  const list = pub(d.services);
  const body = `${pageHero('Our Services', 'One team for design, development, launch and growth.')}
<section class="sec dark"><div class="container"><div class="grid g3">${list.map(serviceCard).join('')}</div></div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Services', path: '/services', body }) };
}

function serviceDetail(d, req) {
  const list = pub(d.services); const s = list.find((x) => x.slug === req.params.slug);
  if (!s) return notFound(d);
  const others = list.filter((x) => x.id !== s.id);
  const plans = pub(d.pricing).slice(0, 3);
  const isCeleb = s.slug === 'celebrity-model-ad';
  const celebs = isCeleb ? pub(d.celebrities) : [];

  const celebSection = isCeleb ? `
<section class="sec" style="padding-bottom:10px">
  <div class="container">
    ${head('Celebrity & Model Roster', 'Select Your Brand Ambassador', 'Review verified commercial models, popular actors and viral influencers. Check their starting budgets, watch sample promo ad demos, and book directly.')}
    ${celebs.length ? `<div class="grid g4 celeb-grid">${celebs.map(celebrityCard).join('')}</div>` : empty('Celebrity profiles will appear here soon. Add them from the admin panel.')}
  </div>
</section>` : '';

  const body = `${pageHero(s.title, s.short, s.title)}
${celebSection}
<section class="sec ${isCeleb ? 'dark' : ''}"><div class="container detail">
  <div class="detail-main reveal">${fmt(s.description)}
    ${lines(s.items).length ? `<h3>What we build</h3><div class="tags">${lines(s.items).map((i) => `<span>${esc(i)}</span>`).join('')}</div>` : ''}
    ${lines(s.features).length ? `<h3>What you get</h3><ul class="checks two">${lines(s.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
  </div>
  <aside class="detail-side reveal"><div class="card side-card"><h3>Start your ${esc(s.title)} project</h3><p class="muted">Free consultation and a clear quote within 24 hours.</p><button class="btn btn-primary btn-block" type="button" data-modal="quote" data-service="${esc(s.title)}">Request a Quote</button><a class="btn btn-ghost btn-block" href="tel:${esc(d.settings.phone)}">Call ${esc(d.settings.phone)}</a></div>
  <div class="card side-card"><h3>Other services</h3><ul class="side-links">${others.map((o) => `<li><a href="/services/${esc(o.slug)}">${esc(o.title)}</a></li>`).join('')}</ul></div></aside>
</div></section>
${!isCeleb && plans.length ? `<section class="sec dark"><div class="container">${head('Pricing', 'Packages & pricing')}${pricingBlock(d, 4)}</div></section>` : ''}
${ctaBand(d)}`;
  return { html: layout(d, { title: s.title, desc: s.short, path: '/services/' + s.slug, body }) };
}

function teamPage(d) {
  const list = pub(d.team);
  const body = `${pageHero('Team Members', 'Meet the passionate engineers, designers and strategists driving digital growth at Growth IT Solution.', 'Team Members')}
<section class="sec">
  <div class="container">
    ${head('Our Leadership & Specialists', 'The Experts Behind Every Solution', 'Experienced IT professionals dedicated to building high-performance websites, scalable software, and powerful brand campaigns.')}
    ${list.length ? `<div class="grid g4 team-grid">${list.map(teamCard).join('')}</div>` : empty('Team members will appear here soon.')}
  </div>
</section>
${ctaBand(d, 'Want to collaborate with our team?')}`;
  return { html: layout(d, { title: 'Team Members', path: '/team', body }) };
}

function portfolioPage(d) {
  const list = pub(d.portfolio);
  const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
  const clients = pub(d.clients);
  const posts = pub(d.posts).slice(0, 3);
  const media = pub(d.media).slice(0, 3);
  const body = `${pageHero('Our Portfolio', 'Selected websites, platforms and software we have delivered.', 'Portfolio')}
<section class="sec dark"><div class="container">
  <div class="port-hub-tabs reveal">
    <a href="/portfolio" class="on">Portfolio Projects</a>
    <a href="/case-studies">Case Studies</a>
    <a href="/clients">Our Clients</a>
    <a href="/media/newsroom">Media Center</a>
    <a href="/blog">Our Blog</a>
  </div>
  ${cats.length ? `<div class="filters reveal"><button type="button" class="on" data-filter="*">All</button>${cats.map((c) => `<button type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  ${list.length ? `<div class="grid g3" id="pf">${list.map(projectCard).join('')}</div>` : empty('Projects will appear here soon.')}
</div></section>
${clients.length ? `<section class="sec"><div class="container">${head('Our Clients', 'Trusted by Growing Businesses', 'Companies and organizations that rely on Growth IT Solution.')}<div class="grid g4 clients">${clients.map((c, i) => `<div class="card client reveal" style="--d:${(i % 4) * 50}ms">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : `<span>${esc(c.name)}</span>`}</div>`).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn btn-primary" href="/clients">View All Clients</a></div></div></section>` : ''}
${media.length ? `<section class="sec dark"><div class="container">${head('Media Center', 'News, Highlights & Moments', 'Recent stories and updates from our agency.')}<div class="grid g3">${media.map((m, i) => `<article class="card post reveal" style="--d:${(i % 3) * 70}ms"><div class="thumb">${imgOrPh(m.image, m.title, m.title)}</div><div class="pbody"><span class="muted small">${esc(dateFmt(m.date))}</span><h3>${esc(m.title)}</h3><p>${esc(m.description)}</p></div></article>`).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn btn-outline-primary-sm" href="/media/newsroom">Explore Media Center →</a></div></div></section>` : ''}
${posts.length ? `<section class="sec"><div class="container">${head('Our Blog', 'Insights & Industry Trends', 'Expert articles on web development, software engineering, and digital growth.')}<div class="grid g3">${posts.map(postCard).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn btn-outline-primary-sm" href="/blog">Browse All Blog Posts →</a></div></div></section>` : ''}
${ctaBand(d)}`;
  return { html: layout(d, { title: 'Portfolio', path: '/portfolio', body }) };
}

function caseStudiesPage(d) {
  const list = pub(d.caseStudies);
  const body = `${pageHero('Case Studies', 'Real problems, real solutions, measurable results.')}
<section class="sec dark"><div class="container">${list.length ? list.map((c, i) => `<article class="case reveal ${i % 2 ? 'rev' : ''}"><div class="case-img">${imgOrPh(c.image, c.title, c.title)}</div><div class="case-body">${c.category ? `<span class="badge">${esc(c.category)}</span>` : ''}<h3>${esc(c.title)}</h3>${c.client ? `<p class="muted">Client: ${esc(c.client)}</p>` : ''}
<div class="csr"><div><b>Challenge</b><p>${esc(c.challenge)}</p></div><div><b>Solution</b><p>${esc(c.solution)}</p></div><div><b>Result</b><p>${esc(c.result)}</p></div></div></div></article>`).join('') : empty('Case studies will appear here soon.')}</div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Case Studies', path: '/case-studies', body }) };
}

function clientsPage(d) {
  const list = pub(d.clients);
  const body = `${pageHero('Our Clients', 'Businesses that trust us with their digital growth.')}
<section class="sec dark"><div class="container">${list.length ? `<div class="grid g4 clients">${list.map((c, i) => `<div class="card client reveal" style="--d:${(i % 4) * 50}ms">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : `<span>${esc(c.name)}</span>`}</div>`).join('')}</div>` : empty('Our client list will appear here soon.')}</div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Our Clients', path: '/clients', body }) };
}

function pricingPage(d) {
  const body = `${pageHero('Pricing', 'Clear packages for every stage of your business. Need something special? Ask for a custom quote.')}
<section class="sec"><div class="container">${pricingBlock(d)}</div></section>
<section class="sec dark"><div class="container narrow">${head('Got questions?', 'Frequently Asked Questions')}${faqBlock(d)}</div></section>${ctaBand(d)}`;
  return { html: layout(d, { title: 'Pricing', path: '/pricing', body }) };
}

function aboutPage(d) {
  const a = d.about; const stats = pub(d.stats); const feats = pub(d.features);
  const body = `${pageHero(a.whoTitle || 'Who we are', 'Meet the team behind your next digital product.', 'About us')}
<section class="sec"><div class="container split"><div class="about-media reveal">${a.image ? `<img src="${esc(a.image)}" alt="About">` : `<div class="about-ph"><span>${initials(d.settings.siteName)}</span><small>${esc(d.settings.siteName)}</small></div>`}</div>
<div class="reveal"><span class="eyebrow">About us</span><h2>${esc(a.title)}</h2>${fmt(a.text)}<ul class="checks two">${lines(a.bullets).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>${d.settings.companyProfileUrl ? `<a class="btn btn-dark" href="${url(d.settings.companyProfileUrl)}" target="_blank" rel="noopener">Download Company Profile</a>` : ''}</div></div></section>
<section class="sec dark"><div class="container grid g2"><div class="card mv reveal"><h3>Our Mission</h3><p>${esc(a.mission)}</p></div><div class="card mv reveal"><h3>Our Vision</h3><p>${esc(a.vision)}</p></div></div></section>
${stats.length ? `<section class="stats-band"><div class="container stats">${stats.map((x) => `<div class="stat reveal"><strong><span class="count" data-to="${Number(x.value) || 0}">0</span>${esc(x.suffix)}</strong><span>${esc(x.label)}</span></div>`).join('')}</div></section>` : ''}
${feats.length ? `<section class="sec"><div class="container">${head('Why us', 'Why clients choose us')}<div class="grid g4">${feats.map((f, i) => `<div class="card feat reveal" style="--d:${(i % 4) * 60}ms"><span class="dot">${i + 1}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div></div></section>` : ''}
${pub(d.team).length ? `<section class="sec dark"><div class="container">${head('Our Team', 'Meet Our Leadership & Specialists', 'The experts behind every solution we deliver.')}<div class="grid g4 team-grid">${pub(d.team).map(teamCard).join('')}</div></div></section>` : ''}
${ctaBand(d)}`;
  return { html: layout(d, { title: 'About us', path: '/about', body }) };
}

function careerPage(d) {
  const jobs = pub(d.jobs); const s = d.settings;
  const body = `${pageHero('Career', 'Join a team that builds things people use every day.')}
<section class="sec"><div class="container narrow">${jobs.length ? jobs.map((j, i) => `<div class="card job reveal" style="--d:${i * 50}ms"><div><h3>${esc(j.title)}</h3><p class="muted">${esc(j.jobType)} · ${esc(j.location)}</p><p>${esc(j.description)}</p></div>${(j.applyEmail || s.careerUrl) ? `<a class="btn btn-primary" href="${j.applyEmail ? 'mailto:' + esc(j.applyEmail) + '?subject=' + encodeURIComponent('Application: ' + j.title) : url(s.careerUrl)}">Apply now</a>` : `<a class="btn btn-primary" href="mailto:${esc(s.email)}?subject=${encodeURIComponent('Application: ' + j.title)}">Apply now</a>`}</div>`).join('') : empty('There are no open positions right now. Send your CV to ' + s.email + ' and we will keep it on file.')}</div></section>`;
  return { html: layout(d, { title: 'Career', path: '/career', body }) };
}

const postCard = (p, i) => `<a class="card post reveal" href="/blog/${esc(p.slug)}" style="--d:${(i % 3) * 70}ms"><div class="thumb">${imgOrPh(p.image, p.title, p.title)}</div><div class="pbody"><span class="muted small">${esc(dateFmt(p.date))}${p.tags ? ' · ' + esc(lines(String(p.tags).replace(/,/g, '\n'))[0]) : ''}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="more">Read more <b>→</b></span></div></a>`;

function blogPage(d) {
  const list = pub(d.posts).sort((a, b) => (a.order || 0) - (b.order || 0) || String(b.date).localeCompare(String(a.date)));
  const body = `${pageHero('Blog', 'Tips, guides and news about websites, software and digital growth.')}
<section class="sec dark"><div class="container">${list.length ? `<div class="grid g3">${list.map(postCard).join('')}</div>` : empty('Blog posts will appear here soon.')}</div></section>`;
  return { html: layout(d, { title: 'Blog', path: '/blog', body }) };
}

function postPage(d, req) {
  const list = pub(d.posts); const p = list.find((x) => x.slug === req.params.slug);
  if (!p) return notFound(d);
  const more = list.filter((x) => x.id !== p.id).slice(0, 3);
  const body = `${pageHero(p.title, '', 'Blog')}
<section class="sec"><div class="container narrow article reveal"><p class="muted">${esc(dateFmt(p.date))}${p.author ? ' · By ' + esc(p.author) : ''}${p.tags ? ' · ' + esc(p.tags) : ''}</p>${p.image ? `<img class="cover" src="${esc(p.image)}" alt="${esc(p.title)}">` : ''}${fmt(p.content)}</div></section>
${more.length ? `<section class="sec soft"><div class="container">${head('', 'More articles')}<div class="grid g3">${more.map(postCard).join('')}</div></div></section>` : ''}${ctaBand(d)}`;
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
  const body = `${pageHero(T[type], 'Stories, moments and milestones from our team.', 'Media Center')}<section class="sec"><div class="container"><div class="filters tabs reveal">${tabs}</div>${inner}</div></section>`;
  return { html: layout(d, { title: T[type], path: '/media/' + type, body }) };
}

function contactPage(d) {
  const s = d.settings; const services = pub(d.services);
  const map = /^https:\/\/www\.google\.com\/maps\/embed/i.test(s.mapEmbed || '') ? `<iframe class="map" src="${esc(s.mapEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe>` : '';
  const body = `${pageHero('Contact Us', "Tell us about your project. We reply within 24 hours.")}
<section class="sec"><div class="container split top">
  <div class="reveal"><span class="eyebrow">Get in touch</span><h2>Let's talk about your project</h2>
    <div class="info-cards"><div class="card info"><b>Address</b><span>${esc(s.address)}</span></div><div class="card info"><b>Phone</b><a href="tel:${esc(s.phone)}">${esc(s.phone)}</a></div><div class="card info"><b>Email</b><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></div>${digits(s.whatsapp) ? `<div class="card info"><b>WhatsApp</b><a href="https://wa.me/${digits(s.whatsapp)}" target="_blank" rel="noopener">Chat with us</a></div>` : ''}</div>${s.mapUrl ? `<a class="btn btn-ghost" href="${url(s.mapUrl)}" target="_blank" rel="noopener">Open in Google Maps</a>` : ''}</div>
  <div class="card form-card reveal"><h3>Send us a message</h3>${leadForm('contact', services)}</div></div>${map ? `<div class="container" style="margin-top:40px">${map}</div>` : ''}</section>`;
  return { html: layout(d, { title: 'Contact Us', path: '/contact', body }) };
}

function termsPage(d) {
  const t = d.terms;
  const body = `${pageHero(t.title, '', 'Terms & Conditions')}<section class="sec"><div class="container narrow article reveal">${fmt(t.content)}</div></section>`;
  return { html: layout(d, { title: t.title, path: '/terms', body }) };
}

function notFound(d) {
  const body = `<section class="sec" style="min-height:60vh;display:grid;place-items:center;text-align:center"><div class="container"><h1 style="font-size:5rem;margin:0;color:var(--primary)">404</h1><h2>Page not found</h2><p class="muted">The page you are looking for does not exist or was moved.</p><a class="btn btn-primary" href="/">Back to home</a></div></section>`;
  return { status: 404, html: layout(d, { title: 'Page not found', path: '/404', body }) };
}

function sitemap(d, base) {
  const paths = ['/', '/services', '/team', '/portfolio', '/case-studies', '/clients', '/pricing', '/about', '/career', '/blog', '/contact', '/terms', '/media/newsroom', '/media/photo-gallery', '/media/video-gallery', '/media/events',
    ...pub(d.services).map((s) => '/services/' + s.slug), ...pub(d.posts).map((p) => '/blog/' + p.slug)];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${esc(base + p)}</loc></url>`).join('')}</urlset>`;
}

module.exports = { home, servicesPage, serviceDetail, teamPage, portfolioPage, caseStudiesPage, clientsPage, pricingPage, aboutPage, careerPage, blogPage, postPage, mediaPage, contactPage, termsPage, notFound, sitemap };
