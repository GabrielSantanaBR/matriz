(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const dialog = byId('preview-dialog');
  if (typeof dialog?.showModal !== 'function') return;

  const image = byId('preview-image');
  const stage = byId('preview-stage');
  const status = byId('preview-load-status');
  const larger = byId('preview-zoom');
  const smaller = byId('preview-minus');
  const fit = byId('preview-fit');
  const original = byId('preview-original');
  const scales = [1, 1.5, 2, 3];
  let level = 0, current = 0;
  let links = [], opener;

  function updateControls() {
    smaller.disabled = image.hidden || level === 0;
    larger.disabled = image.hidden || level === scales.length - 1;
    fit.disabled = image.hidden || level === 0;
    byId('preview-percent').textContent = Math.round(scales[level] * 100) + '%';
    stage.classList.toggle('is-zoomed', level > 0);
  }

  function resize() {
    if (image.hidden || !image.naturalWidth || !stage.clientHeight) return;
    const width = Math.min(image.naturalWidth, stage.clientWidth, stage.clientHeight * image.naturalWidth / image.naturalHeight);
    image.style.width = Math.round(width * scales[level]) + 'px';
  }

  function setZoom(next, point) {
    if (image.hidden || next < 0 || next >= scales.length || next === level) return;
    const frame = stage.getBoundingClientRect(), before = image.getBoundingClientRect();
    const x = point?.clientX ?? frame.left + stage.clientWidth / 2;
    const y = point?.clientY ?? frame.top + stage.clientHeight / 2;
    const fractionX = before.width ? Math.max(0, Math.min(1, (x - before.left) / before.width)) : .5;
    const fractionY = before.height ? Math.max(0, Math.min(1, (y - before.top) / before.height)) : .5;
    level = next;
    updateControls();
    resize();
    if (level === 0) { stage.scrollLeft = stage.scrollTop = 0; return; }
    const after = image.getBoundingClientRect();
    stage.scrollLeft += after.left + after.width * fractionX - x;
    stage.scrollTop += after.top + after.height * fractionY - y;
  }

  function showImage(index) {
    current = index;
    const link = links[index], title = link.dataset.previewTitle || 'Prévia do projeto';
    byId('preview-title').textContent = title;
    byId('preview-caption').textContent = link.dataset.previewCaption || '';
    byId('preview-paging').hidden = links.length < 2;
    byId('preview-page-count').textContent = (index + 1) + ' de ' + links.length;
    original.href = link.href;
    original.setAttribute('aria-label', 'Abrir imagem original de ' + title + ' em nova aba');
    image.alt = link.dataset.previewAlt || title;
    image.hidden = true;
    level = 0;
    stage.scrollLeft = stage.scrollTop = 0;
    updateControls();
    status.textContent = 'Carregando imagem…';
    image.src = link.href;
  }
  function step(direction) {
    if (links.length > 1) showImage((current + direction + links.length) % links.length);
  }

  image.addEventListener('load', () => {
    if (!dialog.open) return;
    image.hidden = false;
    status.textContent = '';
    resize();
    updateControls();
  });
  image.addEventListener('error', () => {
    if (!dialog.open) return;
    image.hidden = true;
    updateControls();
    status.textContent = 'Não foi possível carregar a imagem. Use “Abrir original” ou tente novamente.';
  });

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-preview]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (new URL(link.href, location.href).origin !== location.origin) return;
    try { dialog.showModal(); } catch { return; }
    event.preventDefault();
    opener = link;
    const group = link.dataset.previewGroup;
    const unique = new Map();
    if (group) {
      for (const item of document.querySelectorAll('a[data-preview-group]')) {
        if (item.dataset.previewGroup === group && !unique.has(item.href)) unique.set(item.href, item);
      }
    }
    unique.set(link.href, link);
    links = [...unique.values()];
    document.body.classList.add('preview-open');
    showImage(links.indexOf(link));
  });

  larger.addEventListener('click', () => setZoom(level + 1));
  smaller.addEventListener('click', () => setZoom(level - 1));
  fit.addEventListener('click', () => setZoom(0));
  image.addEventListener('click', event => setZoom(level ? 0 : 1, event));
  byId('preview-prev').addEventListener('click', () => step(-1));
  byId('preview-next').addEventListener('click', () => step(1));
  byId('preview-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') setZoom(level + 1);
    else if (event.key === '-') setZoom(level - 1);
    else if (event.key === '0') setZoom(0);
    else if (level === 0 && links.length > 1 && event.key === 'ArrowLeft') step(-1);
    else if (level === 0 && links.length > 1 && event.key === 'ArrowRight') step(1);
    else return;
    event.preventDefault();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('preview-open');
    image.hidden = true;
    image.removeAttribute('src');
    status.textContent = '';
    level = 0;
    updateControls();
    links = [];
    opener?.focus({preventScroll:true});
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(stage);
  else if (typeof addEventListener === 'function') addEventListener('resize', resize);
})();
