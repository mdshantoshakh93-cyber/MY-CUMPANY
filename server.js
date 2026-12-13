require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sharp = require('sharp');
const nodemailer = require('nodemailer');
const store = require('./lib/db');
const R = require('./lib/render');
const { createZipBuffer } = require('./lib/zip');
const subUtils = require('./lib/sub-utils');

store.init();
const db = () => store.get();
const app = express();
const PORT = process.env.PORT || 3000;
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

/* ---------------- small helpers ---------------- */
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return true; }
  arr.push(now); hits.set(key, arr); return false;
}
setInterval(() => hits.clear(), 60 * 60 * 1000).unref();

const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
const clean = (v) => {
  if (typeof v === 'string') return v.slice(0, 1500000);
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  return v == null ? '' : String(v).slice(0, 1500000);
};
const cleanObj = (o) => { const r = {}; for (const k of Object.keys(o || {})) { if (['id', 'createdAt'].includes(k)) continue; r[k] = clean(o[k]); } return r; };

const COLLECTIONS = ['services', 'subscriptions', 'celebrities', 'team', 'features', 'stats', 'portfolio', 'caseStudies', 'clients', 'pricing', 'testimonials', 'faqs', 'posts', 'media', 'jobs'];
const SINGLETONS = ['settings', 'hero', 'about', 'terms'];
const SLUG_COLS = { services: 'title', posts: 'title' };

/* ---------------- email notification ---------------- */
async function notifyNewLead(lead) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.NOTIFY_EMAIL;
  if (!host || !user || !pass || !to) return;

  try {
    const port = Number(process.env.SMTP_PORT) || 587;
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });

    const escHtml = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    await transporter.sendMail({
      from: `"Growth IT Solution" <${user}>`,
      to,
      subject: `New Lead: [${String(lead.type || 'contact').toUpperCase()}] ${lead.name}`,
      text: `New lead received on ${lead.createdAt}\n\nType: ${lead.type}\nName: ${lead.name}\nPhone: ${lead.phone || 'N/A'}\nEmail: ${lead.email || 'N/A'}\nCountry: ${lead.country || 'N/A'}\nCurrency: ${lead.currency || 'USD'}\nService: ${lead.service || 'N/A'}\n\nMessage:\n${lead.message || 'None'}\n`,
      html: `<h3>New Lead Received on Growth IT Solution</h3>
        <p><b>Type:</b> ${escHtml(lead.type)}</p>
        <p><b>Name:</b> ${escHtml(lead.name)}</p>
        <p><b>Phone:</b> ${escHtml(lead.phone || 'N/A')}</p>
        <p><b>Email:</b> ${escHtml(lead.email || 'N/A')}</p>
        <p><b>Country / Region:</b> ${escHtml(lead.country || 'N/A')}</p>
        <p><b>Preferred Currency:</b> ${escHtml(lead.currency || 'USD')}</p>
        <p><b>Service:</b> ${escHtml(lead.service || 'N/A')}</p>
        <p><b>Message:</b></p>
        <blockquote style="background:#f4f4f5;padding:12px;border-left:4px solid #2563eb">${escHtml(lead.message || '').replace(/\n/g, '<br>')}</blockquote>`
    });
    console.log(`[Lead Notification] Email sent to ${to} for lead: ${lead.name}`);
  } catch (err) {
    console.error('[Lead Notification] Email error:', err.message);
  }
}

/* ---------------- auth ---------------- */
function getCookie(req, name) {
  const m = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(name + '='));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : null;
}
async function auth(req, res, next) {
  try {
    await store.sync();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const p = jwt.verify(getCookie(req, 'gits_token') || '', db().admin.secret);
    if (p.u !== db().admin.username) throw new Error('bad user');
    return next();
  } catch (e) { return res.status(401).json({ error: 'Not logged in' }); }
}

app.post('/api/admin/login', async (req, res) => {
  if (limited('login:' + req.ip, 10, 15 * 60 * 1000)) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  await store.sync();
  const { username, password } = req.body || {};
  const a = db().admin;
  if (username !== a.username || !bcrypt.compareSync(String(password || ''), a.hash)) return res.status(401).json({ error: 'Wrong username or password' });
  const token = jwt.sign({ u: a.username }, a.secret, { expiresIn: '7d' });
  res.setHeader('Set-Cookie', `gits_token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${7 * 86400}${req.secure ? '; Secure' : ''}`);
  res.json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => { res.setHeader('Set-Cookie', 'gits_token=; HttpOnly; Path=/; Max-Age=0'); res.json({ ok: true }); });
app.get('/api/admin/me', auth, (req, res) => res.json({ username: db().admin.username, mustChange: !!db().admin.mustChange, persistence: store.mode() }));
app.post('/api/admin/account', auth, async (req, res) => {
  const { current, username, password } = req.body || {};
  const a = db().admin;
  if (!bcrypt.compareSync(String(current || ''), a.hash)) return res.status(400).json({ error: 'Current password is wrong' });
  if (password) {
    if (String(password).length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters' });
    a.hash = bcrypt.hashSync(String(password), 10); a.mustChange = false;
  }
  if (username && /^[\w.-]{3,40}$/.test(username)) a.username = username;
  a.secret = crypto.randomBytes(32).toString('hex'); // logs out other sessions
  await store.save();
  const token = jwt.sign({ u: a.username }, a.secret, { expiresIn: '7d' });
  res.setHeader('Set-Cookie', `gits_token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${7 * 86400}${req.secure ? '; Secure' : ''}`);
  res.json({ ok: true });
});

/* ---------------- admin data API ---------------- */
app.get('/api/admin/all', auth, (req, res) => {
  const d = db(); const out = {};
  [...COLLECTIONS, ...SINGLETONS, 'leads', 'subscriptionOrders'].forEach((k) => { out[k] = d[k] || []; });
  res.json(out);
});

app.get('/api/admin/backup', auth, (req, res) => {
  const dateStr = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="growth-it-db-backup-${dateStr}.json"`);
  res.send(JSON.stringify(db(), null, 2));
});

app.get('/api/admin/download-code', auth, (req, res) => {
  try {
    const dateStr = new Date().toISOString().slice(0, 10);
    const { buffer } = createZipBuffer(__dirname);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="growth-it-solution-code-${dateStr}.zip"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error('[Download Code Error]', err);
    res.status(500).json({ error: 'Failed to build zip archive' });
  }
});

app.get('/api/admin/s/:key', auth, (req, res) => {
  if (!SINGLETONS.includes(req.params.key)) return res.status(404).json({ error: 'Unknown' });
  res.json(db()[req.params.key]);
});
app.put('/api/admin/s/:key', auth, async (req, res) => {
  const k = req.params.key;
  if (!SINGLETONS.includes(k)) return res.status(404).json({ error: 'Unknown' });
  db()[k] = { ...db()[k], ...cleanObj(req.body) };
  await store.save(); res.json(db()[k]);
});

app.post('/api/admin/c/:col/reorder', auth, async (req, res) => {
  const col = req.params.col;
  if (!COLLECTIONS.includes(col)) return res.status(404).json({ error: 'Unknown' });
  const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
  ids.forEach((id, i) => { const it = db()[col].find((x) => x.id === id); if (it) it.order = i + 1; });
  await store.save(); res.json({ ok: true });
});
app.get('/api/admin/c/:col', auth, (req, res) => {
  if (!COLLECTIONS.includes(req.params.col)) return res.status(404).json({ error: 'Unknown' });
  res.json(db()[req.params.col]);
});
app.post('/api/admin/c/:col', auth, async (req, res) => {
  const col = req.params.col;
  if (!COLLECTIONS.includes(col)) return res.status(404).json({ error: 'Unknown' });
  const list = db()[col];
  const item = { id: store.id(), createdAt: new Date().toISOString(), published: true, ...cleanObj(req.body) };
  item.order = list.reduce((m, x) => Math.max(m, x.order || 0), 0) + 1;
  if (SLUG_COLS[col]) {
    let base = slugify(item.slug || item[SLUG_COLS[col]]); let slug = base; let i = 2;
    while (list.some((x) => x.slug === slug)) slug = base + '-' + i++;
    item.slug = slug;
  }
  list.push(item); await store.save(); res.json(item);
});
app.put('/api/admin/c/:col/:id', auth, async (req, res) => {
  const col = req.params.col;
  if (!COLLECTIONS.includes(col)) return res.status(404).json({ error: 'Unknown' });
  const list = db()[col]; const it = list.find((x) => x.id === req.params.id);
  if (!it) return res.status(404).json({ error: 'Not found' });
  const upd = cleanObj(req.body);
  if (SLUG_COLS[col]) {
    const desired = upd.slug ? upd.slug : (upd[SLUG_COLS[col]] && upd[SLUG_COLS[col]] !== it[SLUG_COLS[col]] ? upd[SLUG_COLS[col]] : it.slug);
    const base = slugify(desired || it.slug);
    let slug = base; let i = 2;
    while (list.some((x) => x.slug === slug && x.id !== it.id)) slug = base + '-' + i++;
    upd.slug = slug;
  }
  Object.assign(it, upd); await store.save(); res.json(it);
});
app.delete('/api/admin/c/:col/:id', auth, async (req, res) => {
  const col = req.params.col;
  if (!COLLECTIONS.includes(col)) return res.status(404).json({ error: 'Unknown' });
  db()[col] = db()[col].filter((x) => x.id !== req.params.id);
  await store.save(); res.json({ ok: true });
});

app.patch('/api/admin/leads/:id', auth, async (req, res) => {
  const l = db().leads.find((x) => x.id === req.params.id);
  if (!l) return res.status(404).json({ error: 'Not found' });
  if (['new', 'contacted', 'closed'].includes(req.body.status)) l.status = req.body.status;
  await store.save(); res.json(l);
});
app.delete('/api/admin/leads/:id', auth, async (req, res) => {
  db().leads = db().leads.filter((x) => x.id !== req.params.id);
  await store.save(); res.json({ ok: true });
});

/* ---------------- admin subscription orders ---------------- */
const VALID_PAY_STATUS = ['pending', 'awaiting_verification', 'paid', 'failed', 'refunded'];
const VALID_ORD_STATUS = ['pending', 'processing', 'delivered', 'cancelled'];
app.patch('/api/admin/orders/:id', auth, async (req, res) => {
  const orders = db().subscriptionOrders || (db().subscriptionOrders = []);
  const ord = orders.find((x) => x.id === req.params.id);
  if (!ord) return res.status(404).json({ error: 'Order not found' });
  const { paymentStatus, orderStatus, notes } = req.body || {};
  if (paymentStatus && VALID_PAY_STATUS.includes(paymentStatus)) ord.paymentStatus = paymentStatus;
  if (orderStatus && VALID_ORD_STATUS.includes(orderStatus)) ord.orderStatus = orderStatus;
  if (notes !== undefined) ord.notes = String(notes || '').slice(0, 1000);
  ord.updatedAt = new Date().toISOString();
  await store.save();
  res.json(ord);
});
app.delete('/api/admin/orders/:id', auth, async (req, res) => {
  db().subscriptionOrders = (db().subscriptionOrders || []).filter((x) => x.id !== req.params.id);
  await store.save(); res.json({ ok: true });
});

/* ---------------- uploads ---------------- */
const UP = path.join(__dirname, 'public', 'uploads');
try { fs.mkdirSync(UP, { recursive: true }); } catch (e) {}
const ALLOWED = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov', 'video/x-m4v': '.m4v'
};
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => (ALLOWED[file.mimetype] ? cb(null, true) : cb(new Error('Only JPG, PNG, WEBP, GIF, PDF, MP4, WEBM or MOV files are allowed')))
});
app.post('/api/admin/upload', auth, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file' });

    const mime = req.file.mimetype;
    const isRasterImg = ['image/jpeg', 'image/png', 'image/webp'].includes(mime);
    const isVideo = mime.startsWith('video/');
    let outBuffer = req.file.buffer;

    // Optimize images (JPG, PNG, WEBP) to max 1600px (preserve original HD quality for video)
    if (isRasterImg) {
      try {
        if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
          outBuffer = await sharp(req.file.buffer)
            .rotate()
            .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 82 })
            .toBuffer();
        } else {
          outBuffer = await sharp(req.file.buffer)
            .rotate()
            .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
            .toBuffer();
        }
      } catch (optErr) {
        console.warn('Image optimization skipped:', optErr.message);
      }
    }

    const filename = Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ALLOWED[mime];

    // If Vercel Blob Storage token is configured, upload directly to Vercel Blob CDN (preserves full HD)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const blobRes = await fetch(`https://blob.vercel-storage.com/${filename}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
            'x-content-type': mime,
            'x-api-version': '7'
          },
          body: outBuffer
        });
        if (blobRes.ok) {
          const blobData = await blobRes.json();
          return res.json({ url: blobData.url });
        }
      } catch (blobErr) {
        console.warn('Vercel Blob upload failed:', blobErr.message);
      }
    }

    // Try saving locally to public/uploads when writable (preserves full HD MP4/WebM/MOV)
    if (!process.env.VERCEL) {
      try {
        fs.mkdirSync(UP, { recursive: true });
        fs.writeFileSync(path.join(UP, filename), outBuffer);
        return res.json({ url: '/uploads/' + filename });
      } catch (writeErr) {
        console.warn('Local upload write failed, falling back to inline data URL:', writeErr.message);
      }
    }

    // Serverless inline Data URL fallback when no Blob token is configured
    if (isVideo) {
      if (outBuffer.length > 1200000) {
        return res.status(400).json({ error: 'HD video is too large for Vercel without Blob storage. Connect Vercel Blob (BLOB_READ_WRITE_TOKEN) or upload via http://localhost:3000/admin & push.' });
      }
      return res.json({ url: `data:${mime};base64,${outBuffer.toString('base64')}`, serverless: true });
    }

    const outMime = isRasterImg ? 'image/webp' : mime;
    if (outBuffer.length > 1200000) {
      return res.status(400).json({ error: 'File is too large for serverless inline upload (max 1.2 MB after compression).' });
    }
    res.json({ url: `data:${outMime};base64,${outBuffer.toString('base64')}`, serverless: true });
  });
});

/* ---------------- public lead form ---------------- */
app.post('/api/lead', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot
  if (limited('lead:' + req.ip, 6, 10 * 60 * 1000)) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  const name = String(b.name || '').trim().slice(0, 100);
  const phone = String(b.phone || '').trim().slice(0, 40);
  const email = String(b.email || '').trim().slice(0, 120);
  if (!name || (!phone && !email)) return res.status(400).json({ error: 'Please enter your name and a phone number or email.' });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });

  const country = String(b.country || '').trim().slice(0, 80);
  const currency = ['USD', 'BDT'].includes(String(b.currency || '').toUpperCase()) ? String(b.currency).toUpperCase() : 'USD';
  await store.sync();
  const newLead = {
    id: store.id(), createdAt: new Date().toISOString(), status: 'new',
    type: ['quote', 'consultation', 'contact', 'message', 'review'].includes(b.type) ? b.type : 'contact',
    name, phone, email, country, currency, service: String(b.service || '').slice(0, 100), message: String(b.message || '').slice(0, 3000)
  };
  db().leads.unshift(newLead);
  db().leads = db().leads.slice(0, 2000);
  await store.save();
  try { await Promise.race([notifyNewLead(newLead), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({ ok: true });
});

/* ---------------- live USD -> BDT exchange rate & subscription store checkout ---------------- */
let fxCache = null; // { rate, source, updatedAt, fetchedAtMs }
async function getUsdToBdtRate() {
  const s = (db() && db().settings) || {};
  if (s.autoFxConvert === false) {
    return { ok: false, disabled: true, error: 'Live exchange-rate conversion is disabled.' };
  }
  const now = Date.now();
  if (fxCache && (now - fxCache.fetchedAtMs) < 60 * 60 * 1000) {
    return { ok: true, rate: fxCache.rate, source: fxCache.source, updatedAt: fxCache.updatedAt };
  }
  const providers = [
    {
      name: 'open.er-api.com',
      url: 'https://open.er-api.com/v6/latest/USD',
      extract: (j) => (j && j.result === 'success' && j.rates ? Number(j.rates.BDT) : null),
      updated: (j) => (j && j.time_last_update_utc) || new Date().toISOString()
    },
    {
      name: 'fawazahmed0/currency-api',
      url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
      extract: (j) => (j && j.usd ? Number(j.usd.bdt) : null),
      updated: (j) => (j && j.date) || new Date().toISOString()
    }
  ];
  for (const p of providers) {
    try {
      const r = await fetch(p.url, { signal: AbortSignal.timeout(4500) });
      if (!r.ok) continue;
      const json = await r.json();
      const rate = p.extract(json);
      if (Number.isFinite(rate) && rate > 0) {
        fxCache = { rate, source: p.name, updatedAt: String(p.updated(json)), fetchedAtMs: now };
        return { ok: true, rate: fxCache.rate, source: fxCache.source, updatedAt: fxCache.updatedAt };
      }
    } catch (err) {}
  }
  return { ok: false, error: 'Live exchange-rate feed temporarily unavailable. Please pay in USD or use an explicit BDT plan.' };
}

app.get('/api/fx/usd-bdt', async (req, res) => {
  await store.sync();
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const fx = await getUsdToBdtRate();
  res.json(fx);
});

app.get('/api/subscriptions/config', async (req, res) => {
  await store.sync();
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const s = db().settings || {};
  const fx = await getUsdToBdtRate();
  res.json({
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    bkashNumber: String(s.bkashNumber || '').trim(),
    nagadNumber: String(s.nagadNumber || '').trim(),
    defaultCurrency: s.defaultCurrency || 'USD',
    autoFxConvert: s.autoFxConvert !== false,
    fx
  });
});

app.post('/api/subscriptions/checkout', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot
  if (limited('suborder:' + req.ip, 10, 10 * 60 * 1000)) return res.status(429).json({ error: 'Too many checkout attempts. Please try again later.' });

  const customerName = String(b.customerName || '').trim().slice(0, 100);
  const email = String(b.email || '').trim().slice(0, 120);
  const whatsapp = String(b.whatsapp || '').trim().slice(0, 40);
  const productId = String(b.productId || '').trim();
  const durationLabel = String(b.duration || '').trim().slice(0, 80);
  const currency = b.currency === 'BDT' ? 'BDT' : 'USD';
  const paymentMethod = ['stripe', 'bkash', 'nagad'].includes(b.paymentMethod) ? b.paymentMethod : '';
  const paymentReference = String(b.paymentReference || '').trim().slice(0, 120);
  const termsAccepted = b.termsAccepted === true || b.termsAccepted === 'true';

  if (!customerName || !email || !whatsapp) return res.status(400).json({ error: 'Please fill in your name, email address, and WhatsApp number.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address for subscription activation.' });
  if (whatsapp.replace(/\D/g, '').length < 6) return res.status(400).json({ error: 'Please enter a valid WhatsApp number with country code.' });
  if (!paymentMethod) return res.status(400).json({ error: 'Please choose a supported payment method.' });
  if (!termsAccepted) return res.status(400).json({ error: 'Please accept the subscription plan terms and eligibility disclosure before checkout.' });

  await store.sync();
  const s = db().settings || {};
  const product = (db().subscriptions || []).find((x) => x.id === productId && x.published !== false);
  if (!product) return res.status(404).json({ error: 'Selected subscription product is not currently available.' });

  const durations = subUtils.parseDurations(product);
  const selectedOpt = durations.find((o) => o.label === durationLabel) || durations[0];

  if (paymentMethod === 'stripe' && currency !== 'USD') {
    return res.status(400).json({ error: 'International Stripe card checkout processes in USD ($). Please switch currency to USD or choose a local BDT payment method.' });
  }
  if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && currency !== 'BDT') {
    return res.status(400).json({ error: 'bKash and Nagad payments must be placed in BDT (৳).' });
  }
  if (paymentMethod === 'bkash' && !String(s.bkashNumber || '').trim()) {
    return res.status(400).json({ error: 'bKash payment is not configured at this time.' });
  }
  if (paymentMethod === 'nagad' && !String(s.nagadNumber || '').trim()) {
    return res.status(400).json({ error: 'Nagad payment is not configured at this time.' });
  }

  let fx = null;
  if (currency === 'BDT' && selectedOpt.priceBDT == null) {
    fx = await getUsdToBdtRate();
  }
  const priceInfo = subUtils.computePrice({
    option: selectedOpt,
    sub: product,
    currency,
    fxRate: fx && fx.ok ? fx.rate : null
  });
  if (!priceInfo.ok || !(priceInfo.amount > 0)) {
    return res.status(400).json({ error: 'Reliable pricing for the selected currency/duration is unavailable. Please switch to USD ($) checkout.' });
  }

  const orderId = store.id();
  const orderNumber = 'GIS-SUB-' + Date.now().toString().slice(-6) + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
  const order = {
    id: orderId,
    orderNumber,
    createdAt: new Date().toISOString(),
    customerName,
    email,
    whatsapp,
    productId: product.id,
    productName: product.name,
    duration: selectedOpt.label,
    currency: priceInfo.currency,
    unitPriceUSD: priceInfo.unitPriceUSD,
    finalAmount: priceInfo.amount,
    formattedAmount: priceInfo.formatted,
    fxRateUsed: priceInfo.fxApplied ? priceInfo.fxRate : null,
    fxSource: priceInfo.fxApplied && fx ? fx.source : null,
    paymentMethod,
    paymentReference,
    paymentStatus: (paymentMethod === 'bkash' || paymentMethod === 'nagad') && paymentReference ? 'awaiting_verification' : 'pending',
    orderStatus: 'pending',
    termsAccepted: true,
    notes: ''
  };

  if (paymentMethod === 'stripe' && process.env.STRIPE_SECRET_KEY) {
    try {
      const origin = (s.siteUrl || process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      const params = new URLSearchParams();
      params.set('mode', 'payment');
      params.set('customer_email', email);
      params.set('line_items[0][price_data][currency]', 'usd');
      params.set('line_items[0][price_data][product_data][name]', `${product.name} (${selectedOpt.label})`);
      params.set('line_items[0][price_data][product_data][description]', `Authorized subscription activation · Order ${orderNumber}`);
      params.set('line_items[0][price_data][unit_amount]', String(Math.round(priceInfo.amount * 100)));
      params.set('line_items[0][quantity]', '1');
      params.set('metadata[orderId]', orderId);
      params.set('metadata[orderNumber]', orderNumber);
      params.set('success_url', `${origin}/premium-services?order=${encodeURIComponent(orderNumber)}&session_id={CHECKOUT_SESSION_ID}`);
      params.set('cancel_url', `${origin}/premium-services?cancelled=${encodeURIComponent(orderNumber)}`);

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString(),
        signal: AbortSignal.timeout(8000)
      });
      const session = await stripeRes.json();
      if (!stripeRes.ok || !session.url) {
        return res.status(502).json({ error: (session && session.error && session.error.message) || 'Could not initialize Stripe checkout session.' });
      }
      order.stripeSessionId = session.id;
      const list = db().subscriptionOrders || (db().subscriptionOrders = []);
      list.unshift(order);
      db().subscriptionOrders = list.slice(0, 3000);
      await store.save();
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      return res.json({ ok: true, order, checkoutUrl: session.url });
    } catch (stripeErr) {
      console.error('[Stripe Checkout Error]', stripeErr);
      return res.status(502).json({ error: 'Stripe gateway connection failed. Please try again shortly.' });
    }
  }

  const list = db().subscriptionOrders || (db().subscriptionOrders = []);
  list.unshift(order);
  db().subscriptionOrders = list.slice(0, 3000);
  await store.save();
  try {
    await Promise.race([
      notifyNewLead({
        type: 'Subscription Order',
        name: customerName,
        phone: whatsapp,
        email,
        service: `${product.name} (${selectedOpt.label})`,
        message: `Order: ${orderNumber} | Total: ${priceInfo.formatted} (${priceInfo.currency}) | Method: ${paymentMethod.toUpperCase()}${paymentReference ? ' | Ref: ' + paymentReference : ''}`
      }),
      new Promise((r) => setTimeout(r, 2500))
    ]);
  } catch (e) {}
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({
    ok: true,
    order,
    stripePendingConfig: paymentMethod === 'stripe' && !process.env.STRIPE_SECRET_KEY
  });
});

app.get('/api/subscriptions/verify-stripe', async (req, res) => {
  const orderNumber = String(req.query.order || '').trim();
  const sessionId = String(req.query.session_id || '').trim();
  if (!orderNumber) return res.status(400).json({ error: 'Missing order reference' });
  await store.sync();
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const orders = db().subscriptionOrders || [];
  const ord = orders.find((x) => x.orderNumber === orderNumber);
  if (!ord) return res.status(404).json({ error: 'Order not found' });

  if (sessionId && process.env.STRIPE_SECRET_KEY && ord.stripeSessionId === sessionId) {
    try {
      const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
        headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
        signal: AbortSignal.timeout(6000)
      });
      const sess = await r.json();
      if (r.ok && sess && sess.payment_status === 'paid' && ord.paymentStatus !== 'paid') {
        ord.paymentStatus = 'paid';
        ord.paymentReference = sess.payment_intent || sess.id;
        ord.updatedAt = new Date().toISOString();
        await store.save();
      }
    } catch (e) {}
  }
  res.json({ ok: true, order: ord });
});

/* ---------------- static + public pages ---------------- */
app.use('/admin', express.static(path.join(__dirname, 'public', 'admin'), {
  index: 'index.html',
  maxAge: 0,
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  }
}));
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: 0,
  index: false,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.css') || filePath.endsWith('.js') || filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

app.get('/favicon.ico', (req, res) => {
  const s = db().settings || {};
  if (s.favicon) return res.redirect(s.favicon);
  res.type('image/svg+xml').send(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${s.primaryColor || '#2563eb'}"/><text x="32" y="44" font-size="34" font-family="Arial" font-weight="700" text-anchor="middle" fill="#fff">${String(s.siteName || 'G').slice(0, 1).toUpperCase()}</text></svg>`);
});

const page = (fn) => async (req, res, next) => {
  try {
    await store.sync();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const out = fn(db(), req);
    res.status(out.status || 200).send(out.html);
  } catch (e) { next(e); }
};
app.get('/', page(R.home));
app.get('/services', page(R.servicesPage));
app.get('/team', page(R.teamPage));
app.get('/team-members', (req, res) => res.redirect('/team'));
app.get('/google-ads-recovery', page(R.googleAdsRecoveryPage));
app.get('/google-ads-account-recovery', (req, res) => res.redirect(301, '/google-ads-recovery'));
app.get('/services/google-ads-account-recovery', (req, res) => res.redirect(301, '/google-ads-recovery'));
app.get('/services/google-ads-recovery', (req, res) => res.redirect(301, '/google-ads-recovery'));
app.get('/video-boost', (req, res) => { req.params.slug = 'video-boost'; page(R.serviceDetail)(req, res); });
app.get('/celebrity-model-ad', (req, res) => res.redirect(301, '/services'));
app.get('/services/celebrity-model-ad', (req, res) => res.redirect(301, '/services'));
app.get('/premium-services', page(R.premiumServicesPage));
app.get('/celebrities', (req, res) => res.redirect(301, '/services'));
app.get('/services/:slug', page(R.serviceDetail));
app.get('/portfolio', page(R.portfolioPage));
app.get('/portfolio/:cat', page(R.portfolioPage));
app.get('/case-studies', page(R.caseStudiesPage));
app.get('/clients', page(R.clientsPage));
app.get('/pricing', (req, res) => res.redirect(301, '/contact'));
app.get('/about', page(R.aboutPage));
app.get('/career', page(R.careerPage));
app.get('/blog', page(R.blogPage));
app.get('/blog/:slug', page(R.postPage));
app.get('/media/:type', page(R.mediaPage));
app.get('/contact', page(R.contactPage));
app.get('/terms', page(R.termsPage));
app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${(db().settings.siteUrl || process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '')}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(R.sitemap(db(), (db().settings.siteUrl || process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, ''))));
app.use((req, res) => { const out = R.notFound(db()); res.status(404).send(out.html); });

app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Server error' }); });

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  Growth IT Solution is running`);
    console.log(`  Website : http://localhost:${PORT}`);
    console.log(`  Admin   : http://localhost:${PORT}/admin\n`);
  });
}

module.exports = app;
