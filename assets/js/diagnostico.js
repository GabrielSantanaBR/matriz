(() => {
  'use strict';
  const form = document.getElementById('diagnosis');
  const fields = form.elements;
  const services = [...form.querySelectorAll('[name=services]')];
  const panels = [...form.querySelectorAll('fieldset')];
  const next = form.querySelector('[type=submit]');
  const back = fields.back;
  const status = document.getElementById('diagnosis-status');
  const chosen = document.getElementById('chosen-plan');
  const items = [...document.querySelectorAll('[data-pick][data-services]')];
  const selections = [...document.querySelectorAll('[data-pick]')];
  const measure = event => globalThis.matrizMeasure?.(event);
  const interests = () => services.filter(input => input.checked).map(input => input.value);
  const current = () => items.find(item => item.dataset.services === interests().join('|'));
  const label = item => item.closest('tr')?.querySelector('th').textContent || item.textContent;
  const contacts = [...document.querySelectorAll('a[href*="contact.html?service=trafego"]')];
  const contactUrl = document.getElementById('email-instead').href;
  let step = 0, started = false, last = 0;
  function selected() {
    const active = current();
    const key = active?.dataset.pick;
    chosen.textContent = active ? 'Plano de referência · ' + label(active) : interests().length ? 'Proposta personalizada' : 'Se estiver em dúvida, podemos orientar você.';
    for (const item of items) {
      const row = item.closest('tr') || item;
      row.classList.toggle('selected',!!key && key === item.dataset.pick);
    }
    const url = new URL(contactUrl);
    if (key) url.searchParams.set('pacote',key);
    else if (interests().length) url.searchParams.set('project',interests().join(', '));
    for (const link of contacts) link.href = url.href;
  }
  function pick(key) {
    const item = items.find(item => item.dataset.pick === key);
    if (!item) return;
    const included = item.dataset.services.split('|');
    services.forEach(input=>input.checked = included.includes(input.value));
    selected();
  }
  const requested = new URLSearchParams(location.search).get('pacote');
  if (requested) pick(requested);
  services.forEach(input => input.addEventListener('change', selected));
  selections.forEach(link => link.addEventListener('click', () => {
    pick(link.dataset.pick);
    fields.consent.checked = false;
    if (step) show(0,false);
    const interest = {google:'interesse_google', meta:'interesse_meta',crm:'interesse_crm'}[link.dataset.pick];
    if (interest) measure(interest);
  }));
  form.removeAttribute('inert');
  function readout() {
    const data = new FormData(form);
    const details = [['Nome','name'],['Empresa','company'],['Segmento','sector'],['Região','region'],['Telefone','phone'],['E-mail','email'],
      ['Possui site','website'],['Já anuncia','advertising'],['Usa CRM','crm'],['Objetivo','objective'],['Verba mensal para anúncios','budget'],['Observações','notes']];
    const lines = ['Olá, Gabriel! Gostaria de um diagnóstico comercial da MATRIZ.'];
    if (current()) lines.push('Plano de interesse: ' + label(current()));
    lines.push('Serviços: ' + (interests().join(', ') || 'Quero orientação'));
    for (const [title,key] of details) {
      const value = data.get(key)?.trim().replace(/\s+/g,' ');
      if (value) lines.push(title + ': ' + value);
    }
    return lines.join('\n');
  }
  function show(index,focus=true) {
    step = index;
    panels.forEach((panel,i) => panel.hidden = step !== i);
    const review = step === panels.length-1;
    document.getElementById('step-title').textContent = 'Etapa ' + (step+1) + ' de ' + panels.length;
    form.querySelector('progress').value = step+1;
    status.textContent = '';
    back.hidden = !step;
    next.textContent = review ? 'Abrir WhatsApp' : 'Continuar';
    if (review) document.getElementById('review').textContent = readout();
    if (focus) {
      const legend = panels[step].querySelector('legend');
      legend.tabIndex = -1;
      legend.focus({preventScroll:true});
      form.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function start() {
    if (!started) { measure('iniciar_diagnostico'); started = true; }
  }
  form.noValidate = true;
  form.addEventListener('input', event => {
    start();
    event.target.setCustomValidity('');
    if (event.target !== fields.consent) fields.consent.checked = false;
  });
  back.addEventListener('click', () => show(step-1));
  form.addEventListener('submit', event => {
    event.preventDefault();
    start();
    if (fields.botcheck.value) return;
    for (let i=0;i<=step;i++) {
      for (const field of panels[i].elements) {
        const v = field.value.trim();
        let error = '';
        if (field.required && ['text','email','tel'].includes(field.type) && v.length < 2) error = 'Preencha este campo.';
        if (field.type === 'tel' && (!/^\+?[\d\s().-]+$/.test(v) || !/^[1-9]\d{9,14}$/.test(v.replace(/\D/g,'')))) error = 'Confira o telefone com DDD.';
        if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) error = 'Informe um e-mail válido.';
        field.setCustomValidity(error);
        if (!field.checkValidity()) {
          if (step !== i) show(i);
          field.reportValidity();
          return;
        }
      }
    }
    if (step < panels.length-1) return show(step+1);
    if (!navigator.onLine) { status.textContent = 'Sem conexão. Tente novamente quando estiver online.'; return; }
    if (Date.now()-last < 10000) { status.textContent = 'Aguarde alguns segundos para abrir o WhatsApp novamente.'; return; }
    last = Date.now();
    measure('concluir_diagnostico');
    measure('clicar_whatsapp');
    const url = new URL('https://wa.me/'+form.dataset.number);
    // URLSearchParams handles Unicode and never adds the message to this site's URL.
    url.searchParams.set('text',readout());
    location.assign(url.href);
  });
  document.getElementById('take-estimate').addEventListener('click', e => {
    const input = document.getElementById('sim-media');
    if (!input.reportValidity()) { e.preventDefault(); return; }
    const value = input.valueAsNumber.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) + ' (simulação)';
    fields.budget.querySelector('[data-estimate]')?.remove();
    const option = new Option(value,value,true,true);
    option.dataset.estimate = 'true';
    fields.budget.add(option);
    fields.consent.checked = false;
    show(0,false);
  });
  addEventListener('pageshow', selected);
  selected();
  show(0,false);
})();
