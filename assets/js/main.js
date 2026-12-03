/* =========================================================
   HULUL — frontend behaviour (vanilla JS, no dependencies)
   1. Preloader (home page, every visit)
   2. Nav: compact on scroll, hide on scroll down
   3. Mobile menu
   4. Scroll reveal
   5. Forms (front-end only until the backend is wired)
   6. Design-board embedding (design/index.html)
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var embedded = window.parent !== window;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Preloader ---------- */
  var pre = document.querySelector('.preloader');

  function revealPage() { body.classList.add('is-loaded'); }

  if (!pre || embedded) {
    if (pre) pre.remove();
    root.classList.remove('is-loading');
    revealPage();
  } else {
    var started = performance.now();
    var MIN_SPIN = reduced ? 0 : 1100;   // let the ring spin at least this long
    var MAX_WAIT = 5000;                 // never block the page longer than this
    var done = false;

    var finish = function () {
      if (done) return;
      done = true;
      var wait = Math.max(0, MIN_SPIN - (performance.now() - started));
      setTimeout(function () {
        pre.classList.add('is-ready');                       // logo assembles
        setTimeout(function () {
          pre.classList.add('is-exit');                      // curtains lift
          setTimeout(revealPage, reduced ? 0 : 350);
          setTimeout(function () {
            root.classList.remove('is-loading');
            pre.remove();
          }, reduced ? 50 : 1300);
        }, reduced ? 50 : 1650);
      }, wait);
    };

    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    setTimeout(finish, MAX_WAIT);
  }

  /* ---------- 2. Nav ---------- */
  var navWrap = document.querySelector('.nav-wrap');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (!navWrap) return;
    navWrap.classList.toggle('is-scrolled', y > 40);
    var goingDown = y > lastY;
    navWrap.classList.toggle('is-hidden', goingDown && y > 600 && !root.classList.contains('menu-open'));
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Mobile menu ---------- */
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('.mobile-menu');
  function setMenu(open) {
    // Flush the closed-state style first; otherwise Chrome can skip the clip-path transition on first open.
    if (menu) getComputedStyle(menu).clipPath;
    root.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    document.querySelectorAll('.mobile-menu a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- 4. Scroll reveal ---------- */
  var revealSelectors = [
    '.section-head', '.svc', '.case', '.stat', '.step', '.market', '.quote', '.post',
    '.cta', '.subsvc article', '.faq details', '.split > *', '.contact-split', '.footer-grid > *', '.clients .container',
    '.story > *', '.vm-card', '.value', '.svc-row', '.job', '.info-card', '.form-card', '.post-featured', '.perks > *', '.map'
  ].join(',');

  if ('IntersectionObserver' in window && !reduced && !embedded) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    document.querySelectorAll(revealSelectors).forEach(function (el) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--rd', (Math.min(idx, 5) * 0.08) + 's');
      io.observe(el);
    });
  }

  /* ---------- 5. Forms ---------- */
  document.querySelectorAll('form[data-front-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var ok = form.querySelector('.form-ok');
      if (ok) ok.classList.add('show');
      form.reset();
    });
  });

  /* footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- 7. Overlays (lightbox + modals) ---------- */
  var lastFocus = null;
  function openOverlay(el) {
    lastFocus = document.activeElement;
    getComputedStyle(el).opacity;                     // flush so the fade-in runs
    el.classList.add('is-open');
    root.classList.add('has-overlay');
    var f = el.querySelector('.overlay-close');
    if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function closeOverlay(el) {
    el.classList.remove('is-open');
    root.classList.remove('has-overlay');
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('.overlay').forEach(function (ov) {
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('.overlay-close')) closeOverlay(ov);
    });
  });
  document.addEventListener('keydown', function (e) {
    var open = document.querySelector('.overlay.is-open');
    if (open && e.key === 'Escape') closeOverlay(open);
  });

  /* ---------- 8. Filters (portfolio, careers, blog) ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var target = document.querySelector(group.getAttribute('data-filter-group'));
    if (!target) return;
    var items = target.querySelectorAll('[data-cat]');
    var empty = document.querySelector(group.getAttribute('data-empty') || '#none');
    function apply(cat) {
      var shown = 0;
      items.forEach(function (it) {
        var hit = cat === 'all' || it.getAttribute('data-cat').split(' ').indexOf(cat) > -1;
        it.classList.toggle('is-hidden', !hit);
        if (hit) shown++;
      });
      if (empty) empty.style.display = shown ? 'none' : 'block';
    }
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      group.querySelectorAll('[data-filter]').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
      apply(b.getAttribute('data-filter'));
    });
    // counts
    group.querySelectorAll('[data-filter]').forEach(function (b) {
      var c = b.getAttribute('data-filter');
      var n = c === 'all' ? items.length : target.querySelectorAll('[data-cat~="' + c + '"]').length;
      var s = document.createElement('span'); s.textContent = n; b.appendChild(s);
    });
  });

  /* ---------- 9. Portfolio lightbox ---------- */
  var lb = document.querySelector('.lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbTitle = lb.querySelector('[data-lb-title]'), lbCat = lb.querySelector('[data-lb-cat]');
    var current = 0;
    var visible = function () { return Array.prototype.filter.call(document.querySelectorAll('.pf-item'), function (x) { return !x.classList.contains('is-hidden'); }); };
    var show = function (i) {
      var list = visible(); if (!list.length) return;
      current = (i + list.length) % list.length;
      var it = list[current];
      lbImg.src = it.getAttribute('data-full') || it.querySelector('img').src;
      lbImg.alt = it.getAttribute('data-title');
      lbTitle.textContent = it.getAttribute('data-title');
      lbCat.textContent = it.getAttribute('data-cat-label');
    };
    document.querySelectorAll('.pf-item').forEach(function (it) {
      it.addEventListener('click', function () { show(visible().indexOf(it)); openOverlay(lb); });
    });
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      // reading direction decides which arrow key means "next"
      var rtl = root.getAttribute('dir') === 'rtl';
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) show(current + 1);
      if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) show(current - 1);
    });
  }

  /* ---------- 10. Careers apply modal ---------- */
  var applyModal = document.querySelector('#apply-modal');
  if (applyModal) {
    document.querySelectorAll('[data-apply]').forEach(function (b) {
      b.addEventListener('click', function () {
        var job = b.getAttribute('data-apply');
        var title = applyModal.querySelector('[data-job-title]');
        title.textContent = job || title.getAttribute('data-general') || '';
        var input = applyModal.querySelector('input[name="job"]');
        if (input) input.value = job;
        var ok = applyModal.querySelector('.form-ok'); if (ok) ok.classList.remove('show');
        openOverlay(applyModal);
      });
    });
  }

  /* ---------- 11. Contact: preselect service from ?service=slug ---------- */
  var svcParam = new URLSearchParams(location.search).get('service');
  if (svcParam) {
    var opt = document.querySelector('[name="service"] option[value="' + svcParam + '"], input[name="service"][value="' + svcParam + '"]');
    if (opt) { if (opt.tagName === 'OPTION') opt.selected = true; else opt.checked = true; }
  }
  document.querySelectorAll('.file-drop input[type="file"]').forEach(function (inp) {
    var label = inp.parentNode.querySelector('[data-file-label]');
    inp.addEventListener('change', function () {
      if (label) label.textContent = inp.files.length ? inp.files[0].name : label.getAttribute('data-empty');
    });
  });

  /* ---------- 12. Article: table of contents + reading progress ---------- */
  var prose = document.querySelector('.prose');
  var tocList = document.querySelector('.toc ol');
  if (prose) {
    var heads = prose.querySelectorAll('h2');
    if (tocList) {
      heads.forEach(function (h, i) {
        if (!h.id) h.id = 'part-' + (i + 1);
        var li = document.createElement('li');
        li.innerHTML = '<a href="#' + h.id + '"></a>';
        li.firstChild.textContent = h.textContent;
        tocList.appendChild(li);
      });
    }
    var bar = document.querySelector('.reading-progress');
    var tocLinks = tocList ? tocList.querySelectorAll('a') : [];
    var onRead = function () {
      var r = prose.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight * 0.6)));
      if (bar) bar.style.setProperty('--p', p.toFixed(3));
      var active = -1;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 140) active = i; });
      tocLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === active); });
    };
    window.addEventListener('scroll', onRead, { passive: true });
    onRead();
  }
  document.querySelectorAll('[data-copy-link]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(location.href);
      b.setAttribute('title', b.getAttribute('data-copied') || '');
    });
  });

  /* ---------- 6. Design-board embedding ---------- */
  if (embedded) {
    // The board grows each iframe to the page height, so pin "100vh" to a real device height.
    root.style.setProperty('--vh-frame', (window.innerWidth < 768 ? 844 : 900) + 'px');
    var send = function () {
      window.parent.postMessage({ hululFrame: location.pathname, height: root.scrollHeight }, '*');
    };
    window.addEventListener('load', send);
    window.addEventListener('resize', send);
    if ('ResizeObserver' in window) new ResizeObserver(send).observe(body);
    setTimeout(send, 1500);
  }
})();
