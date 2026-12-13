(function () {
  var app = document.getElementById('app');
  var S = window.SCHEMA;
  var state = { all: null, view: 'dashboard', me: null, menuOpen: false };

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function toast(msg, err) {
    var t = document.getElementById('toast'); t.textContent = msg; t.className = 'show' + (err ? ' err' : '');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = ''; }, 2600);
  }
  function api(method, url, body) {
    return fetch(url, { method: method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 401 && url.indexOf('/login') < 0) { state.me = null; renderLogin(); throw new Error('Please log in'); }
          if (!r.ok) throw new Error(j.error || 'Error');
          return j;
        });
      });
  }
  function load() { return api('GET', '/api/admin/all').then(function (a) { state.all = a; }); }

  /* ---------- login ---------- */
  function renderLogin(msg) {
    app.innerHTML = '<div class="login"><form id="lf"><h1>Admin Login</h1><p>Growth IT Solution control panel</p>' +
      '<label>Username<input type="text" name="username" autocomplete="username" required></label>' +
      '<label>Password<input type="password" name="password" autocomplete="current-password" required></label>' +
      '<div id="lm" style="color:#b91c1c;font-weight:600;min-height:1.2em">' + esc(msg || '') + '</div>' +
      '<button class="btn" type="submit">Log in</button></form></div>';
    document.getElementById('lf').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target;
      api('POST', '/api/admin/login', { username: f.username.value, password: f.password.value })
        .then(boot).catch(function (er) { document.getElementById('lm').textContent = er.message; });
    };
  }

  /* ---------- shell ---------- */
  function newLeads() { return (state.all.leads || []).filter(function (l) { return l.status === 'new'; }).length; }
  function newOrders() { return (state.all.subscriptionOrders || []).filter(function (o) { return o.orderStatus === 'pending' || o.paymentStatus === 'awaiting_verification'; }).length; }
  function sidebar() {
    var h = '<div class="brand"><i>G</i>Growth IT Admin</div>';
    window.MENU.forEach(function (m) {
      if (m[0] === '_') { h += '<h6>' + esc(m[1]) + '</h6>'; return; }
      var key = m[0], label = m[1] || (S[key] && S[key].label), icon = m[2] || (S[key] && S[key].icon) || '•';
      h += '<a data-go="' + key + '" class="' + (state.view === key ? 'on' : '') + '"><b>' + icon + '</b>' + esc(label) +
        (key === 'leads' && newLeads() ? '<span class="badge">' + newLeads() + '</span>' : '') +
        (key === 'orders' && newOrders() ? '<span class="badge">' + newOrders() + '</span>' : '') + '</a>';
    });
    h += '<h6>Website</h6><a href="/" target="_blank"><b>↗</b>View website</a><a data-go="logout"><b>⎋</b>Log out</a>';
    return h;
  }
  function shell(title, acts, content) {
    app.innerHTML = '<div class="layout"><aside class="side' + (state.menuOpen ? ' open' : '') + '">' + sidebar() + '</aside><main class="main">' +
      '<div class="top"><div style="display:flex;gap:10px;align-items:center"><button class="btn sec menu-btn" type="button" data-menu>☰</button><h2>' + esc(title) + '</h2></div><div class="acts">' + (acts || '') + '</div></div>' +
      (state.me && state.me.mustChange ? '<div class="banner">Security: you are still using the default password. Go to <span data-go="account" style="text-decoration:underline;cursor:pointer;font-weight:800">"Password & Login"</span> and change it now.</div>' : '') +
      (state.me && state.me.persistence === 'ephemeral' ? '<div class="banner" style="background:#fef3c7;border-color:#f59e0b;color:#78350f"><strong>Vercel Notice (Temporary Storage):</strong> Changes &amp; message requests stay in temporary memory unless you connect <b>Upstash Redis</b> (Vercel Storage tab) or add <b>GITHUB_TOKEN</b> in Vercel Environment Variables &amp; Redeploy.</div>' : '') +
      content + '</main></div>';
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) {
      var v = g.getAttribute('data-go'); state.menuOpen = false;
      if (v === 'logout') { api('POST', '/api/admin/logout').then(function () { state.me = null; renderLogin(); }); return; }
      state.view = v;
      if (v === 'leads' || v === 'orders' || v === 'dashboard') {
        load().then(function () { render(); window.scrollTo(0, 0); }).catch(function () { render(); });
        return;
      }
      render(); window.scrollTo(0, 0); return;
    }
    if (e.target.closest('[data-menu]')) { state.menuOpen = !state.menuOpen; document.querySelector('.side').classList.toggle('open', state.menuOpen); }
  });

  function render() {
    if (!state.all) return;
    var v = state.view;
    if (v === 'dashboard') return dashboard();
    if (v === 'leads') return leads();
    if (v === 'orders') return orders();
    if (v === 'account') return account();
    var sc = S[v]; if (!sc) return dashboard();
    return sc.singleton ? singleton(v) : collection(v);
  }

  /* ---------- dashboard ---------- */
  function dashboard() {
    var keys = ['subscriptions', 'services', 'portfolio', 'posts', 'pricing', 'clients', 'faqs'];
    var ordersList = state.all.subscriptionOrders || [];
    var cards = '<div class="stat" data-go="leads"><strong>' + state.all.leads.length + '</strong><span>Total leads (' + newLeads() + ' new)</span></div>' +
      '<div class="stat" data-go="orders"><strong>' + ordersList.length + '</strong><span>Subscription orders (' + newOrders() + ' pending)</span></div>' +
      keys.map(function (k) { return '<div class="stat" data-go="' + k + '"><strong>' + (state.all[k] || []).length + '</strong><span>' + esc(S[k].label) + '</span></div>'; }).join('');
    var recent = state.all.leads.slice(0, 5).map(leadHtml).join('') || '<div class="empty">No leads yet. When someone fills a form on your website it appears here.</div>';
    shell('Dashboard', '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><a class="btn" href="/api/admin/download-code" download>⬇ Download All Code (.zip)</a><a class="btn sec" href="/api/admin/backup" download>⬇ Backup Database</a><a class="btn sec" href="/" target="_blank">View website ↗</a></div>',
      '<div class="grid cards" style="margin-bottom:24px">' + cards + '</div><h3>Recent leads</h3>' + recent);
    bindLeads();
  }

  /* ---------- fields ---------- */
  function fieldHtml(f, val) {
    var v = val == null ? (f.default != null ? f.default : '') : val;
    var full = (f.type === 'textarea' || f.type === 'lines' || f.type === 'image' || f.type === 'file' || f.type === 'video') ? ' full' : '';
    var hint = f.hint ? '<span class="hint">' + esc(f.hint) + '</span>' : '';
    if (f.type === 'checkbox') return '<label class="check' + full + '"><input type="checkbox" name="' + f.name + '"' + (v === true || v === 'true' ? ' checked' : '') + '>' + esc(f.label) + '</label>';
    var inner;
    if (f.type === 'textarea' || f.type === 'lines') inner = '<textarea name="' + f.name + '" rows="' + (f.rows || (f.type === 'lines' ? 5 : 3)) + '">' + esc(v) + '</textarea>';
    else if (f.type === 'select') inner = '<select name="' + f.name + '">' + f.options.map(function (o) { var val2 = Array.isArray(o) ? o[0] : o, lb = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(val2) + '"' + (String(v) === String(val2) ? ' selected' : '') + '>' + esc(lb) + '</option>'; }).join('') + '</select>';
    else if (f.type === 'number') inner = '<input type="number" name="' + f.name + '" value="' + esc(v) + '" step="any">';
    else if (f.type === 'date') inner = '<input type="date" name="' + f.name + '" value="' + esc(v) + '">';
    else if (f.type === 'color') inner = '<div class="colorf"><input type="color" value="' + esc(v || '#2563eb') + '" data-colorpick><input type="text" name="' + f.name + '" value="' + esc(v) + '"></div>';
    else if (f.type === 'image' || f.type === 'file' || f.type === 'video') {
      var acceptAttr = f.type === 'image'
        ? 'image/jpeg,image/png,image/webp,image/gif'
        : (f.type === 'video'
          ? 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov'
          : 'application/pdf,image/jpeg,image/png,image/webp,image/gif');
      var btnLbl = f.type === 'video' ? 'Upload HD Video' : 'Upload';
      var phTxt = f.type === 'video' ? 'Upload HD MP4/WebM/MOV video or paste link' : 'Upload a file or paste a link';
      var isDirectVid = f.type === 'video' && v && (/^\/uploads\/|^data:video\/|\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(v));
      inner = '<div class="imgf"><div class="row"><input type="text" name="' + f.name + '" value="' + esc(v) + '" placeholder="' + phTxt + '"><label class="btn sec sm" style="margin:0;cursor:pointer">' + btnLbl + '<input type="file" hidden data-upload="' + f.type + '" accept="' + acceptAttr + '"></label><button type="button" class="btn danger sm" data-clear>✕</button></div>' +
        (f.type === 'image' && v ? '<img src="' + esc(v) + '" alt="">' : '') +
        (isDirectVid ? '<video src="' + esc(v) + '" controls preload="metadata" style="max-width:260px;max-height:150px;border-radius:10px;margin-top:8px;background:#000"></video>' : '') + '</div>';
    } else inner = '<input type="text" name="' + f.name + '" value="' + esc(v) + '">';
    return '<label class="' + full.trim() + '">' + esc(f.label) + hint + inner + '</label>';
  }
  function formHtml(fields, data) { return '<div class="form">' + fields.map(function (f) { return fieldHtml(f, data ? data[f.name] : undefined); }).join('') + '</div>'; }
  function readForm(root, fields) {
    var o = {};
    fields.forEach(function (f) {
      var el = root.querySelector('[name="' + f.name + '"]'); if (!el) return;
      if (f.type === 'checkbox') o[f.name] = el.checked;
      else if (f.type === 'number') o[f.name] = el.value === '' ? 0 : Number(el.value);
      else o[f.name] = el.value;
    });
    return o;
  }
  function bindFields(root) {
    root.querySelectorAll('[data-upload]').forEach(function (inp) {
      inp.onchange = function () {
        var file = inp.files[0]; if (!file) return;
        var fd = new FormData(); fd.append('file', file);
        var upType = inp.getAttribute('data-upload');
        toast(upType === 'video' ? 'Uploading HD video...' : 'Uploading...');
        fetch('/api/admin/upload', { method: 'POST', body: fd, credentials: 'same-origin' })
          .then(function (r) {
            return r.text().then(function (txt) {
              var j = {};
              try { j = JSON.parse(txt); } catch (e) {}
              if (!r.ok) throw new Error(j.error || (r.status === 413 ? 'Video exceeds Vercel 4.5MB limit. Upload via localhost:3000/admin & push, or connect Vercel Blob.' : 'Upload failed (' + r.status + ')'));
              return j;
            });
          })
          .then(function (j) {
            var box = inp.closest('.imgf'); box.querySelector('input[type=text]').value = j.url;
            if (upType === 'image') {
              var im = box.querySelector('img');
              if (!im) { im = document.createElement('img'); box.appendChild(im); }
              im.src = j.url;
            } else if (upType === 'video') {
              var vid = box.querySelector('video');
              if (!vid) {
                vid = document.createElement('video');
                vid.controls = true; vid.preload = 'metadata';
                vid.style.cssText = 'max-width:260px;max-height:150px;border-radius:10px;margin-top:8px;background:#000';
                box.appendChild(vid);
              }
              vid.src = j.url;
            }
            toast(upType === 'video' ? 'HD Video uploaded successfully!' : 'Uploaded & optimized');
          }).catch(function (er) { toast(er.message, true); });
      };
    });
    root.querySelectorAll('[data-clear]').forEach(function (b) { b.onclick = function () { var box = b.closest('.imgf'); box.querySelector('input[type=text]').value = ''; var im = box.querySelector('img'); if (im) im.remove(); var vid = box.querySelector('video'); if (vid) vid.remove(); }; });
    root.querySelectorAll('[data-colorpick]').forEach(function (c) { c.oninput = function () { c.nextElementSibling.value = c.value; }; });
  }

  /* ---------- singleton ---------- */
  function singleton(key) {
    var sc = S[key];
    shell(sc.label, '<button class="btn" type="button" id="save">Save changes</button>',
      (sc.help ? '<p class="help">' + esc(sc.help) + '</p>' : '') + '<div class="card" id="fm">' + formHtml(sc.fields, state.all[key]) + '</div>');
    var fm = document.getElementById('fm'); bindFields(fm);
    function savedToast() {
      if (state.me && state.me.persistence === 'ephemeral') {
        toast('Saved to temp server only! Add Upstash Redis or GITHUB_TOKEN in Vercel so Homepage updates.', true);
      } else {
        toast('Saved. Changes are live.');
      }
    }
    document.getElementById('save').onclick = function () {
      this.disabled = true; var b = this;
      api('PUT', '/api/admin/s/' + key, readForm(fm, sc.fields)).then(function (r) { state.all[key] = r; savedToast(); }).catch(function (e) { toast(e.message, true); }).then(function () { b.disabled = false; });
    };
  }

  /* ---------- collections ---------- */
  function collection(key) {
    var sc = S[key];
    var list = state.all[key].slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var rows = list.map(function (it, i) {
      var th = sc.image && it[sc.image] ? '<img class="th" src="' + esc(it[sc.image]) + '" alt="">' : '<div class="th">' + esc(String(it[sc.title] || '?').slice(0, 1).toUpperCase()) + '</div>';
      var isLive = it.published !== false;
      return '<div class="item" data-id="' + it.id + '">' + th + '<div class="t"><b>' + esc(it[sc.title] || '(untitled)') + '</b><span>' + esc(sc.sub ? it[sc.sub] : '') + '</span></div>' +
        '<button type="button" class="pill' + (isLive ? '' : ' off') + '" data-toggle-pub="' + it.id + '" title="Click to ' + (isLive ? 'Hide' : 'Publish') + '">' + (isLive ? '● Live' : '○ Hidden') + '</button>' +
        '<div class="a"><button type="button" class="btn sec sm" data-up="' + i + '" title="Move up">▲</button><button type="button" class="btn sec sm" data-down="' + i + '" title="Move down">▼</button>' +
        '<button type="button" class="btn sec sm" data-edit="' + it.id + '">Edit</button><button type="button" class="btn danger sm" data-del="' + it.id + '">Delete</button></div></div>';
    }).join('') || '<div class="empty">Nothing here yet. Click "Add new".</div>';
    shell(sc.label, '<button class="btn" type="button" id="add">+ Add new</button>', (sc.help ? '<p class="help">' + esc(sc.help) + '</p>' : '') + '<div class="list">' + rows + '</div>');
    document.getElementById('add').onclick = function () { editor(key, null); };
    app.querySelectorAll('[data-edit]').forEach(function (b) { b.onclick = function () { editor(key, b.getAttribute('data-edit')); }; });
    app.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Delete this item permanently?')) return;
        api('DELETE', '/api/admin/c/' + key + '/' + b.getAttribute('data-del')).then(function () { return load(); }).then(function () { render(); toast('Deleted'); }).catch(function (e) { toast(e.message, true); });
      };
    });
    app.querySelectorAll('[data-toggle-pub]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-toggle-pub');
        var it = list.find(function (x) { return x.id === id; });
        if (!it) return;
        var nextState = it.published === false;
        api('PUT', '/api/admin/c/' + key + '/' + id, { published: nextState })
          .then(load).then(render).then(function () {
            toast(nextState ? 'Item is now Live' : 'Item is now Hidden');
          }).catch(function (e) { toast(e.message, true); });
      };
    });
    function move(i, d) {
      var j = i + d; if (j < 0 || j >= list.length) return;
      var t = list[i]; list[i] = list[j]; list[j] = t;
      api('POST', '/api/admin/c/' + key + '/reorder', { ids: list.map(function (x) { return x.id; }) }).then(load).then(render).catch(function (e) { toast(e.message, true); });
    }
    app.querySelectorAll('[data-up]').forEach(function (b) { b.onclick = function () { move(+b.getAttribute('data-up'), -1); }; });
    app.querySelectorAll('[data-down]').forEach(function (b) { b.onclick = function () { move(+b.getAttribute('data-down'), 1); }; });
  }

  function editor(key, id) {
    var sc = S[key];
    var item = id ? state.all[key].find(function (x) { return x.id === id; }) : null;
    var bg = document.createElement('div'); bg.className = 'drawer-bg';
    bg.innerHTML = '<div class="drawer"><h3>' + (item ? 'Edit' : 'Add') + ' · ' + esc(sc.label) + '</h3><div id="ef">' + formHtml(sc.fields, item) + '</div>' +
      '<div class="bar"><button class="btn" type="button" id="es">Save</button><button class="btn sec" type="button" id="ec">Cancel</button></div></div>';
    document.body.appendChild(bg);
    var ef = bg.querySelector('#ef'); bindFields(ef);
    function close() { bg.remove(); }
    bg.onclick = function (e) { if (e.target === bg) close(); };
    bg.querySelector('#ec').onclick = close;
    bg.querySelector('#es').onclick = function () {
      var b = this; b.disabled = true;
      var body = readForm(ef, sc.fields);
      (item ? api('PUT', '/api/admin/c/' + key + '/' + id, body) : api('POST', '/api/admin/c/' + key, body))
        .then(function () { return load(); }).then(function () {
          close(); render();
          if (state.me && state.me.persistence === 'ephemeral') {
            toast('Saved to temp server only! Connect Upstash Redis or GITHUB_TOKEN in Vercel to sync Homepage.', true);
          } else {
            toast('Saved. Changes are live.');
          }
        })
        .catch(function (e) { toast(e.message, true); b.disabled = false; });
    };
  }

  /* ---------- leads ---------- */
  function leadHtml(l) {
    var when = new Date(l.createdAt).toLocaleString();
    return '<div class="lead" data-lid="' + l.id + '"><div class="h"><div><b>' + esc(l.name) + '</b> <span class="pill ' + esc(l.status) + '">' + esc(l.status) + '</span> <span class="pill off">' + esc(l.type) + '</span>' +
      (l.country ? ' <span class="pill off">' + esc(l.country) + '</span>' : '') +
      (l.currency ? ' <span class="pill off">' + esc(l.currency) + '</span>' : '') +
      '</div><span class="hint">' + esc(when) + '</span></div>' +
      '<div class="m">' + (l.phone ? '<a href="tel:' + esc(l.phone) + '">' + esc(l.phone) + '</a>' : '') + (l.email ? '<a href="mailto:' + esc(l.email) + '">' + esc(l.email) + '</a>' : '') + (l.service ? '<span>Service: ' + esc(l.service) + '</span>' : '') + '</div>' +
      (l.message ? '<p>' + esc(l.message) + '</p>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><select data-status style="width:auto"><option value="new"' + (l.status === 'new' ? ' selected' : '') + '>New</option><option value="contacted"' + (l.status === 'contacted' ? ' selected' : '') + '>Contacted</option><option value="closed"' + (l.status === 'closed' ? ' selected' : '') + '>Closed</option></select><button class="btn danger sm" type="button" data-ldel>Delete</button></div></div>';
  }
  function bindLeads() {
    app.querySelectorAll('.lead').forEach(function (el) {
      var id = el.getAttribute('data-lid');
      el.querySelector('[data-status]').onchange = function (e) { api('PATCH', '/api/admin/leads/' + id, { status: e.target.value }).then(load).then(render).catch(function (er) { toast(er.message, true); }); };
      el.querySelector('[data-ldel]').onclick = function () { if (confirm('Delete this lead?')) api('DELETE', '/api/admin/leads/' + id).then(load).then(render).catch(function (er) { toast(er.message, true); }); };
    });
  }
  function leads() {
    var L = state.all.leads;
    shell('Leads / Messages', '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec" type="button" id="refresh-leads">↻ Refresh</button><button class="btn sec" type="button" id="csv">Export CSV</button></div>', L.length ? L.map(leadHtml).join('') : '<div class="empty">No leads yet. Quote, consultation and contact forms from your website appear here.</div>');
    bindLeads();
    document.getElementById('refresh-leads').onclick = function () {
      var b = this; b.disabled = true;
      load().then(function () { render(); toast('Updated messages list'); }).catch(function (e) { toast(e.message, true); }).then(function () { b.disabled = false; });
    };
    document.getElementById('csv').onclick = function () {
      var q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
      var csv = ['Date,Type,Status,Country,Currency,Name,Phone,Email,Service,Message'].concat(L.map(function (l) { return [l.createdAt, l.type, l.status, l.country || '', l.currency || '', l.name, l.phone, l.email, l.service, l.message].map(q).join(','); })).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'leads.csv'; a.click();
    };
  }

  /* ---------- subscription orders ---------- */
  function orderHtml(o) {
    var when = o.createdAt ? new Date(o.createdAt).toLocaleString() : '';
    var waClean = String(o.whatsapp || '').replace(/\D/g, '');
    var payOpts = ['pending', 'awaiting_verification', 'paid', 'failed', 'refunded'];
    var ordOpts = ['pending', 'processing', 'delivered', 'cancelled'];
    return '<div class="lead" data-oid="' + esc(o.id) + '">' +
      '<div class="h"><div><b>' + esc(o.customerName) + '</b> <span class="pill ' + esc(o.paymentStatus) + '">Pay: ' + esc(o.paymentStatus) + '</span> <span class="pill ' + esc(o.orderStatus) + '">Order: ' + esc(o.orderStatus) + '</span> <span class="pill off">' + esc(o.orderNumber || ('#' + o.id)) + '</span></div><span class="hint">' + esc(when) + '</span></div>' +
      '<div class="m">' +
        '<span><b>Product:</b> ' + esc(o.productName) + ' (' + esc(o.duration) + ')</span>' +
        '<span><b>Amount:</b> ' + esc(o.formattedAmount || (o.finalAmount != null ? ('$' + o.finalAmount) : o.amount)) + ' USD</span>' +
        '<span><b>Method:</b> ' + esc(String(o.paymentMethod || '').toUpperCase().replace(/_/g, ' ')) + (o.paymentReference ? ' · Ref: ' + esc(o.paymentReference) : '') + '</span>' +
      '</div>' +
      (o.proofImage ? '<div class="proof-row"><img class="proof-mini" src="' + esc(o.proofImage) + '" alt="Payment proof"><button type="button" class="btn sec sm" data-view-proof="' + esc(o.proofImage) + '">🖼 View Payment Proof</button></div>' : '') +
      '<div class="m" style="margin-top:4px">' +
        (o.email ? '<a href="mailto:' + esc(o.email) + '">✉ ' + esc(o.email) + '</a>' : '') +
        (o.whatsapp ? '<a href="https://wa.me/' + esc(waClean) + '" target="_blank" rel="noopener">💬 ' + esc(o.whatsapp) + '</a>' : '') +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">' +
        '<label style="display:inline-flex;align-items:center;gap:6px;font-size:.82rem;font-weight:700">Payment:<select data-pay-status style="width:auto">' +
          payOpts.map(function (s) { return '<option value="' + s + '"' + (o.paymentStatus === s ? ' selected' : '') + '>' + s.replace(/_/g, ' ') + '</option>'; }).join('') +
        '</select></label>' +
        '<label style="display:inline-flex;align-items:center;gap:6px;font-size:.82rem;font-weight:700">Delivery:<select data-ord-status style="width:auto">' +
          ordOpts.map(function (s) { return '<option value="' + s + '"' + (o.orderStatus === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select></label>' +
        '<button class="btn danger sm" type="button" data-odel>Delete</button>' +
      '</div></div>';
  }
  function bindOrders() {
    app.querySelectorAll('[data-oid]').forEach(function (el) {
      var id = el.getAttribute('data-oid');
      el.querySelector('[data-pay-status]').onchange = function (e) {
        api('PATCH', '/api/admin/orders/' + id, { paymentStatus: e.target.value }).then(load).then(render).then(function () { toast('Payment status updated'); }).catch(function (er) { toast(er.message, true); });
      };
      el.querySelector('[data-ord-status]').onchange = function (e) {
        api('PATCH', '/api/admin/orders/' + id, { orderStatus: e.target.value }).then(load).then(render).then(function () { toast('Delivery status updated'); }).catch(function (er) { toast(er.message, true); });
      };
      el.querySelector('[data-odel]').onclick = function () {
        if (confirm('Delete subscription order #' + id + '?')) api('DELETE', '/api/admin/orders/' + id).then(load).then(render).then(function () { toast('Order deleted'); }).catch(function (er) { toast(er.message, true); });
      };
      var vp = el.querySelector('[data-view-proof]');
      if (vp) {
        vp.onclick = function () {
          var src = vp.getAttribute('data-view-proof');
          var bg = document.createElement('div'); bg.className = 'drawer-bg proof-modal-bg';
          bg.style.cssText = 'justify-content:center;align-items:center;padding:20px';
          bg.innerHTML = '<div style="background:#fff;padding:16px;border-radius:16px;max-width:min(760px,95vw);max-height:90vh;overflow:auto;text-align:center"><img src="' + esc(src) + '" alt="Payment proof" style="max-width:100%;max-height:76vh;border-radius:10px;display:block;margin:0 auto 12px"><button type="button" class="btn sec">Close</button></div>';
          bg.onclick = function (ev) { if (ev.target === bg || ev.target.tagName === 'BUTTON') bg.remove(); };
          document.body.appendChild(bg);
        };
      }
    });
  }
  function orders() {
    var O = state.all.subscriptionOrders || [];
    shell('Subscription Orders', '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec" type="button" id="refresh-orders">↻ Refresh</button><button class="btn sec" type="button" id="orders-csv">Export CSV</button></div>',
      O.length ? O.map(orderHtml).join('') : '<div class="empty">No subscription orders yet. Customer orders from the Homepage and /premium-services checkout will appear here.</div>');
    bindOrders();
    document.getElementById('refresh-orders').onclick = function () {
      var b = this; b.disabled = true;
      load().then(function () { render(); toast('Updated orders list'); }).catch(function (e) { toast(e.message, true); }).then(function () { b.disabled = false; });
    };
    document.getElementById('orders-csv').onclick = function () {
      var q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
      var csv = ['OrderNumber,CreatedAt,CustomerName,Email,WhatsApp,Product,Duration,Amount,Currency,PaymentMethod,PaymentRef,PaymentStatus,OrderStatus'].concat(O.map(function (o) {
        return [o.orderNumber || o.id, o.createdAt, o.customerName, o.email, o.whatsapp, o.productName, o.duration, o.finalAmount != null ? o.finalAmount : o.amount, o.currency, o.paymentMethod, o.paymentReference, o.paymentStatus, o.orderStatus].map(q).join(',');
      })).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'subscription-orders.csv'; a.click();
    };
  }

  /* ---------- account ---------- */
  function account() {
    shell('Password & Login', '', '<div class="card"><div class="form"><label>Username<input type="text" id="au" value="' + esc(state.me.username) + '"></label><span></span>' +
      '<label>Current password<input type="password" id="ac" autocomplete="current-password"></label><label>New password (min 8 characters)<input type="password" id="an" autocomplete="new-password"></label></div>' +
      '<p style="margin-top:16px"><button class="btn" type="button" id="asv">Update</button></p></div>');
    document.getElementById('asv').onclick = function () {
      api('POST', '/api/admin/account', { current: document.getElementById('ac').value, username: document.getElementById('au').value, password: document.getElementById('an').value })
        .then(function () { return api('GET', '/api/admin/me'); }).then(function (m) { state.me = m; toast('Updated'); render(); }).catch(function (e) { toast(e.message, true); });
    };
  }

  /* ---------- boot ---------- */
  function boot() {
    return api('GET', '/api/admin/me').then(function (m) { state.me = m; return load(); }).then(render).catch(function () { renderLogin(); });
  }
  boot();
})();
