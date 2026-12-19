import { putturClock } from './puttur.js';
import { library } from './library.js';
import { breathLab } from './spectro3d.js';
import { claimDemo } from './claim-demo.js';
/**
 * EDITORIAL STUDIO CRAFT CONTROLLER v5.0 (editorial-craft.js)
 * Top-1% Design-Engineer UX Suite:
 * 1. Strictly Light & Dark Mode Switcher
 * 2. Proof-of-Work Bento Grid above "What I'm Doing"
 * 3. Rich Editorial Case-Study Drawer (Replaces "Preview Not Available" error screen)
 * 4. Sticky Scroll-Depth Card Scaling Physics
 * 5. 1-Click Copy Email Utility + Live IST Clock
 * 6. Context-Aware Pill Cursor
 */

const CASE_STUDY_DATA = {
  'copd': {
    eyebrow: 'Healthcare AI research on the ICBHI 2017 dataset',
    problem: 'Traditional spirometry for COPD diagnosis requires clinical hardware and trained technicians, delaying early screening in rural and remote clinics. The ICBHI 2017 dataset provides 920 recordings with 6,898 annotated respiratory cycles — enabling a purely acoustic, hardware-free screening approach.',
    architecture: 'Built an EfficientNetB0-BiLSTM-Attention model for COPD screening and a ResNet-18 classifier for 4-class GOLD severity, trained on 6,898 annotated respiratory cycles. Built an end-to-end audio preprocessing pipeline: 16 kHz resampling, cycle segmentation and 128-band log-Mel spectrograms. Screening reaches 87.73% accuracy (0.93 AUC) and 4-class severity grading reaches 91.58%.',
    stack: ['Python', 'PyTorch', 'EfficientNetB0-BiLSTM', 'ResNet-18', 'Librosa (MFCC / Mel)', '6,898 Respiratory Cycles', 'ICBHI 2017 Dataset']
  },
  'mediq': {
    eyebrow: 'Full-stack healthcare platform',
    problem: 'Patients seeking integrative & Ayurvedic care lack a structured digital platform to track symptoms, consult AI-guided wellness plans, and manage health records.',
    architecture: 'Engineered a full-stack React.js & Supabase platform with PostgreSQL Row-Level Security, real-time symptom analysis workflows, and Gemini AI clinical guidance.',
    stack: ['React.js', 'Supabase', 'PostgreSQL', 'Node.js', 'Gemini AI']
  },
  'ayudost': {
    eyebrow: '10-step RAG clinical assistant',
    problem: 'Generic LLMs hallucinate when asked about classical Ayurvedic formulations, dosages, and prakriti-specific contraindications — requiring a grounded, multi-source retrieval architecture with hallucination checks.',
    architecture: 'Architected a 10-step RAG pipeline combining Pinecone vector search, MongoDB keyword search, and a Gemini hallucination-check stage to power AyurChat. Shipped full-stack production app with Node.js/Express REST APIs, PostgreSQL/Supabase, appointment booking, and CI/CD; maintaining an open-source repo with 20+ contributors.',
    stack: ['React.js', 'Node.js & Express', 'Pinecone Vector DB', 'MongoDB', 'Gemini AI (Hallucination Check)', 'Supabase PostgreSQL', 'Docker & CI/CD']
  }
};

const workbench = new URLSearchParams(location.search).get('workbench') === '1';

export function initEditorialCraft() {
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('rk_theme_mode') || 'light'; } catch { /* Private browsing */ }
  document.body.setAttribute('data-theme', savedTheme);
  const preloader = document.getElementById('premium-preloader');
  if (preloader) preloader.setAttribute('data-pl-theme', savedTheme);

  mountLightDarkDock(savedTheme);
  initNotebookRulers();
  if (!workbench) initCursorGlowCanvas();
  initGurjotCursor();
  enhanceHeroAndProofBento();
  if (workbench) {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = './assets/css/workbench.css';
    const styles = new Promise((resolve, reject) => {
      sheet.onload = resolve;
      sheet.onerror = reject;
    });
    document.head.append(sheet);
    Promise.all([import('./workbench.js'), styles])
      .then(([module]) => module.setup())
      .catch(error => console.warn('Workbench unavailable', error));
  } else initHintNote();
  initIdentityBar();
  mountHeroBuilderDeck();
  decorateHeroProjectBadges();
  numberProjectCaseStudies();
  upgradeProjectFallbackToCaseStudy();
  initStickyStackDepthEffect();
  initCopyEmailAndLiveClock();
  injectHandwrittenFooter();
  // Resume tab is now rendered by resume-studio.js (the legacy dossier is retired).
  initSpringSlidingPills();
  initMagneticButtons();
  initProjectCardSpecFlip();
}

// ============================================================================
// 1. STRICT LIGHT / DARK TOP-RIGHT SWITCHER
// ============================================================================
function mountLightDarkDock(initialTheme) {
  document.getElementById('executive-top-bar')?.remove();
  document.getElementById('awwwards-top-bar')?.remove();
  document.getElementById('env-matrix-switcher')?.remove();
  document.getElementById('theme-toggle-dock')?.remove();

  const dock = document.createElement('div');
  dock.id = 'theme-toggle-dock';
  dock.className = 'theme-toggle-dock';
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', 'Theme Mode Switcher');
  dock.innerHTML = `
    <button type="button" class="theme-pill-btn ${initialTheme === 'light' ? 'active' : ''}" data-set-theme="light">
      <ion-icon name="sunny-outline"></ion-icon>
      <span>Light</span>
    </button>
    <button type="button" class="theme-pill-btn ${initialTheme === 'dark' ? 'active' : ''}" data-set-theme="dark">
      <ion-icon name="moon-outline"></ion-icon>
      <span>Dark</span>
    </button>
  `;
  document.body.appendChild(dock);

  dock.querySelectorAll('.theme-pill-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-set-theme');
      // Arm the local fade only for a changed preference with the CRT in view.
      const crt = document.querySelector('.about .desk-terminal');
      if (crt && document.body.dataset.theme !== mode) {
        const rect = crt.getBoundingClientRect();
        crt.classList.toggle('spill-fade', rect.bottom > 0 && rect.top < innerHeight &&
          rect.right > 0 && rect.left < innerWidth && !document.hidden);
      }
      document.body.setAttribute('data-theme', mode);
      try { localStorage.setItem('rk_theme_mode', mode); } catch { /* Session only */ }
      dock.querySelectorAll('.theme-pill-btn').forEach((option) => {
        option.classList.toggle('active', option === btn);
        option.setAttribute('aria-pressed', String(option === btn));
      });
    });
  });
}

// ============================================================================
// 1b. NOTEBOOK RULER MARGINS (Gurjot-inspired measurement rulers)
// ============================================================================
function initNotebookRulers() {
  if (document.querySelector('.notebook-ruler')) return;
  const left = document.createElement('div');
  left.className = 'notebook-ruler notebook-ruler--left';
  left.setAttribute('aria-hidden', 'true');

  const right = document.createElement('div');
  right.className = 'notebook-ruler notebook-ruler--right';
  right.setAttribute('aria-hidden', 'true');

  document.body.appendChild(left);
  document.body.appendChild(right);
}

// ============================================================================
// 1c. CURSOR-REACTIVE GLOW CANVAS (grid dots light up near cursor)
// ============================================================================
function initCursorGlowCanvas() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (document.getElementById('cursor-glow-canvas') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'cursor-glow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let mouseX = -999, mouseY = -999;
  let animX = -999, animY = -999;
  let rafId = null;
  let isActive = false;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!isActive) {
      isActive = true;
      canvas.classList.add('active');
      animX = mouseX;
      animY = mouseY;
    }
    if (!rafId) rafId = requestAnimationFrame(render);
  });

  document.addEventListener('mouseleave', () => {
    isActive = false;
    canvas.classList.remove('active');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  function render() {
    rafId = null;
    if (!isActive) return;

    // Smooth lerp follow
    animX += (mouseX - animX) * 0.12;
    animY += (mouseY - animY) * 0.12;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isDark = document.body.getAttribute('data-theme') === 'dark';
    const radius = 180;

    // Draw radial gradient glow around cursor
    const gradient = ctx.createRadialGradient(animX, animY, 0, animX, animY, radius);
    if (isDark) {
      gradient.addColorStop(0, 'rgba(129, 140, 248, 0.12)');
      gradient.addColorStop(0.4, 'rgba(108, 92, 231, 0.06)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      gradient.addColorStop(0, 'rgba(108, 92, 231, 0.08)');
      gradient.addColorStop(0.4, 'rgba(108, 92, 231, 0.03)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw highlighted dots near cursor
    const dotSpacing = 28;
    const highlightRadius = 140;
    const startX = Math.max(0, Math.floor((animX - highlightRadius) / dotSpacing) * dotSpacing);
    const endX = Math.min(canvas.width, animX + highlightRadius);
    const startY = Math.max(0, Math.floor((animY - highlightRadius) / dotSpacing) * dotSpacing);
    const endY = Math.min(canvas.height, animY + highlightRadius);

    for (let x = startX; x <= endX; x += dotSpacing) {
      for (let y = startY; y <= endY; y += dotSpacing) {
        const dist = Math.hypot(x - animX, y - animY);
        if (dist < highlightRadius) {
          const intensity = 1 - (dist / highlightRadius);
          const dotRadius = 1.2 + intensity * 1.8;
          const alpha = intensity * (isDark ? 0.55 : 0.35);
          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? `rgba(165, 180, 252, ${alpha})`
            : `rgba(108, 92, 231, ${alpha})`;
          ctx.fill();
        }
      }
    }
    if (Math.hypot(mouseX - animX, mouseY - animY) > 0.5) rafId = requestAnimationFrame(render);
  }
}

// ============================================================================
// 2. ALWAYS-VISIBLE GURJOT-STYLE CURSOR (Arrow + Context Label)
// ============================================================================
function initGurjotCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  // Remove old pill cursor if exists
  document.getElementById('craft-pill-cursor')?.remove();

  const cursor = document.createElement('div');
  cursor.className = 'gurjot-cursor';
  cursor.innerHTML = `
    <svg class="gurjot-cursor__arrow" viewBox="0 0 16 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 1L1 17.38L5.24 13.48L9.12 21L12.18 19.62L8.3 12.06L14 11.38L1 1Z"
            fill="currentColor" stroke="white" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>
    <span class="gurjot-cursor__label"></span>
  `;
  document.body.appendChild(cursor);

  const arrowEl = cursor.querySelector('.gurjot-cursor__arrow');
  const labelEl = cursor.querySelector('.gurjot-cursor__label');

  // Update arrow color based on theme
  function syncCursorTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    arrowEl.style.color = isDark ? '#f8fafc' : '#111827';
  }
  syncCursorTheme();
  // Watch for theme changes
  const themeObs = new MutationObserver(syncCursorTheme);
  themeObs.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });

  let mouseX = 0, mouseY = 0;
  let frame = 0;
  cursor.hidden = true;
  cursor.setAttribute('aria-hidden', 'true');
  document.addEventListener('mouseleave', () => { cursor.hidden = true; });
  let currentLabel = '';
  let previousTarget;

  // Comprehensive context rules — page-aware labels for every section
  const CONTEXT_RULES = [
    // Navigation
    { selector: '.navbar-link', label: 'Navigate' },
    { selector: '.theme-pill-btn', label: 'Switch theme' },

    // About page
    { selector: '.avatar-box', label: 'Say hello' },
    { selector: '.craft-cta-pill', label: 'Explore ↗' },
    { selector: '.craft-proof-card', label: 'Verify proof ↗' },
    { selector: '.open-to-work-badge', label: 'Available ' + ((window.RK_NOW && window.RK_NOW.year) || new Date().getFullYear()) },

    // Projects page
    { selector: '.project-item > a', label: 'View case study ↗' },
    { selector: '.filter-item button', label: 'Filter' },

    // Resume page
    { selector: '.resume-btn', label: 'Download ↓' },
    { selector: '.resume-btn-view', label: 'View resume ↗' },
    { selector: '.scrubber-year-btn', label: 'Jump to year' },
    { selector: '.skill-matrix-chip', label: 'Inspect skill' },
    { selector: '.ledger-entry', label: 'Read more' },
    { selector: '.honour-badge-card', label: 'View honour' },
    { selector: '.rj-pill', label: 'Jump ↓' },

    // Blog
    { selector: '.blog-post-item > a', label: 'Read article ↗' },

    // Testimonials
    { selector: '[data-testimonials-item]', label: 'Read story' },

    // Coding profiles
    { selector: '.coding-profile-item', label: 'Open profile ↗' },

    // Certificates
    { selector: '.certificate-item', label: 'View credential ↗' },

    // Contact
    { selector: '.contact-link[href^="mailto:"]', label: 'Copy email' },
    { selector: '.craft-footer-cta', label: "Let's talk" },
    { selector: '.social-link, .craft-black-pill', label: 'Visit ↗' },
    { selector: '.contact-form, .form-btn', label: 'Send message' },

    // Services
    { selector: '.service-item', label: 'Learn more' },

    // Identity bar, palette, hero extras, case-study sheet
    { selector: '.info_more-btn', label: 'Contacts' },
    { selector: '.craft-pal-trigger', label: 'Search ⌘K' },
    { selector: '.craft-cta-row .craft-ghost-pill', label: 'Ask a question' },
    { selector: '.cs-sheet-links .craft-ghost-pill', label: 'View source ↗' },
    { selector: '.cs-nav-btn', label: 'Flip ↔' },
    { selector: '.craft-story summary', label: 'Read more' },
    { selector: '.craft-hint-note button, .craft-hint-note a', label: '' },
    { selector: '.craft-hint-note', label: 'Drag me' },

    { selector: '.desk-terminal', label: 'Open terminal' },
    { selector: '.rk-desk-item', label: '' },
    // AI Chat
    { selector: '#ai-chat-btn', label: 'Ask a question' },

    // Generic interactive
    { selector: 'button, a', label: '' }, // hover effect without label
  ];

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursor.hidden = false;
    if (!frame) frame = requestAnimationFrame(() => {
      cursor.classList.toggle('near-right', mouseX > innerWidth - 205);
      cursor.classList.toggle('near-bottom', mouseY > innerHeight - 40);
      cursor.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      frame = 0;
    });
    const target = e.target;
    if (target === previousTarget || !(target instanceof Element)) return;
    previousTarget = target;

    // Hide inside modals
    if (target.closest('.modal-container.active, .modal.active, .project-modal-container.active, .ai-chat-panel.open, .rk-chat.active')) {
      setLabel('');
      cursor.classList.remove('hovering');
      return;
    }

    let matchedLabel = null;
    let matchedAny = false;
    for (const rule of CONTEXT_RULES) {
      if (target.closest(rule.selector)) {
        matchedLabel = rule.label;
        matchedAny = true;
        break;
      }
    }

    if (matchedAny) {
      cursor.classList.add('hovering');
      setLabel(matchedLabel || '');
    } else {
      cursor.classList.remove('hovering');
      setLabel('');
    }
  });

  function setLabel(text) {
    if (text === currentLabel) return;
    currentLabel = text;
    if (text) {
      labelEl.textContent = text;
      labelEl.classList.add('visible');
    } else {
      labelEl.classList.remove('visible');
    }
  }
}

// ============================================================================
// 3. HERO, MARQUEE & PROOF-OF-WORK BENTO GRID
// ============================================================================
// Draggable sticky note beside the terminal. It carries one real
// hint (the palette), can be dragged around, and stays dismissed once closed.
function initHintNote() {
  const about = document.querySelector('article.about');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let dismissed = false;
  try { dismissed = localStorage.getItem('rk_hint_dismissed') === '1'; } catch { /* storage blocked */ }
  if (!about || !finePointer || dismissed || about.querySelector('.craft-hint-note')) return;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const note = document.createElement('aside');
  note.className = 'craft-hint-note';
  note.setAttribute('aria-label', 'Tip');
  note.innerHTML = `
    <span class="craft-hint-tape" aria-hidden="true"></span>
    <button type="button" class="craft-hint-close" aria-label="Dismiss tip">×</button>
    <p class="craft-hint-text">psst, press <kbd>${isMac ? '⌘ K' : 'Ctrl K'}</kbd><br>to jump to any project,<br>or ask about me.</p>
    <a class="desk-feature" href="https://shramik.rajathkiran.me/" target="_blank" rel="noopener">Try Shramik-Nyay</a>
  `;
  about.appendChild(note);

  const dismiss = () => {
    note.classList.add('is-leaving');
    setTimeout(() => note.remove(), 220);
    try { localStorage.setItem('rk_hint_dismissed', '1'); } catch { /* ignore */ }
    document.removeEventListener('keydown', onPaletteKey);
  };
  // Using the palette is the goal of the tip, so retire it the first time they do.
  const onPaletteKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') dismiss();
  };
  document.addEventListener('keydown', onPaletteKey);
  note.querySelector('.craft-hint-close').addEventListener('click', dismiss);

  // Drag with pointer events; tilt follows horizontal velocity, then settles.
  let drag = null;
  note.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,a')) return;
    const box = about.getBoundingClientRect();
    const r = note.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, box, w: r.width, h: r.height, lastX: e.clientX };
    note.setPointerCapture(e.pointerId);
    note.classList.add('is-dragging');
  });
  note.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const x = Math.min(Math.max(e.clientX - drag.dx - drag.box.left, 0), drag.box.width - drag.w);
    const y = Math.min(Math.max(e.clientY - drag.dy - drag.box.top, 0), drag.box.height - drag.h);
    const tilt = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(-9, Math.min(9, (e.clientX - drag.lastX) * 1.2));
    drag.lastX = e.clientX;
    note.style.left = `${x}px`;
    note.style.top = `${y}px`;
    note.style.right = 'auto';
    note.style.setProperty('--note-tilt', `${3 + tilt}deg`);
  });
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    note.classList.remove('is-dragging');
    note.style.setProperty('--note-tilt', '3deg');
  };
  note.addEventListener('pointerup', endDrag);
  note.addEventListener('pointercancel', endDrag);
}

// Identity bar: the contacts sheet toggles via script.js; this adds the
// accessibility wiring plus outside-click / Escape to close it.
function initIdentityBar() {
  document.querySelector('.sidebar .info-content .article-title')?.setAttribute('role', 'presentation');
  const sidebar = document.querySelector('[data-sidebar]');
  const btn = document.querySelector('[data-sidebar-btn]');
  const sheet = sidebar?.querySelector('.sidebar-info_more');
  if (!sidebar || !btn || !sheet) return;

  sheet.id = sheet.id || 'identity-contacts';
  btn.setAttribute('aria-controls', sheet.id);
  btn.setAttribute('aria-expanded', 'false');
  const label = btn.querySelector('span');
  if (label) label.textContent = 'Contacts';

  const sync = () => btn.setAttribute('aria-expanded', String(sidebar.classList.contains('active')));
  new MutationObserver(sync).observe(sidebar, { attributes: true, attributeFilter: ['class'] });

  const close = () => sidebar.classList.remove('active');
  document.addEventListener('click', (e) => {
    if (sidebar.classList.contains('active') && !sidebar.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('active')) {
      close();
      btn.focus();
    }
  });
}

function countUpProof(root) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('.craft-proof-value').forEach((el) => {
    const match = el.textContent.match(/\d+/);
    if (!match) return;
    const target = Number(match[0]);
    if (target < 10) return; // counting to 2 or 3 is noise
    const before = el.textContent.slice(0, match.index);
    const after = el.textContent.slice(match.index + match[0].length);
    const start = performance.now() + 500; // let the headline land first
    const duration = 1500;
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / duration, 0), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${before}${Math.round(target * eased)}${after}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// Reuse the drawer's terminal on the cover. Read layout once per frame while
// the pointer is over the illustration or the draggable desk objects.
function setupDeskTools(actions) {
  const tools = document.querySelector('.desk-tools');
  if (!tools) return;
  actions.after(tools, document.querySelector('.rk-desk'));
  tools.hidden = false;
  const computer = tools.querySelector('.desk-terminal');
  computer.addEventListener('click', () => window.RK_TERMINAL?.open());
  const cover = tools.closest('article');
  const face = computer.querySelector('.desk-face');
  const track = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame;
  cover.addEventListener('pointermove', event => {
    if (!track.matches || event.pointerType !== 'mouse') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const screen = computer.getBoundingClientRect();
      if (screen.bottom < 0) return;
      const dx = event.clientX - (screen.left + screen.width * .4);
      const dy = event.clientY - (screen.top + screen.height * .4);
      const distance = Math.max(100, Math.hypot(dx, dy));
      face.style.transform = `translate(${dx / distance * 8}px, ${dy / distance * 5}px)`;
    });
  });
  cover.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    face.style.transform = '';
  });
}

function enhanceHeroAndProofBento() {
  const aboutTitle = document.querySelector('article.about > header .article-title');
  if (aboutTitle && !aboutTitle.hasAttribute('data-crafted')) {
    aboutTitle.setAttribute('data-crafted', 'true');
    aboutTitle.className = 'craft-hero-greeting';
    aboutTitle.setAttribute('aria-label', "Hi, I'm Rajath Kiran A.");
    let letterIndex = 0;
    const splitWords = (text) =>
      text
        .split(' ')
        .map((word) => {
          const letters = [...word]
            .map((ch) => `<span class="craft-letter" aria-hidden="true" style="--i:${letterIndex++}">${ch}</span>`)
            .join('');
          return `<span class="craft-word" aria-hidden="true">${letters}</span>`;
        })
        .join(' ');
    aboutTitle.innerHTML =
      `<span class="craft-hero-line">${splitWords("Hi, I'm")}</span>` +
      `<span class="craft-hero-line craft-hero-name">${splitWords('Rajath Kiran A.')}` +
      `<svg class="craft-scribble" viewBox="0 0 320 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
      `<path pathLength="1" d="M3 9 C 60 2, 120 12, 180 6 S 280 3, 317 8"/></svg></span>`;
  }

  const aboutText = document.querySelector('article.about .about-text');
  if (aboutText && !document.getElementById('craft-hero-cta')) {
    const ctaBtn = document.createElement('button');
    ctaBtn.id = 'craft-hero-cta';
    ctaBtn.type = 'button';
    ctaBtn.className = 'craft-cta-pill';
    ctaBtn.innerHTML = `<span>See my projects</span><ion-icon name="arrow-forward" aria-hidden="true"></ion-icon>`;
    ctaBtn.addEventListener('click', () => {
      document.querySelectorAll('[data-nav-link]').forEach((nav) => {
        if (nav.textContent.trim().toLowerCase() === 'projects') nav.click();
      });
    });

    const askBtn = document.createElement('button');
    askBtn.type = 'button';
    askBtn.className = 'craft-ghost-pill';
    askBtn.innerHTML = `<span>Ask about Rajath</span>`;
    askBtn.addEventListener('click', () => document.getElementById('ai-chat-btn')?.click());

    // Fold the long bio into a disclosure: still in the DOM for SEO and agents.
    const story = document.createElement('details');
    story.className = 'craft-story';
    story.innerHTML = `<summary><span>The longer story</span><span class="craft-story-plus" aria-hidden="true">+</span></summary>`;
    const storyBody = document.createElement('div');
    storyBody.className = 'craft-story-body';
    [...aboutText.children].forEach((node) => storyBody.appendChild(node));
    story.appendChild(storyBody);

    const lede = document.createElement('p');
    lede.className = 'craft-hero-lede';
    lede.innerHTML = `I build <mark>AI healthcare products</mark> and cloud-native systems, and I care how they feel to use.`;

    const ctaRow = document.createElement('div');
    ctaRow.className = 'craft-cta-row';
    ctaRow.append(ctaBtn, askBtn);

    aboutText.append(lede, ctaRow, story);
    setupDeskTools(ctaRow);

    // Wins strip: dated, checkable items from the resume (replaces a scrolling list of role labels)
    const wins = document.createElement('section');
    wins.className = 'rk-wins';
    wins.setAttribute('aria-label', 'Wins and programmes');
    wins.innerHTML = '<h3>Also pinned to the wall</h3><ul>' + [
      ['IEEE I2 CONNECT-2K24', 'Winner'],
      ['ISRO National-Level Hackathon 2K26', 'Participant'],
      ['Gnani AI Great Indian AI Internship Challenge', 'Built Shramik-Nyay'],
      ['Google 5-Day AI Agents Intensive', 'Completed'],
      ['NPTEL, IIT Madras: Joy of Computing in Python', '78%']
    ].map(([what, result]) => `<li><button type="button" class="rk-win"><b>${result}</b><span>${what}</span></button></li>`).join('') + '</ul>';
    wins.addEventListener('click', (e) => { if (e.target.closest('.rk-win') && window.RK_OPEN) window.RK_OPEN('#resume'); });
    aboutText.insertAdjacentElement('afterend', wins);

    // Proof-of-Work Bento Grid right below Marquee
    const bento = document.createElement('div');
    bento.className = 'craft-proof-bento';
    bento.innerHTML = `
      <a href="https://www.skills.google/public_profiles/09886862-52b8-44a4-86a5-9559a3952dd0" target="_blank" class="craft-proof-card craft-proof-lead">
        <div class="craft-proof-top"><span>Google Cloud</span><span aria-hidden="true">↗</span></div>
        <div class="craft-proof-value">68</div>
        <span class="craft-proof-stamp" aria-hidden="true">Gold League</span>
        <div class="craft-proof-label">Google Cloud Arcade Badges</div>
        <div class="craft-proof-sub">Gold League. GKE, HTTP(S) Load Balancing, Spanner & Pub/Sub</div>
      </a>
      <a href="https://www.naukri.com/code360/profile/rajathajeru" target="_blank" class="craft-proof-card">
        <div class="craft-proof-top"><span>DSA and logic</span><span aria-hidden="true">↗</span></div>
        <div class="craft-proof-value">2× #1</div>
        <div class="craft-proof-label">VTU University Rank</div>
        <div class="craft-proof-sub">Code360 Leaderboard & 170+ LeetCode solved</div>
      </a>
      <a href="https://github.com/Rajath2005" target="_blank" class="craft-proof-card">
        <div class="craft-proof-top"><span>Open source</span><span aria-hidden="true">↗</span></div>
        <div class="craft-proof-value">80+</div>
        <div class="craft-proof-label">GitHub Repositories</div>
        <div class="craft-proof-sub">Production web apps, ML models & CLI tools</div>
      </a>
      <a href="https://shwasa.vercel.app/" target="_blank" class="craft-proof-card">
        <div class="craft-proof-top"><span>Healthcare AI</span><span aria-hidden="true">↗</span></div>
        <div class="craft-proof-value">3 Live</div>
        <div class="craft-proof-label">Healthcare AI Systems</div>
        <div class="craft-proof-sub">SHWASA (COPD), AyuDost RAG & MediQ Platform</div>
      </a>
    `;
    // Proof cards go directly under the CTAs (above the fold), before the long bio.
    aboutText.insertBefore(bento, aboutText.querySelector('.craft-story'));
    if ('IntersectionObserver' in window) {
      const seen = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) { seen.disconnect(); countUpProof(bento); }
      }, { threshold: 0.6 });
      seen.observe(bento);
    }
  }

  const projectsSection = document.querySelector('article.projects section.projects');
  if (projectsSection && !document.getElementById('craft-projects-banner')) {
    const banner = document.createElement('div');
    banner.id = 'craft-projects-banner';
    banner.className = 'craft-tilted-banner-wrap';
    banner.innerHTML = `
      <h2 class="craft-Display-Title">Projects</h2>
      <div class="craft-taped-strip">
        AI healthcare platforms, GCP cloud architectures, and developer tools I've built.
      </div>
    `;
    projectsSection.prepend(banner);
  }
}

// ============================================================================
// 4. REPLACE "PREVIEW NOT AVAILABLE" WITH EDITORIAL CASE-STUDY SHEET
// ============================================================================
function upgradeProjectFallbackToCaseStudy() {
  const fallbackBox = document.querySelector('[data-demo-fallback]');
  const modal = document.querySelector('[data-project-modal-container]');
  if (!fallbackBox || !modal) return;

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Only projects that open the editorial sheet (embeddable demos use the iframe).
  let currentLink = null;
  const sheetLinks = () =>
    [...document.querySelectorAll('section.projects .project-item > a[data-project-url]')].filter(
      // The desk printer can open a study outside the current search results.
      (a) => a === currentLink || (a.parentElement.matches('.active:not(.rk-miss)') && a.dataset.embeddable !== 'true')
    );

  function pickData(title, category, desc, tags) {
    const lower = `${title} ${category}`.toLowerCase();
    if (lower.includes('copd detection')) return CASE_STUDY_DATA.copd;
    if (lower.includes('mediq')) return CASE_STUDY_DATA.mediq;
    if (lower.includes('ayudost')) return CASE_STUDY_DATA.ayudost;
    // No hand-written case study: show only what the card itself says. No invented problem statement.
    return { eyebrow: category, problem: '', architecture: desc, stack: tags };
  }

  const nameOf = (a) => a.querySelector('.project-title')?.textContent.trim() || '';

  // Build the index only on demand, using the same filtered order as page turns.
  function openIndex() {
    const links = sheetLinks();
    const index = document.createElement('dialog');
    index.className = 'cs-index';
    index.setAttribute('aria-labelledby', 'cs-index-title');
    index.innerHTML = `
      <header>
        <h2 id="cs-index-title">Project index</h2>
        <button type="button" aria-label="Close project index">×</button>
      </header>
      <ol>${links.map((link, i) => {
        const image = link.querySelector('.project-secondary-image') || link.querySelector('.project-img-wrapper img');
        const category = link.querySelector('.project-category')?.textContent.trim();
        return `<li><button type="button" data-index-row="${i}" ${link === currentLink ? 'aria-current="page" autofocus' : ''}>
          <span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          ${image ? `<img loading="lazy" src="${esc(image.src)}" alt="">` : '<span></span>'}
          <span>${esc(nameOf(link))}<small>${esc(category)}</small></span>
        </button></li>`;
      }).join('')}</ol>`;
    document.body.append(index);
    index.addEventListener('close', () => index.remove(), { once:true });
    index.addEventListener('keydown', event => {
      event.stopPropagation();
      const row = event.target.closest('li');
      if (!row || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const target = {
        ArrowUp: row.previousElementSibling, ArrowDown: row.nextElementSibling,
        Home: row.parentElement.firstElementChild, End: row.parentElement.lastElementChild
      }[event.key];
      target?.firstElementChild.focus();
    });
    index.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) {
        const rect = index.getBoundingClientRect();
        if (event.clientX >= rect.left && event.clientX <= rect.right &&
            event.clientY >= rect.top && event.clientY <= rect.bottom) return;
      }
      index.close();
      if (button?.hasAttribute('data-index-row')) {
        const target = links[Number(button.dataset.indexRow)];
        if (target !== currentLink) turnTo(target, links);
      }
    });
    index.showModal();
    index.querySelector('[aria-current]')?.scrollIntoView({block:'center', behavior:'instant'});
  }

  function renderSheet(link) {
    currentLink = link;
    const li = link.closest('.project-item');
    const text = (sel) => li.querySelector(sel)?.textContent?.trim() || '';
    const title = text('.project-title') || 'Project Case Study';
    const category = text('.project-category') || 'Engineering Case Study';
    const desc = text('.project-desc');
    const imgSrc = li.querySelector('.project-img-wrapper img')?.getAttribute('src') || '';
    const targetUrl = link.getAttribute('data-project-url') || link.getAttribute('href') || '#';
    const sourceUrl = li.querySelector('.project-source-link')?.getAttribute('href') || '';
    const stamp = li.querySelector('.craft-hero-proj-badge span:last-child')?.textContent?.trim() || '';
    const tags = [...li.querySelectorAll('.project-tech-tags .tech-tag')].map((t) => t.textContent.trim()).filter(Boolean);
    const labId = li.dataset.cloudLab;
    const cs = pickData(title, category, desc, tags);
    const stack = cs.stack?.length ? cs.stack : [category];

    const list = sheetLinks();
    const labs = labId ? list.filter(a => a.parentElement.dataset.cloudLab) : [];
    const idx = list.indexOf(link);
    const prev = idx > 0 ? list[idx - 1] : null;
    const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;


    fallbackBox.className = 'craft-case-study-sheet';
    fallbackBox.style.setProperty('--cs-tint', getComputedStyle(li).backgroundColor);
    fallbackBox.innerHTML = `
      <div class="cs-sheet-header">
        <div>
          ${labs.length > 1 ? `<select class="cs-lab-select" aria-label="Switch cloud lab" tabindex="0">
            ${labs.map(a => `<option ${a === link ? 'selected' : ''}>${esc(a.querySelector('.project-category').textContent.trim())}</option>`).join('')}
          </select>` : `<span class="cs-sheet-eyebrow">${esc(cs.eyebrow)}</span>`}
          <h3 class="cs-sheet-title">${esc(title)}</h3>
        </div>
        <div class="cs-sheet-links">
          ${sourceUrl ? `<a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer" class="craft-ghost-pill"><span>Source</span><ion-icon name="open" aria-hidden="true"></ion-icon></a>` : ''}
          <a href="${esc(targetUrl)}" target="_blank" rel="noopener noreferrer" class="craft-cta-pill">
            <span>${labId ? 'Cloud dashboard' : /github\.com/.test(targetUrl) ? 'View on GitHub' : 'Open live project'}</span><ion-icon name="open" aria-hidden="true"></ion-icon>
          </a>
        </div>
      </div>
      ${imgSrc ? `
        <div class="cs-sheet-banner-wrap">
          <span class="cs-tape" aria-hidden="true"></span>
          ${stamp ? `<span class="cs-stamp">${esc(stamp)}</span>` : ''}
          <div class="cs-sheet-banner"><img src="${esc(imgSrc)}" alt="${esc(title)}"></div>
        </div>` : ''}
      <div class="cs-sheet-grid ${cs.problem ? '' : 'cs-sheet-grid--single'}">
        ${cs.problem ? `
          <div class="cs-sheet-block">
            <span class="cs-block-label">Problem and context</span>
            <p class="cs-block-text">${esc(cs.problem)}</p>
          </div>` : ''}
        <div class="cs-sheet-block">
          <span class="cs-block-label">${cs.problem ? 'Architecture and execution' : 'What it is'}</span>
          <p class="cs-block-text">${esc(cs.architecture)}</p>
        </div>
      </div>
      <div class="cs-sheet-actions">
        <div class="project-tech-tags" style="margin-top:0;">
          ${stack.map((tag) => `<span class="tech-tag">${esc(tag)}</span>`).join('')}
        </div>
      </div>
      <nav class="cs-nav" aria-label="Case studies">
        <button type="button" class="cs-nav-btn" data-cs-step="-1" aria-label="Previous project${prev ? ': ' + esc(nameOf(prev)) : ''}" ${prev ? '' : 'disabled'}>
          <span aria-hidden="true">←</span><span class="cs-nav-name">${esc(prev ? nameOf(prev) : '')}</span>
        </button>
        <button type="button" class="cs-nav-count" aria-haspopup="dialog" aria-label="Index of projects, page ${idx + 1} of ${list.length}">
          <span>Index</span> ${idx + 1}/${list.length}
        </button>
        <button type="button" class="cs-nav-btn" data-cs-step="1" aria-label="Next project${next ? ': ' + esc(nameOf(next)) : ''}" ${next ? '' : 'disabled'}>
          <span class="cs-nav-name">${esc(next ? nameOf(next) : '')}</span><span aria-hidden="true">→</span>
        </button>
      </nav>
    `;
    if (labId) {
      const select = fallbackBox.querySelector('.cs-lab-select');
      select?.addEventListener('change', () => {
        turnTo(labs[select.selectedIndex], list);
        fallbackBox.querySelector('.cs-lab-select')?.focus({ preventScroll: true });
      });
      // The original artwork and description remain usable on a slow or failed import.
      const banner = fallbackBox.querySelector('.cs-sheet-banner-wrap');
      import('./cloud-labs.js').then(({ mountLab }) => {
        if (banner?.isConnected) return mountLab(banner, labId);
      }).catch(error => console.warn('Cloud simulation unavailable', error));
    }
    if (title === 'AyuDost AI') library(fallbackBox, modal);
    if (title === 'Shramik-Nyay') claimDemo(fallbackBox, modal);
    if (title === 'SHWASA' || title.startsWith('COPD Detection')) breathLab(fallbackBox, modal);
    window.dispatchEvent(new CustomEvent('rk:sheet', { detail: { title, link } }));
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let sheetTurn;
  function step(delta) {
    if (fallbackBox.style.display === 'none') return;
    const list = sheetLinks();
    turnTo(list[list.indexOf(currentLink) + delta], list);
  }

  function turnTo(target, list) {
    if (!target || target === currentLink) return;
    const delta = Math.sign(list.indexOf(target) - list.indexOf(currentLink));
    sheetTurn?.cancel();
    renderSheet(target);
    fallbackBox.scrollTop = 0;
    if (!reduce.matches && fallbackBox.animate) {
      sheetTurn = fallbackBox.animate([
        { transform: `perspective(900px) translateX(${delta * 3}%) rotateY(${delta * -5}deg)`, opacity: .72 },
        { transform: 'none', opacity: 1 }
      ], { duration: 260, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
  }

  fallbackBox.addEventListener('click', (e) => {
    if (e.target.closest('.cs-nav-count')) return openIndex();
    const btn = e.target.closest('[data-cs-step]');
    if (btn && !btn.disabled) step(Number(btn.getAttribute('data-cs-step')));
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active') || !fallbackBox.classList.contains('craft-case-study-sheet')) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  // Fill the sheet when a card is opened (script.js toggles the modal on the same click).
  document.querySelectorAll('.project-item > a[data-project-url]').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.getAttribute('data-embeddable') === 'true') return;
      renderSheet(link);
    });
  });

  // ---- Shared-element transition: card image <-> sheet banner (Chromium; graceful elsewhere) ----
  if (!document.startViewTransition) return;

  let activeMorph, namedImage;
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      sheetTurn?.cancel();
      activeMorph?.skipTransition();
    }
  });
  let replaying = false;
  const replay = (el) => {
    replaying = true;
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    replaying = false;
  };
  const morph = (source, update) => {
    sheetTurn?.cancel();
    activeMorph?.skipTransition();
    if (namedImage) namedImage.style.viewTransitionName = '';
    namedImage = source;
    namedImage.style.viewTransitionName = 'cs-hero';
    modal.classList.add('cs-morphing'); // freezes the modal's own CSS transitions so the snapshot is stable
    const t = document.startViewTransition(() => {
      if (activeMorph !== t) return;
      source.style.viewTransitionName = '';
      namedImage = update();
      if (namedImage) namedImage.style.viewTransitionName = 'cs-hero';
    });
    activeMorph = t;
    t.ready.catch(() => {});
    t.finished.finally(() => {
      if (activeMorph !== t) return;
      activeMorph = null;
      modal.classList.remove('cs-morphing');
      if (namedImage) namedImage.style.viewTransitionName = '';
      namedImage = null;
    }).catch(() => {});
  };

  // Reuse the sheet morph, taking the old snapshot from the printed photo.
  window.addEventListener('rk:open-print', event => {
    const { dialog, source, link } = event.detail;
    if (reduce.matches || !source.naturalWidth || link.dataset.embeddable === 'true') return;
    event.preventDefault();
    morph(source, () => {
      dialog.close();
      window.RK_OPEN('#projects');
      replay(link);
      return fallbackBox.querySelector('.cs-sheet-banner img, .claim-clip');
    });
  });

  document.addEventListener(
    'click',
    (e) => {
      if (replaying || reduce.matches || e.target.closest('.proj-spec-toggle-btn')) return;

      const link = e.target.closest('section.projects .project-item > a[data-project-url]');
      if (link && link.getAttribute('data-embeddable') !== 'true' && !modal.classList.contains('active')) {
        const cardImg = link.querySelector('.project-img-wrapper img');
        if (!cardImg?.getClientRects().length) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        morph(cardImg, () => {
          replay(link);
          return fallbackBox.querySelector('.cs-sheet-banner img, .claim-clip');
        });
        return;
      }

      const closer = e.target.closest('[data-project-modal-close], .project-modal-container .overlay');
      if (closer && modal.classList.contains('active') && currentLink) {
        const banner = fallbackBox.querySelector('.cs-sheet-banner img, .claim-clip');
        const cardImg = currentLink.querySelector('.project-img-wrapper img');
        if (!banner?.getClientRects().length || !cardImg?.getClientRects().length || fallbackBox.style.display === 'none') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        morph(banner, () => {
          replay(closer);
          return cardImg;
        });
      }
    },
    true
  );
}

// ============================================================================
// 5. STICKY SCROLL-STACK DEPTH SCALING + BLUR + PROGRESS DOTS
// ============================================================================
function initStickyStackDepthEffect() {
  // Scroll progress dots container
  let dotsContainer = document.getElementById('scroll-progress-dots');
  if (!dotsContainer) {
    dotsContainer = document.createElement('div');
    dotsContainer.id = 'scroll-progress-dots';
    dotsContainer.className = 'scroll-progress-dots';
    document.body.appendChild(dotsContainer);
  }

  const projectList = document.querySelector('section.projects .project-list');
  const clearDepth = () => {
    dotsContainer.classList.remove('visible');
    projectList.querySelectorAll('.project-item > a:first-child').forEach((link) => {
      link.style.removeProperty('transform');
      link.style.removeProperty('filter');
    });
  };
  if (projectList) new MutationObserver(clearDepth).observe(projectList, { attributeFilter: ['class'] });

  window.addEventListener('scroll', () => {
    const projectsArticle = document.querySelector('article.projects');
    if (!projectsArticle || !projectsArticle.classList.contains('active')) {
      dotsContainer.classList.remove('visible');
      return;
    }

    const cards = Array.from(projectsArticle.querySelectorAll('.project-item.active:not(.rk-miss)'));
    if (projectsArticle.querySelector('.rk-grid-on') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dotsContainer.classList.remove('visible');
      return;
    }
    const bounds = cards.map(card => card.getBoundingClientRect());

    // Sync progress dots count
    if (dotsContainer.children.length !== cards.length) {
      dotsContainer.innerHTML = cards.map((_, i) =>
        `<div class="scroll-progress-dot" data-dot-idx="${i}"></div>`
      ).join('');
    }

    // Show dots when projects are visible
    const projectsRect = projectsArticle.getBoundingClientRect();
    const isProjectsVisible = projectsRect.top < window.innerHeight && projectsRect.bottom > 0;
    dotsContainer.classList.toggle('visible', isProjectsVisible);

    // Process each card for depth physics
    let activeIdx = 0;
    cards.forEach((card, i) => {
      const nextCard = cards[i + 1];
      const innerLink = card.querySelector('a');
      if (!innerLink) return;

      const rect = bounds[i];

      // Track which card is most visible
      if (rect.top < window.innerHeight * 0.5 && rect.bottom > 100) {
        activeIdx = i;
      }

      if (!nextCard) {
        innerLink.style.transform = 'scale(1)';
        innerLink.style.filter = 'none';
        return;
      }

      const nextRect = bounds[i + 1];
      const overlap = Math.max(0, Math.min(1, (rect.bottom - nextRect.top) / 260));
      const scale = 1 - overlap * 0.04;
      const blur = overlap * 2;
      const brightness = 1 - overlap * 0.08;

      innerLink.style.transform = `scale(${scale.toFixed(3)})`;
      innerLink.style.filter = overlap > 0.05
        ? `blur(${blur.toFixed(1)}px) brightness(${brightness.toFixed(2)})`
        : 'none';
    });

    // Update active dot
    dotsContainer.querySelectorAll('.scroll-progress-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === activeIdx);
    });

  }, { passive: true });

  // --- UNIVERSAL SCROLL REVEAL OBSERVER ---
  initScrollRevealObserver();
}

// ============================================================================
// 5b. SCROLL REVEAL INTERSECTION OBSERVER
// ============================================================================
function initScrollRevealObserver() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px 32px 0px' }
  );

  // Tag elements for scroll reveal
  const revealSelectors = [
    '.service-item',
    '.content-card',
    '.blog-post-item > a',
    '.project-item',
    '.coding-profile-item',
    '.certificate-item',
    '.craft-proof-card',
    '.skill-domain-card',
    '.honour-badge-card',
    '.ledger-entry',
    '.craft-footer-cta',
    '.timeline-item.premium-card',
    '.craft-journey-scrubber',
    '.skill-xray-inspector',
    '.faq-item',
    '.stylized-map-card',
  ];

  // Apply with staggered delays
  revealSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!el.classList.contains('scroll-reveal')) {
        el.classList.add('scroll-reveal');
        const delayClass = `delay-${Math.min(i % 4 + 1, 4)}`;
        el.classList.add(delayClass);
        revealObserver.observe(el);
      }
    });
  });
}

// ============================================================================
// 6. 1-CLICK COPY EMAIL TOAST & LIVE IST CLOCK
// ============================================================================
function initCopyEmailAndLiveClock() {
  let toast = document.getElementById('craft-copy-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'craft-copy-toast';
    toast.className = 'craft-copy-toast';
    toast.textContent = 'Copied rajathajeru@gmail.com';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-hidden', 'true');
    document.body.appendChild(toast);
  }

  document.querySelectorAll('a[href^="mailto:"]').forEach((mailLink) => {
    mailLink.addEventListener('click', async (e) => {
      if (mailLink.closest('.craft-cta-pill, .rk-quick') || !navigator.clipboard) return;
      e.preventDefault();
      try {
        await navigator.clipboard.writeText('rajathajeru@gmail.com');
        toast.textContent = 'Copied rajathajeru@gmail.com';
      } catch {
        toast.textContent = 'Copy unavailable. Email rajathajeru@gmail.com';
      }
      toast.setAttribute('aria-hidden', 'false');
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
        toast.setAttribute('aria-hidden', 'true');
      }, 2400);
    });
  });

  const card = document.querySelector('.stylized-map-card');
  if (card) putturClock(card);
}

function numberProjectCaseStudies() {
  document.querySelectorAll('section.projects .project-item').forEach((item) => {
    const catEl = item.querySelector('.project-category');
    if (catEl && !catEl.hasAttribute('data-numbered')) {
      catEl.setAttribute('data-numbered', 'true');
      catEl.textContent = catEl.textContent.replace(/•/g, '·');
    }
  });
}

function injectHandwrittenFooter() {
  document.querySelectorAll('main article').forEach((article) => {
    if (article.querySelector('.craft-footer-cta')) return;

    const footer = document.createElement('section');
    footer.className = 'craft-footer-cta';
    footer.innerHTML = `
      <span class="craft-footer-eyebrow">Open to ${(window.RK_NOW && window.RK_NOW.year) || new Date().getFullYear()} internships</span>
      <h3 class="craft-footer-handwritten">Have something you're<br>trying to build?</h3>
      <div class="craft-footer-row">
        <div class="craft-black-pills">
          <a href="https://github.com/Rajath2005" target="_blank" class="craft-black-pill">
            <ion-icon name="logo-github"></ion-icon>
            <span>GitHub</span>
          </a>
          <a href="https://www.linkedin.com/in/rajath-kiran/" target="_blank" class="craft-black-pill">
            <ion-icon name="logo-linkedin"></ion-icon>
            <span>LinkedIn</span>
          </a>
          <a href="assets/resumes/Rajath_Kiran_A_Resume.pdf" download class="craft-black-pill">
            <ion-icon name="download-outline"></ion-icon>
            <span>Resume</span>
          </a>
        </div>
        <a href="mailto:rajathajeru@gmail.com" class="craft-cta-pill">
          <span>Get in touch</span>
          <span>→</span>
        </a>
      </div>
    `;
    article.appendChild(footer);
  });
}

// ============================================================================
// 8. EXECUTIVE RESUME DOSSIER UPGRADE
// ============================================================================
function upgradeResumeToExecutiveDossier() {
  const resumeArticle = document.querySelector('article.resume');
  if (!resumeArticle || document.getElementById('resume-dossier-bar')) return;

  const header = resumeArticle.querySelector('header');

  // 1. Executive Dossier Top Summary Bar (Synced with Rajath_Kiran_A_Resume.pdf)
  const dossierBar = document.createElement('div');
  dossierBar.id = 'resume-dossier-bar';
  dossierBar.className = 'resume-dossier-bar';
  dossierBar.innerHTML = `
    <div class="dossier-meta-left">
      <span class="dossier-eyebrow">CURRICULUM VITAE · 2026 EDITION</span>
      <div class="dossier-headline">Rajath Kiran A — Software, Cloud & AI Engineer</div>
      <div class="dossier-sub">B.E. CS @ VCET (CGPA 8.9/10) · 2× VTU Code360 Topper · IEEE I2 Connect Winner · 68 GCP Badges</div>
    </div>
    <a href="assets/resumes/Rajath_Kiran_A_Resume.pdf" download class="craft-cta-pill" style="margin-top:0;">
      <ion-icon name="download-outline"></ion-icon>
      <span>Download Official PDF</span>
    </a>
  `;
  header.insertAdjacentElement('afterend', dossierBar);

  // 2. Gurjot-Style Experience & Flagship Systems Notebook Ledger
  const ledgerSection = document.createElement('section');
  ledgerSection.className = 'craft-ledger-section';
  ledgerSection.innerHTML = `
    <div class="title-wrapper" style="display:flex; align-items:center; gap:14px; margin-bottom:20px;">
      <div class="icon-box"><ion-icon name="briefcase-outline"></ion-icon></div>
      <h3 class="h3">Experience & Flagship Engineering</h3>
    </div>
    <div class="craft-ledger-card">
      <div class="ledger-entry">
        <div>
          <div class="ledger-date">Nov 2024 – Dec 2024</div>
          <div class="ledger-org">Nexara</div>
          <div class="ledger-loc">Remote · Freelance</div>
        </div>
        <div>
          <div class="ledger-role-title">Web Developer (Freelance)</div>
          <ul class="ledger-bullets">
            <li>Delivered <strong>2 production websites</strong> (Plumbing Services & NGO platform) end-to-end within <strong>6 weeks</strong>, handling responsive UI, custom plugin architecture, and performance optimization.</li>
            <li>Managed full local-to-production deployment, client handoff, and SEO/speed tuning.</li>
          </ul>
          <div class="ledger-tags">
            <span class="ledger-tag">Production Delivery</span>
            <span class="ledger-tag">Responsive UI/UX</span>
            <span class="ledger-tag">Performance Optimization</span>
          </div>
        </div>
      </div>

      <div class="ledger-entry">
        <div>
          <div class="ledger-date">2026 – Present</div>
          <div class="ledger-org">VTU Major Research</div>
          <div class="ledger-loc">Deep Learning · Audio AI</div>
        </div>
        <div>
          <div class="ledger-role-title">Lead Researcher — COPD Detection & Severity Grading</div>
          <ul class="ledger-bullets">
            <li>Designing a <strong>CNN-LSTM hybrid model</strong> for automated COPD binary detection and 4-class GOLD severity grading on the <strong>ICBHI 2017 dataset (920 recordings, 6,898 annotated respiratory cycles)</strong>, reaching <strong>87.73% accuracy (0.93 AUC)</strong> for screening and <strong>91.58%</strong> for severity.</li>
            <li>Built an end-to-end audio preprocessing pipeline: noise reduction, 22,050 Hz resampling, <strong>128-band Mel-spectrograms</strong>, and <strong>40-coefficient MFCCs</strong>.</li>
          </ul>
          <div class="ledger-tags">
            <span class="ledger-tag">Python</span>
            <span class="ledger-tag">PyTorch</span>
            <span class="ledger-tag">Librosa</span>
            <span class="ledger-tag">CNN-LSTM</span>
          </div>
        </div>
      </div>

      <div class="ledger-entry">
        <div>
          <div class="ledger-date">2024 – Present</div>
          <div class="ledger-org">AyuDost & Open Source</div>
          <div class="ledger-loc">AI Healthcare · Maintainer</div>
        </div>
        <div>
          <div class="ledger-role-title">Project Lead & Open-Source Maintainer (20+ Contributors)</div>
          <ul class="ledger-bullets">
            <li>Architected a <strong>10-step RAG pipeline</strong> combining <strong>Pinecone vector search</strong>, <strong>MongoDB keyword search</strong>, and a <strong>Gemini hallucination-check stage</strong> to power AyurChat.</li>
            <li>Shipped full-stack production app with Node.js/Express REST APIs, PostgreSQL/Supabase, appointment booking, and CI/CD; maintaining an open-source repo with <strong>20+ contributors</strong>.</li>
          </ul>
          <div class="ledger-tags">
            <span class="ledger-tag">React.js</span>
            <span class="ledger-tag">Node.js & Express</span>
            <span class="ledger-tag">Pinecone RAG</span>
            <span class="ledger-tag">Supabase PostgreSQL</span>
            <span class="ledger-tag">Docker & CI/CD</span>
          </div>
        </div>
      </div>
    </div>
  `;
  dossierBar.insertAdjacentElement('afterend', ledgerSection);

  // 3. Upgrade Education Cards with Real CGPA (8.9/10) & Board Scores (93.03%, 98.08%)
  const eduTimelineList = resumeArticle.querySelector('.timeline-list');
  if (eduTimelineList) {
    eduTimelineList.innerHTML = `
      <li class="timeline-item premium-card">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="edu-header-flex">
            <span class="timeline-year">2023 — 2027 (Expected)</span>
            <span class="edu-score-badge">CGPA: 8.9 / 10.0</span>
          </div>
          <h4 class="h4 timeline-item-title">Vivekananda College of Engineering & Technology (VCET), Puttur</h4>
          <p class="timeline-text">
            <strong>B.E. in Computer Science & Engineering</strong> (VTU, Karnataka)
          </p>
          <div class="edu-coursework-row">
            <span class="ledger-tag">Data Structures & Algorithms</span>
            <span class="ledger-tag">OOP</span>
            <span class="ledger-tag">Operating Systems</span>
            <span class="ledger-tag">DBMS</span>
            <span class="ledger-tag">Computer Networks</span>
          </div>
        </div>
      </li>

      <li class="timeline-item premium-card">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="edu-header-flex">
            <span class="timeline-year">2021 — 2023</span>
            <span class="edu-score-badge">Score: 93.03%</span>
          </div>
          <h4 class="h4 timeline-item-title">Narendra Pre University College</h4>
          <p class="timeline-text">
            <strong>Pre-University Course (PUC — PCMC)</strong> · Karnataka PU Board
          </p>
        </div>
      </li>

      <li class="timeline-item premium-card">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="edu-header-flex">
            <span class="timeline-year">2020 — 2021</span>
            <span class="edu-score-badge">Score: 98.08%</span>
          </div>
          <h4 class="h4 timeline-item-title">Morarji Desai Residential School</h4>
          <p class="timeline-text">
            <strong>Secondary School Leaving Certificate (SSLC)</strong> · Karnataka Secondary Education Board
          </p>
        </div>
      </li>
    `;
  }

  // 4. Replace Clunky 200vh Horizontal Scroll Trap with Interactive Year-Tab Scrubber
  const journeyWrapper = document.getElementById('journey-wrapper');
  const skipBtn = resumeArticle.querySelector('.skip-btn');
  if (skipBtn) skipBtn.style.display = 'none';

  if (journeyWrapper) {
    const milestones = [
      { year: '2021 · The Spark', title: 'Foundations in C++ & Relational Databases', desc: 'Wrote my first programs in C++ and explored Oracle SQL & DBMS fundamentals while achieving 98.08% in SSLC.' },
      { year: '2022 · Core Logic', title: 'Data Structures, OOP & Memory Management', desc: 'Deepened algorithmic problem-solving across C, C++, and Java, scoring 93.03% in Pre-University (PCMC).' },
      { year: '2023 · CS Engineering', title: 'Started B.E. in Computer Science @ VCET', desc: 'Began formal Computer Science engineering (maintaining an 8.9/10 CGPA) and shipped my first web applications.' },
      { year: '2024 · Winner & Freelance', title: 'IEEE I2 Connect Winner & Production Freelance', desc: 'Won IEEE I2 CONNECT-2K24 & Aura 2K24, delivered 2 production client websites at Nexara, and launched MediQ.' },
      { year: '2025 · Cloud & RAG AI', title: '2× VTU Code360 Topper, 68 GCP Badges & AyuDost', desc: 'Ranked #1 in VTU twice on Code360, earned 68 Google Cloud Arcade badges, completed NPTEL Python (IIT Madras), and built AyuDost 10-step RAG.' },
      { year: '2026 · Deep Learning', title: 'COPD Respiratory AI (6,898 Cycles) & ISRO Hackathon', desc: 'Leading CNN-LSTM respiratory sound research on the ICBHI 2017 dataset, ISRO National Hackathon 2K26 participant, and open to 2026 Internships.' }
    ];

    journeyWrapper.innerHTML = `
      <div class="craft-journey-scrubber">
        <div class="scrubber-year-tabs" id="scrubber-year-tabs">
          ${milestones.map((m, i) => `<button type="button" class="scrubber-year-btn ${i === milestones.length - 1 ? 'active' : ''}" data-ms-idx="${i}">${m.year}</button>`).join('')}
        </div>
        <div class="scrubber-stage">
          <div class="scrubber-stage-title" id="scrubber-title">${milestones[5].title}</div>
          <p class="scrubber-stage-desc" id="scrubber-desc">${milestones[5].desc}</p>
        </div>
      </div>
    `;

    journeyWrapper.querySelectorAll('.scrubber-year-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-ms-idx'), 10);
        journeyWrapper.querySelectorAll('.scrubber-year-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('scrubber-title').textContent = milestones[idx].title;
        document.getElementById('scrubber-desc').textContent = milestones[idx].desc;
      });
    });
  }

  // 5. Replace Percentage Skill Bars with 6-Domain Engineering Stack Matrix (From PDF)
  const skillSection = resumeArticle.querySelector('section.skill');
  if (skillSection) {
    skillSection.innerHTML = `
      <div class="title-wrapper" style="display:flex; align-items:center; gap:14px; margin-bottom:16px;">
        <div class="icon-box"><ion-icon name="layers-outline"></ion-icon></div>
        <h3 class="h3">Technical Stack & Engineering Domains</h3>
      </div>
      <div class="craft-skill-matrix">
        <div class="skill-domain-card">
          <div class="skill-domain-header"><span>01 // LANGUAGES & CORE CS</span><span>DSA · OOP</span></div>
          <div class="skill-domain-title">Programming & Fundamentals</div>
          <div class="skill-chip-cloud">
            <span class="skill-matrix-chip">Python</span>
            <span class="skill-matrix-chip">JavaScript (ES6+)</span>
            <span class="skill-matrix-chip">TypeScript</span>
            <span class="skill-matrix-chip">Java</span>
            <span class="skill-matrix-chip">C / C++</span>
            <span class="skill-matrix-chip">Data Structures & Algorithms</span>
            <span class="skill-matrix-chip">OOP & SDLC</span>
          </div>
        </div>

        <div class="skill-domain-card">
          <div class="skill-domain-header"><span>02 // AI, ML & RAG SYSTEMS</span><span>DEEP LEARNING</span></div>
          <div class="skill-domain-title">Artificial Intelligence & Audio ML</div>
          <div class="skill-chip-cloud">
            <span class="skill-matrix-chip">PyTorch</span>
            <span class="skill-matrix-chip">CNN-LSTM Architectures</span>
            <span class="skill-matrix-chip">Librosa (MFCC / Mel)</span>
            <span class="skill-matrix-chip">10-Step RAG Pipelines</span>
            <span class="skill-matrix-chip">Pinecone Vector DB</span>
            <span class="skill-matrix-chip">Gemini AI</span>
          </div>
        </div>

        <div class="skill-domain-card">
          <div class="skill-domain-header"><span>03 // CLOUD & DEVOPS</span><span>68 GCP BADGES</span></div>
          <div class="skill-domain-title">Google Cloud & Infrastructure</div>
          <div class="skill-chip-cloud">
            <span class="skill-matrix-chip">Google Cloud Platform (GCP)</span>
            <span class="skill-matrix-chip">Kubernetes (GKE)</span>
            <span class="skill-matrix-chip">Docker</span>
            <span class="skill-matrix-chip">HTTP(S) Load Balancing</span>
            <span class="skill-matrix-chip">Cloud Spanner & Pub/Sub</span>
            <span class="skill-matrix-chip">CI/CD Pipelines</span>
            <span class="skill-matrix-chip">Git & GitHub</span>
          </div>
        </div>

        <div class="skill-domain-card">
          <div class="skill-domain-header"><span>04 // FULL-STACK & DATA</span><span>PRODUCTION WEB</span></div>
          <div class="skill-domain-title">Frameworks, APIs & Databases</div>
          <div class="skill-chip-cloud">
            <span class="skill-matrix-chip">React.js</span>
            <span class="skill-matrix-chip">Node.js</span>
            <span class="skill-matrix-chip">Express.js</span>
            <span class="skill-matrix-chip">REST APIs</span>
            <span class="skill-matrix-chip">PostgreSQL & Supabase</span>
            <span class="skill-matrix-chip">MongoDB</span>
            <span class="skill-matrix-chip">MySQL</span>
          </div>
        </div>
      </div>
    `;
  }

  // 6. Prepend Key Honours & National Hackathons Strip inside Certifications
  const certContainer = document.getElementById('dynamic-certificates-container');
  if (certContainer && !document.getElementById('craft-honours-grid')) {
    const honours = document.createElement('div');
    honours.id = 'craft-honours-grid';
    honours.className = 'craft-honours-grid';
    honours.innerHTML = `
      <div class="honour-badge-card">
        <span class="honour-icon" aria-hidden="true"><ion-icon name="trophy-outline"></ion-icon></span>
        <div>
          <div class="honour-title">IEEE I2 CONNECT-2K24 & Aura 2K24 Winner</div>
          <div class="honour-sub">First-place national/inter-collegiate technical competition winner.</div>
        </div>
      </div>
      <div class="honour-badge-card">
        <span class="honour-icon" aria-hidden="true"><ion-icon name="medal-outline"></ion-icon></span>
        <div>
          <div class="honour-title">2× VTU University Topper (Code360)</div>
          <div class="honour-sub">Ranked #1 across VTU leaderboard in Data Structures & Algorithms.</div>
        </div>
      </div>
      <div class="honour-badge-card">
        <span class="honour-icon" aria-hidden="true"><ion-icon name="flag-outline"></ion-icon></span>
        <div>
          <div class="honour-title">ISRO National Hackathon 2K26 & MLH</div>
          <div class="honour-sub">National-level hackathon builder + Google 5-Day AI Agents Intensive.</div>
        </div>
      </div>
      <div class="honour-badge-card">
        <span class="honour-icon" aria-hidden="true"><ion-icon name="school-outline"></ion-icon></span>
        <div>
          <div class="honour-title">NPTEL IIT Madras — Python (78% Score)</div>
          <div class="honour-sub">12-Week Certified Course + QSpiders C, Data Structures & Java.</div>
        </div>
      </div>
    `;
    certContainer.prepend(honours);
  }

  // 7. Append Quick-Jump Sub-Nav inside dossierBar
  const quickJump = document.createElement('div');
  quickJump.className = 'resume-quickjump-bar';
  quickJump.innerHTML = `
    <span style="font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:700; color:var(--ink-muted);">JUMP TO →</span>
    <button type="button" class="rj-pill" data-jump=".craft-ledger-section">01 · Experience</button>
    <button type="button" class="rj-pill" data-jump=".timeline">02 · Education (8.9 CGPA)</button>
    <button type="button" class="rj-pill" data-jump="#journey-wrapper">03 · 2021–2026 Scrubber</button>
    <button type="button" class="rj-pill" data-jump="section.skill">04 · Interactive Stack</button>
    <button type="button" class="rj-pill" data-jump="section.certificates">05 · Honours & Certs</button>
  `;
  dossierBar.appendChild(quickJump);

  quickJump.querySelectorAll('.rj-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = resumeArticle.querySelector(btn.getAttribute('data-jump'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 8. Interactive Skill X-Ray Inspector below .craft-skill-matrix
  const SKILL_PROOF_MAP = {
    'Python': 'Used in: SHWASA COPD CNN-LSTM (6,898 respiratory cycles), AyuDost 10-Step RAG Backend & NPTEL IIT Madras (78%).',
    'JavaScript (ES6+)': 'Used in: MediQ Health Platform, AyuDost Frontend, Cloud Intelligence Center (D3.js + Three.js) & 50+ LeetCode.',
    'TypeScript': 'Used in: Type-safe full-stack web modules and scalable component libraries.',
    'Java': 'Used in: Smart City Guide CLI Application, OOP Architecture & QSpiders Java Certification.',
    'C / C++': 'Used in: 2× VTU Rank #1 on Code360 Leaderboard & QSpiders Data Structures Certification.',
    'Data Structures & Algorithms': 'Proof: 2× VTU University Topper on Code360, 50+ LeetCode solved, IEEE I2 Connect Winner.',
    'PyTorch': 'Used in: COPD Detection & 4-Class GOLD Severity Grading model on the ICBHI 2017 dataset (87.73% screening accuracy, 91.58% severity accuracy).',
    'CNN-LSTM Architectures': 'Used in: VTU Major Research — Hybrid spatial-temporal respiratory auscultation classifier.',
    'Librosa (MFCC / Mel)': 'Used in: Automated 22,050 Hz audio resampling, 128-band Mel-spectrograms & 40-coeff MFCC pipeline.',
    '10-Step RAG Pipelines': 'Used in: AyuDost AyurChat — combining Pinecone vector search, MongoDB keyword search & Gemini hallucination check.',
    'Pinecone Vector DB': 'Used in: AyuDost semantic knowledge retrieval over classical Ayurvedic texts.',
    'Gemini AI': 'Used in: AyuDost hallucination-verification stage, MediQ wellness assistant & Portfolio AI.',
    'Google Cloud Platform (GCP)': 'Proof: Google Cloud Arcade Gold League (68 badges) + Cloud Intelligence Center (cloud.rajathkiran.me).',
    'Kubernetes (GKE)': 'Used in: Deployed auto-scaling containerized microservices with workload & health monitoring on GKE.',
    'Docker': 'Used in: Containerized AyuDost, GKE Microservices & HuggingFace OpenEnv RL Code Review benchmark.',
    'HTTP(S) Load Balancing': 'Used in: Multi-VM Compute Engine high-availability deployment with automated health checks.',
    'Cloud Spanner & Pub/Sub': 'Used in: Globally distributed SQL database & event-driven asynchronous messaging on GCP.',
    'React.js': 'Used in: AyuDost & MediQ production healthcare platforms (serving 20+ active users) & React Lab.',
    'Node.js': 'Used in: AyuDost & MediQ REST APIs, authentication & Google Maps appointment booking.',
    'PostgreSQL & Supabase': 'Used in: Production relational schema, Row-Level Security & auth for MediQ and AyuDost.'
  };

  if (skillSection) {
    const matrixEl = skillSection.querySelector('.craft-skill-matrix');
    if (matrixEl) {
      const xrayBar = document.createElement('div');
      xrayBar.className = 'skill-xray-inspector';
      xrayBar.innerHTML = `
        <div>
          <span class="xray-skill-badge" id="xray-skill-name">Skill notes</span>
          <span id="xray-skill-proof" style="margin-left:8px;">Hover or click any skill chip above to inspect how I use it in production projects.</span>
        </div>
      `;
      matrixEl.insertAdjacentElement('afterend', xrayBar);

      const nameEl = document.getElementById('xray-skill-name');
      const proofEl = document.getElementById('xray-skill-proof');

      skillSection.querySelectorAll('.skill-matrix-chip').forEach((chip) => {
        const activateChip = () => {
          skillSection.querySelectorAll('.skill-matrix-chip').forEach((c) => c.classList.remove('active-xray'));
          chip.classList.add('active-xray');
          const skillName = chip.textContent.trim();
          nameEl.textContent = skillName;
          proofEl.textContent = SKILL_PROOF_MAP[skillName] || `Core engineering technology applied across my GitHub repositories and coursework.`;
        };
        chip.addEventListener('mouseenter', activateChip);
        chip.addEventListener('click', activateChip);
      });
    }
  }

  // 9. Scroll-Reactive Focus on Education Timeline Items
  const eduItems = resumeArticle.querySelectorAll('.timeline-item.premium-card');
  const eduObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('scroll-focused', entry.isIntersecting);
      });
    },
    { threshold: 0.6 }
  );
  eduItems.forEach((item) => eduObserver.observe(item));
}

// ============================================================================
// 7. INTERACTIVE HERO BUILDER'S DECK (2-Column Editorial Hero like Gurjot's)
// ============================================================================
function mountHeroBuilderDeck() {
  const aboutArticle = document.querySelector('article.about');
  const aboutText = aboutArticle?.querySelector('.about-text');
  if (!aboutArticle || !aboutText || document.getElementById('craft-hero-split')) return;

  const splitWrap = document.createElement('div');
  splitWrap.id = 'craft-hero-split';
  splitWrap.className = 'craft-hero-split';

  aboutText.parentNode.insertBefore(splitWrap, aboutText);
  splitWrap.appendChild(aboutText);

  const deckStage = document.createElement('div');
  deckStage.className = 'craft-deck-stage';
  deckStage.setAttribute('role', 'group');
  deckStage.setAttribute('aria-label', 'Project photos');
  const headings = [...document.querySelectorAll('.project-item .project-title')];
  const prints = [
    ['SHWASA', 'VTU major project', 'SHWASA: COPD screening from breath sounds', 'ICBHI 2017 Dataset'],
    ['AyuDost AI', 'Production app, 20+ contributors', 'AyuDost — 10-Step Pinecone + Gemini RAG', 'Full-Stack Healthcare'],
    ['Microservices on GKE', 'Google Cloud', 'Microservices on GKE', 'Kubernetes']
  ];
  const cards = [];
  for (const [name, tag, title, caption] of prints) {
    const project = headings.find(h => h.textContent.trim() === name)?.closest('a[data-project-url]');
    const photo = project?.querySelector('.project-img-wrapper img');
    if (!photo) continue;
    const card = document.createElement('a');
    card.className = 'craft-deck-card';
    card.href = '#projects/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    card.setAttribute('aria-label', 'Open project: ' + name);
    card.innerHTML = `
      <div class="deck-card-img"><img alt="" loading="lazy" draggable="false"></div>
      <div>
        <span class="deck-card-tag">${tag}</span>
        <div class="deck-card-title">${title}</div>
      </div>
      <div class="deck-card-foot"><span>${caption}</span><span>Open project →</span></div>`;
    card.querySelector('img').src = photo.src;
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !window.RK_OPEN) return;
      event.preventDefault();
      window.RK_OPEN(card.hash);
    });
    cards.push(card);
  }
  if (!cards.length) return;

  const controls = document.createElement('div');
  controls.className = 'deck-controls';
  controls.innerHTML = '<output aria-live="polite" aria-atomic="true"></output><button type="button">Next photo ↻</button>';
  const counter = controls.querySelector('output');
  const next = controls.querySelector('button');
  next.hidden = cards.length < 2;
  let front = 0;
  function stack() {
    cards.forEach((card, i) => {
      card.dataset.pos = (i - front + cards.length) % cards.length;
      card.inert = i !== front;
      card.setAttribute('aria-hidden', String(card.inert));
      card.tabIndex = card.inert ? -1 : 0;
    });
    counter.textContent = `${front + 1} / ${cards.length}`;
    counter.setAttribute('aria-label', counter.textContent + ', ' + cards[front].querySelector('.deck-card-title').textContent);
  }
  next.addEventListener('click', () => {
    // Update the link and count synchronously, even mid-tuck.
    cards.forEach((card, i) => card.classList.toggle('tucking', i === front));
    front = (front + 1) % cards.length;
    stack();
  });
  stack();
  deckStage.append(...cards, controls);
  splitWrap.appendChild(deckStage);
}

// ============================================================================
// 8. GURJOT-STYLE "★ HERO PROJECT" BADGES ON FLAGSHIP WORK CARDS
// ============================================================================
function decorateHeroProjectBadges() {
  const badgeMap = {
    'copd': 'Research',
    'shwasa': 'Research',
    'ayudost': 'Live product',
    'mediq': 'Production app'
  };

  document.querySelectorAll('section.projects .project-item').forEach((item) => {
    const imgWrap = item.querySelector('.project-img-wrapper');
    const title = (item.querySelector('.project-title')?.textContent || '').toLowerCase();
    if (!imgWrap || imgWrap.querySelector('.craft-hero-proj-badge')) return;

    const matchedKey = Object.keys(badgeMap).find((k) => title.includes(k));
    if (matchedKey || item.dataset.cloudLab) {
      const badge = document.createElement('div');
      badge.className = 'craft-hero-proj-badge';
      badge.innerHTML = `<span>${item.dataset.cloudLab ? 'Interactive lab' : badgeMap[matchedKey]}</span>`;
      imgWrap.appendChild(badge);
    }
  });
}

// ============================================================================
// 1. SPRING-PHYSICS SLIDING PILL INDICATOR (Navbar & Filter Bar)
// ============================================================================
function initSpringSlidingPills() {
  const attachGlider = (containerSelector, itemSelector) => {
    const container = document.querySelector(containerSelector);
    if (!container || container.querySelector('.spring-glider-pill')) return;

    const glider = document.createElement('li');
    glider.className = 'spring-glider-pill';
    glider.setAttribute('role', 'presentation');
    glider.setAttribute('aria-hidden', 'true');
    container.prepend(glider);

    const syncGlider = (btn) => {
      if (!btn) return;
      const cRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      if (bRect.width === 0) return;

      const x = bRect.left - cRect.left + container.scrollLeft;
      const y = bRect.top - cRect.top;
      glider.style.width = `${bRect.width}px`;
      glider.style.height = `${bRect.height}px`;
      glider.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const items = container.querySelectorAll(itemSelector);
    const sync = () => {
      const active = container.querySelector(`${itemSelector}.active`) || items[0];
      syncGlider(active);
    };
    const selection = new MutationObserver(sync);
    const layout = new ResizeObserver(sync);
    layout.observe(container);
    items.forEach(item => {
      selection.observe(item, { attributeFilter: ['class'] });
      layout.observe(item);
    });
    sync();
  };

  attachGlider('.navbar-list', '.navbar-link');
  attachGlider('.filter-list', 'button[data-filter-btn]');
}

// ============================================================================
// 2. TACTILE MAGNETIC BUTTON PHYSICS (Desktop Cursor Pull)
// ============================================================================
function initMagneticButtons() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  const targets = document.querySelectorAll(
    '.craft-cta-pill, .craft-ghost-pill, .info_more-btn, .craft-black-pill, #ai-chat-btn, #back-to-top, .theme-pill-btn'
  );

  targets.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(dx * 0.07).toFixed(1)}px, ${(dy * 0.1).toFixed(1)}px, 0)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

// ============================================================================
// 3. IN-CARD "⚡ SPECS" QUICK-FLIP ON PROJECT THUMBNAILS
// ============================================================================
function initProjectCardSpecFlip() {
  const SPECS_DB = {
    'copd': [
      ['Dataset', 'ICBHI 2017 (920 Audio Files)'],
      ['Segmentation', '6,898 Respiratory Cycles'],
      ['Features', '128-Mel + 40-Coeff MFCC'],
      ['Architecture', 'EfficientNetB0 + BiLSTM, ResNet-18 (87.73% / 91.58%)']
    ],
    'ayudost': [
      ['RAG Pipeline', '10-Step Hybrid Retrieval'],
      ['Vector + Keyword', 'Pinecone + MongoDB'],
      ['Safety Layer', 'Gemini Hallucination Check'],
      ['Production', 'Node/Express + 20+ Users']
    ],
    'mediq': [
      ['Frontend', 'React.js Component System'],
      ['Backend & Auth', 'Supabase PostgreSQL + RLS'],
      ['Integrations', 'Gemini AI + Google Maps API'],
      ['Delivery', 'CI/CD Automated Deploys']
    ],
    'gke': [
      ['Orchestrator', 'Google Kubernetes Engine'],
      ['Scaling', 'Horizontal Pod Autoscaler'],
      ['Observability', 'Cloud Monitoring & Alerts'],
      ['Certification', '68 GCP Arcade Badges']
    ],
    'available': [
      ['Ingress', 'Global HTTP(S) Load Balancer'],
      ['Compute', 'Multi-VM Instance Groups'],
      ['Reliability', 'Automated Health Checks'],
      ['Cloud', 'Google Cloud Platform']
    ]
  };

  document.querySelectorAll('section.projects .project-item').forEach((item) => {
    const imgWrap = item.querySelector('.project-img-wrapper');
    const title = (item.querySelector('.project-title')?.textContent || '').toLowerCase();
    if (!imgWrap || imgWrap.querySelector('.proj-spec-toggle-btn')) return;

    const matchKey = Object.keys(SPECS_DB).find((k) => title.includes(k));
    if (!matchKey) return;

    const rowsHtml = SPECS_DB[matchKey]
      .map(
        ([k, v]) => `
        <div class="spec-row-item">
          <span class="spec-row-key">${k}</span>
          <span class="spec-row-val">${v}</span>
        </div>
      `
      )
      .join('');

    const backplate = document.createElement('div');
    backplate.className = 'proj-backplate-specs';
    backplate.innerHTML = rowsHtml;

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'proj-spec-toggle-btn';
    toggleBtn.textContent = 'Specs';

    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = imgWrap.classList.toggle('specs-open');
      toggleBtn.textContent = isOpen ? 'Preview' : 'Specs';
    });

    imgWrap.appendChild(backplate);
    imgWrap.appendChild(toggleBtn);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEditorialCraft);
} else {
  initEditorialCraft();
}
// Share a single eligibility check for the desk and its decorative backdrop.
// Keep the illustrated desk on touch devices and constrained connections.
function enableMiniatures() {
  const media = matchMedia('(min-width:1100px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const computer = document.querySelector('.desk-terminal');
  if (!computer || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2) return;
  const canRender = () => media.matches && !document.hidden && !navigator.connection?.saveData &&
    !['slow-2g', '2g'].includes(navigator.connection?.effectiveType);
  let inView = false;
  let pending = false;
  let backdropStarted = false;
  const start = async () => {
    try {
      if (!inView || !canRender()) return;
      const { mount } = await import('./miniatures.js');
      if (!inView || !canRender()) return;
      mount(computer, media);
      // Only load the background if WebGL succeeded, with headroom for
      // a second context. Keep the interactive models on mid-tier devices.
      if (!backdropStarted && computer.classList.contains('modeled') &&
          !(navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4)) {
        const { startBackdrop } = await import('./three-background.js');
        if (canRender()) {
          startBackdrop(media);
          backdropStarted = true;
        }
      }
    } catch (err) {
      console.warn('Optional desk rendering unavailable', err);
    } finally {
      pending = false;
    }
  };
  function schedule() {
    if (pending || !inView || !canRender() || computer.classList.contains('modeled')) return;
    pending = true;
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 });
    else setTimeout(start, 500);
  }
  media.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  navigator.connection?.addEventListener?.('change', schedule);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(computer);
}
if (!workbench) window.addEventListener('load', enableMiniatures, { once:true });

// Keep the taped edge anchored. Sample the pointer only while it crosses paper.
function paperResponse() {
  const motion = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const selector = '.project-item > a[data-project-url], .craft-hint-note';
  let frame;
  document.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType !== 'mouse') return;
    const sheet = event.target.closest(selector);
    if (!sheet || sheet.classList.contains('is-dragging')) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = sheet.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height;
      const note = sheet.classList.contains('craft-hint-note');
      sheet.style.setProperty('--paper-x', (note ? -6 - 8*y : -2 - 4*y) + 'deg');
      sheet.style.setProperty('--paper-y', (-x * (note ? 12 : 7)) + 'deg');
      sheet.style.setProperty('--gleam', (x * 105) + '%');
    });
  });
}
paperResponse();
