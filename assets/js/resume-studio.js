/**
 * Resume Studio: the Resume tab, rebuilt from the content of the resume PDFs.
 *
 *  1. Marked-up CV   a paper sheet with margin notes that point into the timeline
 *  2. Timeline       education, projects, work and milestones on one 2020-to-today axis
 *  3. Detail pane    the selected item, with the real pipeline for each project
 *  4. Skills map     pick a skill to see where it was used; a role lens reorders emphasis
 *
 * Single source of truth: ITEMS and SKILL_GROUPS below. Everything else is derived.
 * The legacy Resume markup stays in the DOM (hidden once this loads) as the no-JS fallback.
 */

// ----------------------------------------------------------------------------
// Data. Every fact here comes from the resume PDFs. Do not add claims that are not on them.
// `approx` marks a date known only to the year.
// ----------------------------------------------------------------------------
const T0 = 2020;
const T1 = 2027.25;

function nowYear() {
  const d = new Date();
  return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12;
}
const NOW = Math.min(nowYear(), T1);

const LANES = [
  { id: 'edu', label: 'Education' },
  { id: 'proj', label: 'Projects' },
  { id: 'work', label: 'Work' },
  { id: 'win', label: 'Wins and courses' }
];

const ITEMS = [
  {
    id: 'sslc', lane: 'edu', short: 'SSLC, 98.08%', title: 'SSLC', org: 'Morarji Desai Residential School',
    sub: 'Karnataka Secondary Education Board', years: '2020 – 2021', start: 2020, end: 2021, lens: '*',
    facts: ['Score: 98.08%']
  },
  {
    id: 'puc', lane: 'edu', short: 'PUC, 93.03%', title: 'Pre-University Course', org: 'Narendra Pre University College',
    sub: 'Karnataka PU Board', years: '2021 – 2023', start: 2021, end: 2023, lens: '*', facts: ['Score: 93.03%']
  },
  {
    id: 'be', lane: 'edu', short: 'B.E. Computer Science, CGPA 8.9', title: 'B.E. in Computer Science & Engineering',
    org: 'Vivekananda College of Engineering & Technology, Puttur', sub: 'VTU, Karnataka',
    years: '2023 – 2027', start: 2023, end: 2027, lens: '*', facts: ['CGPA: 8.9 / 10.0'],
    bullets: ['Coursework: Data Structures & Algorithms, OOP, Operating Systems, Computer Networks, DBMS.'],
    skills: ['Data Structures & Algorithms', 'OOP', 'Operating Systems', 'Computer Networks', 'DBMS']
  },
  {
    id: 'ayudost', lane: 'proj', short: 'AyuDost', title: 'AyuDost, AI healthcare platform', org: 'Full-stack web app',
    years: '2024 – Present', start: 2024, end: NOW, approx: ['start'], lens: ['fs', 'ml', 'cloud'],
    stack: 'React, Node.js, PostgreSQL, Pinecone, Gemini',
    bullets: [
      'Architected a 10-step RAG pipeline combining Pinecone vector search, MongoDB keyword search and a Gemini hallucination-check stage to power AyurChat, an in-platform AI chatbot.',
      'Built and deployed the full-stack app (Node.js/Express REST APIs, PostgreSQL, authentication, appointment booking, Google Maps API) used by 20+ users, managed through Git pull requests and CI/CD.'
    ],
    links: [
      { label: 'Live site', href: 'https://mediq-health.netlify.app' },
      { label: 'Source', href: 'https://github.com/Rajath2005/mediq.io' }
    ],
    skills: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'REST APIs', 'PostgreSQL', 'MongoDB', 'Pinecone', 'Gemini', 'Git', 'GitHub'],
    stats: [{ value: '10', label: 'step RAG pipeline' }, { value: '20+', label: 'users' }],
    flow: {
      before: ['Question in AyurChat'],
      branchLabel: 'Retrieve in parallel',
      branches: [['Pinecone vector search'], ['Keyword search (MongoDB)']],
      after: ['Gemini hallucination check', 'Answer'],
      note: 'The pipeline has 10 steps. These are the three stages my resume names.'
    }
  },
  {
    id: 'portfolio', lane: 'proj', short: 'This site', title: 'Personal portfolio, rajathkiran.me', org: 'Framework-free web',
    years: '2025 – Present', start: 2025, end: NOW, approx: ['start'], lens: ['fs', 'cloud'],
    stack: 'HTML5, CSS3, JavaScript, Three.js, Netlify Functions',
    bullets: [
      'Built a responsive, framework-free site in semantic HTML5, CSS variables and vanilla JavaScript with light and dark themes, a filterable project gallery, blog, contact form and a Three.js animated background.',
      'Added an "Ask my AI" chat through a serverless function that keeps the Gemini API key server-side; built accessibly (ARIA, keyboard support) and deployed via CI/CD.'
    ],
    links: [{ label: 'Live site', href: 'https://rajathkiran.me' }],
    skills: ['JavaScript', 'HTML5', 'CSS3', 'Three.js', 'Netlify', 'Git', 'GitHub', 'Gemini']
  },
  {
    id: 'copd', lane: 'proj', short: 'COPD detection (VTU major project)', title: 'COPD detection and severity classification',
    org: 'VTU major project', years: 'Jan 2026 – Nov 2026', start: 2026, end: 2026 + 11 / 12, lens: ['ml', 'fs'],
    stack: 'Python, PyTorch, React',
    bullets: [
      'Built a dual-model system on the ICBHI 2017 dataset (920 recordings, 6,898 respiratory cycles): an EfficientNetB0–BiLSTM–Attention hybrid for binary COPD screening (87.73% accuracy, 0.93 AUC) and a ResNet-18 CNN for 4-class severity classification (91.58% accuracy).',
      'Engineered the data pipeline (16 kHz resampling, cycle segmentation, 128-band log-Mel spectrograms) and reduced overfitting with patient-level splits, class-weighted loss and two-stage transfer learning; served via a React inference web app.'
    ],
    links: [
      { label: 'Screening model', href: 'https://github.com/Rajath2005/COPD-EFF' },
      { label: 'Severity model', href: 'https://github.com/Rajath2005/copd-mod2' }
    ],
    skills: ['Python', 'PyTorch', 'Audio Signal Processing', 'Feature Extraction', 'React.js', 'JavaScript'],
    stats: [
      { value: '87.73', unit: '%', label: 'screening accuracy', bar: 87.73 },
      { value: '91.58', unit: '%', label: 'severity accuracy', bar: 91.58 },
      { value: '0.93', label: 'screening AUC' }
    ],
    flow: {
      before: ['920 recordings', 'Resample to 16 kHz', 'Cut into 6,898 respiratory cycles', '128-band log-Mel spectrogram'],
      branchLabel: 'Two models',
      branches: [
        ['EfficientNetB0 + BiLSTM + attention', 'Healthy or COPD'],
        ['ResNet-18 CNN', '4 severity classes']
      ],
      after: [],
      note: 'To limit overfitting: patient-level splits, class-weighted loss, two-stage transfer learning. Served through a React inference web app.'
    }
  },
  {
    id: 'shramik', lane: 'proj', short: 'Shramik-Nyay', title: 'Shramik-Nyay, voice-led wage claim assistant',
    org: 'Gnani AI Great Indian AI Internship Challenge', years: '2026', start: 2026, end: NOW, approx: ['start', 'end'], lens: ['ml', 'fs'],
    stack: 'Python, WebSockets, Gnani AI',
    bullets: [
      'Built for the Gnani AI Great Indian AI Internship Challenge: workers report unpaid wages by voice in Hindi, Kannada or English and receive a checked claim with a Form A PDF and JSON draft.',
      'Engineered a Python backend streaming PCM audio over WebSockets to speech-to-text with TTS read-back; kept wage calculations deterministic in a unit-tested rules module with rate limiting and session credit caps.'
    ],
    links: [
      { label: 'Live site', href: 'https://shramik.rajathkiran.me' }
    ],
    skills: ['Python', 'WebSockets', 'Gnani AI'],
    stats: [{ value: '3', label: 'languages: Hindi, Kannada, English' }],
    flow: {
      before: ['Worker speaks', 'PCM audio over WebSockets', 'Speech to text'],
      branches: [],
      after: ['Rules module (deterministic, unit-tested)', 'Checked claim', 'Form A PDF and JSON draft'],
      note: 'Answers are read back with text to speech. Rate limiting and session credit caps sit around the backend.'
    }
  },
  {
    id: 'nexara', lane: 'work', short: 'Nexara', title: 'Web developer (freelance), Nexara', org: 'Remote',
    years: 'Nov – Dec 2024', start: 2024 + 10 / 12, end: 2025, lens: ['fs'], stack: 'WordPress, Divi',
    bullets: [
      'Delivered 2 production websites (a plumbing services site and an NGO site) end to end within 6 weeks using WordPress and Divi, covering responsive UI, plugin configuration, performance optimisation, and client delivery.'
    ],
    skills: ['WordPress', 'Divi'],
    stats: [{ value: '2', label: 'production sites' }, { value: '6', label: 'weeks' }]
  },
  {
    id: 'ieee', lane: 'win', short: 'IEEE I² CONNECT-2K24 winner', title: 'IEEE I² CONNECT-2K24 winner', org: 'Competition win',
    years: '2024', start: 2024.5, end: 2024.5, point: true, approx: ['start'], lens: '*',
    bullets: ['Winner, IEEE I² CONNECT-2K24. The certificate is in the credentials below.'],
    links: [{ label: 'See the certificate', href: '#resume-credentials', cert: 1 }]
  },
  {
    id: 'nptel', lane: 'win', short: 'NPTEL, Python (78%)', title: 'NPTEL (IIT Madras), The Joy of Computing Using Python', org: '12-week course',
    links: [{ label: 'See the certificate', href: '#resume-credentials', cert: 26 }],
    years: 'Nov 2025', start: 2025 + 10.5 / 12, end: 2025 + 10.5 / 12, point: true, lens: '*', facts: ['Score: 78%'],
    skills: ['Python']
  },
  {
    id: 'qspiders', lane: 'win', short: 'Qspiders, C, DSA, Java', title: 'Qspiders, C & Data Structures, Java', org: 'Course completion',
    years: 'Jan – Feb 2026', start: 2026, end: 2026 + 2 / 12, lens: '*', skills: ['C', 'Data Structures & Algorithms', 'Java']
  },
  {
    id: 'isro', lane: 'win', short: 'ISRO hackathon 2K26', title: 'ISRO National-Level Hackathon 2K26', org: 'Participant',
    years: '2026', start: 2026.45, end: 2026.45, point: true, approx: ['start'], lens: '*'
  }
];

const SKILL_GROUPS = [
  { label: 'Languages', skills: ['C', 'C++', 'Python', 'Java', 'JavaScript'] },
  { label: 'Core fundamentals', skills: ['Data Structures & Algorithms', 'OOP', 'Operating Systems', 'Computer Networks', 'DBMS', 'SDLC'] },
  { label: 'Signal processing and ML', skills: ['Audio Signal Processing', 'Feature Extraction', 'PyTorch'] },
  { label: 'Full-stack and databases', skills: ['HTML5', 'CSS3', 'React.js', 'Node.js', 'Express.js', 'REST APIs', 'MySQL', 'PostgreSQL', 'MongoDB'] },
  { label: 'AI and voice services', skills: ['Pinecone', 'Gemini', 'WebSockets', 'Gnani AI'] },
  { label: 'Tools and platforms', skills: ['Git', 'GitHub', 'Docker', 'Netlify', 'Three.js', 'WordPress', 'Divi'] }
];

const LENSES = [
  { id: 'all', label: 'Everything', note: '' },
  { id: 'fs', label: 'Full-stack', note: 'Full-stack work: AyuDost, this site, the COPD web app, Shramik-Nyay and the Nexara client sites.' },
  { id: 'ml', label: 'AI and ML', note: 'AI and ML work: the COPD models, AyuDost\'s RAG pipeline and Shramik-Nyay\'s voice pipeline.' },
  { id: 'cloud', label: 'Cloud', note: 'Cloud on my resume: projects shipped through CI/CD, Docker, and 68 Google Cloud Arcade badges (Gold League).' }
];

// Margin notes on the paper sheet. `target` is the timeline item a note points at.
const NOTES = {
  cgpa: { text: 'VCET Puttur, VTU. Batch of 2027.', target: 'be' },
  ieee: { text: 'The certificate is in the wall below.', target: 'ieee' },
  code360: { text: 'Topped the VTU Code360 leaderboard twice.', target: null },
  oss: { text: 'The AyuDost repository.', target: 'ayudost' },
  voice: { text: 'It is live: shramik.rajathkiran.me', target: 'shramik' },
  rag: { text: 'Pinecone, keyword search, then a Gemini check.', target: 'ayudost' },
  acc1: { text: 'Healthy or COPD.', target: 'copd' },
  acc2: { text: 'Four severity classes.', target: 'copd' }
};

const ALSO = [
  { text: '2× VTU Code360 topper', href: 'https://www.naukri.com/code360/profile/rajathajeru' },
  { text: 'Open-source maintainer, 20+ contributors', href: 'https://github.com/Rajath2005' },
  { text: 'Google Cloud Arcade, Gold League, 68 badges', href: 'https://www.skills.google/public_profiles/09886862-52b8-44a4-86a5-9559a3952dd0' },
  { text: 'Google 5-Day AI Agents Intensive' },
  { text: 'MLH hackathon participant' }
];

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const itemsForSkill = (skill) => ITEMS.filter((i) => i.skills?.includes(skill));
const inLens = (item, lens) => lens === 'all' || item.lens === '*' || item.lens.includes(lens);
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = { lens: 'all', skill: null, selected: 'copd', peek: null };

// Trail geometry. Stops run in order of start date; years only add a little breathing room,
// so a busy year (2026) does not squash the quiet ones.
const STOPS = [...ITEMS].sort((a, b) => a.start - b.start);
const BRANCHES = ITEMS.filter((i) => !i.point && (i.lane === 'proj' || i.lane === 'work'));

function computeTrail(W, narrow) {
  const ROW = W < 300 ? 148 : narrow ? 104 : 96, YEAR_GAP = 34, TOP = 74;
  const cx = narrow ? 20 : Math.round(W / 2);
  let y = TOP, prevYear = null;
  STOPS.forEach((it) => {
    const yr = Math.floor(it.start + 0.001);
    if (prevYear !== null && yr !== prevYear) y += YEAR_GAP;
    it._y = y; it._year = yr; prevYear = yr; y += ROW;
  });
  const todayY = y + 6, H = todayY + 70;

  // time -> y, interpolated between stops (equal times collapse to the first stop)
  const anchors = [];
  STOPS.forEach((it) => { if (!anchors.length || it.start > anchors[anchors.length - 1].t) anchors.push({ t: it.start, y: it._y }); });
  if (NOW > anchors[anchors.length - 1].t) anchors.push({ t: NOW, y: todayY });
  const yOf = (t) => {
    if (t <= anchors[0].t) return anchors[0].y;
    for (let i = 1; i < anchors.length; i++) {
      if (t <= anchors[i].t) { const a = anchors[i - 1], b = anchors[i]; return a.y + ((t - a.t) / (b.t - a.t)) * (b.y - a.y); }
    }
    return todayY;
  };

  // greedy lane assignment so concurrent branches do not overlap
  const laneEnd = [];
  BRANCHES.forEach((it) => {
    it._y1 = it._y;
    it._y2 = Math.max(yOf(it.end), it._y1 + 40);
    let lane = laneEnd.findIndex((e) => it._y1 >= e + 8);
    if (lane === -1) { lane = laneEnd.length; laneEnd.push(0); }
    laneEnd[lane] = it._y2; it._lane = lane;
  });
  return { cx, todayY, H, lanes: Math.max(laneEnd.length, 1), ROW };
}

const wob = (y) => Math.sin(y / 47) * 3.2 + Math.sin(y / 19 + 1.3) * 1.4;

// ----------------------------------------------------------------------------
// Markup builders
// ----------------------------------------------------------------------------
const mark = (id, text) =>
  `<button type="button" class="cv-mark" data-note="${id}" aria-describedby="cv-note-${id}">${text}</button>`;

function buildSheet() {
  return `
  <div class="cv-stage">
    <div class="cv-sheet" role="group" aria-label="My resume, with margin notes">
      <span class="cv-tape" aria-hidden="true"></span>
      <h3 class="cv-name">Rajath Kiran A</h3>
      <p class="cv-contact">Puttur, Karnataka | rajathajeru@gmail.com | linkedin.com/in/rajath-kiran | github.com/Rajath2005 | rajathkiran.me</p>

      <h4 class="cv-h">Summary</h4>
      <p>Computer Science &amp; Engineering undergraduate (B.E., 2027 batch, ${mark('cgpa', 'CGPA 8.9/10')}) with a strong foundation in C/C++, Data Structures &amp; Algorithms, Operating Systems, Computer Networks, and Python. Built and deployed full-stack software end to end (REST APIs, databases, Docker, CI/CD) and developed a digital signal processing pipeline (resampling, normalization, Mel-spectrogram feature extraction) for a real-world machine learning system. ${mark('ieee', 'IEEE I² CONNECT-2K24 Winner')}, ${mark('code360', '2× VTU Code360 Topper')}, and ${mark('oss', 'open-source maintainer (20+ contributors)')}.</p>

      <h4 class="cv-h">Education</h4>
      <p class="cv-row"><strong>B.E. in Computer Science &amp; Engineering</strong><span>2023 – 2027</span></p>
      <p class="cv-sub">Vivekananda College of Engineering &amp; Technology, Puttur | VTU, Karnataka | CGPA: 8.9 / 10.0</p>
      <p class="cv-row"><strong>Pre-University Course (PUC)</strong><span>2021 – 2023</span></p>
      <p class="cv-sub">Narendra Pre University College | Karnataka PU Board | 93.03%</p>
      <p class="cv-row"><strong>Secondary School Leaving Certificate (SSLC)</strong><span>2020 – 2021</span></p>
      <p class="cv-sub">Morarji Desai Residential School | Karnataka Secondary Education Board | 98.08%</p>

      <h4 class="cv-h">Projects</h4>
      <p class="cv-row"><strong>Shramik-Nyay — Voice-Led Wage Claim Assistant</strong><span>2026</span></p>
      <p class="cv-sub">Python, WebSockets, Gnani AI</p>
      <p class="cv-b">Workers report unpaid wages ${mark('voice', 'by voice')} in Hindi, Kannada or English and receive a checked claim with a Form A PDF and JSON draft.</p>
      <p class="cv-row"><strong>AyuDost — AI Healthcare Platform</strong><span>2024 – Present</span></p>
      <p class="cv-sub">React, Node.js, PostgreSQL, Pinecone, Gemini</p>
      <p class="cv-b">Architected a ${mark('rag', '10-step RAG pipeline')} combining Pinecone vector search, MongoDB keyword search and a Gemini hallucination-check stage to power AyurChat, an in-platform AI chatbot.</p>
      <p class="cv-row"><strong>COPD Detection &amp; Severity Classification — VTU Major Project</strong><span>Jan 2026 – Nov 2026</span></p>
      <p class="cv-sub">Python, PyTorch</p>
      <p class="cv-b">Built a dual-model system on the ICBHI 2017 dataset (920 recordings, 6,898 respiratory cycles): an EfficientNetB0–BiLSTM–Attention hybrid for binary COPD screening (${mark('acc1', '87.73% accuracy, 0.93 AUC')}) and a ResNet-18 CNN for 4-class severity classification (${mark('acc2', '91.58% accuracy')}).</p>

      <h4 class="cv-h">Experience</h4>
      <p class="cv-row"><strong>Web Developer (Freelance) | Nexara | Remote</strong><span>Nov 2024 – Dec 2024</span></p>
      <p class="cv-b">Delivered 2 production websites (a plumbing services site and an NGO site) end to end within 6 weeks using WordPress and Divi.</p>
    </div>
    <div class="cv-notes" id="cv-notes">
      ${Object.entries(NOTES).map(([id, n]) => `<p class="cv-note" id="cv-note-${id}" data-for="${id}">${esc(n.text)}</p>`).join('')}
    </div>
  </div>`;
}

function buildTimeline() {
  const notes = STOPS.map((it) => {
    const dateLabel = it.years + (it.approx ? ' (year only)' : '');
    return `<li class="tl-item tl-${it.lane}${it.approx ? ' approx' : ''}" data-y>
      <button type="button" class="tl-hit" data-id="${it.id}" aria-label="${esc(it.title)}, ${esc(dateLabel)}">
        <span class="tl-tape" aria-hidden="true"></span>
        <span class="tl-when" aria-hidden="true">${esc(it.years)}</span>
        <span class="tl-text" aria-hidden="true">${esc(it.short)}</span>
      </button>
    </li>`;
  }).join('');
  return `
  <div class="tl" id="studio-tl">
    <div class="trail" id="trail">
      <svg class="trail-svg" aria-hidden="true" focusable="false"></svg>
      <div class="trail-marks" aria-hidden="true"></div>
      <ol class="trail-notes" aria-label="Timeline from 2020 to today, oldest first">${notes}</ol>
    </div>
    <p class="tl-hint">Select a note for the details. Dashed notes mean I only know the year. Side trails are things I worked on at the same time.</p>
    <ul class="also-list" aria-label="Also on my resume">
      ${ALSO.map((a) => `<li>${a.href ? `<a href="${a.href}" target="_blank" rel="noopener noreferrer">${esc(a.text)}</a>` : `<span>${esc(a.text)}</span>`}</li>`).join('')}
    </ul>
  </div>`;
}

const studies = {
  balance: ['highly-available-web-app', 'Try load balancing'],
  copd: ['copd-detection-severity-classification', 'Explore the breath signal'],
  ayudost: ['ayudost-ai', 'Follow an AyurChat answer'],
  shramik: ['shramik-nyay', 'Trace a wage claim']
};

function studyNote(id) {
  const study = studies[id];
  if (!study) return '';
  return `<a class="dt-study" href="#projects/${study[0]}" aria-haspopup="dialog">
    <svg aria-hidden="true" viewBox="0 0 32 32"><path pathLength="1" d="${skillSketches[id]}"/></svg>
    <span><small>${id === 'balance' ? 'Cloud lab' : 'Case study'}</small>${study[1]}</span>
    <span aria-hidden="true">→</span>
  </a>`;
}

function buildDetail(it) {
  const flow = it.flow;
  const stage = (txt, i) => `<li class="fl-step" style="--i:${i}">${esc(txt)}</li>`;
  let n = 0;
  const flowHtml = flow ? `
    <div class="fl" aria-label="How it works">
      <ol class="fl-line">${flow.before.map((s) => stage(s, n++)).join('')}</ol>
      ${flow.branches.length ? `
        <div class="fl-fork">
          <p class="fl-fork-label">${esc(flow.branchLabel)}</p>
          ${flow.branches.map((b) => `<ol class="fl-line fl-branch">${b.map((s) => stage(s, n++)).join('')}</ol>`).join('')}
        </div>` : ''}
      ${flow.after.length ? `<ol class="fl-line">${flow.after.map((s) => stage(s, n++)).join('')}</ol>` : ''}
      ${flow.note ? `<p class="fl-note">${esc(flow.note)}</p>` : ''}
    </div>` : '';

  const stats = it.stats ? `
    <ul class="st" aria-label="Key numbers">
      ${it.stats.map((s) => `<li>
        <span class="st-v"><span data-count="${esc(s.value)}">${esc(s.value)}</span>${s.unit ? `<small>${s.unit}</small>` : ''}</span>
        <span class="st-l">${esc(s.label)}</span>
        ${s.bar ? `<span class="st-bar" aria-hidden="true"><i style="--w:${s.bar}%"></i></span>` : ''}
      </li>`).join('')}
    </ul>` : '';

  const meta = [it.org, it.sub, it.years].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ');
  return `
    <header class="dt-head">
      <h4 class="dt-title">${esc(it.title)}</h4>
      <p class="dt-meta">${meta}</p>
      <button type="button" class="dt-back" data-back>Back to the timeline</button>
      ${studyNote(it.id)}
    </header>
    ${it.facts ? `<p class="dt-facts">${it.facts.map(esc).join(' &nbsp;|&nbsp; ')}</p>` : ''}
    ${stats}
    ${it.bullets ? `<ul class="dt-bullets">${it.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
    ${flowHtml}
    ${it.stack ? `<p class="dt-stack"><span>Built with</span> ${esc(it.stack)}</p>` : ''}
    ${it.links ? `<p class="dt-links">${it.links.map((l) => `<a href="${l.href}" ${l.cert ? `data-read-cert="${l.cert}"` : ''} ${l.href.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${esc(l.label)}</a>`).join('')}</p>` : ''}`;
}

// Short annotations use the same entry IDs as the timeline. The links
// themselves are always derived from ITEMS, including educational entries.
const skillNotes = {
  ayudost: 'AyurChat checks generated answers after searching two databases.',
  portfolio: 'A framework-free portfolio with a filterable gallery and a serverless chat function.',
  copd: 'Two models screen for COPD and classify severity from respiratory audio.',
  shramik: 'A voice report becomes a checked wage claim in one of three languages.',
  nexara: 'Delivered a plumbing website and an NGO website in six weeks.'
};

function annotation(item, skill) {
  if (item.id === 'shramik' && skill !== 'Gnani AI') return 'The Python backend streams PCM audio over WebSockets for transcription.';
  if (item.id === 'copd') {
    if (['React.js', 'JavaScript'].includes(skill)) return 'A React web app serves the screening and severity models.';
    if (['Audio Signal Processing', 'Feature Extraction'].includes(skill)) return 'Respiratory cycles become 128-band log-Mel spectrograms.';
  }
  if (item.id === 'ayudost') {
    if (['Pinecone', 'MongoDB', 'Gemini'].includes(skill)) return 'Pinecone and MongoDB search in parallel before Gemini checks the answer.';
    if (['Node.js', 'Express.js', 'REST APIs', 'PostgreSQL'].includes(skill)) return 'Express APIs and PostgreSQL support authentication and appointment booking.';
  }
  if (item.id === 'portfolio' && skill === 'Gemini') return 'The chat function keeps the Gemini key on the server.';
  return skillNotes[item.id] || item.org;
}

const skillSketches = {
  balance: 'M9 20H7a5 5 0 0 1 0 -10 9 9 0 0 1 18 1 5 5 0 0 1 0 10h-2M16 15v10m-9 4v-4h18v4m-9 -4v4',
  copd: 'M2 16h4l3 -8 4 18 4 -23 4 19 3 -10 2 4h4',
  shramik: 'M5 4h22v18H15l-7 6v-6H5z M10 12v3m4 -6v9m4 -7v5m4 -4v3',
  ayudost: 'M16 27C-9 10 9 -2 16 9C23 -2 41 10 16 27Z M8 15h5l2 -4 3 8 2 -4h4',
  browser: 'M3 5h26v22H3z M3 11h26 M7 8h1m3 0h1 M12 16l-4 3 4 3m8 -6 4 3 -4 3',
  study: 'M2 12l14 -7 14 7 -14 7z M7 15v8q9 6 18 0v-8 M29 13v10'
};

function skillEntry(item) {
  const sketch = skillSketches[item.id] || skillSketches[item.stack ? 'browser' : 'study'];
  return `<button type="button" class="sk-entry" data-entry="${item.id}">
    <svg aria-hidden="true" viewBox="0 0 32 32"><path d="${sketch}"/></svg>
    <span><b>${esc(item.short)}</b>${esc(annotation(item, state.skill))}</span>
    <span aria-hidden="true" class="sk-arrow"></span>
  </button>`;
}

function buildSkills() {
  return `
  <div class="sk">
    <p class="sk-status" id="sk-status" role="status"></p>
    ${SKILL_GROUPS.map((g) => `
      <div class="sk-group">
        <h4 class="sk-label">${g.label}</h4>
        <ul class="sk-chips">
          ${g.skills.map((s) => `<li><button type="button" class="sk-chip" data-skill="${esc(s)}" aria-pressed="false">${esc(s)}</button></li>`).join('')}
        </ul>
      </div>`).join('')}

  </div>`;
}

function buildStudio() {
  return `
  <div class="rs" id="resume-studio">
    <div class="rs-top">
      <div class="rs-intro">
        <p class="rs-lede">Computer Science Engineer and full-stack web developer. B.E. 2027, CGPA 8.9.</p>
        <p class="rs-sub">This is my resume, rebuilt to explore. Hover a highlight on the paper to see where it leads.</p>
      </div>
      <div class="rs-actions">
        <a class="craft-cta-pill" href="assets/resumes/Rajath_Kiran_A_Resume.pdf" download>
          <ion-icon name="download-outline" aria-hidden="true"></ion-icon><span>Download PDF</span>
        </a>
        <a class="craft-ghost-pill" href="resume.html"><span>Open the plain version</span></a>
      </div>
    </div>

    <section class="rs-sec" aria-labelledby="rs-h-cv">
      <h3 class="rs-h" id="rs-h-cv">My resume, with notes</h3>
      ${buildSheet()}
    </section>

    <section class="rs-sec" aria-labelledby="rs-h-tl">
      <div class="rs-sec-head">
        <h3 class="rs-h" id="rs-h-tl">Timeline, 2020 to today</h3>
        <fieldset class="lens" aria-label="Read it as a role">
          <legend>Read it as</legend>
          ${LENSES.map((l, i) => `<label class="lens-opt"><input type="radio" name="rs-lens" value="${l.id}" ${i === 0 ? 'checked' : ''}><span>${l.label}</span></label>`).join('')}
        </fieldset>
      </div>
      <p class="lens-note" id="lens-note" role="status" aria-live="polite"></p>
      <div class="lens-lab" hidden>${studyNote('balance')}</div>
      ${buildTimeline()}
      <div class="dt" id="studio-detail" aria-live="polite"></div>
    </section>

    <section class="rs-sec" aria-labelledby="rs-h-sk">
      <h3 class="rs-h" id="rs-h-sk">Skills, and where I used them</h3>
      ${buildSkills()}
    </section>
  </div>`;
}

// ----------------------------------------------------------------------------
// Behaviour
// ----------------------------------------------------------------------------
function init() {
  const article = document.querySelector('article.resume');
  if (!article || document.getElementById('resume-studio')) return;

  const header = article.querySelector('header');
  header.insertAdjacentHTML('afterend', buildStudio());
  article.classList.add('studio-on');
  const root = document.getElementById('resume-studio');
  const detail = root.querySelector('#studio-detail');
  const tl = root.querySelector('#studio-tl');

  // The Certificates block lives further down the page: give it an anchor the notes can use.
  const certs = article.querySelector('section.certificates');
  if (certs) certs.id = 'resume-credentials';

  // ---- margin notes: align each next to its highlight, push down on collision ----
  const stage = root.querySelector('.cv-stage');
  const notesBox = root.querySelector('#cv-notes');
  const wide = window.matchMedia('(min-width: 980px)');
  function layoutNotes() {
    const notes = [...notesBox.children];
    if (!wide.matches) { notes.forEach((n) => { n.style.top = ''; n.style.removeProperty('--lead'); }); return; }
    const base = notesBox.getBoundingClientRect();
    const sheetRight = root.querySelector('.cv-sheet').getBoundingClientRect().right;
    const placed = notes.map((n) => {
      const m = root.querySelector(`.cv-mark[data-note="${n.dataset.for}"]`);
      const r = m.getBoundingClientRect();
      return { n, y: r.top - base.top - 3, h: n.offsetHeight, markRight: r.right };
    }).sort((a, b) => a.y - b.y);
    let floor = 0;
    placed.forEach((p) => {
      p.y = Math.max(p.y, floor);
      floor = p.y + p.h + 8;
      p.n.style.top = `${p.y}px`;
      p.n.style.setProperty('--lead', `${Math.max(base.left - sheetRight, 0)}px`);
    });
    notesBox.style.minHeight = `${floor}px`;
  }
  layoutNotes();
  wide.addEventListener('change', layoutNotes);
  window.addEventListener('resize', layoutNotes);
  document.fonts?.ready.then(layoutNotes);
  // The tab is hidden until opened, so lay out again the first time it is visible.
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { layoutNotes(); } }, { threshold: 0.01 }).observe(stage);

  // ---- derive + paint ----
  let bars = [...root.querySelectorAll('.tl-item')];
  const chips = [...root.querySelectorAll('.sk-chip')];
  const lensNote = root.querySelector('#lens-note');
  const skStatus = root.querySelector('#sk-status');

  const slip = document.createElement('div');
  slip.className = 'sk-slip';
  let returnEntry = null;
  for (const chip of chips) {
    const count = itemsForSkill(chip.dataset.skill).length;
    if (count) chip.dataset.matches = count;
  }

  function paint() {
    const lit = state.skill ? new Set(itemsForSkill(state.skill).map((i) => i.id)) : null;
    bars.forEach((li) => {
      const id = li.querySelector('.tl-hit').dataset.id;
      const it = byId[id];
      const dim = !inLens(it, state.lens) || (lit && !lit.has(id));
      li.classList.toggle('is-dim', !!dim);
      li.classList.toggle('is-lit', !!lit && lit.has(id));
      li.classList.toggle('is-selected', state.selected === id);
      li.classList.toggle('is-peek', state.peek === id);
    });
    root.querySelectorAll('[data-branch]').forEach((el) => {
      const id = el.dataset.branch, it = byId[id];
      el.classList.toggle('is-dim', !inLens(it, state.lens) || (lit && !lit.has(id)));
      el.classList.toggle('is-selected', state.selected === id);
    });
    chips.forEach((c) => {
      const s = c.dataset.skill;
      const linked = itemsForSkill(s);
      const off = state.lens !== 'all' && !linked.some((i) => inLens(i, state.lens));
      c.classList.toggle('is-off', off);
      c.setAttribute('aria-pressed', String(state.skill === s));
    });
    root.querySelector('.lens-lab').hidden = state.lens !== 'cloud';
    lensNote.textContent = LENSES.find((l) => l.id === state.lens).note;
  }

  function revealSkill(chip) {
    const top = chip.getBoundingClientRect().top;
    state.skill = state.skill === chip.dataset.skill ? null : chip.dataset.skill;
    returnEntry = null;
    detail.querySelector('[data-skill-return]')?.remove();
    paint();
    slip.remove();
    const matches = itemsForSkill(state.skill);
    describeSkills(matches);
    if (state.skill) {
      slip.innerHTML = `<div class="sk-slip-head">
        <b>${esc(state.skill)}</b>
        <button type="button" data-dismiss aria-label="Close skill notes">×</button>
      </div>
      ${matches.length ? matches.map(skillEntry).join('') : '<p>Listed on my résumé without a linked timeline entry.</p>'}`;
      chip.closest('.sk-group').append(slip);
    }
    // Moving the slip between groups changes the clicked chip's position.
    // Keep it in place unless the first result would fall below the fold.
    const rect = chip.getBoundingClientRect();
    const target = state.skill ? Math.min(top, Math.max(92, innerHeight - 310)) : top;
    window.scrollBy({ top: rect.top - target, behavior: 'instant' });
  }

  function describeSkills(matches) {
    skStatus.textContent = state.skill
      ? `${state.skill} · ${matches.length} timeline ${matches.length === 1 ? 'entry' : 'entries'}`
      : 'Choose a skill to see its timeline entries. Numbers show how many match.';
  }
  describeSkills([]);

  function showDetail() {
    const it = byId[state.selected];
    detail.className = `dt dt-${it.lane}`;
    detail.innerHTML = buildDetail(it);
    if (!reduceMotion()) {
      detail.querySelectorAll('[data-count]').forEach((el) => {
        const target = parseFloat(el.dataset.count);
        if (Number.isNaN(target)) return;
        const dec = (el.dataset.count.split('.')[1] || '').length;
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min((t - t0) / 700, 1);
          el.textContent = (target * (1 - Math.pow(1 - k, 3))).toFixed(dec);
          if (k < 1) requestAnimationFrame(tick); else el.textContent = el.dataset.count;
        };
        requestAnimationFrame(tick);
      });
    }
  }

  function select(id, scroll) {
    state.selected = id;
    paint();
    showDetail();
    if (scroll) tl.closest('.rs-sec').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  // ---- events ----
  tl.addEventListener('click', (e) => {
    const b = e.target.closest('.tl-hit');
    if (!b) return;
    select(b.dataset.id, false);
    detail.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  });

  root.querySelectorAll('input[name="rs-lens"]').forEach((r) =>
    r.addEventListener('change', () => { state.lens = r.value; paint(); })
  );

  root.querySelector('.sk').addEventListener('click', (e) => {
    const chip = e.target.closest('.sk-chip');
    if (chip) return revealSkill(chip);
    if (e.target.closest('[data-dismiss]')) {
      const active = chips.find(c => c.dataset.skill === state.skill);
      active.focus({ preventScroll: true });
      revealSkill(active);
      active.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      return;
    }
    const entry = e.target.closest('[data-entry]');
    if (!entry) return;
    returnEntry = entry;
    select(entry.dataset.entry, false);
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'dt-back';
    back.dataset.skillReturn = '';
    back.textContent = '← Back to ' + state.skill;
    detail.querySelector('.dt-head').prepend(back);
    back.focus({ preventScroll: true });
    detail.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'instant' : 'smooth' });
  });

  detail.addEventListener('click', (e) => {
    if (!e.target.closest('[data-skill-return]') || !returnEntry?.isConnected) return;
    returnEntry.focus({ preventScroll: true });
    returnEntry.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'instant' : 'smooth' });
  });

  const noteEls = Object.fromEntries([...notesBox.children].map((n) => [n.dataset.for, n]));
  function peek(id, on) {
    noteEls[id]?.classList.toggle('is-on', on);
    state.peek = on ? NOTES[id].target : null;
    paint();
  }
  root.querySelectorAll('.cv-mark').forEach((m) => {
    const id = m.dataset.note;
    m.addEventListener('mouseenter', () => peek(id, true));
    m.addEventListener('mouseleave', () => peek(id, false));
    m.addEventListener('focus', () => peek(id, true));
    m.addEventListener('blur', () => peek(id, false));
    m.addEventListener('click', () => { const t = NOTES[id].target; if (t) select(t, true); });
  });

  // ---- the one orchestrated moment: a pen draws the trail as you scroll ----
  const trail = root.querySelector('#trail');
  const svg = trail.querySelector('.trail-svg');
  const marks = trail.querySelector('.trail-marks');
  const noteEls2 = [...trail.querySelectorAll('.tl-item')];
  const narrowQ = window.matchMedia('(min-width: 760px)');
  const SVGNS = 'http://www.w3.org/2000/svg';
  let G = null, mainPath = null, mainLen = 0, branchEls = [], dotEls = [], penEl = null, W0 = 0;
  const still = reduceMotion();

  function layoutTrail() {
    const W = trail.clientWidth;
    if (!W) return; // tab hidden: ResizeObserver calls this again when it is shown
    W0 = W;
    const narrow = !narrowQ.matches;
    G = computeTrail(W, narrow);
    const { cx, todayY, H, lanes } = G;
    trail.style.height = `${H}px`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);

    // main path: a wobbling hand-drawn line
    let d = `M ${cx + wob(0)} 0`;
    for (let y = 8; y <= todayY; y += 8) d += ` L ${(cx + wob(y)).toFixed(1)} ${y}`;
    let out = `<path class="tr-main" d="${d}"/>`;

    // side trails
    const OFF = narrow ? 9 : 11;
    BRANCHES.forEach((it) => {
      const x = cx + 16 + it._lane * OFF, y1 = it._y1, y2 = it._y2, r = 14;
      out += `<path class="tr-branch tr-${it.lane}" data-branch="${it.id}" d="M ${cx + wob(y1)} ${y1} C ${cx + 8} ${y1}, ${x} ${y1}, ${x} ${y1 + r} L ${x} ${y2 - r} C ${x} ${y2}, ${cx + 8} ${y2}, ${cx + wob(y2)} ${y2}"/>`;
    });

    // connectors, dots
    // Right-side notes start beyond the branch lanes. Size each side independently.
    const leftEdge = cx - 34, rightEdge = cx + 26 + lanes * OFF + 10;
    STOPS.forEach((it, i) => {
      const left = !narrow ? i % 2 === 0 : false;
      const px = cx + wob(it._y);
      const edge = left ? leftEdge : rightEdge;
      const available = left ? edge : W - edge;
      const noteW = narrow ? available - 2 : Math.min(340, available - 8);
      out += `<path class="tr-conn" data-y="${it._y}" d="M ${px} ${it._y} L ${edge} ${it._y}"/>`;
      out += `<circle class="tr-dot tr-${it.lane}" data-y="${it._y}" cx="${px}" cy="${it._y}" r="6.5"/>`;
      const li = noteEls2[i];
      li.dataset.y = it._y;
      li.classList.toggle('is-left', left);
      li.style.top = `${it._y - 30}px`;
      li.style.width = `${noteW}px`;
      li.style.left = `${left ? leftEdge - noteW : rightEdge}px`;
    });
    out += `<g class="tr-pen"><path d="M0 0 L-3.5 -11 L3.5 -11 Z"/><rect x="-3.5" y="-27" width="7" height="16" rx="1.5"/></g>`;
    svg.innerHTML = out;

    // year markers and the Today pin
    let m = '';
    const seen = new Set();
    STOPS.forEach((it) => {
      if (seen.has(it._year)) return; seen.add(it._year);
      m += `<span class="tl-year" data-y="${it._y - 50}" style="top:${it._y - 62}px;left:${cx}px">${it._year}</span>`;
    });
    m += `<span class="tl-pin" data-y="${todayY}" style="top:${todayY + 12}px;left:${cx}px">Today</span>`;
    marks.innerHTML = m;

    mainPath = svg.querySelector('.tr-main');
    mainLen = mainPath.getTotalLength();
    branchEls = [...svg.querySelectorAll('.tr-branch')].map((el) => ({ el, len: el.getTotalLength(), it: byId[el.dataset.branch] }));
    branchEls.forEach((b) => { b.el.style.strokeDasharray = b.len; });
    mainPath.style.strokeDasharray = mainLen;
    penEl = svg.querySelector('.tr-pen');
    dotEls = [...svg.querySelectorAll('[data-y]'), ...marks.querySelectorAll('[data-y]')];
    bars = noteEls2;
    paint();
    drawTo(currentPen());
  }

  function currentPen() {
    if (!G) return 0;
    if (still) return G.H;
    const r = trail.getBoundingClientRect();
    return Math.max(0, Math.min(G.todayY, window.innerHeight * 0.6 - r.top));
  }

  function drawTo(penY) {
    if (!G) return;
    const p = penY / G.todayY;
    mainPath.style.strokeDashoffset = mainLen * (1 - Math.min(p, 1));
    const pt = mainPath.getPointAtLength(mainLen * Math.min(p, 1));
    penEl.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(28)`);
    penEl.style.opacity = penY <= 1 ? 0 : 1;
    branchEls.forEach((b) => {
      const k = Math.max(0, Math.min(1, (penY - b.it._y1) / (b.it._y2 - b.it._y1)));
      b.el.style.strokeDashoffset = b.len * (1 - k);
    });
    dotEls.forEach((el) => el.classList.toggle('is-drawn', penY >= Number(el.dataset.y) - 4));
    noteEls2.forEach((el) => el.classList.toggle('is-drawn', still || penY >= Number(el.dataset.y) - 18));
  }

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; drawTo(currentPen()); });
  };
  if (!still) window.addEventListener('scroll', onScroll, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(layoutTrail).observe(trail);
  else window.addEventListener('resize', layoutTrail);
  narrowQ.addEventListener('change', layoutTrail);
  layoutTrail();

  root.addEventListener('click', (e) => {
    const back = e.target.closest('[data-back]');
    if (!back) return;
    const hit = trail.querySelector(`.tl-hit[data-id="${state.selected}"]`);
    hit?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    hit?.focus({ preventScroll: true });
  });

  paint();
  showDetail();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
