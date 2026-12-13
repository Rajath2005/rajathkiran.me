// Belady's classic reference string. Keep physical frame positions stable
// while the replacement queue changes independently.
(function () {
  const requests = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  function simulate(capacity, policy) {
    const frames = Array(capacity).fill(null);
    const queue = [];
    let faults = 0;
    return requests.map(page => {
      const hit = queue.includes(page);
      let evicted = null;
      if (!hit) {
        faults++;
        if (queue.length === capacity) evicted = queue.shift();
        frames[frames.indexOf(evicted)] = page;
        queue.push(page);
      } else if (policy === 'LRU') {
        queue.splice(queue.indexOf(page), 1);
        queue.push(page);
      }
      return { frames: frames.slice(), hit, evicted, faults };
    });
  }

  const story = document.querySelector('.blog-post-item a[href*="memory-management-techniques"]');
  if (!story) return;
  const note = document.createElement('details');
  note.className = 'memory-note';
  note.innerHTML = `
    <summary>
      <span class="mn-sketch" aria-hidden="true"><i>1</i><i>2</i><i>3</i></span>
      <span><small>Operating systems · Interactive note</small>
        <b>Can more memory cause more page faults?</b></span>
      <span class="mn-action">Try it</span>
    </summary>
    <div class="mn-paper">
      <div class="mn-policy" role="group" aria-label="Page replacement policy">
        <button type="button" aria-pressed="true">FIFO</button>
        <button type="button" aria-pressed="false">LRU</button>
        <p></p>
      </div>
      <p>Pick a request below. A missing page counts as a fault.</p>
      <div class="mn-strip" role="group" aria-label="Choose a page request">
        ${requests.map((page, i) => `<button type="button" aria-label="Request ${i + 1}, page ${page}">${page}</button>`).join('')}
      </div>
      <div class="mn-rows" role="status" aria-atomic="true">
        ${[3, 4].map(size => `<div class="mn-row">
          <b>${size} slots</b>
          <div class="mn-slots">${'<span></span>'.repeat(size)}</div>
          <strong></strong>
          <span class="mn-event"></span>
        </div>`).join('')}
        <p class="mn-caption"></p>
      </div>
      <div class="mn-controls">
        <button type="button" data-prev>Back</button>
        <button type="button" data-next>Next →</button>
        <button type="button" data-jump>Show result</button>
        <a target="_blank" rel="noopener noreferrer">Read the article on Medium ↗</a>
      </div>
    </div>`;
  note.querySelector('a').href = story.href;
  story.closest('.blog-posts').before(note);
  const policies = note.querySelectorAll('.mn-policy button');
  const choices = note.querySelectorAll('.mn-strip button');
  const rows = note.querySelectorAll('.mn-row');
  const previous = note.querySelector('[data-prev]');
  const next = note.querySelector('[data-next]');
  const jump = note.querySelector('[data-jump]');
  const last = requests.length - 1;
  let index = 0;
  let policy = 'FIFO';
  function render(step) {
    index = step;
    const page = requests[index];
    choices.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
    if (!index && document.activeElement === previous) next.focus({ preventScroll: true });
    if (index === last && document.activeElement === next) jump.focus({ preventScroll: true });
    previous.disabled = !index;
    next.disabled = index === last;
    jump.textContent = index === last ? 'Start over' : 'Show result';
    rows.forEach((row, i) => {
      const { frames, faults, hit, evicted } = simulate(i + 3, policy)[index];
      row.querySelectorAll('.mn-slots span').forEach((slot, n) => {
        slot.textContent = frames[n] ?? '–';
        slot.classList.toggle('mn-current', frames[n] === page);
        if (frames[n] === page && !hit && slot.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          slot.animate([{ transform: 'translateY(-9px) rotate(-8deg)' }, { transform: 'none' }],
            { duration: 240, easing: 'cubic-bezier(.22,.8,.32,1.3)' });
        }
      });
      row.querySelector('strong').textContent = faults + (faults === 1 ? ' fault' : ' faults');
      row.querySelector('.mn-event').textContent = hit ? 'Hit · already here' :
        evicted ? 'Fault · replaced ' + evicted : 'Fault · filled empty slot';
    });
    const result = policy === 'FIFO'
      ? 'The extra slot caused one more fault. This is called Belady’s anomaly.'
      : 'Four slots saved two faults. LRU keeps recently used pages.';
    note.querySelector('.mn-caption').textContent = 'Request ' + (index + 1) + ' of ' + requests.length +
      ' · Page ' + page + (index === last ? '. ' + result : '');
  }
  function select(name) {
    policy = name;
    policies.forEach(button => button.setAttribute('aria-pressed', String(button.textContent === name)));
    note.querySelector('.mn-policy p').textContent = name === 'FIFO'
      ? 'First in, first out. Replace the earliest arrival.'
      : 'Replace the least recently used page.';
    render(index);
  }
  policies.forEach(button => button.addEventListener('click', () => select(button.textContent)));
  choices.forEach((button, i) => button.addEventListener('click', () => render(i)));
  previous.addEventListener('click', () => render(index - 1));
  next.addEventListener('click', () => render(index + 1));
  jump.addEventListener('click', () => render(index === last ? 0 : last));
  note.addEventListener('toggle', () => {
    note.querySelector('.mn-action').textContent = note.open ? 'Close' : 'Try it';
  });
  select(policy);
})();
