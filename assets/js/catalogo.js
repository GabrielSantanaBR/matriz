'use strict';

const controls = document.getElementById('catalogue-controls');
const search = document.getElementById('catalogue-search');
const service = document.getElementById('catalogue-group');
const liveOnly = document.getElementById('catalogue-live');
const empty = document.getElementById('catalogue-empty');
const count = document.getElementById('project-count');
const clear = document.getElementById('catalogue-clear');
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
  for (const card of cards) {
    const matches = (!service.value || card.group === service.value)
      && (!liveOnly.checked || card.live)
      && words.every(word => card.terms.includes(word));
    card.element.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = visible === 1 ? '1 projeto' : visible + ' projetos';
  empty.hidden = visible > 0;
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
