/**
 * Projects tab hierarchy: the three flagship projects lead, with their headline numbers on the card;
 * everything else follows as "More work", with the repository-style cards ordered last.
 * Numbers come from the resume and the case-study write-ups.
 */
(function () {
  var slugOf = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var FEATURED = [
    ['shramik-nyay', [['3', 'languages'], ['Form A', 'PDF + JSON draft']]],
    ['ayudost-ai', [['10', 'step RAG pipeline'], ['20+', 'users']]],
    ['copd-detection-severity-classification', [['87.73%', 'screening accuracy'], ['0.93', 'AUC']]]
  ];
  var LAST = ['github-profile']; // a link to a profile is not a project; keep it at the end

  function init() {
    var list = document.querySelector('section.projects .project-list');
    if (!list || list.getAttribute('data-tiered')) return;
    var items = [].slice.call(list.querySelectorAll(':scope > .project-item'));
    var by = {};
    items.forEach(function (li) { var t = li.querySelector('.project-title'); if (t) by[slugOf(t.textContent)] = li; });
    var first = FEATURED.filter(function (f) { return by[f[0]]; });
    if (!first.length) return;
    list.setAttribute('data-tiered', '1');

    var mk = function (text) { var p = document.createElement('li'); p.className = 'rk-tier'; p.innerHTML = '<span>' + text + '</span>'; return p; };
    var frag = document.createDocumentFragment();
    frag.appendChild(mk('Featured'));
    first.forEach(function (f) {
      var li = by[f[0]]; li.classList.add('is-featured');
      var content = li.querySelector('.project-content'), title = li.querySelector('.project-title');
      // Pair a narrow demo capture with its app screen like two overlapping prints.
      var detail = li.querySelector('.project-secondary-image');
      var frame = li.querySelector('.project-img-wrapper');
      if (detail && frame) {
        var prints = document.createElement('div');
        prints.className = 'rk-prints';
        frame.before(prints);
        prints.append(frame, detail);
      }
      if (content && title && !content.querySelector('.rk-metrics')) {
        var m = document.createElement('div'); m.className = 'rk-metrics';
        m.innerHTML = f[1].map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('');
        content.insertBefore(m, title);
      }
      frag.appendChild(li);
    });
    frag.appendChild(mk('More work'));
    var rest = items.filter(function (li) { return !li.classList.contains('is-featured'); });
    rest.sort(function (a, b) {
      var A = LAST.indexOf(slugOf(a.querySelector('.project-title').textContent)) >= 0 ? 1 : 0;
      var B = LAST.indexOf(slugOf(b.querySelector('.project-title').textContent)) >= 0 ? 1 : 0;
      return A - B;
    });
    rest.forEach(function (li) { frag.appendChild(li); });
    list.insertBefore(frag, list.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
