import codes from './project-codes.js';

function lines(ctx, text, width) {
  const rows = [];
  for (const word of text.trim().split(/\s+/)) {
    const last = rows.length - 1;
    if (last < 0 || ctx.measureText(rows[last] + ' ' + word).width > width) rows.push(word);
    else rows[last] += ' ' + word;
  }
  return rows;
}

// Freeze just the diagram, never the page or any visitor input. Inline its
// computed colours because an SVG used as an image cannot read the page CSS.
async function labPhoto(lab) {
  const source = lab.querySelector('.lab-map.compact');
  const copy = source.cloneNode(true);
  copy.setAttribute('width', '1056');
  copy.setAttribute('height', '792');
  copy.style.background = getComputedStyle(lab).backgroundColor;
  const parts = source.querySelectorAll('*');
  copy.querySelectorAll('*').forEach((part, i) => {
    const style = getComputedStyle(parts[i]);
    for (const prop of ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'stroke-dasharray']) {
      part.setAttribute(prop, style.getPropertyValue(prop));
    }
    if (part.localName === 'text') {
      part.setAttribute('text-anchor', 'middle');
      part.style.font = part.classList.contains('lab-state') ? 'bold 14px monospace' : 'bold 16px sans-serif';
    }
  });
  copy.querySelectorAll('.lab-wire circle').forEach(packet => packet.remove());
  const svg = new XMLSerializer().serializeToString(copy);
  const photo = new Image();
  photo.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    await photo.decode();
    return photo;
  } finally {
    URL.revokeObjectURL(photo.src);
  }
}

function paint(canvas, photo, title, description, code, metrics) {
  const ctx = canvas.getContext('2d');
  const ink = '#191831';
  const violet = '#5443be';
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function label(text, x, y, font, color = ink) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(text, x, y);
  }
  box(0, 0, 1200, 720, '#fffcf4');
  box(0, 0, 580, 720, '#e6e1ff');
  for (let x = 12; x < 580; x += 24) {
    for (let y = 12; y < 720; y += 24) box(x, y, 2, 2, '#b6addb');
  }
  ctx.setLineDash([9, 9]);
  ctx.strokeStyle = '#7a6ead';
  ctx.lineWidth = 2;
  ctx.strokeRect(580, -5, 630, 730);

  // A taped print. Fit the complete screenshot, including portrait captures.
  ctx.save();
  ctx.translate(290, 352);
  ctx.rotate(-.046);
  const scale = Math.min(448 / photo.naturalWidth, 434 / photo.naturalHeight);
  const w = photo.naturalWidth * scale;
  const h = photo.naturalHeight * scale;
  const top = -h / 2 - 45;
  box(-w / 2 - 14, top + 8, w + 44, h + 112, '#30205b38');
  box(-w / 2 - 22, top, w + 44, h + 112, ink);
  box(-w / 2 - 20, top + 2, w + 40, h + 108, '#fff');
  ctx.drawImage(photo, -w / 2, top + 22, w, h);
  label('Rajath Kiran A', -w / 2 + 10, top + h + 81, '700 46px Caveat, cursive');
  ctx.rotate(.09);
  box(-104, top - 21, 164, 45, '#efe2bcd9');
  ctx.restore();

  label(metrics ? 'CLOUD LAB  /  SIMULATION' : 'ENGINEERING NOTES', 636, 80, '600 22px "JetBrains Mono", monospace', violet);
  let size = 52;
  let heading;
  do {
    ctx.font = '800 ' + size-- + 'px "Plus Jakarta Sans", sans-serif';
    heading = lines(ctx, title, 518);
  } while (heading.length > 2 && size > 26);
  let y = 153;
  ctx.fillStyle = ink;
  for (const line of heading) {
    ctx.fillText(line, 634, y);
    y += size + 12;
  }
  y += 5;
  let bodySize = 24;
  let body;
  do {
    ctx.font = '500 ' + bodySize + 'px "Plus Jakarta Sans", sans-serif';
    body = lines(ctx, description, 508);
    if (!metrics || y + (body.length - 1) * (bodySize + 11) < 345) break;
    bodySize--;
  } while (bodySize >= 18);
  ctx.fillStyle = '#413c58';
  for (const line of body) {
    ctx.fillText(line, 636, y);
    y += bodySize + 11;
  }
  if (metrics) {
    metrics.forEach(([name, value], i) => {
      label(name, 636 + i * 176, 375, '600 19px "JetBrains Mono", monospace', violet);
      label(value, 636 + i * 176, 416, '800 32px "Plus Jakarta Sans", sans-serif');
    });
  }
  box(636, 441, 509, 2, '#d6d0e5');
  label('Scan to open', 636, 543, '700 42px Caveat, cursive', violet);
  label('the case study', 636, 586, '700 42px Caveat, cursive', violet);
  label('rajathkiran.me', 636, 653, '600 23px "JetBrains Mono", monospace');
  const unit = Math.floor(225 / (code.length + 8));
  const edge = (code.length + 8) * unit;
  const x0 = 1146 - edge;
  const y0 = 577 - Math.floor(edge / 2);
  box(x0, y0, edge, edge, '#fff');
  code.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '1') box(x0 + (x + 4) * unit, y0 + (y + 4) * unit, unit, unit, ink);
    }
  });
}

export async function openPostcard({ title, link }, url) {
  const dialog = document.createElement('dialog');
  dialog.className = 'project-postcard';
  dialog.setAttribute('aria-labelledby', 'postcard-heading');
  dialog.innerHTML = `
    <header><h3 id="postcard-heading">Share case study</h3>
      <button type="button" aria-label="Close postcard" autofocus>×</button></header>
    <canvas width="1200" height="720" hidden></canvas>
    <input aria-label="Case study link" readonly>
    <div class="postcard-actions">
      <button type="button" data-copy>Copy link</button>
      <a hidden>Save PNG</a>
    </div>
    <p role="status">Preparing postcard…</p>`;
  const field = dialog.querySelector('input');
  const canvas = dialog.querySelector('canvas');
  const save = dialog.querySelector('a');
  const status = dialog.querySelector('p');
  field.value = url;
  field.addEventListener('click', () => field.select());
  canvas.setAttribute('aria-label', title + ' postcard with a QR code for the case study');
  dialog.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Case study link copied.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Link selected. Use your device’s Copy command.';
    }
  });
  dialog.querySelector('header button').onclick = () => dialog.close();
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (save.href) URL.revokeObjectURL(save.href);
    dialog.remove();
  });
  document.body.append(dialog);
  dialog.showModal();
  try {
    const lab = link.parentElement.dataset.cloudLab &&
      document.querySelector('.project-modal-container.active .cloud-lab:has(.lab-experiment:not([hidden]))');
    const snapshot = lab && await labPhoto(lab).catch(() => null);
    const photo = snapshot || new Image();
    if (!snapshot) photo.src = link.querySelector('.project-img-wrapper img').src;
    const description = snapshot ? lab.querySelector('.cloud-note span').textContent : link.querySelector('.project-desc').textContent;
    const metrics = snapshot && [...lab.querySelectorAll('.lab-meters div')].map(row =>
      [row.querySelector('dt').textContent, row.querySelector('dd').textContent]);
    await Promise.all([snapshot || photo.decode(), ...['800 52px "Plus Jakarta Sans"', '500 24px "Plus Jakarta Sans"',
      '700 46px Caveat', '600 22px "JetBrains Mono"'].map(font => document.fonts.load(font).catch(() => {}))]);
    if (!dialog.open) return;
    paint(canvas, photo, title, description, codes[url], metrics);
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    if (!dialog.open) return;
    save.href = URL.createObjectURL(blob);
    save.download = url.split('/').pop() + '.png';
    save.hidden = canvas.hidden = false;
    if (status.textContent === 'Preparing postcard…') {
      status.textContent = snapshot ? 'The PNG captures this run. The link and QR code open a fresh lab.' :
        '1200 × 720 PNG · Scan to open on another device.';
    }
  } catch {
    status.textContent = 'Postcard unavailable. You can still copy the link.';
  }
}
