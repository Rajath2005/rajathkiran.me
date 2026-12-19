const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activeTurn;
const bookmarks = new Map();

// Keep the page swap, scroll restoration and snapshot together. A newer request wins
// even when the browser runs the skipped transition’s update callback late.
export function turnPage(from, to, update) {
  activeTurn?.skipTransition();
  activeTurn = null;
  const root = document.documentElement;
  delete root.dataset.vtDir;
  root.style.removeProperty('--fold-top');

  if (from === to) {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    return;
  }

  function showPage() {
    bookmarks.set(from, window.scrollY);
    update();
    window.scrollTo({ top: bookmarks.get(to) ?? 0, behavior: 'instant' });
  }

  if (!document.startViewTransition || reducedMotion.matches || document.hidden ||
      document.querySelector('.project-modal-container.cs-morphing')) {
    showPage();
    return;
  }

  if (!window.scrollY && !bookmarks.get(to)) {
    const top = document.querySelector('article.active')?.getBoundingClientRect().top ?? 0;
    root.style.setProperty('--fold-top', Math.max(0, top) + 'px');
  }
  root.dataset.vtDir = to > from ? 'forward' : 'back';
  const turn = document.startViewTransition(() => {
    if (activeTurn === turn) showPage();
  });
  activeTurn = turn;
  // A skipped transition rejects ready, but still runs its DOM update.
  turn.ready.catch(() => {});
  turn.finished.finally(() => {
    if (activeTurn !== turn) return;
    activeTurn = null;
    delete root.dataset.vtDir;
    root.style.removeProperty('--fold-top');
  });
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) activeTurn?.skipTransition();
});

// Resume Studio replaces the original journey. Only initialize the fallback
// when it will actually be visible. Card reveals belong to editorial-craft.js.
document.addEventListener('DOMContentLoaded', () => {
  const resume = document.querySelector('article.resume');
  if (!resume || resume.classList.contains('studio-on')) return;
  initTimelineLineAnimation(resume);
  initHorizontalJourney(resume);
});

export const initHorizontalJourney = (context = document) => {
    // Check if the wrapper exists in the provided context or globally
    const wrapper = context.querySelector('#journey-wrapper');
    const track = document.querySelector('#journey-track');
    const panels = document.querySelectorAll('.journey-panel');

    if (!wrapper || !track) return;

    // Add class to parent article for sticky support (fallback for :has)
    const parentArticle = wrapper.closest('article');
    if (parentArticle) parentArticle.classList.add('has-journey');

    // Robust Full-Width Breakout Alignment
    const alignWrapper = () => {
        const currentWrapper = document.querySelector('#journey-wrapper');
        const currentTrack = document.querySelector('#journey-track');
        const currentPanels = document.querySelectorAll('.journey-panel');
        const mainContent = document.querySelector('.main-content');
        
        if (!currentWrapper || !currentTrack) return;
        
        // Skip if not visible
        if (currentWrapper.offsetParent === null) {
            if (mainContent) mainContent.classList.remove('is-journey-active');
            return;
        }

        // Add class for overflow management
        if (mainContent) mainContent.classList.add('is-journey-active');
        
        const parentWidth = currentWrapper.parentElement.offsetWidth;
        
        // Force panels to match content width
        currentPanels.forEach(panel => {
            panel.style.width = `${parentWidth}px`;
        });

        currentWrapper.style.width = `${parentWidth}px`;
        currentWrapper.style.marginLeft = `0`; // Reset any previous breakout

        // Calculate height based on actual track width
        const horizontalDistance = currentTrack.scrollWidth - parentWidth;
        currentWrapper.style.height = `${horizontalDistance + window.innerHeight}px`;
    };

    // Prepare per-word animation
    const prepareWordAnimation = () => {
        const textElements = document.querySelectorAll('.panel-text');
        textElements.forEach(el => {
            if (el.hasAttribute('data-words-prepared')) return;
            const words = el.textContent.split(' ');
            el.innerHTML = words.map((word, i) => 
                `<span style="transition-delay: ${i * 40}ms">${word}</span>`
            ).join(' ');
            el.setAttribute('data-words-prepared', 'true');
        });
    };

    // Initial alignment with a small delay to ensure layout is ready
    setTimeout(alignWrapper, 100);
    prepareWordAnimation();
    window.addEventListener('resize', alignWrapper);

    // Ensure first panel is active on load
    if (panels.length > 0) panels[0].classList.add('active');

    // Use a named function to allow checking/removing if needed
    if (window._journeyScrollAttached) return;
    window._journeyScrollAttached = true;

    window.addEventListener('scroll', () => {
        const currentWrapper = document.querySelector('#journey-wrapper');
        const currentTrack = document.querySelector('#journey-track');
        const currentPanels = document.querySelectorAll('.journey-panel');

        if (!currentWrapper || !currentTrack) return;

        alignWrapper(); // Re-align on scroll for dynamic layouts

        const rect = currentWrapper.getBoundingClientRect();
        const wrapperTop = rect.top;
        const wrapperHeight = rect.height;
        const viewportHeight = window.innerHeight;

        // If the section is in view (sticky area)
        if (wrapperTop <= 0 && wrapperTop >= -(wrapperHeight - viewportHeight)) {
            let progress = -wrapperTop / (wrapperHeight - viewportHeight);
            progress = Math.max(0, Math.min(1, progress));
            
            // Use the actual container width (rect.width) instead of window.innerWidth
            const totalWidth = currentTrack.scrollWidth - rect.width;
            const translateX = progress * totalWidth;

            currentTrack.style.transform = `translateX(-${translateX}px)`;

            // Switch active panel when it's more than 50% in view
            const activeIndex = Math.round(progress * (currentPanels.length - 1));
            currentPanels.forEach((panel, index) => {
                if (index === activeIndex) {
                    panel.classList.add('active');
                } else {
                    panel.classList.remove('active');
                }
            });
        } else if (wrapperTop > 0) {
            // Before starting
            currentTrack.style.transform = 'translateX(0px)';
            currentPanels.forEach((p, i) => {
                if (i === 0) p.classList.add('active');
                else p.classList.remove('active');
            });
        } else if (wrapperTop < -(wrapperHeight - viewportHeight)) {
            // After finishing
            const totalWidth = currentTrack.scrollWidth - rect.width;
            currentTrack.style.transform = `translateX(-${totalWidth}px)`;
            currentPanels.forEach((p, i) => {
                if (i === currentPanels.length - 1) p.classList.add('active');
                else p.classList.remove('active');
            });
        }
    }, { passive: true });
};

export const initTimelineLineAnimation = (context = document) => {
    const timelineLines = context.querySelectorAll('.timeline-line-fill');
    
    const lineObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.height = '100%';
            } else {
                entry.target.style.height = '0%';
            }
        });
    }, { threshold: 0.1 });

    timelineLines.forEach(line => {
        line.style.transition = 'height 1.5s ease-in-out';
        lineObserver.observe(line);
    });
};
