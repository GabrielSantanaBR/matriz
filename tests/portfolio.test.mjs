import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function catalogue(query = '') {
  const fields = new Map();
  const listeners = new Map();
  const location = new URL('https://example.org/matriz/repertoire.html' + query);
  const window = {addEventListener: (type, fn) => listeners.set(type, fn)};
  const cards = [
    ['sites', '1', 'Coffee Five cardápio de cafeteria'],
    ['sites', '1', 'Nossas Delícias cardápio de bolos'],
    ['sistemas', '1', 'Pata & Companhia clientes e agenda'],
    ['sistemas', '0', 'ClientFlow agenda de pedidos'],
    ['trafego', '1', 'Simulador de tráfego pago'],
  ].map(([group, live, terms]) => ({dataset:{group, live, terms}}));
  for (const key of ['controls', 'search', 'group', 'live', 'clear', 'empty', 'include', 'empty-title', 'empty-hint']) {
    fields.set('catalogue-' + key, {
      value:'', maxLength:100, addEventListener(type, fn) {this[type] = fn;},
      focus() {this.focused = true;},
    });
  }
  fields.set('project-count', {});
  const field = key => fields.get('catalogue-' + key);
  field('group').options = ['', 'sites', 'sistemas', 'trafego'].map(value => ({value}));
  const history = {replaceState(_, __, url) {location.href = url.href;}};
  runInNewContext(readFileSync(new URL('../assets/js/catalogo.js',import.meta.url),'utf8'), {
    document:{getElementById:id=>fields.get(id),querySelectorAll:()=>cards},
    history, window, location, URL, URLSearchParams,
  });
  return {field, location, listeners, count:()=>fields.get('project-count').textContent,
    visible:()=>cards.filter(card=>!card.hidden).map(card=>card.dataset.terms)};
}

test('catalogue combines service, online availability and accent-insensitive search',()=>{
  const c = catalogue('?servico=sites&q=cardapio');
  assert.equal(c.count(), '2 projetos');
  c.field('search').value = 'bolos CARDAPIO';
  c.field('search').input();
  assert.deepEqual(c.visible(), ['Nossas Delícias cardápio de bolos']);
  assert.equal(c.count(), '1 projeto');
  assert.equal(c.location.searchParams.get('q'), 'bolos CARDAPIO');
  c.field('group').value = 'sistemas';
  c.field('group').change();
  assert.equal(c.field('empty').hidden, false);
  c.field('clear').click();
  assert.equal(c.count(), '5 projetos');
  assert.equal(c.field('search').focused, true);
  assert.equal(c.location.search, '?acervo=1');
});

test('portfolio opens shared filters, handles invalid services and restores the link on back',()=>{
  const c = catalogue('?servico=invalido&origem=site');
  assert.equal(c.count(), '4 projetos');
  assert.equal(c.field('group').value, '');
  c.field('group').value = 'sistemas';
  c.field('group').change();
  assert.equal(c.count(), '1 projeto');
  c.field('live').checked = false;
  c.field('live').change();
  assert.equal(c.location.searchParams.get('origem'), 'site');
  assert.equal(c.count(), '2 projetos');
  c.location.search = '?servico=trafego';
  c.listeners.get('popstate')();
  assert.deepEqual(c.visible(), ['Simulador de tráfego pago']);
});

test('includes matching visual previews without dropping the search or service', () => {
  const c = catalogue('?servico=sistemas&q=ClientFlow');
  assert.equal(c.count(), '0 projetos');
  assert.equal(c.field('include').hidden, false);
  assert.equal(c.field('include').textContent, 'Ver 1 prévia');
  c.field('include').click();
  assert.deepEqual(c.visible(), ['ClientFlow agenda de pedidos']);
  assert.equal(c.location.searchParams.get('q'), 'ClientFlow');
  assert.equal(c.location.searchParams.get('servico'), 'sistemas');
  assert.equal(c.location.searchParams.get('acervo'), '1');
  assert.equal(c.field('include').hidden, true);
});
