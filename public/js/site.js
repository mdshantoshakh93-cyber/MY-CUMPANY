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
    a.addEventListener('click', function (e) {
      if (window.matchMedia('(max-width:1280px)').matches) {
        var li = a.parentNode;
        if (!li.classList.contains('open')) {
          e.preventDefault();
          $$('.has-dd.open').forEach(function (x) { if (x !== li) x.classList.remove('open'); });
          li.classList.add('open');
        } else {
          e.preventDefault();
          li.classList.remove('open');
        }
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
      var id = v.getAttribute('data-video');
      lastActiveElement = d.activeElement;
      var m2 = d.createElement('div');
      m2.className = 'modal dyn';
      m2.setAttribute('role', 'dialog');
      m2.setAttribute('aria-modal', 'true');
      m2.setAttribute('aria-label', 'Video player');
      m2.innerHTML = '<div class="modal-box video"><button class="modal-x" type="button" data-close aria-label="Close video">×</button><iframe src="https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Video"></iframe></div>';
      d.body.appendChild(m2); requestAnimationFrame(function () { m2.classList.add('open'); }); d.body.style.overflow = 'hidden';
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
          if (res.ok) { msg.className = 'form-msg ok'; msg.textContent = 'Thank you! We received your request and will contact you within 24 hours.'; f.reset(); }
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
      var f = b.getAttribute('data-filter');
      $$('#pf .project').forEach(function (c) { c.classList.toggle('hide', f !== '*' && c.getAttribute('data-cat') !== f); });
    });
  });

  /* subtle 3D tilt on cards (desktop only) */
  if (window.matchMedia('(hover:hover) and (min-width:1141px)').matches && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
    $$('.service,.feat,.project').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'translateY(-6px) perspective(800px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 5) + 'deg)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });

    /* interactive 3D tilt on executive team cards */
    $$('.team-card-3d').forEach(function (c) {
      c.addEventListener('mouseenter', function () {
        c.style.animationPlayState = 'paused';
      });
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'translateY(-12px) perspective(1000px) rotateX(' + (-y * 10) + 'deg) rotateY(' + (x * 12) + 'deg) translateZ(22px)';
      });
      c.addEventListener('mouseleave', function () {
        c.style.animationPlayState = 'running';
        c.style.transform = '';
      });
    });
  }
})();
