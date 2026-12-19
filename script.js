(function () {
  'use strict';

  function bind() {
    var menu = document.getElementById('menuBtn');
    if (menu && !menu.__nebulaBound) {
      menu.__nebulaBound = true;
      menu.addEventListener('click', function () {
        var open = document.body.classList.toggle('nav-open');
        menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.querySelectorAll('.nav-drawer a').forEach(function (link) {
        link.addEventListener('click', function () {
          document.body.classList.remove('nav-open');
          menu.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      document.body.classList.remove('nav-open');
      var menu = document.getElementById('menuBtn');
      if (menu) menu.setAttribute('aria-expanded', 'false');
    }
  });

  if (window.location.search.indexOf('sent=1') !== -1) {
    document.addEventListener('DOMContentLoaded', function () {
      var success = document.getElementById('formSuccess');
      if (success) {
        success.classList.add('show');
        success.textContent = 'Submitted successfully. We received your form and will follow up by email.';
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
  }
})();

/* Scroll motion: layered, staggered reveals */
(function initNebulaScrollMotion() {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) return;
  var revealSelector = [
    '.section .wrap > .kicker', '.section .wrap > h2', '.section .wrap > .lead',
    '.section .wrap > .home-cards', '.section .wrap > .pkg-mini', '.section .wrap > .trust-row',
    '.section .wrap > .contact-row', '.section .wrap > .cards-2', '.section .wrap > .pkg-grid',
    '.page-hero .wrap > *', '.home-card', '.pkg-mini > a', '.pkg-card', '.cards-2 > *',
    '.card', '.access-box', '.form-card', '.faq-item', '.uptime-card', '.status-banner',
    '.group-block', '.incident-box', '.prose > *', '.site-footer .footer-top', '.site-footer .footer-bottom'
  ].join(',');
  var progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  var pendingFrame = false;
  function updateProgress() {
    if (pendingFrame) return;
    pendingFrame = true;
    window.requestAnimationFrame(function () {
      var root = document.documentElement;
      var range = Math.max(1, root.scrollHeight - window.innerHeight);
      var amount = Math.min(1, Math.max(0, window.scrollY / range));
      progress.style.transform = 'scaleX(' + amount + ')';
      pendingFrame = false;
    });
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();
  var revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -9% 0px' });
  function observeReveals(root) {
    if (!root || !root.querySelectorAll) return;
    var found = [];
    if (root.matches && root.matches(revealSelector)) found.push(root);
    root.querySelectorAll(revealSelector).forEach(function (element) { found.push(element); });
    found.forEach(function (element) {
      if (element.classList.contains('scroll-reveal')) return;
      element.classList.add('scroll-reveal');
      var parent = element.parentElement;
      var siblings = parent ? Array.prototype.filter.call(parent.children, function (node) {
        return node.matches && node.matches(revealSelector);
      }) : [];
      var index = Math.max(0, siblings.indexOf(element));
      element.style.setProperty('--reveal-delay', Math.min(index, 5) * 90 + 'ms');
      if (element.matches('.pkg-card, .home-card, .pkg-mini > a, .card, .cards-2 > *')) {
        element.classList.add('reveal-pop');
      } else if (element.matches('.section .wrap > h2, .section .wrap > .kicker, .section .wrap > .lead, .page-hero .wrap > *')) {
        element.classList.add('reveal-heading');
      } else if (element.matches('.section .wrap > .contact-row, .site-footer .footer-top')) {
        element.classList.add('reveal-left');
      }
      revealObserver.observe(element);
    });
  }
  observeReveals(document);
  document.documentElement.classList.add('motion-ready');
  if ('MutationObserver' in window) {
    ['componentsRoot', 'incidentsRoot'].forEach(function (id) {
      var target = document.getElementById(id);
      if (!target) return;
      var mutations = new MutationObserver(function (records) {
        records.forEach(function (record) {
          record.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) observeReveals(node);
          });
        });
      });
      mutations.observe(target, { childList: true, subtree: true });
    });
  }
})();
