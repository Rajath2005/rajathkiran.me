'use strict';

/**
 * Standardize Imports - ES Modules best practice
 */
import { turnPage } from './animations.js?v=1.2';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Element toggle function with error handling
const elementToggleFunc = (elem) => {
  if (elem && elem.classList) {
    elem.classList.toggle("active");
  } else {
    console.warn("Invalid element passed to elementToggleFunc");
  }
};

/**
 * IDENTITY BAR
 */
const roles = [
  "Full Stack Developer",
  "React.js Developer",
  "AI/ML Developer",
  "Cloud Engineer",
  "UI/UX Developer",
  "Open Source Builder"
];
const changingText = document.getElementById("changing-text");

if (changingText) {
  let roleIndex = 0;
  let timer;
  let visible = false;
  changingText.textContent = roles[0];

  // Settle a whole job title into the label. Never show a blank or partial role.
  function rotateRole() {
    roleIndex = (roleIndex + 1) % roles.length;
    changingText.textContent = roles[roleIndex];
    changingText.animate?.([
      { opacity: 0, transform: 'translateY(45%) rotate(1.5deg)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 340, easing: 'cubic-bezier(.18,.85,.24,1)' });
  }

  function syncRotation() {
    clearInterval(timer);
    if (visible && !document.hidden && !reducedMotion.matches) {
      timer = setInterval(rotateRole, 3600);
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncRotation();
    }).observe(changingText);
    document.addEventListener('visibilitychange', syncRotation);
    reducedMotion.addEventListener('change', syncRotation);
  }
}

/**
 * SIDEBAR
 */
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

if (sidebar && sidebarBtn) {
  sidebarBtn.addEventListener("click", () => elementToggleFunc(sidebar));
}

/**
 * TESTIMONIALS MODAL
 */
const testimonialsItems = document.querySelectorAll("[data-testimonials-item]");
const modalContainers = document.querySelectorAll("[data-modal-container]");

const updateBodyModalState = () => {
  const anyActive = [...modalContainers].some(container => container.classList.contains("active"));
  document.body.classList.toggle("modal-open", anyActive);
};

const openTestimonialsModal = (modal) => {
  if (!modal) return;
  modalContainers.forEach(container => {
    if (container !== modal) {
      container.classList.remove("active");
      const otherOverlay = container.querySelector("[data-overlay]");
      if (otherOverlay) otherOverlay.classList.remove("active");
    }
  });
  modal.classList.add("active");
  const overlay = modal.querySelector("[data-overlay]");
  if (overlay) overlay.classList.add("active");
  modal.scrollTop = 0;
  const modalBody = modal.querySelector(".testimonials-modal");
  if (modalBody) modalBody.scrollTop = 0;
  updateBodyModalState();
};

const closeTestimonialsModal = (modal) => {
  if (!modal) return;
  modal.classList.remove("active");
  const overlay = modal.querySelector("[data-overlay]");
  if (overlay) overlay.classList.remove("active");
  updateBodyModalState();
};

testimonialsItems.forEach((item, index) => {
  item.addEventListener("click", function () {
    const modalContainer = modalContainers[index];
    if (!modalContainer) return;

    const modalImg = modalContainer.querySelector("[data-modal-img]");
    const modalTitle = modalContainer.querySelector("[data-modal-title]");
    const modalText = modalContainer.querySelector("[data-modal-text]");

    const avatar = this.querySelector("[data-testimonials-avatar]");
    const title = this.querySelector("[data-testimonials-title]");
    const text = this.querySelector("[data-testimonials-text]");

    if (modalImg && avatar) {
      modalImg.src = avatar.src;
      modalImg.alt = avatar.alt;
    } else if (modalImg?.dataset.src && !modalImg.src) {
      modalImg.src = modalImg.dataset.src;
    }
    if (modalTitle && title) modalTitle.innerHTML = title.innerHTML;
    if (modalText && text) modalText.innerHTML = text.innerHTML;

    openTestimonialsModal(modalContainer);
  });
});

modalContainers.forEach((modal) => {
  const closeButton = modal.querySelector("[data-modal-close-btn]");
  const overlay = modal.querySelector("[data-overlay]");

  if (closeButton) closeButton.addEventListener("click", () => closeTestimonialsModal(modal));
  if (overlay) overlay.addEventListener("click", () => closeTestimonialsModal(modal));
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeTestimonialsModal(modal);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    modalContainers.forEach((modal) => {
      if (modal.classList.contains("active")) closeTestimonialsModal(modal);
    });
  }
});

/**
 * PROJECT MODAL
 */
const projectItems = document.querySelectorAll(".project-item a");
const projectModalContainer = document.querySelector("[data-project-modal-container]");
const projectModalCloseBtn = document.querySelector("[data-project-modal-close]");
const projectOverlay = projectModalContainer ? projectModalContainer.querySelector(".overlay") : null;
const demoIframe = document.querySelector("[data-demo-iframe]");
const demoLoader = document.querySelector("[data-demo-loader]");
const demoFallback = document.querySelector("[data-demo-fallback]");
const demoLink = document.querySelector("[data-demo-link]");

const projectModalToggleFunc = function () {
  if (projectModalContainer) {
    projectModalContainer.classList.toggle("active");
    if (!projectModalContainer.classList.contains("active") && demoIframe) {
      demoIframe.src = "";
    }
  }
};

projectItems.forEach(item => {
  const projectUrl = item.getAttribute("data-project-url");
  const isEmbeddable = item.getAttribute("data-embeddable") === "true";
  
  if (projectUrl) {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      
      if (isEmbeddable) {
        if (demoLoader) {
          demoLoader.style.display = "flex";
        }
        if (demoIframe) {
          demoIframe.style.display = "none"; // Hide until loaded
          demoIframe.src = projectUrl;
          demoIframe.onload = () => {
            if (demoLoader) demoLoader.style.display = "none";
            demoIframe.style.display = "block";
          };
        }
        if (demoFallback) demoFallback.style.display = "none";
      } else {
        if (demoIframe) demoIframe.style.display = "none";
        if (demoFallback) {
          demoFallback.style.display = "flex";
          if (demoLink) demoLink.href = projectUrl;
        }
      }
      
      projectModalToggleFunc();
    });
  }
});

if (projectModalCloseBtn) projectModalCloseBtn.addEventListener("click", projectModalToggleFunc);
if (projectOverlay) projectOverlay.addEventListener("click", projectModalToggleFunc);

/**
 * EXPERIENCE SLIDES
 */
document.addEventListener("DOMContentLoaded", function () {
  const slides = document.querySelectorAll(".experience-card");
  const dotsContainer = document.querySelector(".pagination-dots");

  if (dotsContainer && slides.length > 0) {
    slides.forEach((_, index) => {
      let dot = document.createElement("span");
      dot.classList.add("dot");
      if (index === 0) dot.classList.add("active");
      dot.addEventListener("click", () => showSlide(index));
      dotsContainer.appendChild(dot);
    });
  }

  function showSlide(index) {
    if (slides.length === 0) return;
    slides.forEach((slide, i) => {
      slide.style.display = i === index ? "block" : "none";
    });

    const dots = document.querySelectorAll(".dot");
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });
  }

  if (slides.length > 0) showSlide(0);

});

/**
 * PORTFOLIO FILTER
 */
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-select-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");
const filterItems = document.querySelectorAll("[data-filter-item]");

filterItems.forEach(item => {
  const link = item.querySelector('a');
  link?.addEventListener('focus', () => item.classList.add('is-active-module'));
  link?.addEventListener('blur', () => item.classList.remove('is-active-module'));
});

if (select) {
  select.addEventListener("click", function () { elementToggleFunc(this); });
}

selectItems.forEach(item => {
  item.addEventListener("click", function () {
    let selectedValue = this.innerText.toLowerCase().trim();
    if (selectValue) selectValue.innerText = this.innerText.trim();
    elementToggleFunc(select);
    filterFunc(selectedValue);
  });
});

const filterFunc = function (selectedValue) {
  filterItems.forEach(item => {
    const matches = selectedValue === "all" || selectedValue === item.dataset.category.toLowerCase().trim();
    item.classList.toggle("active", matches);
    item.classList.toggle("is-filtered-out", !matches);
    item.classList.toggle("is-filter-match", matches);
    if (matches) window.setTimeout(() => item.classList.remove("is-filter-match"), 600);
  });
}

filterFunc("all");
if (selectValue) selectValue.innerText = "All";

let lastClickedBtn = filterBtn.length > 0 ? filterBtn[0] : null;

filterBtn.forEach(btn => {
  btn.addEventListener("click", function () {
    let selectedValue = this.innerText.toLowerCase().trim();
    if (selectValue) selectValue.innerText = this.innerText.trim();
    filterFunc(selectedValue);

    if (lastClickedBtn) lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;
  });
});

/**
 * PAGE NAVIGATION
 */
const navigationLinks = [...document.querySelectorAll("[data-nav-link]")];
const pages = [...document.querySelectorAll("[data-page]")];

navigationLinks.forEach((link, index) => {
  const page = pages.find(item => item.dataset.page === link.textContent.trim().toLowerCase());
  if (!page) return;
  if (page.classList.contains('active')) link.setAttribute('aria-current', 'page');

  link.addEventListener('click', () => {
    const previous = navigationLinks.findIndex(item => item.classList.contains('active'));
    turnPage(previous, index, () => {
      document.body.dataset.activeModule = page.dataset.page;
      pages.forEach(item => item.classList.toggle('active', item === page));
      navigationLinks.forEach(item => {
        item.classList.toggle('active', item === link);
        if (item === link) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
    });
  });

  link.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const count = navigationLinks.length;
    const targets = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index + count - 1) % count,
      Home: 0,
      End: count - 1
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    navigationLinks[targets[event.key]].focus();
  });
});

/**
 * CERTIFICATES TOGGLE
 */
document.addEventListener("DOMContentLoaded", function () {
  const btn = document.getElementById('view-more-certificates');
  const hiddenCertificates = document.querySelectorAll('.certificate-hidden');
  let expanded = false;

  if (btn) {
    btn.addEventListener('click', function () {
      expanded = !expanded;
      hiddenCertificates.forEach(el => {
        el.style.display = expanded ? 'list-item' : 'none';
      });
      btn.textContent = expanded ? 'View Less Certificates' : 'View More Certificates';
    });
    hiddenCertificates.forEach(el => el.style.display = 'none');
  }
});

/**
 * SCROLL & INTERACTIVE INIT
 */
document.addEventListener('DOMContentLoaded', () => {
  const scrollIndicator = document.getElementById('scroll-indicator');
  if (scrollIndicator) {
    scrollIndicator.style.cursor = 'pointer';
    scrollIndicator.style.pointerEvents = 'auto';

    scrollIndicator.addEventListener('click', () => {
      const activeArticle = document.querySelector('article.active');
      if (activeArticle) {
        const targetSection = activeArticle.querySelector('.service') ||
          activeArticle.querySelector('section:nth-of-type(2)') ||
          activeArticle.querySelector('section');

        if (targetSection) {
          const headerOffset = 50;
          const offsetPosition = targetSection.getBoundingClientRect().top + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        } else {
          window.scrollBy({ top: window.innerHeight * 0.8, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        }
      }
    });
  }
});

/**
 * SECRET SEQUENCE - HACKER MODE (EASTER EGG)
 */
const secretSequence = 'rajath2005';
let sequenceIndex = 0;

const hackerStyles = `
  #hacker-terminal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #000;
    z-index: 9999;
    color: #00ff00;
    font-family: 'Courier New', Courier, monospace;
    display: none;
    flex-direction: column;
    padding: 20px;
    box-sizing: border-box;
    overflow: hidden;
  }
  
  #hacker-terminal.active {
    display: flex;
  }

  #matrix-rain {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    opacity: 0.3;
  }

  .terminal-content {
    position: relative;
    z-index: 1;
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    text-shadow: 0 0 5px #00ff00;
  }

  #terminal-output {
    white-space: pre-wrap;
    overflow-y: auto;
    margin-bottom: 20px;
    flex-grow: 1;
    scrollbar-width: none;
  }
  
  #terminal-output::-webkit-scrollbar {
    display: none;
  }

  .terminal-input-line {
    display: flex;
    align-items: center;
  }

  .prompt {
    margin-right: 10px;
    color: #00ff00;
    font-weight: bold;
  }

  #terminal-input {
    background: transparent;
    border: none;
    color: #00ff00;
    font-family: inherit;
    font-size: 1.1em;
    width: 100%;
    outline: none;
    text-shadow: 0 0 5px #00ff00;
  }

  .crt-overlay {
    pointer-events: none;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
    background-size: 100% 4px, 3px 100%;
    z-index: 10000;
  }

  .flicker {
    animation: hacker-flicker 0.15s infinite;
  }

  @keyframes hacker-flicker {
    0% { opacity: 0.97; }
    5% { opacity: 0.95; }
    10% { opacity: 0.9; }
    15% { opacity: 0.99; }
    20% { opacity: 0.95; }
    25% { opacity: 0.98; }
    30% { opacity: 0.95; }
    35% { opacity: 0.99; }
    40% { opacity: 0.9; }
    45% { opacity: 0.95; }
    50% { opacity: 0.98; }
    55% { opacity: 0.95; }
    60% { opacity: 0.99; }
    65% { opacity: 0.9; }
    70% { opacity: 0.95; }
    75% { opacity: 0.98; }
    80% { opacity: 0.95; }
    85% { opacity: 0.99; }
    90% { opacity: 0.9; }
    95% { opacity: 0.95; }
    100% { opacity: 0.98; }
  }

  .hacker-glitch {
    animation: hacker-glitch-anim 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) both infinite;
  }

  @keyframes hacker-glitch-anim {
    0% { transform: translate(0); }
    20% { transform: translate(-2px, 2px); }
    40% { transform: translate(-2px, -2px); }
    60% { transform: translate(2px, 2px); }
    80% { transform: translate(2px, -2px); }
    100% { transform: translate(0); }
  }

  .system-takeover-glitch {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: #00ff00;
    z-index: 10001;
    mix-blend-mode: difference;
    animation: system-takeover-anim 0.2s steps(2) infinite;
    pointer-events: none;
  }

  @keyframes system-takeover-anim {
    0% { opacity: 0.5; transform: skewX(20deg); }
    50% { opacity: 0.8; transform: skewX(-20deg); }
    100% { opacity: 0.5; transform: skewX(20deg); }
  }
`;

document.addEventListener('keydown', (e) => {
  if ((e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') && e.target.id !== 'terminal-input') return;

  if (e.key.toLowerCase() === secretSequence[sequenceIndex].toLowerCase()) {
    sequenceIndex++;
    if (sequenceIndex === secretSequence.length) {
      activateHackerMode();
      sequenceIndex = 0;
    }
  } else {
    sequenceIndex = 0;
  }
});

function activateHackerMode() {
  if (document.getElementById('hacker-terminal')) return;

  if (typeof window.pauseThreeBackground === 'function') {
    window.pauseThreeBackground();
  }

  const glitch = document.createElement('div');
  glitch.className = 'system-takeover-glitch';
  document.body.appendChild(glitch);

  const style = document.createElement('style');
  style.id = 'hacker-mode-styles';
  style.innerHTML = hackerStyles;
  document.head.appendChild(style);

  setTimeout(() => {
    glitch.remove();
    const terminal = document.createElement('div');
    terminal.id = 'hacker-terminal';
    terminal.className = 'active flicker';
    terminal.innerHTML = `
      <canvas id="matrix-rain"></canvas>
      <div class="crt-overlay"></div>
      <div class="terminal-content">
        <div id="terminal-output"></div>
        <div class="terminal-input-line">
          <span class="prompt">></span>
          <input type="text" id="terminal-input" autofocus autocomplete="off">
        </div>
      </div>
    `;
    document.body.appendChild(terminal);

    const input = document.getElementById('terminal-input');
    if (input) {
      input.focus();
      input.addEventListener('keydown', handleCommand);
    }
    
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        closeHackerMode();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);

    initMatrixRain();
    bootSequence();
  }, 200);
}

function handleCommand(e) {
  if (e.key === 'Enter') {
    const input = e.target;
    const cmd = input.value.trim().toLowerCase();
    input.value = '';
    
    printOutput(`> ${cmd}`, 'cmd');
    
    if (cmd === 'help') {
      printOutput('Available commands: whoami, skills, projects, contact, raj, clear, exit');
    } else if (cmd === 'whoami') {
      printOutput('Name: Rajath Kiran A');
      printOutput('Role: Full Stack Developer & AI Builder');
      printOutput('Status: Dreaming in code, living in logic.');
    } else if (cmd === 'skills') {
      printOutput('Languages: C, C++, Java, Python, JavaScript');
      printOutput('Frontend: React, Tailwind, Vanilla CSS');
      printOutput('Backend: Node.js, Express');
      printOutput('Cloud/DevOps: GKE, Docker, Kubernetes');
    } else if (cmd === 'projects') {
      printOutput('1. MediQ Health Platform - Ayurvedic healthcare with AI');
      printOutput('2. Sitexar - Freelance startup portal');
      printOutput('3. COPD Detection - Healthcare AI screening');
      printOutput('4. Smart City Guide - Java CLI application');
      printOutput('Type "github" to view all repos.');
    } else if (cmd === 'github') {
      window.open('https://github.com/Rajath2005', '_blank');
      printOutput('Redirecting to GitHub...');
    } else if (cmd === 'contact') {
      printOutput('Email: rajathajeru@gmail.com');
      printOutput('LinkedIn: linkedin.com/in/rajath-kiran');
      printOutput('Telegram: @Rajath_ajeru');
    } else if (cmd === 'raj') {
      printOutput('> scanning memory...');
      setTimeout(() => printOutput('> retrieving developer profile...'), 500);
      setTimeout(() => printOutput('> anomaly detected...'), 1000);
      setTimeout(() => printOutput('> I once debugged for 6 hours then found a missing semicolon.'), 1500);
      setTimeout(() => printOutput('> emotional damage: irreversible'), 2000);
    } else if (cmd === 'clear') {
      const output = document.getElementById('terminal-output');
      if (output) output.innerHTML = '';
    } else if (cmd === 'exit') {
      closeHackerMode();
    } else if (cmd !== '') {
      printOutput(`Command not found: ${cmd}. Type 'help' for options.`);
    }
  }
}

function printOutput(text, type = 'log') {
  const output = document.getElementById('terminal-output');
  if (!output) return;
  
  const div = document.createElement('div');
  div.style.marginBottom = '5px';
  
  if (type === 'cmd') {
    div.textContent = text;
    div.style.color = '#fff';
    output.appendChild(div);
  } else {
    output.appendChild(div);
    let i = 0;
    const interval = setInterval(() => {
      div.textContent += text[i];
      i++;
      if (i === text.length) {
        clearInterval(interval);
        output.scrollTop = output.scrollHeight;
      }
    }, 15);
  }
  output.scrollTop = output.scrollHeight;
}

function bootSequence() {
  const logs = [
    'initializing rajathkiran.me...',
    'loading personality module...',
    'mounting cloud services...',
    'ACCESS GRANTED',
    'Type "help" to start exploration.'
  ];
  
  logs.forEach((log, index) => {
    setTimeout(() => printOutput(log, 'log'), index * 800);
  });
}

function initMatrixRain() {
  const canvas = document.getElementById('matrix-rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const characters = '0101010101010101010101010101010101010101010101010101010101010101';
  const fontSize = 16;
  const columns = canvas.width / fontSize;
  const drops = Array(Math.floor(columns)).fill(1);

  function draw() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f0';
    ctx.font = fontSize + 'px monospace';

    for (let i = 0; i < drops.length; i++) {
      const text = characters.charAt(Math.floor(Math.random() * characters.length));
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  // Reduced motion: draw one still frame instead of an endless animation.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    draw();
  } else {
    const intervalId = setInterval(draw, 33);
    canvas.setAttribute('data-interval-id', intervalId);
  }

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

function closeHackerMode() {
  const terminal = document.getElementById('hacker-terminal');
  const styles = document.getElementById('hacker-mode-styles');
  const canvas = document.getElementById('matrix-rain');
  
  if (canvas) {
    const intervalId = canvas.getAttribute('data-interval-id');
    clearInterval(intervalId);
  }
  if (terminal) terminal.remove();
  if (styles) styles.remove();
  
  if (typeof window.resumeThreeBackground === 'function') {
    window.resumeThreeBackground();
  }
}

/**
 * SCROLL PROGRESS & BACK TO TOP
 */
const initScrollFeatures = () => {
  const progressBar = document.getElementById('scroll-progress-bar');
  const backToTopBtn = document.getElementById('back-to-top');

  const indicator = document.getElementById('scroll-indicator');
  const nativeProgress = CSS.supports('animation-timeline: scroll(root block)');
  // CSS tracks the scroll range, including when a filter changes the page height.
  if (progressBar) {
    progressBar.style.width = '100%';
    progressBar.style.transformOrigin = 'left';
    progressBar.style.transition = 'none';
  }

  let frame;
  let wasVisible;
  let wasHidden;
  function updateProgress() {
    frame = null;
    const top = window.scrollY;
    if (!nativeProgress && progressBar) {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = distance > 0 ? top / distance : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, fraction))})`;
    }
    if (indicator && wasHidden !== (top > 50)) {
      wasHidden = top > 50;
      indicator.classList.toggle('hidden', wasHidden);
    }
    if (backToTopBtn) {
      const visible = top > 300;
      if (visible === wasVisible) return;
      wasVisible = visible;
      backToTopBtn.style.opacity = visible ? '1' : '0';
      backToTopBtn.style.visibility = visible ? 'visible' : 'hidden';
      backToTopBtn.style.transform = visible ? 'translateY(0)' : 'translateY(10px)';
    }
  }

  function scheduleProgress() {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }

  updateProgress();
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress);
  if (!nativeProgress && window.ResizeObserver) new ResizeObserver(scheduleProgress).observe(document.body);

  // Back to Top Click
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
      });
    });
  }
};

// Modules run deferred, so we can just call it immediately or on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollFeatures);
} else {
  initScrollFeatures();
}
