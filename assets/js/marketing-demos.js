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
function motion() { return !matchMedia('(prefers-reduced-motion: reduce)').matches; }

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
  function open(id) {
    current = id;
    const [name,company,source,item,value,date] = leads[id];
    byId('lead-name').textContent = name;
    const details = [['Empresa',company],['Origem',source],['Interesse',item],['Valor estimado',reais(value)],['Entrada', date],['Próxima ação', nextAction[stages[id]]]];
    dialog.querySelector('dl').replaceChildren(...details.flatMap(([k,v])=>[element('dt',k),element('dd',v)]));
    status.selectedIndex = stages[id];
    dialog.returnValue = '';
    dialog.showModal();
    measure('usar_demo');
  }
  function render(moved,focus=false) {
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
      card.append(element('small',source),element('strong',name),element('span',company),element('b',reais(value)));
      card.addEventListener('click',()=>open(id));
      card.addEventListener('dragstart',event=>{
        dragging=id;
        event.dataTransfer.setData('text/plain', String(id));
        event.dataTransfer.effectAllowed='move';
        card.classList.add('moving');
      });
      columns[step].querySelector('div').append(card);
      if (id === moved) {
        if (motion()) card.animate([{opacity:.2,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:280});
        if (focus) {
          card.focus({preventScroll:true});
          card.scrollIntoView({behavior:'instant',block:'nearest',inline:'nearest'});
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
      stages[id]=index;
      render(id);
      measure('usar_demo');
    });
  });
  dialog.addEventListener('close',()=>{
    if (dialog.returnValue !== 'save') return;
    stages[current]=status.selectedIndex;
    render(current,true);
  });
  filter.addEventListener('change',()=>{
    render();
    const first = board.querySelector('button');
    if (first) board.scrollLeft = first.closest('section').offsetLeft;
    measure('usar_demo');
  });
  byId('restore').addEventListener('click',()=>{
    filter.value=''; board.scrollLeft=0; stages=leads.map(row=>row[6]); render();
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
    const values=[r.spend,r.leads,r.cpl,r.sales,r.revenue,r.roas];
    const formatters=[v=>reais(v),Math.round,v=>reais(v,2),Math.round,v=>reais(v),v=>number(v)+'×'];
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
      ['Receita',reais(r.revenue),'Valor de vendas atribuído às campanhas.'],
      ['ROAS',number(r.roas)+'×','Receita atribuída dividida pela verba de mídia.']]);
    stats('metrics',[
      ['Impressões',number(r.impressions),'Exibições, incluindo repetições.'],
      ['Alcance',number(r.reach),'Pessoas distintas que viram os anúncios no exemplo.'],
      ['Cliques',number(r.clicks),'Cliques nos anúncios, não pedidos confirmados.'],
      ['CTR',pct(r.clicks,r.impressions),'Percentual das impressões que geraram cliques.'],
      ['CPC',reais(r.cpc,2),'Custo médio de cada clique.'],
      ['Qualificados',number(r.qualified),'Leads com perfil adequado à oferta.'],
      ['Conversão',pct(r.sales,r.leads),'Percentual dos leads que viraram clientes.'],
      ['Aquisição',reais(r.cpa,2),'Custo por aquisição, verba dividida pelas vendas.']]);
    animateCounts(r);
    chart(byId('graph'),portions);
    byId('chart-key').replaceChildren(...portions.map(([name,data,key])=>{
      const tag=element('span',name+' · '+data.leads+' leads');
      tag.className=key;
      return tag;
    }));
    byId('conversion-steps').replaceChildren(...[['Cliques',r.clicks],['Leads',r.leads],['Qualificados',r.qualified],['Vendas',r.sales]].map(([label,value])=>{
      const li=element('li',label); li.append(element('strong',number(value))); return li;
    }));
    const change = r.leads - prev.leads;
    byId('period-comparison').textContent = Math.abs(change)+' leads a '+(change>0?'mais':'menos')+' que em '+(m==='nov'?'outubro':'novembro')+' ('+prev.leads+').';
    byId('distribution').replaceChildren(...portions.map(([label,data])=>element('strong',label+' · '+reais(data.spend)+' ('+pct(data.spend,r.spend)+')')));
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
  const fields=[...root.querySelectorAll('#assumptions input')];
  const note=root.querySelector('.calc-error');
  let used=false;
  function update() {
    const invalid=fields.find(el=>!el.validity.valid);
    if (invalid) {
      note.textContent='Confira os valores. Use verba e custo positivos, percentuais de 0 a 100 e até duas casas decimais.';
      root.querySelectorAll('dd').forEach(el=>el.textContent='—');
      byId('take-estimate').hidden=true;
      return;
    }
    note.textContent='';
    byId('take-estimate').hidden=false;
    const result=estimate(...fields.map(input=>input.valueAsNumber));
    for (const [key,v] of Object.entries(result)) {
      byId('est-'+key).textContent = ['cpa','revenue'].includes(key)?reais(v,2):number(v)+(key==='roas'?'×':'');
    }
  }
  fields.forEach(input=>input.addEventListener('input',()=>{
    if (!used) measure('simular_investimento');
    used=true; update();
  }));
  byId('reset-estimates').addEventListener('click',()=>{fields.forEach(el=>el.value=el.defaultValue);update();});
  update();
}
export function mount(root, measure) {
  ({crm:kanban,painel:dashboard,simulador:calculator})[root.dataset.lab](root,measure);
}
