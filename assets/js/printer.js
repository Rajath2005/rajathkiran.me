// Use the very same project images and links as the case-study sheets.
const projects = [
  ['shramik-nyay', 'Shramik-Nyay', 'Voice to wage claim'],
  ['ayudost-ai', 'AyuDost AI', 'Inside AyurChat'],
  ['shwasa', 'SHWASA', 'From breath to spectrogram']
].map(([slug, title, caption]) => {
  const heading = [...document.querySelectorAll('.project-item .project-title')]
    .find(node => node.textContent.trim() === title);
  const link = heading?.closest('a[data-project-url]');
  if (!link) return null;
  const image = link.querySelector('.project-secondary-image') || link.querySelector('.project-img-wrapper img');
  return { title, caption, link, image, route: '#projects/' + slug };
}).filter(Boolean);

const machine = `<span class="press" aria-hidden="true">
  <span class="press-lid"><i></i></span>
  <span class="press-side"></span>
  <span class="press-front"><span class="press-lamp"></span><span class="press-key"></span><span class="press-grille"></span>
    <span class="press-slot"></span>
  </span>
</span>`;

function installPrinter(tools) {
  const launch = document.createElement('button');
  launch.type = 'button';
  launch.className = 'print-project';
  launch.setAttribute('aria-haspopup', 'dialog');
  launch.innerHTML = machine + '<span class="press-tag">Print a project</span>';
  tools.append(launch);

  const display = tools.querySelector('.crt-display');
  const preview = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  for (const [key, value] of Object.entries({ x: 68, y: 67, width: 102, height: 66, class: 'press-preview' })) {
    preview.setAttribute(key, value);
  }
  display.append(preview);

  const dialog = document.createElement('dialog');
  dialog.className = 'print-shop';
  dialog.setAttribute('aria-labelledby', 'print-title');
  dialog.innerHTML = `
    <header><h3 id="print-title">Project printer</h3>
      <button type="button" aria-label="Close project printer" autofocus>×</button>
    </header>
    <div class="press-picker" role="group" aria-label="Choose a project to print">
      ${projects.map(p => `<button type="button">${p.title}</button>`).join('')}
    </div>
    <div class="press-bed">
      ${machine}
      <div class="press-output">
        <button class="press-print" type="button">
          <img alt="" draggable="false">
          <span class="press-title"></span>
          <span class="press-caption"></span>
          <span class="press-cta">Open project ↗</span>
        </button>
      </div>
    </div>
    <p class="press-message" role="status"></p>
    <div class="press-actions">
      <a class="press-direct" target="_blank" rel="noopener">Direct link ↗</a>
      <button type="button" data-postcard>Get postcard</button>
    </div>`;
  document.body.append(dialog);
  const selectors = [...dialog.querySelectorAll('.press-picker button')];
  const print = dialog.querySelector('.press-print');
  const postcard = dialog.querySelector('[data-postcard]');
  const message = dialog.querySelector('.press-message');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let drag;
  const key = dialog.querySelector('.press-key');
  const lamp = dialog.querySelector('.press-lamp');
  const shadow = dialog.querySelector('.press-output');
  const movingParts = [key, lamp, print, shadow];
  function stopMotion() {
    for (const part of movingParts) part.getAnimations?.().forEach(a => a.cancel());
  }
  reduced.addEventListener('change', stopMotion);
  dialog.addEventListener('close', stopMotion);
  let dragged = false;

  function previewProject() {
    preview.setAttribute('href', projects[selected].image.src);
  }
  launch.addEventListener('pointerenter', previewProject);
  launch.addEventListener('focus', previewProject);

  function choose(index) {
    selected = index;
    const item = projects[index];
    selectors.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    stopMotion();
    print.querySelector('.press-title').textContent = item.title;
    dialog.querySelector('.press-direct').href = item.route;
    print.querySelector('img').src = item.image.src;
    print.querySelector('.press-caption').textContent = item.caption;
    print.setAttribute('aria-label', 'Open project: ' + item.title);
    message.textContent = item.title + ' · Tap or pull the slip to open.';
    previewProject();
    if (reduced.matches || !print.animate || print.matches(':focus-visible')) return;
    key.animate({ transform: ['none', 'translateY(4px)', 'translateY(4px)', 'none'] }, 190);
    lamp.animate({ opacity: [1, .12, 1, .12, 1] }, { delay: 85, duration: 320 });
    // Hold behind the slot during the press, then advance in two roller strokes.
    print.animate([
      { transform: 'translateY(-110%) rotateX(-8deg)' },
      { transform: 'translateY(-56%) rotateX(-6deg)', offset: .38 },
      { transform: 'translateY(-55%) rotateX(-6deg)', offset: .45 },
      { transform: 'translateY(1.5%) rotateX(2deg)', offset: .78 },
      { transform: 'translateY(-.45%) rotateX(-4deg)', offset: .91 },
      { transform: 'translateY(0) rotateX(-3deg)' }
    ], { delay: 170, duration: 680, fill: 'backwards' });
    shadow.animate([
      { opacity: 0, transform: 'scaleY(0)' },
      { opacity: .45, transform: 'scaleY(.44)', offset: .43 },
      { opacity: 1, transform: 'scaleY(1.03)', offset: .78 },
      { opacity: .65, transform: 'scaleY(1)' }
    ], { pseudoElement: '::before', delay: 170, duration: 680, fill: 'backwards' });
  }
  function read() {
    stopMotion();
    const item = projects[selected];
    const request = new CustomEvent('rk:open-print', {
      cancelable: true, detail: { dialog, source: print.querySelector('img'), link: item.link }
    });
    if (reduced.matches || window.dispatchEvent(request)) {
      dialog.close();
      window.RK_OPEN(item.route);
    }
  }
  print.addEventListener('focus', () => {
    if (print.matches(':focus-visible')) stopMotion();
  });
  launch.addEventListener('click', () => {
    dialog.showModal();
    choose(selected);
  });
  selectors.forEach((button, i) => button.addEventListener('click', () => choose(i)));
  dialog.querySelector('header button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.altKey || event.metaKey || event.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    choose((selected + (event.key === 'ArrowLeft' ? -1 : 1) + projects.length) % projects.length);
    selectors[selected].focus();
  });
  postcard.addEventListener('click', async () => {
    const item = projects[selected];
    const url = document.querySelector('link[rel=canonical]').href + item.route;
    try {
      const { openPostcard } = await import('./project-postcard.js');
      if (dialog.open && projects[selected] === item) await openPostcard(item, url);
    } catch {
      message.textContent = 'Postcard unavailable. Open the case study to try again.';
    }
  });

  // A short pull springs back. A deliberate pull tears the print free.
  print.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    drag = { id: event.pointerId, y: event.clientY };
    print.setPointerCapture(event.pointerId);
  });
  print.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const dy = event.clientY - drag.y;
    if (Math.abs(dy) < 6 && !dragged) return;
    dragged = true;
    stopMotion();
    print.classList.add('pulling');
    print.style.setProperty('--pull', Math.max(-10, Math.min(42, dy * .65)) + 'px');
  });
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    const open = event.type === 'pointerup' && event.clientY - drag.y >= 48;
    const pulled = print.style.getPropertyValue('--pull');
    drag = null;
    print.classList.remove('pulling');
    print.style.removeProperty('--pull');
    if (open) read();
    else if (pulled && !reduced.matches && print.animate) {
      print.animate({ translate: ['0 ' + pulled, '0 -2px', '0 0'] },
        { duration: 220, easing: 'ease-out' });
    }
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) print.addEventListener(name, release);
  print.addEventListener('click', e => { if (!e.detail || !dragged) read(); });
}

const tools = document.querySelector('.desk-tools');
if (tools && projects.length && window.HTMLDialogElement) installPrinter(tools);
