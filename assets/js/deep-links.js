/**
 * Shareable links for the tabs and case studies.
 *   /#resume            opens the Resume tab
 *   /#projects/ayudost-ai  opens the Projects tab and that case study
 * Uses replaceState, so the browser Back button still leaves the site in one step.
 */
(function () {
  var TABS = ['about', 'resume', 'projects', 'blog', 'contact'];
  var slug = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var navLinks = function () { return [].slice.call(document.querySelectorAll('[data-nav-link]')); };
  var tabLink = function (name) { return navLinks().filter(function (l) { return slug(l.textContent) === name; })[0]; };
  var setHash = function (h) {
    try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) { /* file:// or sandbox */ }
  };

  var pendingStudy;
  function open(hash) {
    var parts = hash.replace(/^#/, '').split('/');
    var tab = parts[0];
    if (TABS.indexOf(tab) < 0) return;
    var link = tabLink(tab);
    if (link) link.click();
    if (tab === 'projects' && parts[1]) {
      // Let the tab snapshot settle before starting the card transition.
      pendingStudy = requestAnimationFrame(function reveal() {
        if (document.documentElement.dataset.vtDir) {
          pendingStudy = requestAnimationFrame(reveal);
          return;
        }
        var cards = document.querySelectorAll('section.projects .project-item > a[data-project-url]');
        for (var i = 0; i < cards.length; i++) {
          var title = cards[i].querySelector('.project-title');
          if (title && slug(title.textContent) === parts[1]) { cards[i].click(); break; }
        }
      });
    }
  }

  navLinks().forEach(function (l) {
    l.addEventListener('click', function () {
      cancelAnimationFrame(pendingStudy);
      var t = slug(l.textContent);
      setHash(t === 'about' ? '' : t);
    });
  });

  window.addEventListener('rk:sheet', function (e) {
    cancelAnimationFrame(pendingStudy);
    const route = 'projects/' + slug(e.detail.title);
    setHash(route);
    const url = document.querySelector('link[rel="canonical"]').href + '#' + route;
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'cs-share';
    share.textContent = 'Share';
    share.setAttribute('aria-haspopup', 'dialog');
    share.setAttribute('aria-label', 'Share case study');
    share.addEventListener('click', async () => {
      if (share.hasAttribute('aria-busy')) return;
      share.setAttribute('aria-busy', 'true');
      try {
        const { openPostcard } = await import('./project-postcard.js');
        if (share.isConnected && modal.classList.contains('active')) await openPostcard(e.detail, url);
      } catch {
        window.prompt('Copy case study link', url);
      } finally {
        share.removeAttribute('aria-busy');
      }
    });
    document.querySelector('.cs-sheet-links').append(share);
  });

  var modal = document.querySelector('[data-project-modal-container]');
  if (modal) {
    new MutationObserver(function () {
      if (!modal.classList.contains('active') && /^#projects\//.test(location.hash)) setHash('projects');
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }

  window.RK_OPEN = open; // used by the chat to open a tab or case study
  window.addEventListener('hashchange', function () { open(location.hash); });
  document.addEventListener('DOMContentLoaded', function () {
    if (location.hash.length > 1) open(location.hash);
  }, { once: true });
})();
