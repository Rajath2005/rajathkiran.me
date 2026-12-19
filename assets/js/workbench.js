// The ordinary desk SVG and the project route work without a GPU.
export function setup() {
  const tools = document.querySelector('.about .desk-tools');
  const terminal = tools.querySelector('.desk-terminal');
  const paper = document.createElement('section');
  paper.className = 'wb';
  paper.setAttribute('aria-label', 'Exploded workbench, a CRT illustration');
  paper.innerHTML = `
    <h3>Fig. 01 <span>Paper CRT</span></h3>
    <div class="wb-stage"></div>
    <div class="wb-controls" hidden>
      <button type="button" class="wb-toggle" aria-expanded="false" aria-controls="wb-parts">Inspect CRT</button>
      <fieldset id="wb-parts" hidden>
        <legend>Parts</legend>
        <button type="button">Casing</button>
        <button type="button">Display</button>
        <button type="button">Board</button>
      </fieldset>
    </div>
    <div class="wb-note" aria-live="polite"></div>`;
  const stage = paper.querySelector('.wb-stage');
  stage.append(terminal.querySelector('svg').cloneNode(true));
  const caption = document.createElement('span');
  caption.className = 'wb-terminal';
  caption.textContent = '>_ Terminal';
  terminal.append(caption);
  tools.append(paper);
  const artifact = document.createElement('a');
  artifact.href = '#projects/shramik-nyay';
  artifact.className = 'wb-artifact';
  artifact.innerHTML = '<span><strong>Shramik-Nyay</strong> · Voice intake screen</span><b>Read case study →</b>';
  const thumbnail = new Image(58, 36);
  thumbnail.alt = '';
  artifact.addEventListener('click', e => {
    if (!window.RK_OPEN || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.RK_OPEN(artifact.hash);
  });
  const controls = paper.querySelector('.wb-controls');
  const toggle = paper.querySelector('.wb-toggle');
  const parts = paper.querySelector('fieldset');
  const buttons = [...parts.querySelectorAll('button')];
  const note = paper.querySelector('.wb-note');
  const descriptions = [
    'Casing · A folded lavender shell with cooling vents.',
    '',
    'Circuit board · Follow the copper traces to the edge connectors.'
  ];
  const desktop = matchMedia('(min-width:1100px)');
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  let view, expanded = false, loading = false, visible = false, failed = false;
  function select(index) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    if (index === 1) {
      if (!thumbnail.src) {
        thumbnail.src = 'assets/images/Shramik-Nyay-app.webp';
      }
      artifact.prepend(thumbnail);
      note.replaceChildren(artifact);
    } else note.textContent = descriptions[index] || (expanded
      ? 'Select the display to see Shramik-Nyay.'
      : 'Three pieces, one little computer.');
    view.select(index);
  }
  function inspect(open) {
    expanded = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Reassemble' : 'Inspect CRT';
    parts.hidden = !open;
    paper.dataset.open = String(open);
    select(-1);
    view.explode(open);
  }
  toggle.addEventListener('click', () => inspect(!expanded));
  buttons.forEach((b, i) => b.addEventListener('click', () => select(i)));

  function fallback() {
    view?.dispose();
    view = null;
    delete paper.dataset.open;
    controls.hidden = true;
    thumbnail.remove();
    if (desktop.matches) note.replaceChildren(artifact);
    else tools.after(artifact);
  }
  function unavailable(error) {
    failed = true;
    fallback();
    console.warn('Using the illustrated CRT.', error);
  }
  const eligible = () => desktop.matches && motion.matches && !navigator.connection?.saveData;
  async function update() {
    if (!eligible()) return fallback();
    if (!view && !note.contains(artifact)) note.replaceChildren(artifact);
    const awake = visible && !document.hidden;
    if (view) return view.resume(awake);
    if (!awake || loading || failed) return;
    loading = true;
    try {
      const { mount } = await import('./workbench-scene.js');
      if (!eligible() || !visible || document.hidden) return;
      view = mount(stage, select, unavailable);
      controls.hidden = false;
      inspect(false);
    } catch (error) {
      unavailable(error);
    } finally {
      loading = false;
    }
  }
  fallback();
  desktop.addEventListener('change', update);
  motion.addEventListener('change', update);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(stage);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', () => {
    visible = false;
    observer.disconnect();
    fallback();
  });
  window.addEventListener('pageshow', () => observer.observe(stage));
}
