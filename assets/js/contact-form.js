/* Contact form: send in place, show what happened, keep the message if it fails. */
(function () {
  var form = document.querySelector('form[data-form]');
  if (!form || !window.fetch) return;
  var btn = form.querySelector('[data-form-btn]');
  var label = btn.querySelector('span');
  var status = document.getElementById('form-status');

  function say(kind, text) {
    status.textContent = text;
    status.setAttribute('data-kind', kind);
  }

  const reader = document.querySelector('[data-project-modal-container]');
  const section = form.closest('.contact-form');
  const reference = document.createElement('div');
  reference.className = 'message-project';
  reference.innerHTML = `
    <img alt="" width="76" height="50">
    <div><small>About this project</small><strong></strong></div>
    <input type="hidden" name="project">
    <button type="button" aria-label="Remove project from message">×</button>`;
  const messageField = form.elements.message;
  const projectName = reference.querySelector('strong');
  projectName.id = 'message-project-name';

  function detach() {
    reference.remove();
    messageField.removeAttribute('aria-describedby');
  }
  reference.querySelector('button').addEventListener('click', () => {
    detach();
    messageField.focus();
    say('', '');
  });
  form.addEventListener('reset', detach);

  function compose(title, link) {
    const image = link.querySelector('.project-secondary-image') || link.querySelector('.project-img-wrapper img');
    const thumbnail = reference.querySelector('img');
    thumbnail.hidden = !image;
    if (image) thumbnail.src = image.src;
    projectName.textContent = title;
    reference.querySelector('input').value = title;
    messageField.setAttribute('aria-describedby', projectName.id);
    form.prepend(reference);
    say('', '');

    // Position the form before the page-turn snapshot, so the reader
    // doesn't see Contact scroll a second time after the animation.
    const article = section.closest('article');
    const arrival = new MutationObserver(() => {
      arrival.disconnect();
      if (!article.classList.contains('active')) return;
      const shortcuts = document.querySelector('.contact .rk-quick');
      const fits = shortcuts && btn.getBoundingClientRect().bottom -
        shortcuts.getBoundingClientRect().top < innerHeight - 180;
      (fits ? shortcuts : section).scrollIntoView({ block: 'start', behavior: 'instant' });
      const first = form.querySelector('.form-input:invalid') || messageField;
      first.focus({ preventScroll: true });
    });
    arrival.observe(article, { attributes: true, attributeFilter: ['class'] });
    window.RK_OPEN('#contact');
  }

  window.addEventListener('rk:sheet', ({ detail }) => {
    const ask = document.createElement('button');
    ask.type = 'button';
    ask.className = 'cs-contact';
    ask.innerHTML = `<svg aria-hidden="true" viewBox="0 0 32 28">
      <rect x="2" y="7" width="28" height="19" rx="3"/>
      <path d="M3 24l9-8m8 0 9 8"/>
      <path class="envelope-flap" d="M3 8l13 11L29 8"/>
    </svg>Ask about this project`;
    reader.querySelector('.cs-sheet-actions').append(ask);
    ask.addEventListener('click', () => {
      // The close may be synchronous or part of a shared image transition.
      ask.disabled = true;
      const closed = new MutationObserver(() => {
        if (reader.classList.contains('active')) return;
        closed.disconnect();
        if (ask.isConnected) compose(detail.title, detail.link);
      });
      closed.observe(reader, { attributes: true, attributeFilter: ['class'] });
      reader.querySelector('[data-project-modal-close]').click();
    });
  });

  form.addEventListener('input', function () {
    if (status.textContent) say('', '');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    btn.disabled = true;
    form.setAttribute('aria-busy', 'true');
    label.textContent = 'Sending';
    const message = new FormData(form);
    say('', 'Sending your message…');
    fetch(form.action, { method: 'POST', body: message, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('bad status ' + r.status);
        // Keep edits made while the request was in flight.
        const current = new FormData(form);
        const keys = new Set([...message.keys(), ...current.keys()]);
        const edited = [...keys].some(key => current.get(key) !== message.get(key));
        if (!edited) form.reset();
        say('ok', edited ? 'Sent. Your latest edits are still here.' : 'Sent. Thanks, I will reply by email.');
      })
      .catch(function () {
        say('error', 'That did not go through. Your message is still here. Try again, or email rajathajeru@gmail.com.');
      })
      .then(function () {
        form.removeAttribute('aria-busy');
        btn.disabled = false;
        label.textContent = 'Send message';
      });
  });
})();
