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
        const edited = [...message].some(([key, value]) => current.get(key) !== value);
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
