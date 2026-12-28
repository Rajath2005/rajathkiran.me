// Keep the notebook's page URLs available to deep-links.js. Within the long
// resume, jump directly to headings and move keyboard focus with the reader.
function setupResumeIndex() {
  const studio = document.getElementById('resume-studio');
  if (!studio) return;
  const index = document.createElement('nav');
  index.className = 'resume-index';
  index.setAttribute('aria-label', 'Resume sections');
  const destinations = [
    ['Timeline', '#rs-h-tl'],
    ['Skills', '#rs-h-sk'],
    ['Certificates', '#resume-credentials h3']
  ];
  for (const [label, selector] of destinations) {
    const heading = document.querySelector(selector);
    if (!heading) continue;
    heading.tabIndex = -1;
    const link = document.createElement('button');
    link.type = 'button';
    link.textContent = label;
    link.addEventListener('click', () => {
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    });
    index.append(link);
  }
  studio.parentElement.querySelector('header').append(index);

  // The timeline owns selection and scrolling. Move focus to its updated
  // content too, so Tab reaches the return button instead of the next note.
  studio.addEventListener('click', event => {
    if (!event.target.closest('.tl-hit')) return;
    const title = studio.querySelector('.dt-title');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  });
}

function setupBlogIndex() {
  const blog = document.querySelector('article.blog');
  const stories = blog.querySelector('.blog-posts-list');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'blog-index-toggle';
  toggle.setAttribute('aria-pressed', 'false');
  toggle.textContent = 'List view';
  toggle.addEventListener('click', () => {
    const compact = stories.classList.toggle('is-index');
    toggle.setAttribute('aria-pressed', String(compact));
  });
  blog.querySelector('header').append(toggle);

  for (const link of stories.querySelectorAll('.blog-post-item > a')) {
    const venue = document.createElement('span');
    venue.className = 'blog-venue';
    const host = link.hostname;
    venue.textContent = host === 'medium.com' ? 'Medium' : host;
    if (host.endsWith('.wordpress.com')) venue.textContent = 'WordPress';
    link.append(venue);
  }
}

// Both deep links and tab clicks activate the same article. Keep tab-only
// code off the first load and preserve its state across subsequent visits.
function onFirstVisit(page, mount) {
  const article = document.querySelector('article.' + page);
  const observer = new MutationObserver(check);
  function check() {
    if (!article.classList.contains('active')) return;
    observer.disconnect();
    mount(article);
  }
  observer.observe(article, { attributeFilter: ['class'] });
  check();
}

onFirstVisit('resume', async article => {
  try {
    const { initResume } = await import('./resume-studio.js?v=2');
    initResume();
    setupResumeIndex();
  } catch (error) {
    console.warn('Using the HTML résumé', error);
    const fallback = await import('./animations.js?v=1.2');
    fallback.initTimelineLineAnimation(article);
    fallback.initHorizontalJourney(article);
  }
});

onFirstVisit('contact', async article => {
  const card = article.querySelector('.stylized-map-card');
  if (!card) return;
  try {
    const { putturClock } = await import('./puttur.js');
    putturClock(card);
  } catch (error) {
    console.warn('Using the static location card', error);
  }
});

setupBlogIndex();
