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
  <span class="press-front"><span class="press-lamp"></span><span class="press-grille"></span>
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
          <span class="press-caption"></span>
        </button>
      </div>
    </div>
    <p class="press-message" role="status"></p>
    <div class="press-actions">
      <button type="button" data-open-study>Open case study</button>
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
  let feed;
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
    print.querySelector('img').src = item.image.src;
    print.querySelector('.press-caption').textContent = item.caption;
    print.setAttribute('aria-label', 'Open ' + item.title + ' case study');
    message.textContent = item.title + ' · Tap the photo or pull it down to open.';
    previewProject();
    feed?.cancel();
    if (!reduced.matches && print.animate) {
      feed = print.animate([
        { transform: 'translateY(-103%) rotateX(-16deg)' },
        { transform: 'translateY(-59%) rotateX(-8deg)', offset: .37 },
        { transform: 'translateY(-58%) rotateX(-8deg)', offset: .45 },
        { transform: 'translateY(2%) rotateX(5deg)', offset: .88 },
        { transform: 'translateY(0) rotateX(0deg)' }
      ], { duration: 760, easing: 'ease-in-out' });
    }
  }
  function read() {
    dialog.close();
    window.RK_OPEN(projects[selected].route);
  }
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
  dialog.querySelector('[data-open-study]').onclick = read;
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
    feed?.cancel();
    print.classList.add('pulling');
    print.style.setProperty('--pull', Math.max(-10, Math.min(42, dy * .65)) + 'px');
  });
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    const open = event.type === 'pointerup' && event.clientY - drag.y >= 48;
    drag = null;
    print.classList.remove('pulling');
    print.style.removeProperty('--pull');
    if (open) read();
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) print.addEventListener(name, release);
  print.addEventListener('click', e => { if (!e.detail || !dragged) read(); });
}

const tools = document.querySelector('.desk-tools');
if (tools && projects.length && window.HTMLDialogElement) installPrinter(tools);
