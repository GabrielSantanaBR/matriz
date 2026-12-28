(() => {
  'use strict';
  const page = document.querySelector('.marketing');
  const $ = selector => page.querySelector(selector);
  const all = selector => [...page.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const measure = event => globalThis.matrizMeasure?.(event);
  measure('ver_marketing');

  const nav = $('.market-nav');
  const toggle = $('button[aria-controls=market-links]');
  const links = all('#market-links a');
  const narrow = matchMedia('(max-width: 980px)');
  function collapse() {
    toggle.hidden = !narrow.matches;
    nav.classList.remove('expanded');
    toggle.setAttribute('aria-expanded','false');
    nav.classList.add('ready');
  }
  collapse();
  narrow.addEventListener('change', collapse);
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(nav.classList.toggle('expanded')));
  });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) collapse(); });
  nav.addEventListener('keydown', e => {
    if (e.key === 'Escape') { collapse(); toggle.focus(); }
  });
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) collapse(); });
  // Keep one panel visible in the desktop tab strip, even in older browsers.
  const steps = all('.growth-steps details');
  for (const step of steps) {
    step.querySelector('summary').addEventListener('click', event => {
      if (!narrow.matches && step.open) event.preventDefault();
      else for (const other of steps) if (other !== step) other.open = false;
    });
  }
  narrow.addEventListener('change', () => {
    if (!narrow.matches && !steps.some(step => step.open)) steps[0].open = true;
  });
  const interests = {'#google-ads':'interesse_google','#meta-ads':'interesse_meta','#crm':'interesse_crm'};
  links.forEach(link => link.addEventListener('click', () => {
    collapse();
    const target = $(link.hash);
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    measure(interests[link.hash]);
  }));
  const targets = links.map(link => $(link.hash));
  let frame, last;
  function activeSection() {
    frame = null;
    const index = Math.max(0, targets.findLastIndex(el => el.getBoundingClientRect().top < 215));
    if (last === index) return;
    links[last]?.removeAttribute('aria-current');
    links[index].setAttribute('aria-current','location');
    toggle.firstChild.textContent = links[index].textContent + ' ';
    last = index;
  }
  function sync() { frame ??= requestAnimationFrame(activeSection); }
  addEventListener('scroll',sync,{passive:true});
  addEventListener('resize',sync);
  activeSection();

  const map = $('.journey-map');
  const origins = all('[data-origin]');
  origins.forEach(button => button.addEventListener('click', () => {
    const google = button.dataset.origin === 'google';
    origins.forEach(el => el.setAttribute('aria-pressed',String(el === button)));
    map.classList.toggle('from-meta',!google);
    $('#lead-source').textContent = google ? 'Site · Pedido de orçamento' : 'WhatsApp · Nova conversa';
    $('#lead-example').textContent = google ? '“Quanto fica a instalação na Tijuca?”' : '“Ainda dá para pedir brownies para sábado?”';
    $('#lead-result').textContent = google ? 'A equipe associa a venda à busca que trouxe o pedido.' : 'O CRM liga a encomenda confirmada ao anúncio da confeitaria.';
    if (!reduced.matches) {
      ['.map-lead','.map-end','#lead-result'].forEach((selector,i) => {
        $(selector).animate([{opacity:.28,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
          {duration:330,delay:210+i*180,fill:'backwards',easing:'ease-out'});
      });
    }
    measure(google?'interesse_google':'interesse_meta');
  }));
  $('#placement').addEventListener('change', e => {
    $('.social-stage').dataset.format = e.target.value;
    measure('usar_demo');
  });
  $('.search-journey').addEventListener('change', () => measure('usar_demo'));
  const run = $('#run-flow');
  const sequence = all('.auto-demo li');
  let running;
  run.addEventListener('click', () => {
    measure('usar_demo');
    clearInterval(running);
    sequence.forEach(el=>el.classList.remove('done'));
    let current = 0;
    function advance() {
      sequence[current++].classList.add('done');
      if (current === sequence.length) {
        clearInterval(running);
        $('#flow-state').textContent = 'Pedido simulado. Retorno agendado.';
        run.firstChild.textContent = 'Repetir simulação ';
      }
    }
    $('#flow-state').textContent = 'Simulando pedido';
    if (reduced.matches) sequence.forEach(advance);
    else { advance(); running = setInterval(advance,410); }
  });

  const ready = new WeakSet();
  const reveal = el => {
    if (ready.has(el)) return;
    ready.add(el);
    if (el.id === 'planos') measure('ver_planos');
    el.classList.add('shown');
    if (el.dataset.lab) {
      import(new URL(page.dataset.modules, document.baseURI).href)
        .then(module => module.mount(el, measure))
        .catch(() => {
          const p = document.createElement('p');
          p.textContent = 'A demonstração não carregou. Atualize a página para tentar outra vez.';
          el.prepend(p);
        });
    }
  };
  const blocks = all('[data-lab], .lead-funnel, .market-row, #planos, .channel-copy');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      reveal(entry.target);
    }),{rootMargin:'0px 0px 90px 0px'});
    blocks.forEach(el=>observer.observe(el));
  } else blocks.forEach(reveal);
})();
