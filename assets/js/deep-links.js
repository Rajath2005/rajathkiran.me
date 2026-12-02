/**
 * Shareable links for the tabs and case studies.
 *   /#resume            opens the Resume tab
 *   /#projects/ayudost  opens the Projects tab and that case study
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

  function open(hash) {
    var parts = hash.replace(/^#/, '').split('/');
    var tab = parts[0];
    if (TABS.indexOf(tab) < 0) return;
    var link = tabLink(tab);
    if (link) link.click();
    if (tab === 'projects' && parts[1]) {
      setTimeout(function () {
        var cards = document.querySelectorAll('section.projects .project-item > a[data-project-url]');
        for (var i = 0; i < cards.length; i++) {
          var title = cards[i].querySelector('.project-title');
          if (title && slug(title.textContent) === parts[1]) { cards[i].click(); break; }
        }
      }, 700);
    }
  }

  navLinks().forEach(function (l) {
    l.addEventListener('click', function () {
      var t = slug(l.textContent);
      setHash(t === 'about' ? '' : t);
    });
  });

  window.addEventListener('rk:sheet', function (e) { setHash('projects/' + slug(e.detail.title)); });

  var modal = document.querySelector('[data-project-modal-container]');
  if (modal) {
    new MutationObserver(function () {
      if (!modal.classList.contains('active') && /^#projects\//.test(location.hash)) setHash('projects');
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }

  window.RK_OPEN = open; // used by the chat to open a tab or case study
  window.addEventListener('hashchange', function () { open(location.hash); });
  if (location.hash.length > 1) setTimeout(function () { open(location.hash); }, 600);
})();
