// These exercises use only isolated example data in memory.
const reais = (value, digits=0) => value == null ? '—' : value.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:digits,maximumFractionDigits:digits});
const number = value => value.toLocaleString('pt-BR',{maximumFractionDigits:2});
const ratio = (numerator,denominator) => denominator ? numerator/denominator : null;
const pct = (part,total) => number(100*part/total)+'%';
const byId = id => document.getElementById(id);
function element(tag, value='') {
  const el = document.createElement(tag);
  el.textContent = value;
  return el;
}
function motion() { return !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches; }

const leads = [
  ['Lívia Martins','Estúdio Ipê','Instagram','Catálogo de doces',2100,'04 nov',0],
  ['Rafael Costa','Vidraçaria Central','Google Ads','Campanha de pesquisa',850,'04 nov',0],
  ['Vitor Reis','Oficina Leste','WhatsApp','Site de serviços',3400,'03 nov',1],
  ['Clara Silva','Casa Lírio','Facebook','Anúncios locais',1200,'03 nov',2],
  ['Ana Lima','Ateliê Cedro','Google Ads','Formulário e CRM',2800,'02 nov',2],
  ['Felipe Cruz','Obra Norte','Site','Automação de propostas',4300,'02 nov',3],
  ['Bia Rosa','Café Amanhã','Instagram','Página de encomendas',1800,'01 nov',4],
];
const nextAction = ['Fazer o primeiro contato','Entender o pedido','Definir o escopo','Combinar o retorno','Agendar o início do projeto'];
function kanban(root,measure) {
  const columns=[...root.querySelectorAll('[data-stage]')];
  const dialog=byId('lead-card'), status=byId('lead-stage'), filter=byId('source'), board=root.querySelector('.board');
  let stages = leads.map(row=>row[6]), current, dragging;
  const log=byId('activity'), modes=[...root.querySelectorAll('[data-mode]')];
  const label=index=>status.options[index].text;
  const initialHistory=()=>leads.map(row=>[row[5]+' · Entrada por '+row[2],label(row[6])]);
  let history=initialHistory();
  function setView(mode) {
    board.classList.toggle('as-list',mode==='list');
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    board.scrollLeft=0;
  }
  root.querySelector('.desk-switch').hidden=false;
  modes.forEach(b=>b.addEventListener('click',()=>{setView(b.dataset.mode);measure('usar_demo')}));
  const mobile=matchMedia('(max-width:760px)');
  const adapt=()=>setView(mobile.matches?'list':'board');
  mobile.addEventListener('change',adapt);
  adapt();
  function move(id,to,focus=false) {
    if(stages[id]===to)return;
    history[id].push(label(stages[id])+' → '+label(to));
    stages[id]=to;
    log.textContent=nameOf(id)+' · '+label(to);
    render(id,focus);
  }
  function nameOf(id) { return leads[id][0]; }
  function open(id) {
    current = id;
    const [name,company,source,item,value,date] = leads[id];
    byId('lead-name').textContent = name;
    const details = [['Empresa',company],['Origem',source],['Interesse',item],['Valor estimado',reais(value)],['Entrada', date],['Próxima ação', nextAction[stages[id]]]];
    dialog.querySelector('dl').replaceChildren(...details.flatMap(([k,v])=>[element('dt',k),element('dd',v)]));
    byId('lead-history').replaceChildren(...history[id].map(line=>element('li',line)));
    status.selectedIndex = stages[id];
    dialog.returnValue = '';
    dialog.showModal();
    measure('usar_demo');
  }
  function render(moved,focus=false) {
    const old=moved==null?null:board.querySelector('[data-id="'+moved+'"]')?.getBoundingClientRect();
    columns.forEach(col=>col.querySelector('div').replaceChildren());
    let count=0, won=0, closed=0, pipeline=0;
    leads.forEach(([name,company,source,item,value],id) => {
      if (filter.value && source!==filter.value) return;
      count++;
      const step = stages[id];
      if (step === 4) { won++; closed+=value; }
      else pipeline+=value;
      const card = element('button');
      card.type='button';
      card.draggable=true;
      card.dataset.id = id;
      card.setAttribute('aria-haspopup','dialog');
      const avatar=element('i',name.split(' ').map(word=>word[0]).join(''));
      avatar.setAttribute('aria-hidden','true');
      card.append(avatar,element('small',source),element('strong',name),element('span',company),element('b',reais(value)));
      card.addEventListener('click',()=>open(id));
      card.addEventListener('dragstart',event=>{
        dragging=id;
        event.dataTransfer.setData('text/plain', String(id));
        event.dataTransfer.effectAllowed='move';
        card.classList.add('moving');
      });
      columns[step].querySelector('div').append(card);
      if (id === moved) {
        if (focus) {
          card.focus({preventScroll:true});
          card.scrollIntoView({behavior:'instant',block:'nearest',inline:'nearest'});
        }
        if (old && motion()) {
          const target=card.getBoundingClientRect();
          const dx=Math.max(-280,Math.min(280,old.x-target.x));
          const dy=Math.max(-90,Math.min(90,old.y-target.y));
          card.animate([{opacity:.25,transform:'translate('+dx+'px,'+dy+'px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.7,.2,1)'});
        }
      }
    });
    columns.forEach(col=>col.querySelector('h4 span').textContent=col.querySelectorAll('button').length);
    byId('sales-stats').replaceChildren(...[count+(count===1?' contato':' contatos'),reais(pipeline)+' em aberto',won+' '+(won===1?'venda':'vendas')+' · '+reais(closed)].map(label=>element('span',label)));
  }
  function clear() {
    dragging=undefined;
    columns.forEach(col=>col.classList.remove('drop'));
    root.querySelector('.moving')?.classList.remove('moving');
  }
  board.addEventListener('dragend',clear);
  columns.forEach((col,index)=>{
    col.addEventListener('dragover',e=>{
      if (dragging === undefined) return;
      e.preventDefault();
      columns.forEach(item=>item.classList.toggle('drop',col===item));
    });
    col.addEventListener('drop',e=>{
      if (dragging === undefined) return;
      e.preventDefault();
      const id=dragging;
      clear();
      move(id,index);
      measure('usar_demo');
    });
  });
  dialog.addEventListener('close',()=>{
    if (dialog.returnValue !== 'save') return;
    move(current,status.selectedIndex,true);
  });
  filter.addEventListener('change',()=>{
    log.textContent='';
    render();
    const first = board.querySelector('button');
    if (first) board.scrollLeft = first.closest('section').offsetLeft;
    measure('usar_demo');
  });
  byId('restore').addEventListener('click',()=>{
    filter.value=''; board.scrollLeft=0; stages=leads.map(row=>row[6]); history=initialHistory();log.textContent='Demonstração restaurada.';render();
  });
  render();
}

// [weekly leads, spend, impressions, unique audience, clicks, qualified, sales, sales revenue]
// Audiences are disjoint in this example. All totals and rates derive from the selected rows.
const sample = {
  out:{google:[[9,12,11,16],1500,21000,16100,840,27,6,5700],meta:[[8,13,10,13],1100,42000,26400,1050,21,5,3900]},
  nov:{google:[[12,18,15,23],1800,25900,19000,1190,42,10,9600],meta:[[9,14,19,18],1200,46000,31000,1320,30,7,5250]},
};
export function report(month,platform) {
  const rows=platform==='total'?Object.values(sample[month]):[sample[month][platform]];
  const sum=fn=>rows.reduce((n,row)=>n+fn(row),0);
  const weeks=[0,1,2,3].map(i=>sum(row=>row[0][i]));
  const [spend,impressions,reach,clicks,qualified,sales,revenue]=[1,2,3,4,5,6,7].map(i=>sum(row=>row[i]));
  const leads=weeks.reduce((a,b)=>a+b);
  return {weeks,spend,impressions,reach,clicks,leads,qualified,sales,revenue,
    ctr:clicks/impressions,cpc:spend/clicks,cpl:spend/leads,conversion:sales/leads,cpa:spend/sales,roas:revenue/spend};
}
function chart(root,series) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 440 142');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Leads por semana. '+series.map(([name,data])=>name+' '+data.weeks.join(', ')).join('. '));
  const draw=(tag,attrs,text='')=>{
    const node=document.createElementNS(svg.namespaceURI,tag);
    for (const [attr,value] of Object.entries(attrs)) node.setAttribute(attr,value);
    node.textContent=text;
    svg.append(node);
  };
  for (const y of [12,57,102]) draw('path',{d:'M22 '+y+'H416',class:'gridline'});
  const coords = weeks => weeks.map((v,i)=>[32+125*i,118-v*4.3]);
  series.forEach(([name,r,key]) => {
    const points=coords(r.weeks);
    draw('polyline',{points:points.map(pt=>pt.join(',')).join(' '),class:key,pathLength:1});
    points.forEach(([cx,cy],i)=>{
      draw('circle',{cx,cy,r:4,class:key});
      const title=document.createElementNS(svg.namespaceURI,'title');
      title.textContent=name+' · Semana '+(i+1)+' · '+r.weeks[i]+' leads';
      svg.lastChild.append(title);
      if (series.length===1) draw('text',{x:cx,y:cy-9},r.weeks[i]);
    });
  });
  for(let i=0;i<4;i++) draw('text',{x:32+125*i,y:138},'Sem. '+(i+1));
  root.replaceChildren(svg);
}
function barChart(value,total,css) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 100 5');
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  const bar = document.createElementNS(svg.namespaceURI,'rect');
  bar.setAttribute('height',5);
  bar.setAttribute('width',100*value/total);
  bar.setAttribute('class',css);
  svg.append(bar);
  return svg;
}
function dashboard(root,measure) {
  const period=byId('period'), network=byId('platform');
  function stats(id,values) {
    const nodes=values.map(([label,text,tip])=>{
      const tile=element('div'), help=element('button',label+' ⓘ'), explanation=element('span',tip);
      help.type='button';
      explanation.id=id+'-'+values.findIndex(row=>row[0]===label);
      help.setAttribute('aria-describedby',explanation.id);
      help.setAttribute('aria-expanded','false');
      const expand = open => help.setAttribute('aria-expanded',String(open));
      help.addEventListener('click',()=>expand(help.getAttribute('aria-expanded')!=='true'));
      help.addEventListener('blur',()=>expand(false));
      help.addEventListener('keydown',e=>{ if(e.key==='Escape')expand(false); });
      help.addEventListener('pointerenter',e=>{ if (e.pointerType==='mouse') expand(true); });
      help.addEventListener('pointerleave',e=>{ if (e.pointerType==='mouse') expand(false); });
      tile.append(help,element('strong',text),explanation);
      return tile;
    });
    byId(id).replaceChildren(...nodes);
  }
  let counterFrame;
  function animateCounts(r) {
    cancelAnimationFrame(counterFrame);
    if (!motion()) return;
    const counts = [...byId('highlights').querySelectorAll('strong')];
    const values=[r.spend,r.leads,r.cpl,r.sales,r.cpa,r.revenue];
    const formatters=[v=>reais(v),Math.round,v=>reais(v,2),Math.round,v=>reais(v,2),v=>reais(v)];
    const final=counts.map(node=>node.textContent);
    counts.forEach((node,i)=>node.setAttribute('aria-label',final[i]));
    function tick(now) {
      const t = motion() ? Math.min(1,(now-start)/400) : 1;
      counts.forEach((node,i)=>{
        node.textContent=t===1?final[i]:formatters[i](values[i]*(1-(1-t)**3));
      });
      if (t<1) counterFrame=requestAnimationFrame(tick);
    }
    const start=performance.now();
    counterFrame=requestAnimationFrame(tick);
  }
  function refresh() {
    const m=period.value, channel=network.value;
    const r=report(m,channel), prev=report(m==='nov'?'out':'nov',channel);
    const portions=[['Google',report(m,'google'),'google'],['Meta',report(m,'meta'),'meta']].filter(s=>channel==='total'||s[2]===channel);
    stats('highlights',[
      ['Investimento',reais(r.spend),'Valor pago às plataformas de anúncios.'],
      ['Leads',number(r.leads),'Pessoas que deixaram uma forma de contato.'],
      ['Custo por lead',reais(r.cpl,2),'Investimento dividido pelos leads.'],
      ['Vendas',number(r.sales),'Negócios registrados como concluídos.'],
      ['Aquisição',reais(r.cpa,2),'Custo por aquisição, verba dividida pelas vendas.'],
      ['Receita',reais(r.revenue),'Valor de vendas atribuído às campanhas.']]);
    stats('metrics',[
      ['Impressões',number(r.impressions),'Exibições, incluindo repetições.'],
      ['Alcance',number(r.reach),'Pessoas distintas que viram os anúncios no exemplo.'],
      ['Cliques',number(r.clicks),'Cliques nos anúncios, não pedidos confirmados.'],
      ['CTR',pct(r.clicks,r.impressions),'Percentual das impressões que geraram cliques.'],
      ['CPC',reais(r.cpc,2),'Custo médio de cada clique.'],
      ['Qualificados',number(r.qualified),'Leads com perfil adequado à oferta.'],
      ['Conversão',pct(r.sales,r.leads),'Percentual dos leads que viraram clientes.'],
      ['ROAS',number(r.roas)+'×','Receita atribuída dividida pela verba de mídia.']]);
    animateCounts(r);
    chart(byId('graph'),portions);
    byId('chart-key').replaceChildren(...portions.map(([name,data,key])=>{
      const tag=element('span',name+' · '+data.leads+' leads');
      tag.className=key;
      return tag;
    }));
    const steps=[['Cliques',r.clicks],['Leads',r.leads],['Qualificados',r.qualified],['Vendas',r.sales]];
    byId('conversion-steps').replaceChildren(...steps.map(([label,value],i)=>{
      const previous=i?steps[i-1][1]:r.clicks;
      const li=element('li',label);
      const total=element('strong',number(value));
      if (i) total.prepend(element('span',pct(value,previous)));
      li.append(total,barChart(value,previous,'funnel-bar'));
      return li;
    }));
    const change = r.leads - prev.leads;
    byId('period-comparison').textContent = Math.abs(change)+' leads a '+(change>0?'mais':'menos')+' que em '+(m==='nov'?'outubro':'novembro')+' ('+prev.leads+').';
    byId('distribution').replaceChildren(...portions.map(([label,data,key])=>{
      const part=element('div',label+' · '+reais(data.spend)+' ('+pct(data.spend,r.spend)+')');
      part.append(barChart(data.spend,r.spend,key));
      return part;
    }));
  }
  [period,network].forEach(el=>el.addEventListener('change',()=>{refresh();measure('usar_demo');}));
  refresh();
}

// Currency and rates are converted to cents and basis points before truncating counts.
export function estimate(media,cpl,quality,closing,ticket) {
  const units = n => Math.round(n*100);
  const leads = Math.floor(units(media)/units(cpl));
  const qualified = Math.floor(leads*units(quality)/10000);
  const sales = Math.floor(qualified*units(closing)/10000);
  const revenue = Number(BigInt(sales)*BigInt(units(ticket)))/100;
  return {leads,qualified,sales,cpa:ratio(media,sales),revenue,roas:ratio(revenue,media)};
}
function calculator(root,measure) {
  const fields=[...root.querySelectorAll('#assumptions input[type=number]')];
  const note=root.querySelector('.calc-error');
  const sliders=fields.map(el=>root.querySelector('[data-for="'+el.id+'"]'));
  const output=[...root.querySelectorAll('.projection dd')];
  const ratioBar=root.querySelector('.conversion-ratio');
  const caps=sliders.map(el=>Number(el.max));
  let used=false;
  function update() {
    const invalid=fields.some(el=>!el.validity.valid);
    note.textContent=invalid?'Confira os valores. Use verba e custo positivos, percentuais de 0 a 100 e até duas casas decimais.':'';
    ratioBar.hidden=invalid;
    byId('take-estimate').hidden=invalid;
    if (invalid) {
      output.forEach(el=>el.textContent='—');
      return;
    }
    const result=estimate(...fields.map(input=>input.valueAsNumber));
    for (const [key,v] of Object.entries(result)) {
      const label=byId('est-'+key);
      const text=['cpa','revenue'].includes(key)?reais(v,2):number(v)+(key==='roas'?'×':'');
      if (text===label.textContent) continue;
      label.textContent=text;
      if(motion() && !label.getAnimations().length) label.animate([{opacity:.58,transform:'translateY(2px)'},{opacity:1,transform:'none'}],{duration:170});
    }
    const {leads,qualified,sales}=result;
    byId('bar-quality').setAttribute('width',leads?300*qualified/leads:0);
    byId('bar-sales').setAttribute('width',leads?300*sales/leads:0);
    byId('estimate-label').textContent=leads?pct(qualified,leads)+' dos leads se qualificam e '+pct(sales,leads)+' viram vendas.':'A verba é menor que o custo por lead.';
  }
  function sync(field,index){
    const slider=sliders[index];
    if (!field.validity.valid) return;
    // Keep the scale stable while dragging after a larger value was entered.
    slider.max=Math.max(Number(slider.max),field.valueAsNumber);
    slider.value=field.value;
    slider.setAttribute('aria-valuetext',index===2||index===3?number(field.valueAsNumber)+'%':reais(field.valueAsNumber,2));
  }
  fields.forEach((field,i)=>{
    const slider=sliders[i],increment=Number(slider.dataset.increment);
    slider.disabled=false;
    sync(field,i);
    field.addEventListener('input',()=>{
      if (!used) measure('simular_investimento');
      used=true; sync(field,i); update();
    });
    function slide(value){
      field.value=Math.min(Number(slider.max),Math.max(Number(slider.min),value)).toFixed(2).replace(/\.00$/,'');
      field.dispatchEvent(new Event('input'));
    }
    slider.addEventListener('input',()=>{
      const value=slider.valueAsNumber;
      slide(value===Number(slider.max)?value:Math.round(value/increment)*increment);
    });
    slider.addEventListener('keydown',e=>{
      const direction={ArrowRight:1,ArrowUp:1,ArrowDown:-1,ArrowLeft:-1}[e.key];
      if(direction){e.preventDefault(); slide(slider.valueAsNumber+direction*increment)}
    });
  });
  byId('reset-estimates').addEventListener('click',()=>{
    fields.forEach((field,i)=>{field.value=field.defaultValue;sliders[i].max=caps[i];sync(field,i)});
    update();
  });
  update();
}
export function mount(root, measure) {
  ({crm:kanban,painel:dashboard,simulador:calculator})[root.dataset.lab](root,measure);
}
