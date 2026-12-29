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
  const compact = matchMedia('(max-width:980px), (max-height:680px)');
  const story = $('#growth');
  const views = all('.growth-view');
  const chapters = all('.growth-story article');
  const stepButtons = all('.growth-track button');
  let selected = -1, inStory = false, focusY;
  function setStep(index) {
    if (index === selected) return;
    selected = index;
    stepButtons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(index===i));
      views[i].hidden = index!==i;
      chapters[i].classList.toggle('active',index===i);
    });
  }
  function followScroll() {
    if (!inStory || compact.matches || document.hidden) return;
    if (focusY!==undefined && Math.abs(scrollY-focusY)<40) return;
    focusY=undefined;
    // Keep the first chapter selected on direct entry, including tall displays.
    const top=nav.getBoundingClientRect().bottom;
    const readingLine=top+Math.min(300,(innerHeight-top)*.45);
    const distances=chapters.map(el=>{
      const box=el.getBoundingClientRect();
      return Math.abs(box.top+box.height/2-readingLine);
    });
    setStep(distances.indexOf(Math.min(...distances)));
  }
  stepButtons.forEach((button,i)=>button.addEventListener('click',()=>{
    setStep(i);
    if (!compact.matches) {
      const bounds=chapters[i].getBoundingClientRect();
      if (bounds.top<nav.getBoundingClientRect().bottom || bounds.bottom>innerHeight) {
        chapters[i].scrollIntoView({block:'center',behavior:'instant'});
      }
    }
    focusY=scrollY;
    measure('usar_demo');
  }));
  $('.growth-track').hidden=false;
  setStep(0);
  story.classList.add('interactive');
  compact.addEventListener('change',()=>{focusY=undefined; followScroll()});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{inStory=entry.isIntersecting;followScroll()}).observe(story);
  } else inStory=true;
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
    followScroll();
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

  // Short, interruptible sequences. Show the whole story with motion disabled.
  const map = $('.journey-map');
  const origins = all('[data-origin]');
  const run = $('#run-flow');
  const flow = $('.auto-demo');
  const sequence = all('.auto-demo li');
  const visible = new Set();
  const pending = new Map();
  const canRun = root => visible.has(root) && !document.hidden && !reduced.matches;
  function advance(root) {
    const job=pending.get(root);
    if (!job) return;
    clearTimeout(job.timer);
    if (reduced.matches) {
      while (job.at<job.length) job.draw(job.at++);
    } else if (canRun(root)) job.draw(job.at++);
    if (job.at===job.length) pending.delete(root);
    else if (canRun(root)) job.timer=setTimeout(()=>advance(root),job.delay);
  }
  function play(root,length,delay,draw) {
    clearTimeout(pending.get(root)?.timer);
    pending.set(root,{length,delay,draw,at:0});
    advance(root);
  }
  function resume() { [map,flow].forEach(advance); }
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
      advance(entry.target);
    }),{rootMargin:'-125px 0px 0px'});
    [map,flow].forEach(el=>observer.observe(el));
  } else { visible.add(map);visible.add(flow); }
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);

  const playMap = $('#play-map');
  const progress=$('.map-progress');
  const beats=['.map-origins','#ad-click','#lead-source','.map-lead small','.map-end','#lead-result'];
  function animateLead(){
    map.classList.remove('complete');
    map.classList.add('playing');
    map.querySelectorAll('.beat').forEach(el=>el.classList.remove('beat'));
    play(map,beats.length,610,index=>{
      progress.value=index+1;
      $(beats[index]).classList.add('beat');
      if (index===beats.length-1) map.classList.replace('playing','complete');
    });
  }
  playMap.hidden=false;
  playMap.addEventListener('click',animateLead);
  origins.forEach(button => button.addEventListener('click', () => {
    const google = button.dataset.origin === 'google';
    origins.forEach(el => el.setAttribute('aria-pressed',String(el === button)));
    map.classList.toggle('from-meta',!google);
    $('#ad-text').textContent=google?'Instalação de drywall no Rio':'Brownies de sábado';
    $('#lead-source').textContent = google ? 'Site · Pedido de orçamento' : 'WhatsApp · Nova conversa';
    $('#lead-example').textContent = google ? '“Quanto fica a instalação na Tijuca?”' : '“Ainda dá para pedir brownies para sábado?”';
    $('#lead-result').textContent = google ? 'Uma instalação fechada pela busca no Google.' : 'Uma encomenda confirmada pelo Instagram.';
    animateLead();
    measure(google?'interesse_google':'interesse_meta');
  }));
  animateLead();

  const exampleNodes = ['#typed-query','#na-busca .journey-explanation','.journey-headline','.journey-ad-text','#no-anuncio .journey-explanation','.journey-request','#no-pedido .journey-explanation'].map($);
  const searches = [
    exampleNodes.map(el=>el.textContent),
    ['floricultura perto de mim','Priorizamos quem procura flores na região da loja.','Buquês para retirar hoje','Escolha as flores da estação e reserve pelo WhatsApp.','A pessoa abre o catálogo e escolhe o buquê.','“Vocês têm girassóis para retirar às 17h?”','A floricultura confere o estoque e reserva as flores.'],
    ['manutenção de ar condicionado na Tijuca','O anúncio aparece para buscas de manutenção nos bairros atendidos.','Limpeza de ar-condicionado','Consulte os horários da equipe na Tijuca e peça um orçamento.','A página explica a visita e pede o modelo do aparelho.','“Tenho um split de 12 mil BTUs. Quanto custa a limpeza?”','A equipe envia o preço e combina a visita.'],
    ['clínica odontológica no Méier','A busca combina especialidade e localização.','Consultório no Méier','Conheça a clínica, confira o endereço e solicite um horário.','O formulário solicita apenas os dados de contato.','“Há horário para uma avaliação na sexta?”','A recepção verifica a agenda e confirma o horário.'],
    ['comprar café em grãos 500g','Selecionamos buscas de compra por produto e tamanho.','Café em grãos · 500 g','Veja a torra da semana e consulte o prazo para o seu CEP.','O clique abre a página do produto anunciado.','“Quero dois pacotes de torra média.”','A loja associa o pedido à campanha depois do pagamento.']
  ];
  $('.search-sector').hidden=false;
  $('#search-sector').addEventListener('change',event=>{
    const row=searches[event.target.selectedIndex];
    exampleNodes.forEach((node,i)=>node.textContent=row[i]);
    $('#etapa-busca').checked=true;
    if(!reduced.matches) $('#typed-query').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:570,easing:'steps(22)'});
  });
  $('.search-journey').addEventListener('change', () => measure('usar_demo'));
  const art=$('.social-art'), reply=$('.ad-reply'), cta=$('#ad-action');
  function showCreative(){
    const type=$('#placement').value;
    const alt=type==='formulario'||type==='whatsapp';
    $('.social-stage').dataset.format=type;
    art.hidden=false;reply.hidden=true;
    cta.hidden=!alt;
    $('.social-art a').hidden=alt;
    cta.textContent=type==='formulario'?'Ver formulário →':'Conversar →';
    if(!reduced.matches) art.animate([{opacity:.36,transform:'scale(.976)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
  $('#placement').addEventListener('change',()=>{showCreative();measure('usar_demo');});
  cta.addEventListener('click',()=>{
    const form=$('#placement').value==='formulario';
    $('.ad-reply p').textContent=form?'Festa no sábado · 24 brownies':'“Vocês ainda aceitam encomendas de 24 brownies para sábado?”';
    $('.ad-reply h3').textContent=form?'Formulário de encomenda':'Conversa no WhatsApp';
    $('.ad-reply dl').hidden=!form;
    art.hidden=true;reply.hidden=false;
    $('#ad-back').focus({preventScroll:true});
  });
  $('#ad-back').addEventListener('click',()=>{showCreative();cta.focus({preventScroll:true})});

  const inbox = [
    ['Rafael Costa','Campanha de pesquisa','Em análise','Normal','Novo lead'],
    ['Lívia Martins','Catálogo de doces','Em análise','Normal','Novo lead'],
    ['Clara Silva','Anúncios locais','Qualificado','Alta','Em negociação'],
    ['Felipe Cruz','Automação de propostas','Qualificado','Alta','Proposta enviada'],
    ['Vitor Reis','Site de serviços','Em análise','Normal','Primeiro contato'],
    ['Alice Castro','Agenda para o salão','Qualificado','Alta','Em negociação']
  ];
  const senders=all('[data-inbox]');
  senders.forEach((button,index)=>button.addEventListener('click',()=>{
    senders.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const record=$('.inbox-record');
    record.querySelector('small').textContent='CRM · '+button.textContent;
    record.querySelectorAll('h3,p,dd').forEach((el,i)=>el.textContent=inbox[index][i]);
    if(!reduced.matches){
      all('.lead-inbox path').forEach((el,i)=>{if(i===index%3)el.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:420})});
      record.animate([{transform:'translateY(-5px)',opacity:.25},{transform:'none',opacity:1}],{duration:340,easing:'ease-out'});
    }
    measure('usar_demo');
  }));

  const flows=[
    sequence.map(li=>li.querySelector('b').textContent),
    ['Contato no Instagram','Origem identificada','Conversa atribuída','Atendente avisado','Retorno agendado'],
    ['Cadastro no site','Dados conferidos','Duplicidade verificada','Ficha atualizada','Equipe notificada'],
    ['Prazo de retorno','Negociação em aberto','Histórico localizado','Tarefa criada','Vendedor notificado'],
    ['Proposta preparada','Aprovação registrada','Envio autorizado','Etapa atualizada','Retorno agendado'],
    ['Pedido confirmado','Oportunidade atualizada','Equipe avisada','Receita registrada','Painel atualizado']
  ];
  function animateFlow(){
    const items=flows[$('#flow-type').selectedIndex];
    sequence.forEach((el,i)=>{el.classList.remove('done');el.querySelector('b').textContent=items[i]});
    $('#flow-state').textContent='Simulação em andamento';
    run.firstChild.textContent='Reiniciar ';
    play(flow,items.length,650,i=>{
      sequence[i].classList.add('done');
      if(i===items.length-1){
        $('#flow-state').textContent='Simulação concluída. '+items[i]+'.';
        run.firstChild.textContent='Repetir simulação ';
      }
    });
    measure('usar_demo');
  }
  run.addEventListener('click',animateFlow);
  $('#flow-type').addEventListener('change',animateFlow);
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
  const blocks = all('[data-lab], .lead-funnel, .converge, .market-row, #planos, .channel-copy');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      reveal(entry.target);
    }),{rootMargin:'0px 0px 90px 0px'});
    blocks.forEach(el=>observer.observe(el));
  } else blocks.forEach(reveal);
})();
