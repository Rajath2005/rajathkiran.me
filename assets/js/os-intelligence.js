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
            document.getElementById('modal')?.classList.remove('active');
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
const ALL_CERTIFICATES = [
    { id: 1, title: 'IEEE I2 Connect Competition Winning Cert', src: 'assets/images/certificate-1.webp', thumb: 'assets/images/certificate-1.webp', isPremium: true },
    { id: 16, title: 'Node JS Certification', src: 'assets/images/certificate-16.webp', thumb: 'assets/images/certificate-16.webp', isPremium: true },
    { id: 8, title: 'Responsive Web Design', src: 'assets/images/certificate-8.webp', thumb: 'assets/images/certificate-8.webp', isPremium: true },
    { id: 26, title: 'Professional Certification', src: 'assets/images/certificate-26.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: true },
    { id: 6, title: 'Infosys SpringBoard', src: 'assets/images/certificate-6.webp', thumb: 'assets/images/certificate-6.webp', isPremium: true },
    { id: 2, title: 'Aura 2K24 Competition Winner', src: 'assets/images/certificate-2.webp', thumb: 'assets/images/certificate-2.webp', isPremium: true },
    { id: 19, title: 'Technical Certification', src: 'assets/images/certificate-19.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: true },
    { id: 24, title: 'Advanced Certification', src: 'assets/images/certificate-24.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: true },
    { id: 25, title: 'Specialized Training', src: 'assets/images/certificate-25.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: true },
    { id: 5, title: 'Linux for Beginners Certifications', src: 'assets/images/certificate-5.webp', thumb: 'assets/images/certificate-5.webp', isPremium: true },
    { id: 7, title: 'Fundamental of CSS', src: 'assets/images/certificate-7.webp', thumb: 'assets/images/certificate-7.webp', isPremium: false },
    { id: 9, title: 'Basic CSS', src: 'assets/images/certificate-9.webp', thumb: 'assets/images/certificate-9.webp', isPremium: false },
    { id: 10, title: 'Intro to Cybersecurity', src: 'assets/images/certificate-10.webp', thumb: 'assets/images/certificate-10.webp', isPremium: false },
    { id: 11, title: 'Git Sheet', src: 'assets/images/certificate-11.webp', thumb: 'assets/images/certificate-11.webp', isPremium: false },
    { id: 12, title: 'Open Source', src: 'assets/images/certificate-12.webp', thumb: 'assets/images/certificate-12.webp', isPremium: false },
    { id: 13, title: 'Fundamentals of HTML', src: 'assets/images/certificate-13.webp', thumb: 'assets/images/certificate-13.webp', isPremium: false },
    { id: 14, title: 'CHATGPT', src: 'assets/images/certificate-14.webp', thumb: 'assets/images/certificate-14.webp', isPremium: false },
    { id: 15, title: 'Code360 Masterclass', src: 'assets/images/certificate-15.webp', thumb: 'assets/images/certificate-15.webp', isPremium: false },
    { id: 17, title: 'Certificate 17', src: 'assets/images/certificate-17.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: false },
    { id: 18, title: 'Certificate 18', src: 'assets/images/certificate-18.webp', thumb: 'assets/images/certificate-18.webp', isPremium: false },
    { id: 20, title: 'Certificate 20', src: 'assets/images/certificate-20.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: false },
    { id: 21, title: 'Certificate 21', src: 'assets/images/certificate-21.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: false },
    { id: 22, title: 'Certificate 22', src: 'assets/images/certificate-22.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: false },
    { id: 23, title: 'Certificate 23', src: 'assets/images/certificate-23.pdf', thumb: 'assets/images/icon-pdf-placeholder.png', isPdf: true, isPremium: false },
];

const renderCertificates = () => {
    const container = document.getElementById('dynamic-certificates-container');
    if (!container) return;

    let html = `
        <div class="cert-category">
            <h4 class="cert-category-title" style="margin-bottom: 20px; font-size: 18px; color: var(--white-2); display: flex; align-items: center; gap: 8px;"><ion-icon name="trophy" style="color: var(--orange-yellow-crayola);"></ion-icon> Premium & Featured</h4>
            <ul class="certificate-list">
    `;

    ALL_CERTIFICATES.filter(c => c.isPremium).forEach(cert => {
        html += buildCertItem(cert, true);
    });

    html += `
            </ul>
        </div>
        <div class="cert-category" style="margin-top: 40px;">
            <h4 class="cert-category-title" style="margin-bottom: 20px; font-size: 18px; color: var(--light-gray); display: flex; align-items: center; gap: 8px;"><ion-icon name="medal"></ion-icon> Foundational Skills</h4>
            <div style="position: relative;">
                <ul class="certificate-list" id="foundational-certs-list" style="max-height: 380px; overflow: hidden; position: relative; transition: max-height 0.6s cubic-bezier(0.4, 0, 0.2, 1);">
    `;

    ALL_CERTIFICATES.filter(c => !c.isPremium).forEach(cert => {
        html += buildCertItem(cert, false);
    });

    html += `
                </ul>
                <div class="cert-fade-overlay" id="cert-fade-overlay" style="position: absolute; bottom: 0; left: 0; right: 0; height: 150px; background: linear-gradient(to top, var(--eerie-black-2), transparent); pointer-events: none;"></div>
            </div>
            <button class="form-btn" id="view-more-certs-btn" style="margin: 20px auto 0; max-width: max-content; display: flex; align-items: center; gap: 8px; padding: 12px 24px;">
                <ion-icon name="chevron-down"></ion-icon> <span>View More</span>
            </button>
        </div>
    `;

    container.innerHTML = html;

    // Hover effects
    document.querySelectorAll('.cert-img-wrapper').forEach(wrapper => {
        wrapper.addEventListener('mouseenter', () => wrapper.querySelector('.cert-overlay').style.opacity = '1');
        wrapper.addEventListener('mouseleave', () => wrapper.querySelector('.cert-overlay').style.opacity = '0');
    });

    // View more toggle
    const viewMoreBtn = document.getElementById('view-more-certs-btn');
    const foundationalList = document.getElementById('foundational-certs-list');
    const fadeOverlay = document.getElementById('cert-fade-overlay');

    if (viewMoreBtn) {
        viewMoreBtn.addEventListener('click', () => {
            if (foundationalList.style.maxHeight === '380px' || foundationalList.style.maxHeight === '') {
                foundationalList.style.maxHeight = '3000px';
                fadeOverlay.style.opacity = '0';
                viewMoreBtn.querySelector('ion-icon').setAttribute('name', 'chevron-up');
                viewMoreBtn.querySelector('span').textContent = 'View Less';
            } else {
                foundationalList.style.maxHeight = '380px';
                fadeOverlay.style.opacity = '1';
                viewMoreBtn.querySelector('ion-icon').setAttribute('name', 'chevron-down');
                viewMoreBtn.querySelector('span').textContent = 'View More';
                setTimeout(() => foundationalList.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
            }
        });
    }
};

const buildCertItem = (cert, isPremium) => `
    <li class="certificate-item ${isPremium ? 'premium-cert-item' : ''}">
        <div class="cert-img-wrapper" onclick="openCertModal('${cert.src}', '${cert.title}', ${cert.isPdf || false})" style="cursor: pointer; position: relative; background: var(--eerie-black-2); display: flex; align-items: center; justify-content: center; min-height: 160px; border-radius: 12px; overflow: hidden; border: 1px solid var(--jet);">
            ${cert.isPdf ? `<ion-icon name="document-text" style="font-size: 48px; color: var(--light-gray);"></ion-icon>` : `<img src="${cert.thumb}" alt="" class="thumbnail" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'">`}
            <div class="cert-overlay" style="position: absolute; inset: 0; background: hsla(0,0%,0%,0.5); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s;">
                <ion-icon name="${cert.isPdf ? 'document-text' : 'expand'}" style="color: white; font-size: 32px;"></ion-icon>
            </div>
        </div>
        <p>${cert.title} ${isPremium ? '<ion-icon name="ribbon" style="color: var(--orange-yellow-crayola); margin-left: 5px;"></ion-icon>' : ''}</p>
    </li>
`;

/* ===================================================
   CERTIFICATE MODAL
=================================================== */
window.openCertModal = (src, title, isPdf) => {
    const modal = document.getElementById('modal');
    const modalImage = document.getElementById('modal-image');
    const modalIframe = document.getElementById('modal-iframe');
    const modalLoader = document.getElementById('cert-modal-loader');
    const captionText = document.getElementById('caption');

    if (!modal) return;

    modal.classList.add('active');
    if (captionText) captionText.innerHTML = title;
    if (modalLoader) modalLoader.style.display = "block";
    if (modalImage) modalImage.style.display = "none";
    if (modalIframe) modalIframe.style.display = "none";

    if (isPdf && modalIframe) {
        modalIframe.src = src;
        modalIframe.onload = () => {
            if (modalLoader) modalLoader.style.display = "none";
            modalIframe.style.display = "block";
        };
        setTimeout(() => {
            if (modalLoader) modalLoader.style.display = "none";
            modalIframe.style.display = "block";
        }, 1500);
    } else if (modalImage) {
        modalImage.src = src;
        modalImage.onload = () => {
            if (modalLoader) modalLoader.style.display = "none";
            modalImage.style.display = "block";
        };
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.getElementById('cert-modal-close');
    const modal = document.getElementById('modal');
    const modalIframe = document.getElementById('modal-iframe');

    if (closeBtn && modal) {
        closeBtn.onclick = function () {
            modal.classList.remove('active');
            if (modalIframe) modalIframe.src = '';
        }
        modal.onclick = function (e) {
            if (e.target === modal) {
                modal.classList.remove('active');
                if (modalIframe) modalIframe.src = '';
            }
        }
    }
});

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
