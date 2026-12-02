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

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    btn.disabled = true;
    label.textContent = 'Sending';
    say('', '');
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('bad status ' + r.status);
        form.reset();
        say('ok', 'Sent. Thanks, I will reply by email.');
      })
      .catch(function () {
        say('error', 'That did not go through. Your message is still here. Try again, or email rajathajeru@gmail.com.');
      })
      .then(function () {
        btn.disabled = false;
        label.textContent = 'Send message';
      });
  });
})();
