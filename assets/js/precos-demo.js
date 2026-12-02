'use strict';
for (const sheet of document.querySelectorAll('.price-sample')) {
  const margin = sheet.querySelector('input');
  const output = sheet.querySelector('output');
  const prices = sheet.querySelectorAll('[data-cost]');
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function calculate() {
    const percent = margin.valueAsNumber;
    output.value = percent + '%';
    margin.setAttribute('aria-valuetext', output.value);
    for (const cell of prices) {
      cell.textContent = brl.format(Number(cell.dataset.cost) / (100 - percent));
    }
  }
  margin.disabled = false;
  margin.addEventListener('input', calculate);
  calculate();
}
