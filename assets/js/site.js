(() => {
  'use strict';
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  const mobile = matchMedia('(max-width: 960px)');
  menuButton?.setAttribute('data-enhanced', 'true');
  nav?.setAttribute('data-enhanced', 'true');
  const background = [document.getElementById('main-content'), document.querySelector('.site-footer')].filter(Boolean);
  const setMenu = (open, returnFocus = false) => {
    nav?.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    menuButton?.setAttribute('aria-expanded', String(open));
    menuButton?.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    background.forEach(element => { element.inert = open && mobile.matches; });
    if (returnFocus) menuButton?.focus();
  };
  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    setMenu(false);
    const url = new URL(link.href, location.href);
    const normalize = path => path.replace(/index\.html$/, '');
    if (url.origin === location.origin && normalize(url.pathname) === normalize(location.pathname) && url.hash) {
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target) { target.setAttribute('tabindex', '-1'); target.focus({preventScroll: true}); }
    }
  });
  document.addEventListener('keydown', (event) => {
    if (menuButton?.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') { event.preventDefault(); setMenu(false, true); }
    if (event.key === 'Tab') {
      const items = [menuButton, ...nav.querySelectorAll('a')];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  const productsLink = document.querySelector('#main-nav a[href="#produtos"]');
  if (productsLink) {
    const homeLink = nav.querySelector('a[href="#inicio"]');
    const markProducts = active => {
      if (active) {
        productsLink.setAttribute('aria-current', 'location');
        homeLink.removeAttribute('aria-current');
      } else {
        productsLink.removeAttribute('aria-current');
        homeLink.setAttribute('aria-current', 'page');
      }
    };
    const syncHash = () => markProducts(location.hash === '#produtos');
    syncHash();
    addEventListener('hashchange', syncHash);
    if ('IntersectionObserver' in window) {
      const sections = new IntersectionObserver(([entry]) => markProducts(entry.isIntersecting),
        {rootMargin: '-15% 0px -65% 0px'});
      sections.observe(document.getElementById('produtos'));
    }
  }
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  const buttons = [...document.querySelectorAll('[data-filter]')];
  document.querySelectorAll('.filters').forEach(group => group.setAttribute('data-enhanced', 'true'));
  const repositories = [...document.querySelectorAll('.repo-row')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    repositories.forEach(row => {
      row.hidden = filter !== 'Todos' && row.dataset.category !== filter;
      if (!row.hidden) count += 1;
    });
    const status = document.getElementById('repo-count');
    if (status) status.textContent = `${count} ${count === 1 ? 'repositório' : 'repositórios'}${filter === 'Todos' ? '' : ` · ${filter}`}`;
  }));

  const counters = [...document.querySelectorAll('[data-count]')];
  if (counters.length) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const runningCounters = new Map();
    let counterObserver;
    const finishCounters = () => {
      counterObserver?.disconnect();
      runningCounters.forEach(id => cancelAnimationFrame(id));
      runningCounters.clear();
      counters.forEach(el => { el.textContent = el.dataset.count; });
    };
    if ('IntersectionObserver' in window && !reduced.matches) {
      reduced.addEventListener('change', finishCounters, { once: true });
      counterObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target, target = Number(el.dataset.count), started = performance.now();
          counterObserver.unobserve(el);
          // Keep the accessible value stable while the visible number advances.
          el.setAttribute('aria-label', String(target));
          const tick = now => {
            const progress = Math.min(1, (now - started) / 700);
            el.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
            if (progress < 1 && !reduced.matches) runningCounters.set(el, requestAnimationFrame(tick));
            else { el.textContent = String(target); runningCounters.delete(el); }
          };
          runningCounters.set(el, requestAnimationFrame(tick));
        });
      }, {threshold: 0.5});
      counters.forEach(el => counterObserver.observe(el));
    }
  }

  if (document.querySelector('[data-legacy-project]')) {
    const routes = Object.freeze({clientflow:'clientflow.html',decisionforge:'decisionforge-ai.html',curtailment:'curtailment-intelligence.html',finance:'gestao-financeira.html',pricing:'precificacao-vendas.html',institutional:'site-institucional-painel.html',csv:'analise-vendas.html',riftpilot:'riftpilot.html'});
    const id = new URLSearchParams(location.search).get('id');
    if (Object.hasOwn(routes, id)) {
      document.getElementById('legacy-project-link').href = routes[id];
      location.replace(routes[id]);
    }
  }
})();
