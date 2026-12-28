/**
 * Chat panel: "Ask about Rajath".
 * - Keeps the conversation across tab switches and reloads (sessionStorage).
 * - Understands simple navigation commands locally, so it still works when the API is slow or down.
 * - Acts on server-whitelisted actions: open a tab or case study, download the resume, copy the email, switch theme.
 */

const STORE = 'rk_chat_v1';
const MAX_USER_TURNS = 40;
const TAB_LABEL = { about: 'About', resume: 'Resume', projects: 'Projects', blog: 'Blog', contact: 'Contact' };

const STARTERS = {
  about: ['What does Rajath work on?', 'Is he open to internships?', 'Which cloud skills does he have?'],
  resume: ['Summarise his resume in 3 lines', 'What did he build for the COPD project?', 'Which role suits him best?'],
  projects: ['Which project is most relevant for a cloud internship?', 'Tell me about AyuDost', 'Show the Shramik-Nyay project'],
  blog: ['What does he write about?', 'What is MediQ?', 'Show me his projects'],
  contact: ['What is his email?', 'Is he open to relocation?', 'Open his LinkedIn']
};

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const currentTab = () => {
  const a = document.querySelector('[data-nav-link].active');
  const t = a ? a.textContent.trim().toLowerCase() : 'about';
  return TAB_LABEL[t] ? t : 'about';
};
const slug = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ------------------------------------------------------------------ markdown (safe subset) */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inline(t) {
  return esc(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}
function mdToHtml(src) {
  const lines = String(src).replace(/\r/g, '').split('\n');
  const out = [];
  let list = null;
  const flush = () => { if (list) { out.push(`<${list.tag}>${list.items.join('')}</${list.tag}>`); list = null; } };
  let para = [];
  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  for (const raw of lines) {
    const line = raw.trim();
    const ul = line.match(/^[-*•]\s+(.*)/), ol = line.match(/^\d+[.)]\s+(.*)/);
    if (ul || ol) {
      flushPara();
      const tag = ul ? 'ul' : 'ol';
      if (!list || list.tag !== tag) { flush(); list = { tag, items: [] }; }
      list.items.push(`<li>${inline((ul || ol)[1])}</li>`);
    } else if (!line) { flushPara(); flush(); }
    else { flush(); para.push(line); }
  }
  flushPara(); flush();
  return out.join('');
}
const plain = (md) => String(md).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1 ($2)').replace(/[*`]/g, '');

/** Fade the words of a rendered answer in, one after another. Opacity only, so the layout never jumps. */
function revealWords(el) {
  if (reduceMotion()) return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let n = 0;
  const total = nodes.reduce((s, t) => s + (t.nodeValue.match(/\S+/g) || []).length, 0);
  const step = Math.min(28, 1700 / Math.max(1, total));
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
      const s = document.createElement('span');
      s.className = 'rk-w';
      s.style.animationDelay = `${Math.round(n++ * step)}ms`;
      s.textContent = part;
      frag.appendChild(s);
    });
    node.parentNode.replaceChild(frag, node);
  });
}

/* ------------------------------------------------------------------ local intents */
function localIntent(text) {
  const t = text.toLowerCase().trim();
  if (t.length > 70) return null;
  const verb = /^(please\s+)?(show|open|go|take|see|view|switch|navigate|bring|let me see|can i see|can you (show|open))\b/.test(t);
  const tabs = [['projects', /\bprojects?\b|\bwork\b|\bportfolio\b/], ['resume', /\bresume\b|\bcv\b|\btimeline\b/], ['blog', /\bblogs?\b|\barticles?\b|\bposts?\b/], ['contact', /\bcontact\b|\bget in touch\b/], ['about', /\babout\b|\bhome\b|\bintro\b/]];
  if (/\b(dark|light)\s*(mode|theme)\b|\btheme\b/.test(t) && (verb || /^(dark|light|toggle)/.test(t))) {
    return { say: 'Switching the theme.', actions: [{ type: 'toggle_theme' }] };
  }
  if (/\b(download|get)\b.*\b(resume|cv)\b|\bresume pdf\b/.test(t)) return { say: 'Downloading his resume.', actions: [{ type: 'open_resume_pdf' }] };
  if (/\bcopy\b.*\b(email|mail)\b|^(what'?s|what is) his email/.test(t)) return { say: 'His email is rajathajeru@gmail.com.', actions: [{ type: 'copy_email' }] };
  if (/\bcopy\b.*\bsummary\b/.test(t)) return { say: 'Copying a short summary.', actions: [{ type: 'copy_summary' }] };
  if (!verb) return null;
  for (const [tab, re] of tabs) {
    if (re.test(t)) return { say: `Opening ${TAB_LABEL[tab]}.`, actions: [{ type: 'go_tab', tab }] };
  }
  return null;
}

/* ------------------------------------------------------------------ module */
export function initAIChat() {
  const btn = document.getElementById('ai-chat-btn');
  const panel = document.getElementById('ai-chat-panel');
  const log = document.getElementById('ai-chat-messages');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const closeBtn = document.getElementById('ai-chat-close');
  const newBtn = document.getElementById('ai-chat-new');
  if (!btn || !panel || !log || !form || !input || !closeBtn) { console.warn('Chat: elements missing'); return; }

  const portrait = panel.querySelector('.rk-chat-avatar[data-src]');
  if (portrait) portrait.src = portrait.dataset.src;

  let state = load();
  let busy = false;
  btn.setAttribute('aria-controls', 'ai-chat-panel');

  function load() {
    try { const s = JSON.parse(sessionStorage.getItem(STORE)); if (s && Array.isArray(s.msgs)) return s; } catch (e) { /* private mode */ }
    return { msgs: [], turns: 0 };
  }
  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify({ msgs: state.msgs.slice(-40), turns: state.turns })); } catch (e) { /* ignore */ }
  }

  /* ---- open / close ---- */
  function setOpen(open, returnFocus) {
    panel.classList.toggle('active', open);
    btn.classList.toggle('active', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open) { renderStarters(); input.focus(); }
    else if (returnFocus) btn.focus();
  }
  btn.addEventListener('click', () => setOpen(!panel.classList.contains('active')));
  closeBtn.addEventListener('click', () => setOpen(false, true));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false, true); return; }
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('button:not([disabled]), textarea, a[href]')].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  newBtn && newBtn.addEventListener('click', () => { state = { msgs: [], turns: 0 }; save(); renderAll(); input.focus(); });

  /* ---- rendering ---- */
  const atBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 80;
  const toBottom = (force) => { if (force || atBottom()) log.scrollTo({ top: log.scrollHeight, behavior: reduceMotion() ? 'auto' : 'smooth' }); };

  function el(tag, cls, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  function chip(label, onClick, cls) {
    const b = el('button', 'rk-chip' + (cls ? ' ' + cls : ''));
    b.type = 'button'; b.textContent = label; b.addEventListener('click', onClick);
    return b;
  }

  function renderStarters() {
    if (state.msgs.length || log.querySelector('.rk-start')) return;
    const wrap = el('div', 'rk-start');
    wrap.appendChild(el('p', 'rk-start-lead', 'Ask about his projects, skills or availability. I can also open pages for you: try "show projects".'));
    const row = el('div', 'rk-chips');
    (STARTERS[currentTab()] || STARTERS.about).forEach((q) => row.appendChild(chip(q, () => send(q))));
    wrap.appendChild(row);
    log.appendChild(wrap);
  }

  function messageNode(m, isLast, animate) {
    const row = el('div', `rk-msg rk-${m.role}`);
    if (m.role === 'user') { row.textContent = m.text; return row; }
    const body = el('div', 'rk-body', mdToHtml(m.text));
    row.appendChild(body);
    if (animate) revealWords(body);
    if (m.sources && m.sources.length) {
      row.appendChild(el('p', 'rk-src', 'From: ' + m.sources.map((s) => esc(s.label)).join(', ')));
    }
    const tools = el('div', 'rk-tools');
    tools.appendChild(chip('Copy', (e) => {
      navigator.clipboard && navigator.clipboard.writeText(plain(m.text)).then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy'; }, 1400); });
    }, 'rk-tool'));
    if (isLast && !m.error) tools.appendChild(chip('Try again', () => regenerate(), 'rk-tool'));
    if (isLast && m.error) tools.appendChild(chip('Retry', () => regenerate(), 'rk-tool'));
    row.appendChild(tools);
    if (m.done && m.done.length) row.appendChild(doneChips(m));
    if (m.buttons && m.buttons.length) {
      const bar = el('div', 'rk-chips');
      m.buttons.forEach((a) => bar.appendChild(chip(actionLabel(a), () => { const r = runAction(a); if (r) { m.done = (m.done || []).concat(r); save(); renderAll(); } }, 'rk-act')));
      row.appendChild(bar);
    }
    if (isLast && m.followups && m.followups.length) {
      const bar = el('div', 'rk-chips');
      m.followups.forEach((q) => bar.appendChild(chip(q, () => send(q))));
      row.appendChild(bar);
    }
    return row;
  }

  function doneChips(m) {
    const bar = el('div', 'rk-done');
    m.done.forEach((d) => {
      bar.appendChild(el('span', 'rk-done-text', esc(d.text)));
      if (d.undo) bar.appendChild(chip('Undo', () => { undo(d); d.undo = null; save(); renderAll(); }, 'rk-undo'));
    });
    return bar;
  }

  function renderAll(animateLast) {
    log.textContent = '';
    state.msgs.forEach((m, i) => log.appendChild(messageNode(m, i === state.msgs.length - 1, animateLast && i === state.msgs.length - 1)));
    renderStarters();
    toBottom(true);
  }

  function addTyping() { const t = el('div', 'rk-typing', '<span></span><span></span><span></span>'); t.setAttribute('aria-label', 'Thinking'); log.appendChild(t); toBottom(true); return t; }

  /* ---- actions ---- */
  function actionLabel(a) {
    switch (a.type) {
      case 'go_tab': return 'Open ' + TAB_LABEL[a.tab];
      case 'open_project': return 'Open ' + (a.label || 'project');
      case 'open_resume_pdf': return 'Download resume';
      case 'copy_email': return 'Copy email';
      case 'copy_summary': return 'Copy summary';
      case 'toggle_theme': return 'Switch theme';
      case 'open_link': return 'Open ' + ({ github: 'GitHub', linkedin: 'LinkedIn', 'ayudost-live': 'AyuDost live site', 'shramik-live': 'Shramik-Nyay live site', 'google-skills': 'Google Skills profile' }[a.link] || 'link');
      default: return 'Do it';
    }
  }
  const navTab = (tab) => { const l = [...document.querySelectorAll('[data-nav-link]')].find((x) => slug(x.textContent) === tab); if (l) l.click(); };

  /** Runs an action. Returns a record for the "Done" line (with an undo where one makes sense). */
  function runAction(a) {
    if (a.type === 'go_tab') {
      const from = currentTab();
      if (from === a.tab) return { text: `You are already on ${TAB_LABEL[a.tab]}.` };
      navTab(a.tab); afterNav();
      return { text: `Opened ${TAB_LABEL[a.tab]}.`, undo: { type: 'go_tab', tab: from } };
    }
    if (a.type === 'open_project') {
      const from = currentTab();
      if (window.RK_OPEN) window.RK_OPEN('#projects/' + a.slug);
      afterNav();
      return { text: `Opened ${a.label || 'the project'}.`, undo: { type: 'close_project', tab: from } };
    }
    if (a.type === 'open_resume_pdf') { const l = document.querySelector('a.resume-btn[download]'); if (l) l.click(); else window.open('assets/resumes/Rajath_Kiran_A_Resume.pdf', '_blank', 'noopener'); return { text: 'Started the resume download.' }; }
    if (a.type === 'copy_email') { window.dispatchEvent(new CustomEvent('rk:action', { detail: 'copy_email' })); return { text: 'Copied his email.' }; }
    if (a.type === 'copy_summary') { window.dispatchEvent(new CustomEvent('rk:action', { detail: 'copy_summary' })); return { text: 'Copied a short summary.' }; }
    if (a.type === 'toggle_theme') {
      const dark = document.body.getAttribute('data-theme') === 'dark';
      const b = document.querySelector(`[data-set-theme="${dark ? 'light' : 'dark'}"]`); if (b) b.click();
      return { text: `Switched to ${dark ? 'light' : 'dark'} theme.`, undo: { type: 'toggle_theme' } };
    }
    if (a.type === 'open_link' && /^https:\/\//.test(a.url || '')) { window.open(a.url, '_blank', 'noopener'); return { text: 'Opened the link in a new tab.' }; }
    return null;
  }
  function undo(d) {
    const u = d.undo; if (!u) return;
    if (u.type === 'go_tab') navTab(u.tab);
    else if (u.type === 'close_project') { document.querySelector('[data-project-modal-close]')?.click(); navTab(u.tab); }
    else if (u.type === 'toggle_theme') runAction({ type: 'toggle_theme' });
  }
  // On phones the panel covers the page, so step aside after navigating.
  function afterNav() { if (window.matchMedia('(max-width: 640px)').matches) setTimeout(() => setOpen(false), 450); }

  function applyActions(msg, actions) {
    const auto = ['go_tab', 'open_project', 'toggle_theme'];
    msg.done = []; msg.buttons = [];
    actions.forEach((a) => {
      if (auto.includes(a.type) && msg.done.length === 0) { const r = runAction(a); if (r) msg.done.push(r); }
      else msg.buttons.push(a);
    });
  }

  /* ---- sending ---- */
  async function send(text, opts) {
    text = String(text || '').trim();
    if (!text || busy) return;
    if (state.turns >= MAX_USER_TURNS) {
      state.msgs.push({ role: 'user', text }, { role: 'bot', text: 'That is the limit for one session. Please use the Contact tab or email rajathajeru@gmail.com.', error: true });
      save(); renderAll(); return;
    }
    if (!(opts && opts.keepUser)) { state.msgs.push({ role: 'user', text }); state.turns++; }
    input.value = ''; autosize();
    log.querySelector('.rk-start')?.remove();
    log.appendChild(messageNode({ role: 'user', text })); toBottom(true);

    // Navigation commands never need the model.
    const local = localIntent(text);
    if (local) {
      const msg = { role: 'bot', text: local.say };
      applyActions(msg, local.actions);
      state.msgs.push(msg); save(); renderAll(true); return;
    }

    busy = true; form.classList.add('is-busy');
    const typing = addTyping();
    try {
      const history = state.msgs.map((m) => ({ role: m.role, text: m.text }));
      const res = await fetch('/.netlify/functions/ask-rajath', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, page: currentTab() })
      });
      const data = await res.json().catch(() => ({}));
      typing.remove();
      if (!res.ok || !data.answer) {
        state.msgs.push({ role: 'bot', error: true, text: (data && data.message) || 'I could not reach the assistant. Check your connection and try again.' });
      } else {
        const msg = { role: 'bot', text: data.answer, followups: data.followups || [], sources: data.sources || [] };
        applyActions(msg, data.actions || []);
        state.msgs.push(msg);
      }
    } catch (err) {
      typing.remove();
      state.msgs.push({ role: 'bot', error: true, text: 'I could not reach the assistant. Check your connection and try again.' });
    }
    busy = false; form.classList.remove('is-busy');
    save(); renderAll(true); input.focus();
  }

  function regenerate() {
    if (busy) return;
    while (state.msgs.length && state.msgs[state.msgs.length - 1].role === 'bot') state.msgs.pop();
    const last = state.msgs[state.msgs.length - 1];
    if (!last) return;
    state.msgs.pop(); state.turns = Math.max(0, state.turns - 1);
    send(last.text);
  }

  /* ---- input ---- */
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; }
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });

  renderAll();
  setOpen(true);
}
