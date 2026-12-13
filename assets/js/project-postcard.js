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

function paint(canvas, photo, title, description, code) {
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

  label('ENGINEERING NOTES', 636, 80, '600 22px "JetBrains Mono", monospace', violet);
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
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#413c58';
  for (const line of lines(ctx, description, 508)) {
    ctx.fillText(line, 636, y);
    y += 35;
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
    const photo = new Image();
    photo.src = link.querySelector('.project-img-wrapper img').src;
    const description = link.querySelector('.project-desc').textContent;
    await Promise.all([photo.decode(), ...['800 52px "Plus Jakarta Sans"', '500 24px "Plus Jakarta Sans"',
      '700 46px Caveat', '600 22px "JetBrains Mono"'].map(font => document.fonts.load(font).catch(() => {}))]);
    if (!dialog.open) return;
    paint(canvas, photo, title, description, codes[url]);
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    if (!dialog.open) return;
    save.href = URL.createObjectURL(blob);
    save.download = url.split('/').pop() + '.png';
    save.hidden = canvas.hidden = false;
    if (status.textContent === 'Preparing postcard…') status.textContent = '1200 × 720 PNG · Scan to open on another device.';
  } catch {
    status.textContent = 'Postcard unavailable. You can still copy the link.';
  }
}
