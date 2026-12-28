import { SERVICE_LABELS, LEGACY_SERVICES, cleanText, validateFields, createPayload, proposalChat, sendContact } from './contact-core.js';
const form = document.getElementById('secure-contact-form');
if (form) {
  form.dataset.enhanced = 'true';
  form.noValidate = true;
  const chatButton = document.getElementById('proposal-chat');
  if (chatButton) chatButton.hidden = false;
  const status = document.getElementById('form-status');
  const button = document.getElementById('proposal-email');
  const buttonLabel = [...button.childNodes].map(node => node.cloneNode(true));
  const params = new URLSearchParams(location.search);
  const requestedService = params.get('service');
  const mapped = Object.hasOwn(SERVICE_LABELS,requestedService) ? requestedService : (Object.hasOwn(LEGACY_SERVICES,requestedService) ? LEGACY_SERVICES[requestedService] : undefined);
  if (mapped && !form.elements.service.value) form.elements.service.value = mapped;
  const project = cleanText(params.get('project'), 100);
  const plan = cleanText(params.get('plan'), 60);
  const goal = mapped ? cleanText(params.get('objetivo'), 90) : '';
  const packageField = form.elements.pacote;
  const requestedPackage = params.get('pacote');
  if (packageField && mapped === 'trafego' && requestedPackage) {
    const selected = [...packageField.options].find(option => option.dataset.key === requestedPackage);
    if (selected && !packageField.value) packageField.value = selected.value;
  }
  const description = form.elements.message;
  const serviceField = form.elements.service;
  let initialMessage = goal ? 'Meu objetivo é ' + goal[0].toLocaleLowerCase('pt-BR') + goal.slice(1) + '. ' : '';
  if (project || plan) {
    const offer = project || (mapped === 'trafego' ? 'tráfego pago' : 'uma solução');
    const question = mapped === 'trafego'
      ? 'Quero conhecer o valor da gestão e a verba para os anúncios.'
      : 'Gostaria de entender as opções, o prazo e o investimento.';
    initialMessage = `Tenho interesse em ${offer}${plan ? `, com ${plan} como referência` : ''}. ${question} `;
  }
  const packageMessage = () => 'Quero uma proposta para ' + packageField.value + '. Gostaria de entender o que está incluído e o investimento.';
  if (mapped === 'trafego' && packageField?.value && !plan) initialMessage = packageMessage();
  if (!description.value) description.value = initialMessage;
  const count = document.getElementById('message-length');
  const updateLength = () => {
    if (count) count.textContent = `${description.value.length.toLocaleString('pt-BR')} / 2.500`;
  };
  const hints = {
    financeiro: 'Quero saber quais contas vencem nesta semana e quanto entrou no caixa.',
    web: 'Tenho uma confeitaria e quero que o cliente veja os sabores e peça pelo WhatsApp.',
    sistemas: 'Tenho um pet shop e preciso reunir os clientes, as propostas e os horários.',
    planilhas: 'Quero calcular o preço dos meus produtos a partir do custo e da margem.',
    trafego: 'Vendo placas de drywall e também faço instalações. Quero priorizar a venda de materiais.',
  };
  const whatsapp = document.getElementById('whatsapp-contact');
  const campaign = document.getElementById('campaign-fields');
  const serviceCopy = [...document.querySelectorAll('[data-traffic-copy]')].map(node => [node, node.textContent]);
  const updateService = () => {
    const value = serviceField.value;
    if (campaign) {
      campaign.disabled = campaign.hidden = value !== 'trafego' || packageField?.value === 'CRM e Inteligência Comercial';
    }
    if (packageField) {
      packageField.disabled = document.getElementById('plan-field').hidden = value !== 'trafego';
      const maps = form.elements.maps;
      maps.disabled = maps.closest('.field').hidden = packageField.value.startsWith('Meta ');
      const crmOnly = value === 'trafego' && packageField.value === 'CRM e Inteligência Comercial';
      const optional = form.elements.budget.closest('details').querySelector('summary');
      optional.dataset.trafficCopy = crmOnly ? 'Informar empresa (opcional)' : 'Informar empresa ou verba mensal (opcional)';
      form.elements.budget.disabled = form.elements.budget.closest('.field').hidden = crmOnly;
    }
    for (const [node, original] of serviceCopy) {
      node.textContent = value === 'trafego' ? node.dataset.trafficCopy : original;
    }
    description.placeholder = hints[value] || 'Conte o que faz hoje e o que gostaria de facilitar.';
    if (whatsapp) {
      const link = new URL(whatsapp.href);
      const label = SERVICE_LABELS[value];
      let greeting = label && value !== 'outro'
        ? 'Olá, Gabriel! Tenho interesse em ' + label + '.'
        : 'Olá, Gabriel! Quero conversar sobre o meu negócio com a MATRIZ.';
      if (value === 'trafego' && packageField?.value) {
        greeting = 'Olá, Gabriel! ' + packageMessage();
      } else if (plan && value === mapped) {
        greeting = 'Olá, Gabriel! ' + initialMessage.trim();
      } else if (goal && value === mapped) {
        greeting += ' ' + initialMessage.trim();
      } else if (project && project !== label && value === mapped) {
        greeting += ' Minha referência no site é ' + project + '.';
      }
      link.searchParams.set('text', greeting);
      whatsapp.href = link.href;
    }
  };
  updateService();
  updateLength();
  serviceField.addEventListener('change', () => {
    if (description.value === initialMessage) description.value = '';
    if (!description.value && (serviceField.value === mapped || serviceField.value === 'trafego' && packageField?.value)) {
      description.value = initialMessage;
    }
    updateService();
    updateLength();
  });
  packageField?.addEventListener('change', () => {
    const untouched = description.value === initialMessage;
    initialMessage = packageField.value ? packageMessage() : '';
    if (untouched) description.value = initialMessage;
    updateService();
    updateLength();
  });
  description.addEventListener('input', updateLength);
  const attemptKey = 'matriz-contact-attempt';
  const getLast = () => { try { return Number(sessionStorage.getItem(attemptKey)) || 0; } catch { return 0; } };
  const saveLast = value => { try { sessionStorage.setItem(attemptKey,String(value)); } catch { /* Private mode can disable storage. */ } };
  let lastAttempt = getLast();
  let sending = false;
  const message = (text, state) => { status.textContent=text; status.dataset.state=state; };
  addEventListener('online', () => {
    if (status.dataset.state === 'offline') message('A conexão voltou. Você pode tentar enviar novamente.','ready');
  });
  const clearError = event => {
    if (!event.target.name) return;
    event.target.removeAttribute('aria-invalid');
    const note = document.getElementById(`${event.target.id}-error`);
    if (note) { note.hidden=true; note.textContent=''; }
  };
  form.addEventListener('input', clearError);
  form.addEventListener('change', clearError);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.elements.botcheck.checked) return;
    const fields = Object.fromEntries(new FormData(form));
    const errors = validateFields(fields);
    for (const input of form.querySelectorAll('[aria-invalid]')) clearError({target:input});
    for (const [name,text] of Object.entries(errors)) {
      const input = form.elements[name], note = document.getElementById(`${name}-error`);
      input.setAttribute('aria-invalid','true');
      const optional = input.closest('details');
      if (optional) optional.open = true;
      if (note) { note.textContent=text; note.hidden=false; }
    }
    if (Object.keys(errors).length || !form.reportValidity()) {
      form.elements[Object.keys(errors)[0]]?.focus();
      message('Confira os campos indicados antes de enviar.','error'); return;
    }
    if (navigator.onLine === false) { message('Você está sem conexão. Seus campos continuam aqui; envie quando a conexão voltar.','offline'); return; }
    if (chatButton && event.submitter !== button) {
      globalThis.matrizMeasure?.('solicitar_proposta');
      globalThis.matrizMeasure?.('clicar_whatsapp');
      location.assign(proposalChat(fields, form.dataset.whatsapp));
      return;
    }
    const remaining = Math.ceil((15000-(Date.now()-lastAttempt))/1000);
    if (remaining > 0) { message(`Aguarde ${remaining} ${remaining === 1 ? 'segundo' : 'segundos'} antes de tentar novamente.`,'error'); return; }
    lastAttempt=Date.now();saveLast(lastAttempt);sending=true;
    button.disabled=true;button.textContent='Enviando…';form.setAttribute('aria-busy','true');
    message('Enviando sua mensagem.','pending');
    try {
      await sendContact(createPayload(fields,form.elements.access_key.value));
      globalThis.matrizMeasure?.('solicitar_proposta');
      location.assign(form.dataset.confirmation || 'thanks.html');
    } catch (error) {
      if (error.name === 'AbortError') message('O envio demorou mais que o esperado. Seus campos foram preservados. Tente novamente.','error');
      else if (error.message === 'RATE_LIMIT') message('O serviço recebeu muitas tentativas. Aguarde um pouco e tente novamente.','error');
      else message('Não foi possível enviar agora. Seus campos foram preservados. Tente novamente ou use o WhatsApp indicado nesta página.','error');
    } finally {
      sending=false;button.disabled=false;button.replaceChildren(...buttonLabel.map(node => node.cloneNode(true)));form.removeAttribute('aria-busy');
    }
  });
}
