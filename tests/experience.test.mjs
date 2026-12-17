import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Event fixtures exercise DOM-facing behavior without a browser or external requests.
class Element {
  constructor(document, id='') {
    this.document=document;this.id=id;this.dataset={};this.attributes={};this.listeners={};
    this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.scrollTop=0;this.scrollLeft=0;
    const classes=new Set();
    this.classList={add:(...xs)=>xs.forEach(x=>classes.add(x)),remove:(...xs)=>xs.forEach(x=>classes.delete(x)),contains:x=>classes.has(x),toggle:(x,state)=>{const on=state??!classes.has(x);on?classes.add(x):classes.delete(x);return on;}};
  }
  setAttribute(name,value){this.attributes[name]=String(value);}
  getAttribute(name){return this.attributes[name]??null;}
  removeAttribute(name){delete this.attributes[name];if(name==='src')delete this.src;}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  emit(type,event={}){return Promise.all((this.listeners[type]||[]).map(fn=>fn({target:this,...event})));}
  focus(){this.document.activeElement=this;}
  closest(){return null;}
  replaceChildren(...children){this.childNodes=children;}
}
function documentFixture(){
  const elements=new Map();
  const document={activeElement:null,listeners:{},getElementById:id=>elements.get(id)||null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:Element.prototype.addEventListener,emit:Element.prototype.emit,documentElement:{scrollHeight:2000}};
  document.body=new Element(document);
  const element=id=>{const el=new Element(document,id);elements.set(id,el);return el;};
  return {document,element};
}
const file=name=>readFileSync(new URL(`../assets/js/${name}`,import.meta.url),'utf8');

test('campaign simulator keeps the selected example, computes an average and carries only the monthly budget to the proposal', async () => {
  const {document,element}=documentFixture();
  const sector=element('sector');
  sector.options=[
    {value:'Pet shop',dataset:{query:'banho e tosa'}},
    {value:'Materiais de construção',dataset:{example:'materiais',query:'preço da placa de drywall'}},
    {value:'Instalação de drywall',dataset:{example:'instalacao',query:'instalador de drywall no Rio'}},
  ];
  Object.defineProperty(sector,'value',{get(){return this.options[this.selectedIndex].value;}});
  for (const id of ['query','headline','ad','daily-average','clicks','leads','sales','insight','reset']) element(id);
  for (const [id,value] of Object.entries({budget:1000,cpc:2.5,rate:10,close:25})) {
    const input=element(id);
    input.defaultValue=input.value=String(value);
    Object.defineProperty(input,'valueAsNumber',{get(){return Number(this.value);}});
    element(id+'Out');
  }
  const link=element('scenario-proposal');
  link.href='https://example.org/contact.html?service=trafego';
  const script=readFileSync(new URL('../assets/demos/trafego/simulador.js',import.meta.url),'utf8');
  runInNewContext(script,{document,URL,URLSearchParams,location:{search:'?exemplo=instalacao'}});
  const get=id=>document.getElementById(id);
  assert.equal(get('query').textContent,sector.options[2].dataset.query);
  assert.match(get('daily-average').textContent,/32,89/);
  assert.equal(get('leads').textContent,'40');
  sector.selectedIndex=1;
  await sector.emit('change');
  get('budget').value='1500';
  await get('budget').emit('input');
  const proposal=new URL(link.href);
  assert.equal(proposal.searchParams.get('service'),'trafego');
  assert.match(proposal.searchParams.get('project'),/materiais de construção/);
  assert.match(proposal.searchParams.get('plan'),/1\.500,00 por mês/);
  assert.match(get('daily-average').textContent,/49,34/);
  assert.equal(get('leads').textContent,'60');
  await get('reset').emit('click');
  assert.equal(sector.selectedIndex,2);
  assert.equal(get('budget').value,'1000');
});

function previewFixture(supported=true){
  const {document,element}=documentFixture();
  for(const id of ['preview-dialog','preview-image','preview-title','preview-caption','preview-load-status','preview-original','preview-stage','preview-zoom','preview-close','preview-minus','preview-fit','preview-percent','preview-paging','preview-page-count','preview-prev','preview-next'])element(id);
  const dialog=document.getElementById('preview-dialog');
  const stage=document.getElementById('preview-stage'),image=document.getElementById('preview-image');
  stage.clientWidth=800;stage.clientHeight=500;
  stage.getBoundingClientRect=()=>({left:0,top:0,width:800,height:500});
  image.style={};
  image.getBoundingClientRect=()=>({left:0,top:0,width:parseFloat(image.style.width)||800,height:500});
  if(supported)dialog.showModal=()=>{dialog.open=true;};
  dialog.close=()=>{dialog.open=false;dialog.emit('close');};
  dialog.getBoundingClientRect=()=>({left:16,top:16,right:1000,bottom:700});
  const link=element('link');link.href='https://example.com/assets/previews/product.png';
  link.dataset={previewTitle:'Produto de teste',previewCaption:'Dados de demonstração',previewAlt:'Planilha com preços e margens'};
  link.closest=selector=>selector==='a[data-preview]'?link:null;
  runInNewContext(file('preview.js'),{document,URL,location:{href:'https://example.com/repertoire.html',origin:'https://example.com'}});
  const click=async extra=>{const event={target:link,button:0,preventDefault(){event.prevented=true;},...extra};await document.emit('click',event);return event;};
  return {document,dialog,link,click,get:id=>document.getElementById(id)};
}
test('preview preserves modified-click and unsupported-browser image navigation',async()=>{
  const f=previewFixture();
  assert.equal((await f.click({ctrlKey:true})).prevented,undefined);
  assert.ok(!f.dialog.open);
  const unsupported=previewFixture(false);
  assert.equal((await unsupported.click()).prevented,undefined);
  assert.equal(unsupported.link.href,'https://example.com/assets/previews/product.png');
});
test('preview opens, zooms, restores focus and leaves a working original link after image failure',async()=>{
  const f=previewFixture(),image=f.get('preview-image'),stage=f.get('preview-stage'),zoom=f.get('preview-zoom');
  assert.equal((await f.click()).prevented,true);
  assert.equal(f.dialog.open,true);
  assert.equal(f.get('preview-title').textContent,'Produto de teste');
  assert.equal(image.alt,'Planilha com preços e margens');
  assert.equal(f.get('preview-original').href,f.link.href);
  image.naturalWidth=1440;image.naturalHeight=900;await image.emit('load');
  assert.equal(image.hidden,false);assert.equal(zoom.disabled,false);
  await zoom.emit('click');assert.equal(stage.classList.contains('is-zoomed'),true);
  assert.equal(f.get('preview-percent').textContent,'150%');
  assert.equal(image.style.width,'1200px');
  await zoom.emit('click');await zoom.emit('click');
  assert.equal(zoom.disabled,true);
  await f.get('preview-minus').emit('click');
  assert.equal(f.get('preview-percent').textContent,'200%');
  await f.get('preview-fit').emit('click');
  assert.equal(stage.classList.contains('is-zoomed'),false);
  assert.equal(image.style.width,'800px');
  await f.get('preview-close').emit('click');
  assert.equal(f.dialog.open,false);assert.equal(f.document.activeElement,f.link);
  assert.equal(f.document.body.classList.contains('preview-open'),false);
  assert.equal(image.src,undefined);
  await f.click();await image.emit('error');
  assert.equal(image.hidden,true);assert.equal(zoom.disabled,true);
  assert.match(f.get('preview-load-status').textContent,/Abrir original/);
  assert.equal(f.get('preview-original').href,f.link.href);
  await f.dialog.emit('click',{target:f.dialog,clientX:2,clientY:2});
  assert.equal(f.dialog.open,false);
});

test('gallery pages through distinct images and resets zoom between projects', async () => {
  const f=previewFixture(),other={href:'https://example.com/second.webp',dataset:{previewGroup:'vitrine',previewTitle:'Agenda'}};
  f.link.dataset.previewGroup='vitrine';
  f.document.querySelectorAll=()=>[f.link,{...f.link},other];
  await f.click();
  assert.equal(f.get('preview-page-count').textContent,'1 de 2');
  await f.get('preview-next').emit('click');
  assert.equal(f.get('preview-title').textContent,'Agenda');
  assert.equal(f.get('preview-percent').textContent,'100%');
  await f.get('preview-prev').emit('click');
  assert.equal(f.get('preview-image').src,f.link.href);
});

test('mobile menu isolates background, cycles focus and restores it on Escape or section navigation',async()=>{
  const {document,element}=documentFixture();
  const button=element('menu-button'),nav=element('main-nav'),main=element('main-content'),section=element('solucoes'),footer=element('footer');
  const links=[element('solution-link'),element('contact-link')];
  links[0].href='https://example.com/index.html#solucoes';links[1].href='https://example.com/contact.html';
  nav.querySelectorAll=()=>links;
  document.querySelector=selector=>selector==='.menu-toggle'?button:selector==='.site-footer'?footer:null;
  const mobile={matches:true,addEventListener(type,fn){this.changed=fn;}};
  runInNewContext(file('site.js'),{document,window:{},URL,location:{href:'https://example.com/',origin:'https://example.com',pathname:'/'},matchMedia:q=>q.includes('max-width')?mobile:{matches:true,addEventListener(){}},addEventListener(){},innerHeight:800,scrollY:0});
  await button.emit('click');
  assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(main.inert,true);assert.equal(footer.inert,true);
  links[1].focus();await document.emit('keydown',{key:'Tab',preventDefault(){}});
  assert.equal(document.activeElement,button);
  await document.emit('keydown',{key:'Escape',preventDefault(){}});
  assert.equal(main.inert,false);assert.equal(document.activeElement,button);
  await button.emit('click');await nav.emit('click',{target:{closest:()=>links[0]}});
  assert.equal(document.activeElement,section);assert.equal(main.inert,false);
  await button.emit('click');mobile.matches=false;mobile.changed();
  assert.equal(button.getAttribute('aria-expanded'),'false');assert.equal(footer.inert,false);
});

function contactFixture({online=true,phone='',search='',message='Preciso de um site para apresentar os produtos da minha loja.',service='financeiro'}={}){
  const {document,element}=documentFixture(),form=element('secure-contact-form');
  const fields={name:'Pessoa de teste',email:'teste@example.com',service,message,phone,company:'',budget:'',areas:'',priority:'',channel:'',maps:'',access_key:'public-form-id'};
  form.elements={};
  for(const [name,value] of Object.entries(fields)){const input=element(name);input.name=name;input.value=value;form.elements[name]=input;const error=element(name+'-error');error.hidden=true;}
  form.elements.service.selectedOptions=[{textContent:'Sistema financeiro'}];
  form.elements.botcheck={checked:false};
  form.dataset.whatsapp='5521999991000';
  const chat=element('proposal-chat');
  element('whatsapp-contact').href='https://wa.me/' + form.dataset.whatsapp;
  const enquiryLabel=element('enquiry-label');
  enquiryLabel.textContent='O que você precisa?';
  enquiryLabel.dataset.trafficCopy='Qual produto ou serviço quer anunciar?';
  const campaign = element('campaign-fields');
  campaign.hidden = campaign.disabled = true;
  document.querySelectorAll=selector=>selector==='[data-traffic-copy]'?[enquiryLabel]:[];
  for(const id of ['form-status','message-length','contact-interest'])element(id);
  const optional=element('optional');optional.open=false;
  form.elements.phone.closest=selector=>selector==='details'?optional:null;
  const button=element('proposal-email');button.childNodes=[{textContent:'Começar a conversa',cloneNode(){return {...this};}}];
  form.querySelector=()=>button;
  form.querySelectorAll=()=>Object.values(form.elements).filter(input=>input.attributes?.['aria-invalid']);
  form.reportValidity=()=>true;
  const requests=[],destinations=[],storage=new Map(),globalEvents={};let now=100000;
  const navigator={onLine:online};
  const context={document,navigator,URL,URLSearchParams,AbortController,setTimeout,clearTimeout,Date:class extends Date{static now(){return now;}},location:{search,assign:x=>destinations.push(x)},sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},addEventListener:(type,fn)=>{globalEvents[type]=fn;},FormData:class{constructor(){return Object.entries(form.elements).filter(([,x])=>'value' in x).map(([k,x])=>[k,x.value]);}},fetch:async(url,options)=>{requests.push({url,payload:JSON.parse(options.body)});if(requests.length===1)throw new TypeError('Offline');return {ok:true,status:200,json:async()=>({success:true})};}};
  runInNewContext(file('contact-bundle.js'),context);
  return {form,document,button,optional,navigator,requests,destinations,storage,globalEvents,advance:ms=>{now+=ms;},submit:()=>form.emit('submit',{submitter:button,preventDefault(){}}),chat:()=>form.emit('submit',{submitter:chat,preventDefault(){}})};
}
test('contact preserves written content, reveals invalid optional fields and explains offline state without sending',async()=>{
  const f=contactFixture({online:false,phone:'123',search:'?service=web&project=Novo%20produto'});
  assert.equal(f.form.noValidate,true);
  assert.equal(f.form.elements.service.value,'financeiro');
  assert.match(f.form.elements.message.value,/minha loja/);
  await f.submit();assert.equal(f.optional.open,true);assert.equal(f.document.activeElement,f.form.elements.phone);
  assert.equal(f.form.elements.phone.getAttribute('aria-invalid'),'true');assert.equal(f.requests.length,0);
  f.form.elements.phone.value='';await f.submit();
  assert.match(f.document.getElementById('form-status').textContent,/sem conexão/);
  assert.equal(f.requests.length,0);assert.equal(f.storage.size,0);
  f.navigator.onLine=true;f.globalEvents.online();
  assert.match(f.document.getElementById('form-status').textContent,/conexão voltou/);
});
test('failed contact remains editable, explains retry cooldown and redirects only after a confirmed successful retry',async()=>{
  const f=contactFixture(),original=f.form.elements.message.value;
  f.form.dataset.confirmation='thanks.html?v=current';
  await f.submit();
  assert.equal(f.requests.length,1);assert.equal(f.destinations.length,0);
  assert.equal(f.form.elements.message.value,original);assert.equal(f.button.disabled,false);
  assert.equal(f.form.getAttribute('aria-busy'),null);
  assert.match(f.document.getElementById('form-status').textContent,/campos foram preservados/);
  assert.deepEqual([...f.storage.keys()],['matriz-contact-attempt']);
  await f.submit();assert.equal(f.requests.length,1);
  assert.match(f.document.getElementById('form-status').textContent,/15 segundos/);
  f.advance(15000);await f.submit();
  assert.equal(f.requests.length,2);assert.deepEqual(f.destinations,['thanks.html?v=current']);
  assert.equal(f.requests[1].payload.Projeto,'Sistema financeiro');
  assert.equal(f.button.disabled,false);
});


test('paid traffic links preselect the enquiry and submit the matching service',async()=>{
  const f=contactFixture({service:'',message:'',search:'?service=trafego&project=Tr%C3%A1fego%20pago'});
  assert.equal(f.form.elements.service.value,'trafego');
  assert.match(f.form.elements.message.value,/Tenho interesse em Tráfego pago/);
  assert.match(f.form.elements.message.value,/gestão e a verba/);
  assert.match(f.document.getElementById('enquiry-label').textContent,/produto ou serviço/);
  f.form.elements.budget.value='R$ 800';
  await f.submit();
  assert.equal(f.requests.length,1);
  assert.equal(f.requests[0].payload.Projeto,'Tráfego pago');
  assert.match(f.requests[0].payload.Investimento,/R\$ 800 .*verba mensal para anúncios/);
  await f.chat();
  assert.match(new URL(f.destinations[0]).searchParams.get('text'),/R\$ 800 .*verba mensal para anúncios/);
  f.form.elements.service.value='web';
  await f.form.elements.service.emit('change');
  assert.equal(f.document.getElementById('enquiry-label').textContent,'O que você precisa?');
});

test('campaign details are optional, sent on both channels and excluded when switching service', async () => {
  const f=contactFixture({service:'',message:'',search:'?service=trafego&objetivo=Definir+a+verba+inicial+para+anunciar+no+Google'});
  const group=f.document.getElementById('campaign-fields'), fields=f.form.elements;
  assert.equal(group.hidden,false);
  assert.equal(group.disabled,false);
  assert.match(fields.message.value,/definir a verba inicial/);
  assert.match(new URL(f.document.getElementById('whatsapp-contact').href).searchParams.get('text'),/definir a verba inicial/);
  const details={areas:'Tijuca e Centro',priority:'Produtos e serviços',channel:'WhatsApp e ligações',maps:'Ainda não'};
  for(const [key,value] of Object.entries(details)) fields[key].value=value;
  await f.chat();
  await f.submit();
  const text=new URL(f.destinations[0]).searchParams.get('text');
  for(const value of Object.values(details)){
    assert.ok(text.includes(value));
    assert.ok(Object.values(f.requests[0].payload).includes(value));
  }
  fields.service.value='web';
  await fields.service.emit('change');
  assert.equal(group.hidden,true);
  assert.equal(group.disabled,true);
  fields.message.value='Preciso de um site para minha loja.';
  f.advance(15000);
  await f.submit();
  await f.chat();
  const changed=new URL(f.destinations.at(-1)).searchParams.get('text');
  for(const value of Object.values(details)){
    assert.ok(!changed.includes(value));
    assert.ok(!Object.values(f.requests.at(-1).payload).includes(value));
  }
});

test('the direct WhatsApp shortcut carries the simulated budget only for the original service', async () => {
  const query = new URLSearchParams({service:'trafego', project:'Tráfego pago para construção civil', plan:'R$ 1.050,00 por mês em mídia'});
  const f = contactFixture({service:'', message:'', search:'?' + query});
  const greeting = () => new URL(f.document.getElementById('whatsapp-contact').href).searchParams.get('text');
  assert.ok(greeting().includes(query.get('project')));
  assert.ok(greeting().includes(query.get('plan')));
  f.form.elements.service.value = 'web';
  await f.form.elements.service.emit('change');
  assert.doesNotMatch(greeting(), /construção|1\.050/);
});

test('changing service clears an untouched suggestion and keeps the visitor’s description',async()=>{
  const fixture=contactFixture({service:'',message:'',search:'?service=web&project=Coffee%20Five'});
  const {service,message}=fixture.form.elements;
  assert.match(message.value,/Coffee Five/);
  service.value='sistemas';
  await service.emit('change');
  assert.equal(message.value,'');
  assert.match(message.placeholder,/pet shop/);
  message.value='Quero organizar os clientes da minha loja.';
  service.value='financeiro';
  await service.emit('change');
  assert.equal(message.value,'Quero organizar os clientes da minha loja.');
  assert.match(message.placeholder,/caixa/);
});

test('opening the studio chat carries the form data without submitting a second enquiry', async () => {
  const f = contactFixture({service:'trafego',message:'Divulgar serviços de reforma & pintura.',phone:'(11) 98888-1234'});
  await f.chat();
  assert.equal(f.requests.length, 0);
  assert.equal(f.destinations.length, 1);
  const chat = new URL(f.destinations[0]);
  assert.equal(chat.origin + chat.pathname, 'https://wa.me/5521999991000');
  for (const value of ['Pessoa de teste','teste@example.com','Tráfego pago',f.form.elements.message.value,'(11) 98888-1234']) {
    assert.ok(chat.searchParams.get('text').includes(value));
  }
});
