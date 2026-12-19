/**
 * Portfolio Intelligence Layer
 * Simplified: Certificates, Project Tags, FAQ, AI Chat, Easter Egg
 * Removed: Adaptive Environments, Recruiter Mode, Command Dock
 */

/* ===================================================
   ANALYTICS (preserved for visitor insights)
=================================================== */
let osAnalytics = JSON.parse(localStorage.getItem('os_analytics')) || {
    sectionsVisited: [],
    totalVisits: 0,
    easterEggHintShown: false
};
osAnalytics.totalVisits = (osAnalytics.totalVisits || 0) + 1;
if (!osAnalytics.sectionsVisited) osAnalytics.sectionsVisited = [];
localStorage.setItem('os_analytics', JSON.stringify(osAnalytics));

/* ===================================================
   INIT
=================================================== */
const initPortfolio = () => {
    renderCertificates();
    injectProjectTags();
    attachAIChatLoader();
    attachKeyboardShortcuts();
    trackSectionVisits();
    startEasterEggWatch();
};

/* ===================================================
   AI CHAT LAZY LOADER
=================================================== */
const attachAIChatLoader = () => {
    document.getElementById('ai-chat-btn')?.addEventListener('click', async () => {
        if (!window.aiChatLoaded) {
            window.aiChatLoaded = true;
            try {
                document.body.style.cursor = 'wait';
                const aiChatModule = await import('./ai-chat.js');
                if (aiChatModule.initAIChat) {
                    aiChatModule.initAIChat();
                }
            } catch (err) {
                console.error("Failed to load AI Chat", err);
                window.aiChatLoaded = false;
            } finally {
                document.body.style.cursor = '';
            }
        }
    });
};

/* ===================================================
   KEYBOARD SHORTCUTS
=================================================== */
const attachKeyboardShortcuts = () => {
    document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
            if (e.key === 'Escape') {
                e.target.blur();
            } else {
                return;
            }
        }
        if (e.key === 'Escape') {
            document.getElementById('ai-chat-panel')?.classList.remove('active');
            document.querySelectorAll('.modal-container.active, .project-modal-container.active').forEach(el => el.classList.remove('active'));
            return;
        }
        if (!e.shiftKey) return;
        if (e.ctrlKey || e.altKey || e.metaKey) return;

        switch (e.key.toLowerCase()) {
            case 'a':
                e.preventDefault();
                document.getElementById('ai-chat-btn')?.click();
                break;
        }
    });
};

/* ===================================================
   SECTION VISIT TRACKING
=================================================== */
const trackSectionVisits = () => {
    document.querySelectorAll('[data-nav-link]').forEach(link => {
        link.addEventListener('click', () => {
            const section = link.textContent.trim();
            if (!osAnalytics.sectionsVisited.includes(section)) {
                osAnalytics.sectionsVisited.push(section);
                localStorage.setItem('os_analytics', JSON.stringify(osAnalytics));
            }
        });
    });
};

/* ===================================================
   EASTER EGG HINT (kept as requested)
=================================================== */
let easterEggTimer = null;

const startEasterEggWatch = () => {
    if (osAnalytics.easterEggHintShown) return;

    let timeOnSite = 0;
    easterEggTimer = setInterval(() => {
        timeOnSite++;
        if (!osAnalytics.easterEggHintShown &&
            timeOnSite >= 60 &&
            osAnalytics.sectionsVisited.length >= 2 &&
            window.innerWidth > 768) {
            showEasterEggHint();
            osAnalytics.easterEggHintShown = true;
            localStorage.setItem('os_analytics', JSON.stringify(osAnalytics));
            clearInterval(easterEggTimer);
        }
    }, 1000);
};

const showEasterEggHint = () => {
    const toast = document.createElement('div');
    toast.className = 'easter-egg-toast';
    toast.innerHTML = `
        <div class="easter-toast-icon"><ion-icon name="terminal-outline"></ion-icon></div>
        <div class="easter-toast-content">
            <p class="easter-toast-title">Hidden terminal</p>
            <p class="easter-toast-msg">Type <code>rajath2005</code> anywhere on the page to open the terminal.</p>
        </div>
        <button class="easter-toast-close" aria-label="Close"><ion-icon name="close-outline"></ion-icon></button>
    `;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('active'));

    toast.querySelector('.easter-toast-close')?.addEventListener('click', () => {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 400);
    });

    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 400);
    }, 12000);
};

/* ===================================================
   PROJECT TECH TAGS
=================================================== */
const injectProjectTags = () => {
    // Checked against each project's repository. A project without an entry gets no tags rather than a guess.
    const TAGS = {
        'Shramik-Nyay': ['Python', 'WebSockets', 'Gnani AI'],
        'GitHub Profile': ['Open Source'],
        'COPD Detection & Severity Classification': ['Python', 'PyTorch', 'React'],
        'MediQ Health Platform': ['React', 'Supabase', 'Express', 'Gemini'],
        'AyuDost AI': ['React', 'Node.js', 'PostgreSQL', 'MongoDB', 'Pinecone', 'Gemini'],
        'Highly Available Web App': ['Compute Engine', 'Load Balancing'],
        'Sitexar': ['TypeScript', 'React', 'Three.js', 'Tailwind CSS'],
        'IEEE Web Design': ['Figma'],
        'Code Review Env': ['Python', 'OpenEnv'],
        'Microservices on GKE': ['GKE', 'Containers'],
        'React Lab': ['HTML', 'JavaScript', 'CSS'],
        'Dictionary App UI': ['Figma'],
        'Smart City Guide': ['Java', 'MySQL', 'Docker'],
        'Event-Driven System': ['Pub/Sub'],
        'ML Lab': ['TypeScript', 'Python'],
        'Fundo App UI': ['Uizard'],
        'TextUtils': ['React', 'JavaScript'],
        'Distributed Database': ['Cloud Spanner'],
        'Latex Lab': ['MDX', 'LaTeX'],
        'SHWASA': ['Next.js', 'TypeScript', 'Audio'],
        'Cloud Intelligence Center': ['Astro', 'React', 'Tailwind CSS', 'Google Cloud'],
        'The Serpent Kingdom': ['TypeScript', 'React', 'Canvas', 'Vite'],
        'Node.js Learning Hub': ['Node.js', 'JavaScript'],
        'CloudLab Prep Portal': ['TypeScript', 'Google Cloud'],
        'Flask To-do List': ['Python', 'Flask'],
        'ADA Hub': ['Astro', 'TypeScript', 'C'],
        'Lunar Mission Planner': ['TypeScript', 'React', 'Vite', 'Tailwind CSS'],
        'Visily Portfolio Prototype': ['Visily'],
        'Cloud Monitoring': ['Cloud Monitoring'],
        'Puttur Bus': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
        'Englisho Learning': ['HTML', 'JavaScript', 'Supabase'],
        'Placement Prep': ['TypeScript', 'React', 'Gemini'],
        'Minimalist Portfolio': ['HTML', 'CSS', 'JavaScript'],
        'Digital Restaurant Menu': ['HTML', 'CSS', 'JavaScript'],
        'Personal Card v1': ['HTML', 'CSS'],
        'Card Generator': ['HTML', 'CSS', 'JavaScript']
    };

    document.querySelectorAll('.project-item').forEach(item => {
        if (item.querySelector('.project-tech-tags')) return;

        const title = item.querySelector('.project-title')?.textContent.trim().replace(/\s+/g, ' ') || '';
        const tags = TAGS[title];
        if (!tags) return;

        const tagsContainer = document.createElement('div');
        tagsContainer.className = 'project-tech-tags';
        tagsContainer.innerHTML = tags.map(tag => `<span class="tech-tag">${tag}</span>`).join('');

        const contentBox = item.querySelector('.project-content');
        if (contentBox) contentBox.appendChild(tagsContainer);
    });
};

/* ===================================================
   CERTIFICATES RENDERING
=================================================== */
const deepLearningCredentials = [
    { id: 27, issuer: 'DeepLearning.AI', title: 'Agentic AI', featured: true,
      record: 'Course certificate', issued: 'December 19, 2026',
      verify: 'https://www.deeplearning.ai/certificates/8cd60109-4139-47ff-8459-eaf3adfaf76e' },
    { id: 28, issuer: 'DeepLearning.AI', title: 'Building Agentic RAG with LlamaIndex', featured: true,
      record: 'Accomplishment',
      course: 'https://www.deeplearning.ai/courses/building-agentic-rag-with-llamaindex',
      verify: 'https://www.deeplearning.ai/accomplishments/6d7b8c4c-0673-4869-af7e-ee65be7c4996?accomplishmentId=6d7b8c4c-0673-4869-af7e-ee65be7c4996&usp=sharing' }
];

const ALL_CERTIFICATES = [
    ...deepLearningCredentials,
    { id: 1, issuer: 'IEEE', title: 'I² Connect competition winner', featured: true },
    { id: 16, issuer: 'Scaler', title: 'Node.js Certification Course', featured: true },
    { id: 8, issuer: 'freeCodeCamp', title: 'Responsive Web Design', featured: true },
    { id: 26, issuer: 'NPTEL · IIT Madras', title: 'The Joy of Computing Using Python', pdf: 26, featured: true },
    { id: 6, issuer: 'Infosys Springboard', title: 'Programming Using C++', featured: true },
    { id: 2, issuer: 'VCET', title: 'Aura 2K24 Competition Winner', featured: true },
    { id: 19, issuer: 'Google · Coursera', title: 'Google AI Essentials', pdf: 19, featured: true,
      verify: 'https://coursera.org/verify/specialization/7BMIAEGXGLWQ' },
    { id: 24, issuer: 'Cisco Networking Academy', title: 'Introduction to Cybersecurity', pdf: 24, featured: true },
    { id: 25, issuer: 'Google · Coursera', title: 'Google Prompting Essentials', pdf: 25, featured: true,
      verify: 'https://coursera.org/verify/specialization/MPVHJ1TG2546' },
    { id: 5, issuer: 'Infosys Springboard', title: 'Linux for Beginners', featured: true },
    { id: 7, issuer: 'Code360', title: 'Fundamentals of CSS' },
    { id: 9, issuer: 'HackerRank', title: 'CSS (Basic)' },
    { id: 10, issuer: 'HP LIFE', title: 'Introduction to Cybersecurity Awareness', pdf: 20 },
    { id: 11, issuer: 'IBM SkillsBuild', title: 'Git Cheat Sheet – 50 Git Commands You Should Know' },
    { id: 12, issuer: 'IBM SkillsBuild', title: 'What Is Open Source?' },
    { id: 13, issuer: 'Code360', title: 'Fundamentals of HTML' },
    { id: 14, issuer: 'Code360', title: 'ChatGPT' },
    { id: 15, issuer: 'Coding Ninjas', title: 'Code360 Masterclass' },
    { id: 17, issuer: 'Anthropic', title: 'Claude 101', pdf: 17 },
    { id: 18, issuer: 'Wilco', title: 'Enhanced Development with GitHub Copilot Integration', pdf: 23 },
    { id: 21, issuer: 'Google · Coursera', title: 'Introduction to AI', pdf: 21,
      verify: 'https://coursera.org/verify/2QH89N64PVSE' },
    { id: 22, issuer: 'Anthropic', title: 'Introduction to Model Context Protocol', pdf: 22,
      verify: 'https://verify.skilljar.com/c/y9k3bsdhp66y' }
];

// All PDFs are single-page. Local renderings also work without a PDF plug-in.
// HP LIFE and Wilco each have both an original image and an original PDF.
const certImage = c => `assets/images/certificate-${c.id}.webp`;
const certPreview = c => c.pdf && c.id !== 18 ? `assets/images/credentials/${c.pdf}.webp` : certImage(c);

function renderCertificates() {
    const container = document.getElementById('dynamic-certificates-container');
    if (!container) return;
    const projectLinks = document.createElement('aside');
    projectLinks.className = 'project-credentials';
    projectLinks.innerHTML = `<strong>DeepLearning.AI credentials</strong>
        ${deepLearningCredentials.map(c => `<a href="${c.verify}" data-read-cert="${c.id}" aria-haspopup="dialog">${c.title}</a>`).join('')}`;
    document.querySelector('section.projects .filter-list')?.before(projectLinks);

    const ribbon = `<svg aria-hidden="true" width="44" height="52" viewBox="0 0 44 52" fill="none"
        stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M11 30 6 49l9-5 5 6 2-13 4 13 5-6 8 4-6-18"/>
        <circle cx="22" cy="19" r="17"/><path d="m13 19 6 6 12-13"/>
    </svg>`;
    container.innerHTML = `
        <div class="cert-index">
            <input type="search" aria-label="Find a certificate by title or issuer" placeholder="Search title or issuer">
            <span role="status"></span>
        </div>
        ${['Premium & Featured', 'Foundational Skills'].map((title, group) => `
          <div class="cert-category">
            <h4 class="cert-category-title">${title}</h4>
            <ul class="certificate-list" id="cert-list-${group}">
              ${ALL_CERTIFICATES.filter(c => Boolean(c.featured) === !group).map(c => `
                <li class="certificate-item ${c.featured ? 'premium-cert-item' : ''}">
                  <button type="button" data-cert="${c.id}" aria-haspopup="dialog">
                    ${c.record ? `<span class="credential-cover">${ribbon}${c.record}</span>`
                        : `<img class="cert-img-wrapper" loading="lazy" src="${certPreview(c)}" alt="">`}
                    <span>${c.issuer}</span>
                    <b>${c.title}</b>
                  </button>
                </li>`).join('')}
            </ul>
          </div>`).join('')}
        <button type="button" id="view-more-certs-btn" aria-controls="cert-list-1"></button>`;

    const search = container.querySelector('input');
    const count = container.querySelector('[role=status]');
    const more = container.querySelector('#view-more-certs-btn');
    const cards = [...container.querySelectorAll('[data-cert]')];
    const categories = container.querySelectorAll('.cert-category');
    const dialog = document.getElementById('cert-reader');
    const page = dialog.querySelector('.cert-page');
    const image = page.querySelector('img');
    const details = document.createElement('div');
    details.className = 'credential-details';
    page.append(details);
    const zoom = dialog.querySelector('[data-zoom]');
    let expanded = false;
    let results = [];
    let current;
    let sourceLink;
    function readingList() {
        if (!sourceLink) return results;
        return sourceLink.closest('.project-credentials') ? deepLearningCredentials : ALL_CERTIFICATES;
    }

    function filter() {
        const query = search.value.trim().toLowerCase();
        results = ALL_CERTIFICATES.filter(c => query.split(/\s+/).every(word =>
            [c.title, c.issuer, c.record].join(' ').toLowerCase().includes(word)));
        const featured = results.filter(c => c.featured).length;
        categories[0].hidden = !featured;
        categories[1].hidden = featured === results.length;
        count.textContent = results.length === 1 ? '1 credential' : results.length + ' credentials';
        cards.forEach((card, i) => {
            const cert = ALL_CERTIFICATES[i];
            const collapsed = !query && !expanded && results.indexOf(cert) >= featured + 4;
            card.parentElement.hidden = !results.includes(cert) || collapsed;
        });
        more.hidden = Boolean(query) || results.length <= featured + 4;
        more.textContent = expanded ? 'Show fewer' : 'Show all foundational skills';
        more.setAttribute('aria-expanded', String(expanded));
    }
    search.addEventListener('input', filter);
    more.addEventListener('click', () => {
        expanded = !expanded;
        filter();
        if (!expanded) categories[1].scrollIntoView({ block: 'start', behavior: 'instant' });
        else cards.filter(c => c.closest('#cert-list-1'))[4]?.focus();
    });
    filter();

    function magnify(on) {
        zoom.setAttribute('aria-pressed', String(on));
        zoom.textContent = on ? 'Fit' : 'Zoom';
        page.classList.toggle('is-zoomed', on);
        page.scrollLeft = (page.scrollWidth - page.clientWidth) / 2;
        page.scrollTop = (page.scrollHeight - page.clientHeight) / 2;
    }
    function show(cert, direction = 0) {
        current = cert;
        const index = readingList().indexOf(cert);
        dialog.querySelector('h3').textContent = cert.title;
        dialog.querySelector('.cert-position').textContent = `${index + 1} / ${readingList().length} · ${cert.issuer}`;
        dialog.querySelectorAll('[data-step]').forEach(btn => btn.disabled = readingList().length === 1);
        const links = dialog.querySelector('.cert-links');
        links.replaceChildren();
        function link(label, url) {
            const a = document.createElement('a');
            a.href = url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = label;
            links.append(a);
        }
        if (cert.pdf) link('Open PDF', `assets/images/certificate-${cert.pdf}.pdf`);
        if (!cert.record && cert.id !== cert.pdf) link('Open image', certImage(cert));
        if (cert.verify) link('Verify with issuer', cert.verify);
        if (cert.course) link('View course', cert.course);
        image.hidden = zoom.hidden = Boolean(cert.record);
        details.hidden = !cert.record;
        if (cert.record) {
            image.removeAttribute('src');
            details.innerHTML = `${ribbon}<strong>${cert.issuer} · ${cert.record}</strong>
                <b>${cert.title}</b>
                <span>Rajath Kiran${cert.issued ? ' · Issued ' + cert.issued : ''}</span>
                <small>ID ${new URL(cert.verify).pathname.split('/').pop()}</small>`;
        } else {
            image.alt = cert.title + ' — ' + cert.issuer;
            image.src = certPreview(cert);
        }
        if (!dialog.open) dialog.showModal();
        magnify(false);
        if (direction && !image.hidden && image.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            image.getAnimations().forEach(animation => animation.cancel());
            image.animate([{ transform: `translateX(${direction * 5}%) rotate(${direction}deg)`, opacity: .5 },
                { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
        }
    }
    cards.forEach((card, i) => card.addEventListener('click', () => show(ALL_CERTIFICATES[i])));
    document.addEventListener('click', e => {
        const link = e.target.closest('[data-read-cert]');
        if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const cert = ALL_CERTIFICATES.find(c => c.id === Number(link.dataset.readCert));
        if (!cert) return;
        e.preventDefault();
        sourceLink = link;
        show(cert);
    });
    function step(delta) {
        const results = readingList();
        const n = results.length;
        if (n > 1) show(results[(results.indexOf(current) + delta + n) % n], delta);
    }
    dialog.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () => step(Number(btn.dataset.step))));
    zoom.addEventListener('click', () => magnify(!page.classList.contains('is-zoomed')));
    image.addEventListener('click', () => zoom.click());
    dialog.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.altKey || e.metaKey || e.ctrlKey || page.classList.contains('is-zoomed')) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            step(e.key === 'ArrowLeft' ? -1 : 1);
        }
    });
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
        if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        if (sourceLink) {
            sourceLink.focus({ preventScroll: true });
            sourceLink = null;
            return;
        }
        const card = cards[ALL_CERTIFICATES.indexOf(current)];
        if (card.parentElement.hidden) {
            expanded = true;
            filter();
        }
        card.focus({ preventScroll: true });
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 90 || rect.top > innerHeight - 90) card.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
}

/* ===================================================
   FAQ ACCORDION
=================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const faqToggles = document.querySelectorAll('.faq-toggle');

    faqToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const isExpanded = toggle.getAttribute('aria-expanded') === 'true';

            faqToggles.forEach(otherToggle => {
                otherToggle.setAttribute('aria-expanded', 'false');
                const content = otherToggle.nextElementSibling;
                if (content) content.style.maxHeight = null;
            });

            if (!isExpanded) {
                toggle.setAttribute('aria-expanded', 'true');
                const content = toggle.nextElementSibling;
                if (content) content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });
});

// Boot on DOM load
document.addEventListener('DOMContentLoaded', initPortfolio);
