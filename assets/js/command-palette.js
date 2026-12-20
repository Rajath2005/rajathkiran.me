/**
 * Command palette (⌘K / Ctrl+K, or "/")
 * Jump to any page or project, run common actions. Built from the live DOM so
 * it never drifts from the real page list. No dependencies.
 */

const EMAIL = 'rajathajeru@gmail.com';
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD_LABEL = isMac ? '⌘K' : 'Ctrl K';

let root, input, list, items = [], visible = [], active = 0, lastFocus = null;

function icon(name) {
  const el = document.createElement('ion-icon');
  el.setAttribute('name', name);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

function goToPage(name) {
  const link = [...document.querySelectorAll('[data-nav-link]')].find(
    (l) => l.textContent.trim().toLowerCase() === name.toLowerCase()
  );
  link?.click();
}

function projectReturnControl() {
  const candidates = [lastFocus, ...document.querySelectorAll(
    '.craft-pal-trigger, .craft-pal-bar-btn, [data-filter-btn].active, .rk-filter-toggle, .project-item > a, [data-nav-link].active'
  )];
  return candidates.find(el => {
    if (!el?.isConnected || !el.matches('button, a[href], input') || !el.getClientRects().length) return false;
    const rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < innerHeight && getComputedStyle(el).visibility === 'visible';
  });
}

function openFilteredProject(card) {
  const control = projectReturnControl();
  control?.focus({ preventScroll: true });
  if (!card.hasAttribute('data-project-url')) {
    toast('This external project is outside your current filters.');
    return;
  }

  // Use the same card activation and hash handling as a timeline deep link.
  // Re-selecting the Projects tab here would reset its scroll bookmark.
  const y = window.scrollY;
  const modal = document.querySelector('[data-project-modal-container]');
  card.click();
  if (!modal?.classList.contains('active')) return;
  const onClose = new MutationObserver(() => {
    if (modal.classList.contains('active')) return;
    onClose.disconnect();
    window.scrollTo({ top: y, behavior: 'instant' });
    control?.focus({ preventScroll: true });
  });
  onClose.observe(modal, { attributes: true, attributeFilter: ['class'] });
}

function revealProject(li) {
  const page = li.closest('article.projects');
  const card = li.querySelector(':scope > a');
  if (!page || !card) return;
  if (!page.classList.contains('active')) goToPage('Projects');

  requestAnimationFrame(function reveal() {
    if (document.documentElement.dataset.vtDir) {
      requestAnimationFrame(reveal);
      return;
    }
    if (!page.classList.contains('active')) return;
    if (!card.getClientRects().length) {
      openFilteredProject(card);
      return;
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
    if (!reduced) {
      li.classList.add('craft-pal-flash');
      setTimeout(() => li.classList.remove('craft-pal-flash'), 1800);
    }
  });
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL);
    toast('Email copied');
  } catch {
    window.location.href = `mailto:${EMAIL}`;
  }
}

async function copySummary() {
  const yr = (window.RK_NOW && window.RK_NOW.year) || new Date().getFullYear();
  const text = [
    'Rajath Kiran A, B.E. Computer Science and Engineering, VCET Puttur (VTU, 2027 batch), CGPA 8.9.',
    'Built AyuDost AI (10-step RAG chatbot, Pinecone + Gemini), a COPD screening model from respiratory sounds (87.73% accuracy, 0.93 AUC) and Shramik-Nyay, a voice wage-claim assistant in Hindi, Kannada and English.',
    'Google Cloud: 68 Arcade badges, Gold League. Open to ' + yr + ' internships (cloud, AI/ML, full stack).',
    EMAIL + ' | https://www.linkedin.com/in/rajath-kiran/ | https://github.com/Rajath2005 | https://rajathkiran.me'
  ].join('\n');
  try { await navigator.clipboard.writeText(text); toast('Summary copied'); }
  catch { toast('Could not copy. Select the text on the Resume tab instead.'); }
}

// The chat asks for these through an event, so both share one implementation.
window.addEventListener('rk:action', (e) => {
  if (e.detail === 'copy_email') copyEmail();
  else if (e.detail === 'copy_summary') copySummary();
});

function toast(message) {
  const t = document.createElement('div');
  t.className = 'craft-pal-toast';
  t.setAttribute('role', 'status');
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

function buildItems() {
  const out = [];
  ['About', 'Resume', 'Projects', 'Blog', 'Contact'].forEach((p) =>
    out.push({ group: 'Go to', label: p, hint: 'Page', icon: 'arrow-forward-outline', run: () => goToPage(p) })
  );

  document.querySelectorAll('.project-item').forEach((li) => {
    const title = li.querySelector('.project-title')?.textContent.trim();
    if (!title) return;
    const cat = li.querySelector('.project-category')?.textContent.trim() || 'Project';
    if (li.dataset.cloudLab) {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push({ group: 'Projects', label: title, hint: 'Run lab', icon: 'albums-outline',
        keywords: 'cloud labs simulation ' + cat, run: () => window.RK_OPEN('#projects/' + slug) });
    } else {
      out.push({ group: 'Projects', label: title, hint: cat, icon: 'albums-outline', run: () => revealProject(li) });
    }
  });

  const themeBtn = (mode) => document.querySelector(`[data-set-theme="${mode}"]`);
  const dark = () => document.body.getAttribute('data-theme') === 'dark';
  out.push(
    { group: 'Actions', label: 'Ask about Rajath', hint: '⇧A', icon: 'chatbubbles-outline', keywords: 'chat assistant gemini',
      run: () => document.getElementById('ai-chat-btn')?.click() },
    { group: 'Actions', label: 'Toggle light / dark', hint: 'Theme', icon: 'contrast-outline', keywords: 'theme mode',
      run: () => themeBtn(dark() ? 'light' : 'dark')?.click() },
    { group: 'Actions', label: 'Download resume', hint: 'PDF', icon: 'download-outline', keywords: 'cv',
      run: () => document.querySelector('a.resume-btn[download]')?.click() },
    { group: 'Actions', label: 'View live resume', hint: 'Page', icon: 'eye-outline', keywords: 'cv',
      run: () => { window.location.href = 'resume.html'; } },
    { group: 'Play', label: 'Open terminal', hint: '`', icon: 'terminal-outline', keywords: 'shell command console',
      run: () => window.RK_TERMINAL && window.RK_TERMINAL.open() },
    { group: 'Play', label: 'Night sky of projects', hint: 'Stars', icon: 'moon-outline', keywords: 'constellation stars',
      run: () => window.RK_SKY && window.RK_SKY.open() },
    { group: 'Play', label: 'Toggle sounds', hint: 'Audio', icon: 'sparkles-outline', keywords: 'audio mute sound',
      run: () => window.RK_SOUND && window.RK_SOUND.toggle() },
    { group: 'Play', label: 'Doodle pad', hint: 'Draw', icon: 'sparkles-outline', keywords: 'draw pen paint sketch',
      run: () => window.RK_DOODLE && window.RK_DOODLE.open() },
    { group: 'Actions', label: 'Copy short summary', hint: 'Text', icon: 'copy-outline', keywords: 'bio intro recruiter paste',
      run: copySummary },
    { group: 'Actions', label: 'Copy email address', hint: EMAIL, icon: 'mail-outline', keywords: 'contact',
      run: copyEmail },
    { group: 'Elsewhere', label: 'GitHub', hint: '↗', icon: 'logo-github',
      run: () => window.open('https://github.com/Rajath2005', '_blank', 'noopener') },
    { group: 'Elsewhere', label: 'LinkedIn', hint: '↗', icon: 'logo-linkedin',
      run: () => window.open('https://www.linkedin.com/in/rajath-kiran/', '_blank', 'noopener') }
  );
  return out;
}

function score(item, q) {
  const hay = `${item.label} ${item.keywords || ''} ${item.group}`.toLowerCase();
  const idx = hay.indexOf(q);
  if (idx !== -1) return 1000 - idx;
  let i = 0;
  for (const ch of hay) if (ch === q[i]) i++;
  return i === q.length ? 100 - hay.length / 10 : -1;
}

function render() {
  const q = input.value.trim().toLowerCase();
  visible = q
    ? items.map((it) => ({ it, s: score(it, q) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).map((x) => x.it)
    : items;
  active = 0;
  list.textContent = '';

  if (!visible.length) {
    const empty = document.createElement('li');
    empty.className = 'craft-pal-empty';
    empty.textContent = `Nothing matches "${input.value.trim()}". Try "resume" or a project name.`;
    list.appendChild(empty);
    input.removeAttribute('aria-activedescendant');
    return;
  }

  let lastGroup = null;
  visible.forEach((it, i) => {
    if (!q && it.group !== lastGroup) {
      const h = document.createElement('li');
      h.className = 'craft-pal-group';
      h.setAttribute('role', 'presentation');
      h.textContent = it.group;
      list.appendChild(h);
      lastGroup = it.group;
    }
    const li = document.createElement('li');
    li.id = `craft-pal-opt-${i}`;
    li.className = 'craft-pal-item';
    li.setAttribute('role', 'option');
    const label = document.createElement('span');
    label.className = 'craft-pal-label';
    label.textContent = it.label;
    const hint = document.createElement('span');
    hint.className = 'craft-pal-hint';
    hint.textContent = it.hint || '';
    li.append(icon(it.icon), label, hint);
    li.addEventListener('mousemove', () => setActive(i, false));
    li.addEventListener('click', () => choose(i));
    list.appendChild(li);
  });
  setActive(0, false);
}

function setActive(i, scroll = true) {
  active = (i + visible.length) % visible.length;
  list.querySelectorAll('.craft-pal-item').forEach((el, idx) => {
    const on = idx === active;
    el.classList.toggle('is-active', on);
    el.setAttribute('aria-selected', String(on));
    if (on) {
      input.setAttribute('aria-activedescendant', el.id);
      if (scroll) el.scrollIntoView({ block: 'nearest' });
    }
  });
}

function choose(i) {
  const item = visible[i];
  if (!item) return;
  close(false);
  item.run();
}

function open() {
  if (!root.hidden) return;
  lastFocus = document.activeElement;
  items = buildItems();
  input.value = '';
  root.hidden = false;
  requestAnimationFrame(() => root.classList.add('is-open'));
  render();
  input.focus();
  document.body.classList.add('craft-pal-lock');
}

function close(restore = true) {
  if (root.hidden) return;
  root.classList.remove('is-open');
  document.body.classList.remove('craft-pal-lock');
  setTimeout(() => { root.hidden = true; }, 140);
  if (restore && lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

function build() {
  root = document.createElement('div');
  root.className = 'craft-pal';
  root.hidden = true;
  root.innerHTML = `
    <div class="craft-pal-backdrop" data-pal-close></div>
    <div class="craft-pal-box" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="craft-pal-search">
        <ion-icon name="search-outline" aria-hidden="true"></ion-icon>
        <input type="text" role="combobox" aria-expanded="true" aria-controls="craft-pal-list"
          aria-autocomplete="list" autocomplete="off" spellcheck="false"
          placeholder="Search commands…" aria-label="Search commands">
        <kbd>esc</kbd>
      </div>
      <ul id="craft-pal-list" role="listbox" aria-label="Results"></ul>
      <div class="craft-pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> select</span><span><kbd>esc</kbd> close</span></div>
    </div>`;
  document.body.appendChild(root);
  input = root.querySelector('input');
  list = root.querySelector('#craft-pal-list');

  root.addEventListener('click', (e) => { if (e.target.closest('[data-pal-close]')) close(); });
  input.addEventListener('input', render);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); } // keep focus inside the dialog
  });
}

function mountTrigger() {
  const navList = document.querySelector('.navbar-list');
  if (!navList || navList.querySelector('.craft-pal-trigger')) return;
  const li = document.createElement('li');
  li.className = 'navbar-item craft-pal-trigger-item';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'craft-pal-trigger';
  btn.setAttribute('aria-label', 'Open command palette');
  btn.innerHTML = `<ion-icon name="search-outline" aria-hidden="true"></ion-icon><kbd>${MOD_LABEL}</kbd>`;
  btn.addEventListener('click', open);
  li.appendChild(btn);
  navList.appendChild(li);

  // Phones have no keyboard shortcut and the navbar trigger is hidden: add an icon button to the identity bar.
  const bar = document.querySelector('.sidebar-info');
  if (bar && !bar.querySelector('.craft-pal-bar-btn')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'craft-pal-bar-btn';
    b.setAttribute('aria-label', 'Search pages and projects');
    b.innerHTML = '<ion-icon name="search-outline" aria-hidden="true"></ion-icon>';
    b.addEventListener('click', open);
    bar.insertBefore(b, bar.querySelector('[data-sidebar-btn]'));
  }
}

export function initCommandPalette() {
  if (document.querySelector('.craft-pal')) return;
  build();
  mountTrigger();
  document.addEventListener('keydown', (e) => {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      root.hidden ? open() : close();
    } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCommandPalette);
else initCommandPalette();
