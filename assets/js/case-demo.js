'use strict';

const copy = document.getElementById('copy-project');
const notice = document.getElementById('copy-status');
const manual = document.getElementById('copy-manual');
const field = document.getElementById('project-url');
const address = new URL(location.pathname, location.origin).href;

copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(address);
    manual.hidden = true;
    notice.textContent = 'Link copiado.';
  } catch {
    field.value = address;
    manual.hidden = false;
    field.focus();
    field.select();
    notice.textContent = 'O link está selecionado para você copiar.';
  }
});
