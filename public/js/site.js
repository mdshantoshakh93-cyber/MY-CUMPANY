(function () {
  var d = document;
  d.documentElement.classList.add('js');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* sticky header shadow + back-to-top */
  var header = $('.site-header'), up = $('[data-top]');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 10);
    if (up) up.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (up) up.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* mobile menu + dropdowns on touch */
  var burger = $('.burger'), nav = $('#nav');
  function closeNav() {
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
      $$('.has-dd.open').forEach(function (x) {
        x.classList.remove('open');
        var trigger = $('a', x);
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
      d.body.style.overflow = '';
    }
  }
  if (burger) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      d.body.style.overflow = open ? 'hidden' : '';
    });
  }
  $$('.has-dd > a').forEach(function (a) {
    a.setAttribute('aria-expanded', 'false');
    a.addEventListener('click', function (e) {
      if (window.matchMedia('(max-width:1240px)').matches) {
        var li = a.parentNode;
        e.preventDefault();
        var willOpen = !li.classList.contains('open');
        $$('.has-dd.open').forEach(function (x) {
          if (x !== li) {
            x.classList.remove('open');
            var t = $('a', x);
            if (t) t.setAttribute('aria-expanded', 'false');
          }
        });
        li.classList.toggle('open', willOpen);
        a.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      }
    });
  });
  if (nav) {
    nav.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link && (!link.parentNode.classList.contains('has-dd') || link.closest('.dd'))) {
        closeNav();
      }
    });
  }

  /* scroll reveal */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }

  /* count-up numbers */
  function count(el) {
    var to = +el.getAttribute('data-to') || 0;
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
      el.textContent = to.toLocaleString();
      return;
    }
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('.count');
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(count);
  }

  /* modals */
  var lastActiveElement = null;
  function openModal(id) {
    var m = $('#modal-' + id); if (!m) return;
    lastActiveElement = d.activeElement;
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); d.body.style.overflow = 'hidden';
    var f = $('input[name=name]', m) || $('input, select, textarea, button', m);
    if (f) setTimeout(function () { f.focus(); }, 150);
    return m;
  }
  function closeModals() {
    $$('.modal.open').forEach(function (m) {
      m.querySelectorAll('video').forEach(function (vid) {
        try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (err) {}
      });
      m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
      if (m.classList.contains('dyn')) setTimeout(function () { m.remove(); }, 300);
    });
    d.body.style.overflow = '';
    if (lastActiveElement && typeof lastActiveElement.focus === 'function') {
      try { lastActiveElement.focus(); } catch (err) {}
    }
  }
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-modal]');
    if (t) {
      e.preventDefault();
      closeNav();
      var m = openModal(t.getAttribute('data-modal'));
      if (m) {
        var svc = t.getAttribute('data-service'), note = t.getAttribute('data-note');
        if (svc) { var s = $('select[name=service]', m); if (s) s.value = svc; }
        if (note) { var ta = $('textarea', m); if (ta && !ta.value) ta.value = note; }
        var msg = $('.form-msg', m); if (msg) { msg.textContent = ''; msg.className = 'form-msg'; }
      }
      return;
    }
    if (e.target.closest('[data-close]') || e.target.classList.contains('modal')) { closeModals(); return; }

    /* video popup */
    var v = e.target.closest('[data-video]');
    if (v) {
      var id = (v.getAttribute('data-video') || '').trim();
      var vtype = v.getAttribute('data-video-type') || '';
      if (!id) return;
      lastActiveElement = d.activeElement;
      var m2 = d.createElement('div');
      m2.className = 'modal dyn';
      m2.setAttribute('role', 'dialog');
      m2.setAttribute('aria-modal', 'true');
      m2.setAttribute('aria-label', 'Video player');
      var box = d.createElement('div');
      box.className = 'modal-box video';
      var closeBtn = d.createElement('button');
      closeBtn.className = 'modal-x';
      closeBtn.type = 'button';
      closeBtn.setAttribute('data-close', '');
      closeBtn.setAttribute('aria-label', 'Close video');
      closeBtn.textContent = '×';
      box.appendChild(closeBtn);
      var isFile = vtype === 'file' || !/^[A-Za-z0-9_-]{11}$/.test(id);
      var videoEl = null;
      if (isFile) {
        videoEl = d.createElement('video');
        videoEl.src = id;
        videoEl.controls = true;
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        videoEl.setAttribute('playsinline', '');
        videoEl.setAttribute('controlsList', 'nodownload');
        videoEl.preload = 'auto';
        videoEl.addEventListener('error', function () {
          if (box.querySelector('.video-err')) return;
          var err = d.createElement('div');
          err.className = 'video-err';
          err.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:#f8fafc;background:rgba(5,8,25,.92);font-size:.95rem;';
          err.innerHTML = '<div><p style="margin:0 0 10px;color:#fca5a5;font-weight:700;">Video could not be loaded cleanly in this browser.</p><a class="btn btn-primary" href="' + encodeURI(id) + '" target="_blank" rel="noopener">Open / Download Video ↗</a></div>';
          box.appendChild(err);
        });
        box.appendChild(videoEl);
      } else {
        var iframe = d.createElement('iframe');
        iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&vq=hd1080';
        iframe.allow = 'autoplay; encrypted-media; fullscreen';
        iframe.allowFullscreen = true;
        iframe.title = 'Video';
        box.appendChild(iframe);
      }
      m2.appendChild(box);
      d.body.appendChild(m2);
      d.body.style.overflow = 'hidden';
      requestAnimationFrame(function () {
        m2.classList.add('open');
        if (videoEl) {
          var p = videoEl.play();
          if (p && typeof p.catch === 'function') {
            p.catch(function () {
              videoEl.muted = true;
              videoEl.play().catch(function () {});
            });
          }
        }
      });
      return;
    }

    /* lightbox */
    var lb = e.target.closest('[data-lightbox]');
    if (lb) {
      e.preventDefault();
      var src = lb.getAttribute('href'); if (!src) return;
      lastActiveElement = d.activeElement;
      var m3 = d.createElement('div');
      m3.className = 'modal dyn lightbox';
      m3.setAttribute('role', 'dialog');
      m3.setAttribute('aria-modal', 'true');
      m3.setAttribute('aria-label', 'Image preview');
      m3.innerHTML = '<div class="modal-box" style="background:transparent;padding:0;width:auto"><button class="modal-x" type="button" data-close aria-label="Close image preview">×</button><img alt=""></div>';
      $('img', m3).src = src;
      d.body.appendChild(m3); requestAnimationFrame(function () { m3.classList.add('open'); }); d.body.style.overflow = 'hidden';
    }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModals(); });

  /* lead forms */
  $$('.lead-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('.form-msg', f), btn = $('button[type=submit]', f);
      var data = { type: f.getAttribute('data-type') };
      new FormData(f).forEach(function (v, k) { data[k] = v; });
      if (!data.name || (!data.phone && !data.email)) {
        msg.className = 'form-msg err';
        msg.textContent = 'Please enter your name and a phone number or email.';
        return;
      }
      btn.disabled = true; var old = btn.textContent; btn.textContent = 'Sending...';
      fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok) {
            msg.className = 'form-msg ok';
            msg.textContent = data.type === 'review'
              ? 'Thank you! Your verified review has been submitted for approval.'
              : 'Thank you! We received your request and will contact you within 24 hours. ';
            if (data.type !== 'review') {
              var waBtn = d.querySelector('.float-btns a.wa');
              if (waBtn && waBtn.href) {
                var baseWa = waBtn.href.split('?')[0];
                var waText = 'Hello Growth IT Solution! New ' + (data.type || 'project') + ' request:\n'
                  + 'Name: ' + (data.name || '') + '\n'
                  + (data.phone ? 'Phone: ' + data.phone + '\n' : '')
                  + (data.email ? 'Email: ' + data.email + '\n' : '')
                  + (data.country ? 'Country: ' + data.country + '\n' : '')
                  + (data.currency ? 'Currency: ' + data.currency + '\n' : '')
                  + (data.service ? 'Service: ' + data.service + '\n' : '')
                  + (data.message ? 'Details: ' + data.message : '');
                var link = d.createElement('a');
                link.href = baseWa + '?text=' + encodeURIComponent(waText);
                link.target = '_blank';
                link.rel = 'noopener';
                link.textContent = 'Chat on WhatsApp Now →';
                link.style.cssText = 'display:inline-block;margin-top:8px;padding:7px 14px;border-radius:99px;background:#16a34a;color:#fff;font-weight:700;font-size:.84rem;text-decoration:none;';
                msg.appendChild(d.createElement('br'));
                msg.appendChild(link);
              }
            }
            f.reset();
          }
          else { msg.className = 'form-msg err'; msg.textContent = res.j.error || 'Something went wrong. Please try again.'; }
        })
        .catch(function () { msg.className = 'form-msg err'; msg.textContent = 'Network error. Please call us or try again.'; })
        .then(function () { btn.disabled = false; btn.textContent = old; });
    });
  });

  /* currency toggle */
  var saved = null; try { saved = localStorage.getItem('cur'); } catch (e) {}
  function setCur(c) {
    $$('[data-usd]').forEach(function (el) { el.textContent = c === 'BDT' ? el.getAttribute('data-bdt') : el.getAttribute('data-usd'); });
    $$('[data-cur]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cur') === c); });
    try { localStorage.setItem('cur', c); } catch (e) {}
  }
  if ($$('[data-cur]').length) {
    if (saved === 'USD' || saved === 'BDT') setCur(saved);
    $$('[data-cur]').forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-cur')); }); });
  }

  /* portfolio filter */
  $$('.filters [data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filters [data-filter]').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = (b.getAttribute('data-filter') || '*').toLowerCase();
      $$('#pf .project').forEach(function (c) {
        var cat = (c.getAttribute('data-cat') || '').toLowerCase();
        var hide = f !== '*' && cat !== f;
        c.classList.toggle('hide', hide);
        if (!hide) c.classList.add('in');
      });
      if (window.history && window.history.replaceState) {
        var nextUrl = f === '*' ? '/portfolio' : '/portfolio?cat=' + encodeURIComponent(b.getAttribute('data-filter'));
        window.history.replaceState(null, '', nextUrl);
      }
    });
  });

  /* interactive 3d rotating capability constellation (home page) */
  var stage = $('[data-constellation]');
  if (stage) {
    var nodes = $$('.constellation-node', stage);
    var toggleBtn = $('[data-constellation-toggle]');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isPaused = reducedMotion;
    var isHoveringNode = false;
    var isDragging = false;
    var dragDistance = 0;
    var lastX = 0, lastY = 0;
    var rotY = 0.35, rotX = 0.18;
    var velY = 0, velX = 0;

    // Distribute points evenly on a unit sphere via Fibonacci lattice
    var countN = nodes.length;
    var golden = Math.PI * (3 - Math.sqrt(5));
    var pts = nodes.map(function (el, i) {
      var y = 1 - (i / (countN - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = golden * i;
      return {
        el: el,
        x: Math.cos(theta) * r,
        y: y * 0.88,
        z: Math.sin(theta) * r
      };
    });

    function updateToggleUi() {
      stage.classList.toggle('is-paused', isPaused);
      if (toggleBtn) {
        toggleBtn.textContent = isPaused ? 'Play Orbit' : 'Pause Orbit';
        toggleBtn.setAttribute('aria-label', isPaused ? 'Play rotating constellation' : 'Pause rotating constellation');
      }
    }
    updateToggleUi();

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        isPaused = !isPaused;
        updateToggleUi();
      });
    }

    nodes.forEach(function (node) {
      node.addEventListener('mouseenter', function () { isHoveringNode = true; });
      node.addEventListener('mouseleave', function () { isHoveringNode = false; });
      node.addEventListener('click', function (e) {
        if (dragDistance > 6) e.preventDefault();
      });
    });

    var capturedId = null;
    stage.addEventListener('pointerdown', function (e) {
      if ((e.button && e.button !== 0) || e.target.closest('button')) return;
      isDragging = true;
      dragDistance = 0;
      capturedId = null;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
    });

    stage.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX;
      lastY = e.clientY;
      if (dragDistance > 6 && !capturedId) {
        stage.classList.add('dragging');
        if (stage.setPointerCapture) {
          try { stage.setPointerCapture(e.pointerId); capturedId = e.pointerId; } catch (err) {}
        }
      }
      velY = dx * 0.0055;
      velX = -dy * 0.0045;
      rotY += velY;
      rotX += velX;
    });

    function stopDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      stage.classList.remove('dragging');
      if (capturedId !== null && stage.releasePointerCapture) {
        try { stage.releasePointerCapture(capturedId); } catch (err) {}
      }
      capturedId = null;
      setTimeout(function () { dragDistance = 0; }, 40);
    }
    stage.addEventListener('pointerup', stopDrag);
    stage.addEventListener('pointercancel', stopDrag);

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { rotY += 0.22; e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { rotY -= 0.22; e.preventDefault(); }
      else if (e.key === 'ArrowUp') { rotX -= 0.18; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { rotX += 0.18; e.preventDefault(); }
      renderConstellation();
    });

    function renderConstellation() {
      var w = stage.clientWidth || 760;
      var h = stage.clientHeight || 520;
      var rx = Math.min(w * 0.36, 310);
      var ry = Math.min(h * 0.34, 195);
      var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      var cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var x1 = p.x * cosY - p.z * sinY;
        var z1 = p.z * cosY + p.x * sinY;
        var y2 = p.y * cosX - z1 * sinX;
        var z2 = z1 * cosX + p.y * sinX;

        // Perspective depth factor in [0, 1] from back (-1) to front (+1)
        var depth = (z2 + 1) * 0.5;
        var scale = 0.64 + depth * 0.46;
        var opacity = 0.24 + Math.pow(depth, 1.35) * 0.76;
        var px = x1 * rx;
        var py = y2 * ry;
        var zIdx = Math.round(depth * 100) + 10;

        p.el.style.zIndex = zIdx;
        p.el.style.opacity = opacity.toFixed(3);
        p.el.style.transform = 'translate3d(calc(-50% + ' + px.toFixed(1) + 'px), calc(-50% + ' + py.toFixed(1) + 'px), 0) scale(' + scale.toFixed(3) + ')';
      }
    }

    var lastTick = 0;
    function tick(now) {
      if (!lastTick) lastTick = now;
      var dt = Math.min((now - lastTick) / 16.67, 2.5);
      lastTick = now;

      if (!isDragging) {
        if (Math.abs(velY) > 0.0002 || Math.abs(velX) > 0.0002) {
          rotY += velY * dt;
          rotX += velX * dt;
          velY *= 0.94;
          velX *= 0.94;
        }
        if (!isPaused && !isHoveringNode) {
          rotY += 0.0042 * dt;
          rotX = Math.sin(now * 0.00045) * 0.16 + 0.12;
        }
      }
      renderConstellation();
      requestAnimationFrame(tick);
    }

    renderConstellation();
    requestAnimationFrame(tick);
  }

  /* verified client reviews chain pause toggle */
  var revMarquee = $('[data-reviews-marquee]');
  var revToggle = $('[data-reviews-toggle]');
  if (revMarquee && revToggle) {
    var revPaused = false;
    revToggle.addEventListener('click', function () {
      revPaused = !revPaused;
      revMarquee.classList.toggle('is-paused', revPaused);
      revToggle.textContent = revPaused ? 'Play Chain' : 'Pause Chain';
      revToggle.setAttribute('aria-label', revPaused ? 'Play scrolling client reviews' : 'Pause scrolling client reviews');
    });
  }
})();
