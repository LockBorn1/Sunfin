(function () {
  'use strict';

  var THEME_KEY = 'nebula_theme';
  var THEMES = [
    { id: 'system', label: 'System default', sw1: '#f8fafc', sw2: '#0f172a' },
    { id: 'light', label: 'Light', sw1: '#f8fafc', sw2: '#0284c7' },
    { id: 'dark', label: 'Dark', sw1: '#030712', sw2: '#38bdf8' }
  ];
  var PALETTE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z"/></svg>';
  var systemQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function validTheme(id) {
    return THEMES.some(function (theme) { return theme.id === id; }) ? id : 'system';
  }
  function getTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      return saved ? validTheme(saved) : 'system';
    } catch (e) { return 'system'; }
  }
  function resolvedTheme(theme) {
    return theme === 'system' ? (systemQuery && systemQuery.matches ? 'light' : 'dark') : theme;
  }
  function updateMeta(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    meta.setAttribute('content', resolvedTheme(theme) === 'light' ? '#f8fafc' : '#030712');
  }
  function updateActiveOptions(theme) {
    document.querySelectorAll('.theme-option').forEach(function (button) {
      var active = button.getAttribute('data-theme-id') === theme;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
  function applyTheme(theme, save) {
    theme = validTheme(theme);
    var root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    if (document.body) {
      if (theme === 'system') document.body.removeAttribute('data-theme');
      else document.body.setAttribute('data-theme', theme);
    }
    if (save !== false) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
    updateMeta(theme);
    updateActiveOptions(theme);
    var drawer = document.getElementById('themeToggleDrawer');
    if (drawer) {
      var selected = THEMES.find(function (item) { return item.id === theme; });
      drawer.textContent = 'Appearance · ' + selected.label;
    }
  }
  function closePanel() {
    var panel = document.getElementById('themePanel');
    if (panel) panel.classList.remove('open');
    var toggle = document.getElementById('themeToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
  function buildPanel() {
    var panel = document.createElement('div');
    panel.className = 'theme-panel';
    panel.id = 'themePanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Choose appearance');
    var title = document.createElement('div');
    title.className = 'theme-panel-title';
    title.textContent = 'Appearance';
    panel.appendChild(title);
    var grid = document.createElement('div');
    grid.className = 'theme-grid';
    THEMES.forEach(function (theme) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'theme-option';
      button.setAttribute('data-theme-id', theme.id);
      button.setAttribute('aria-pressed', 'false');
      var swatch = document.createElement('span');
      swatch.className = 'theme-swatch';
      swatch.style.setProperty('--sw1', theme.sw1);
      swatch.style.setProperty('--sw2', theme.sw2);
      button.appendChild(swatch);
      var label = document.createElement('span');
      label.textContent = theme.label;
      button.appendChild(label);
      button.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        applyTheme(theme.id, true);
        closePanel();
      });
      grid.appendChild(button);
    });
    panel.appendChild(grid);
    return panel;
  }
  function openPanel() {
    var actions = document.querySelector('.header-actions');
    if (!actions) return;
    var panel = document.getElementById('themePanel');
    if (!panel) {
      panel = buildPanel();
      actions.appendChild(panel);
    }
    panel.classList.add('open');
    var toggle = document.getElementById('themeToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    updateActiveOptions(getTheme());
  }
  function togglePanel(event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    var panel = document.getElementById('themePanel');
    if (panel && panel.classList.contains('open')) closePanel();
    else openPanel();
  }

  applyTheme(getTheme(), false);

  function bind() {
    applyTheme(getTheme(), false);
    var toggle = document.getElementById('themeToggle');
    if (toggle) {
      toggle.innerHTML = PALETTE_SVG;
      toggle.setAttribute('aria-label', 'Choose appearance');
      toggle.setAttribute('title', 'Appearance');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', togglePanel);
    }
    var drawerToggle = document.getElementById('themeToggleDrawer');
    if (drawerToggle) {
      drawerToggle.addEventListener('click', function (event) {
        event.preventDefault();
        openPanel();
        document.body.classList.remove('nav-open');
        var menu = document.getElementById('menuBtn');
        if (menu) menu.setAttribute('aria-expanded', 'false');
      });
    }
    document.addEventListener('click', function (event) {
      var panel = document.getElementById('themePanel');
      if (!panel || !panel.classList.contains('open')) return;
      var toggleButton = document.getElementById('themeToggle');
      if (panel.contains(event.target) || (toggleButton && toggleButton.contains(event.target))) return;
      closePanel();
    });
    var menu = document.getElementById('menuBtn');
    if (menu && !menu.__nebulaBound) {
      menu.__nebulaBound = true;
      menu.addEventListener('click', function () {
        var open = document.body.classList.toggle('nav-open');
        menu.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) closePanel();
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

  if (systemQuery) {
    var onSystemChange = function () {
      if (getTheme() === 'system') updateMeta('system');
    };
    if (systemQuery.addEventListener) systemQuery.addEventListener('change', onSystemChange);
    else if (systemQuery.addListener) systemQuery.addListener(onSystemChange);
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      document.body.classList.remove('nav-open');
      var menu = document.getElementById('menuBtn');
      if (menu) menu.setAttribute('aria-expanded', 'false');
      closePanel();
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


/* Scroll motion: layered, staggered reveals inspired by modern product landing pages. */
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
