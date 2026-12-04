'use strict';

const controls = document.getElementById('catalogue-controls');
const search = document.getElementById('catalogue-search');
const service = document.getElementById('catalogue-group');
const liveOnly = document.getElementById('catalogue-live');
const empty = document.getElementById('catalogue-empty');
const count = document.getElementById('project-count');
const clear = document.getElementById('catalogue-clear');
const include = document.getElementById('catalogue-include');
const emptyTitle = document.getElementById('catalogue-empty-title');
const emptyHint = document.getElementById('catalogue-empty-hint');
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const cards = Array.from(document.querySelectorAll('.catalogue-item'), element => ({
  element,
  group: element.dataset.group,
  live: element.dataset.live === '1',
  terms: normalize(element.dataset.terms),
}));

function showMatches() {
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let visible = 0;
  let previews = 0;
  for (const card of cards) {
    const relevant = (!service.value || card.group === service.value)
      && words.every(word => card.terms.includes(word));
    if (relevant && !card.live) previews++;
    const matches = relevant && (!liveOnly.checked || card.live);
    card.element.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = visible === 1 ? '1 projeto' : visible + ' projetos';
  empty.hidden = visible > 0;
  const canInclude = visible === 0 && liveOnly.checked && previews > 0;
  include.hidden = !canInclude;
  emptyTitle.textContent = canInclude ? 'Há prévias visuais para essa busca.' : 'Nenhum projeto encontrado.';
  emptyHint.textContent = canInclude ? 'Os exemplos encontrados têm telas para explorar.' : 'Tente outra palavra ou veja o catálogo completo.';
  include.textContent = previews === 1 ? 'Ver 1 prévia' : 'Ver ' + previews + ' prévias';
}

function readFilters() {
  const params = new URLSearchParams(location.search);
  const group = params.get('servico') || '';
  service.value = Array.from(service.options).some(option => option.value === group) ? group : '';
  search.value = (params.get('q') || '').slice(0, search.maxLength);
  liveOnly.checked = params.get('acervo') !== '1';
  showMatches();
}

function changeFilters() {
  showMatches();
  const url = new URL(location.href);
  for (const [key, value] of [['q', search.value.trim()], ['servico', service.value], ['acervo', liveOnly.checked ? '' : '1']]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
}

search.addEventListener('input', changeFilters);
service.addEventListener('change', changeFilters);
liveOnly.addEventListener('change', changeFilters);
include.addEventListener('click', () => {
  liveOnly.checked = false;
  changeFilters();
  search.focus();
});
clear.addEventListener('click', () => {
  search.value = '';
  service.value = '';
  liveOnly.checked = false;
  changeFilters();
  search.focus();
});
window.addEventListener('popstate', readFilters);
window.addEventListener('pageshow', readFilters);
readFilters();
controls.hidden = false;
