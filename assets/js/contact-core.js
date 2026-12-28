export const SERVICE_LABELS = Object.freeze({financeiro:'Sistema financeiro',web:'Sites',sistemas:'Sistemas para negócios',planilhas:'Planilhas de controle',trafego:'Tráfego pago',outro:'Preciso de ajuda para escolher'});
export const LEGACY_SERVICES = Object.freeze({clientflow:'sistemas',finance:'financeiro',custom:'sistemas',vertical:'sistemas',landing:'web',site:'web',sites:'web','site-panel':'web',commerce:'web',spreadsheet:'planilhas',automacao:'planilhas',dados:'planilhas',data:'planilhas',analytics:'planilhas',ia:'sistemas',ai:'sistemas',api:'sistemas',mvp:'sistemas',evolucao:'sistemas',deploy:'sistemas',security:'sistemas',other:'outro'});
export function cleanText(value, max = 2500) {
  const text = String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ').replace(/[ \t]{3,}/g, ' ').trim();
  // A length limit can fall between the two code units of an emoji.
  return text.slice(0, max).replace(/[\uD800-\uDBFF]$/, '').replace(/[\uD800-\uDFFF]/gu, '\uFFFD');
}
export function validateFields(fields) {
  const errors = {};
  if (cleanText(fields.name,80).length < 2) errors.name='Informe seu nome com pelo menos 2 caracteres.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanText(fields.email,160))) errors.email='Confira o email informado.';
  const phone = cleanText(fields.phone,25);
  if (phone && !whatsappNumber(phone)) errors.phone='Informe um telefone com DDD ou deixe este campo vazio.';
  if (!Object.hasOwn(SERVICE_LABELS,fields.service)) errors.service='Selecione um produto, serviço ou a opção de ajuda para escolher.';
  if (cleanText(fields.message).length < 10) errors.message='Conte em uma frase o que você precisa, com pelo menos 10 caracteres.';
  return errors;
}
function whatsappNumber(phone) {
  const text = cleanText(phone, 25);
  if (!/^\+?[\d\s().-]+$/.test(text)) return '';
  const digits = text.replace(/\D/g, '');
  if (text.startsWith('+')) return /^[1-9]\d{9,14}$/.test(digits) ? digits : '';
  if (/^[1-9]\d{9,10}$/.test(digits)) return '55' + digits;
  return /^[1-9]\d{11,14}$/.test(digits) ? digits : '';
}
function chatLink(number, message) {
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
}
function customerChat(fields) {
  const number = whatsappNumber(fields.phone);
  if (!number) return '';
  const name = cleanText(fields.name, 80);
  const message = cleanText(fields.message);
  const summary = message.length > 340 ? cleanText(message, 337) + '…' : message;
  const greeting = 'Olá, ' + name + '! Aqui é o Gabriel, da MATRIZ. Recebi seu pedido sobre ' + SERVICE_LABELS[fields.service] + (fields.service === 'trafego' && fields.pacote ? ' (' + cleanText(fields.pacote,60) + ')' : '') + '.\n\nVocê escreveu: “' + summary + '”\n\nPodemos conversar sobre os detalhes para eu preparar sua proposta?';
  return chatLink(number, greeting);
}
function proposalBudget(fields) {
  const amount = cleanText(fields.budget, 100);
  return amount && fields.service === 'trafego' ? amount + ' (verba mensal para anúncios)' : amount;
}
function campaignDetails(fields) {
  if (fields.service !== 'trafego') return {};
  const details = {};
  for (const [key, label, limit] of [
    ['pacote', 'Plano de interesse', 60],
    ['areas', 'Regiões de interesse', 150],
    ['priority', 'Prioridade', 40],
    ['channel', 'Canal para pedidos', 40],
    ['maps', 'Já aparece no Google Maps', 20],
  ]) {
    const value = cleanText(fields[key], limit);
    if (value) details[label] = value;
  }
  return details;
}
export function proposalChat(fields, studioNumber) {
  const lines = [
    'Olá, MATRIZ! Sou ' + cleanText(fields.name, 80) + ' e gostaria de uma proposta.',
    'Serviço: ' + SERVICE_LABELS[fields.service],
    'Meu pedido: ' + cleanText(fields.message),
    ...Object.entries(campaignDetails(fields)).map(([label, value]) => label + ': ' + value),
    'E-mail para retorno: ' + cleanText(fields.email, 160)
  ];
  for (const [key, label, limit] of [['company','Empresa',100], ['phone','WhatsApp',25]]) {
    const value = cleanText(fields[key], limit);
    if (value) lines.push(label + ': ' + value);
  }
  const budget = proposalBudget(fields);
  if (budget) lines.push('Investimento previsto: ' + budget);
  const reply = customerChat(fields);
  if (reply) lines.push('Link para responder ao meu WhatsApp: ' + reply);
  return chatLink(studioNumber, lines.join('\n'));
}
export function createPayload(fields, accessKey) {
  const payload = {access_key:accessKey,subject:'Novo contato — MATRIZ',from_name:'Site MATRIZ',name:cleanText(fields.name,80),email:cleanText(fields.email,160),Empresa:cleanText(fields.company,100),WhatsApp:cleanText(fields.phone,25),Projeto:SERVICE_LABELS[fields.service] || 'Outro',Investimento:proposalBudget(fields),message:cleanText(fields.message),botcheck:''};
  Object.assign(payload, campaignDetails(fields));
  const reply = customerChat(fields);
  if (reply) payload['Atender cliente no WhatsApp'] = reply;
  return payload;
}
export async function sendContact(payload, {fetchImpl = fetch, timeoutMs = 12000} = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl('https://api.web3forms.com/submit', {method:'POST',mode:'cors',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
    const result = await response.json().catch(() => ({}));
    if (response.status === 429) throw new Error('RATE_LIMIT');
    if (!response.ok || result.success !== true) throw new Error('SUBMIT_FAILED');
    return true;
  } finally { clearTimeout(timer); }
}
