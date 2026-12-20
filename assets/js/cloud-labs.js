import { createLab } from './cloud-models.mjs';
import { diagram } from './cloud-art.js';

// Requested only when a cloud case study opens. Keep the original banner if
// the stylesheet fails, just as we do if a module is unavailable.
const styles = new Promise((resolve, reject) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../css/cloud-labs.css', import.meta.url);
  link.onload = resolve;
  link.onerror = reject;
  document.head.append(link);
});

const labs = {
  balance: {
    question: 'Where does the next request go?',
    problem: 'One server can go offline while visitors are still sending requests. Sending traffic to it would turn a partial outage into failed page loads.',
    architecture: 'I put multiple Compute Engine VMs behind an HTTP(S) load balancer with health checks. The model uses a simple rotation to show which machines are eligible. Actual routing depends on the balancing policy.',
    stack: ['Compute Engine', 'HTTP(S) Load Balancing', 'Health checks']
  },
  gke: {
    question: 'Can the pods keep up?',
    problem: 'More requests arrive than a single copy of a service can handle. Running extra copies all day would leave capacity idle when traffic falls.',
    architecture: 'I deployed containerized services on Google Kubernetes Engine with networking, scaling and workload monitoring. This model lets you run a scaling check manually. GKE can make that decision automatically using workload metrics.',
    stack: ['GKE', 'Containers', 'Horizontal Pod Autoscaler']
  },
  pubsub: {
    question: 'What if one subscriber falls behind?',
    problem: 'An event can trigger several jobs. If the publisher waits for each job to finish, one slow worker can hold up the others.',
    architecture: 'I used Pub/Sub topics and subscriptions to trigger services asynchronously. In this example, logging and email each have a subscription. Only the paused worker accumulates a backlog.',
    stack: ['Pub/Sub', 'Topics', 'Subscriptions']
  },
  spanner: {
    question: 'How many votes make a write stick?',
    problem: 'Copies of a record can live in different places. If the connection between them fails, which changes can the database safely confirm?',
    architecture: 'I configured a distributed SQL database with Cloud Spanner. The model isolates one replication group with three voting replicas and a fixed leader. A majority must agree to commit a write.',
    stack: ['Cloud Spanner', 'Distributed SQL', 'Strong consistency']
  },
  monitor: {
    question: 'When should a missed check wake someone?',
    problem: 'A single slow response can make a healthy service look unavailable. Alerting on every failure can bury a sustained outage in noise.',
    architecture: 'I used Cloud Monitoring dashboards, alerts and uptime checks for VMs and services. This example uses consecutive results to illustrate a policy. Real thresholds depend on the service and observation window.',
    stack: ['Cloud Monitoring', 'Uptime checks', 'Alert policies']
  }
};

// Keep each experiment intact while paging through the same reader session.
// Closing the sheet discards the models without writing to browser storage.
const session = new Map();
const modal = document.querySelector('[data-project-modal-container]');
new MutationObserver(() => {
  if (!modal.classList.contains('active')) session.clear();
}).observe(modal, { attributes: true, attributeFilter: ['class'] });

export async function mountLab(banner, id) {
  await styles;
  if (!banner.isConnected || !modal.classList.contains('active')) return;
  const sheet = banner.closest('.craft-case-study-sheet');
  const lab = labs[id];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let model = session.get(id) || createLab(id);
  const root = document.createElement('section');
  root.className = 'cloud-lab';
  root.setAttribute('aria-labelledby', 'lab-question');
  root.innerHTML = `
    <div class="lab-top">
      <span class="lab-mode">Local simulation</span>
      <button type="button" data-lab-art>View artwork</button>
    </div>
    <h4 id="lab-question">${lab.question}</h4>
    <div class="lab-experiment">
      <div class="lab-readout">
        <div class="lab-figure" role="img"></div>
        <dl class="lab-meters"></dl>
      </div>
      <div class="lab-console">
        <div class="lab-buttons">
          ${model.view().actions.map(({key}) => `<button type="button" data-lab-action="${key}"></button>`).join('')}
          <button type="button" data-lab-reset aria-label="Reset simulation"><span aria-hidden="true">↺</span><span>Reset</span></button>
        </div>
        <p class="cloud-note" role="status" aria-atomic="true"><span></span><span class="rk-sr"></span></p>
      </div>
    </div>`;

  const figure = root.querySelector('.lab-figure');
  const meters = root.querySelector('.lab-meters');
  const note = root.querySelector('.cloud-note');
  const buttons = [...root.querySelectorAll('[data-lab-action]')];
  const experiment = root.querySelector('.lab-experiment');
  const art = root.querySelector('[data-lab-art]');

  function render(animate = false) {
    session.set(id, model);
    const view = model.view();
    const motion = animate && !reduced.matches;
    figure.innerHTML = diagram(id, view, false, motion) + diagram(id, view, true, motion);
    figure.setAttribute('aria-label', view.nodes.map(n => n.label + ' ' + n.value).join('. '));
    meters.innerHTML = view.metrics.map(([name,value]) =>
      `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
    const focused = buttons.indexOf(document.activeElement);
    view.actions.forEach(({label,disabled}, i) => {
      buttons[i].textContent = label;
      buttons[i].disabled = disabled;
    });
    note.firstElementChild.textContent = view.note;
    note.lastElementChild.textContent = ' ' + view.metrics.map(([name,value]) => name + ' ' + value).join(', ');
    if (animate) {
      // Reveal the result above the sticky page controls on short screens.
      const bottom = sheet.querySelector('.cs-nav').getBoundingClientRect().top;
      const overflow = experiment.getBoundingClientRect().bottom + 8 - bottom;
      if (overflow > 1) sheet.scrollBy({ top: overflow, behavior: reduced.matches ? 'instant' : 'smooth' });
    }
    if (motion) {
      note.animate?.([{ opacity: .72, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 180 });
    }
    // An action can reach a limit. Keep keyboard focus inside the experiment.
    if (focused >= 0 && buttons[focused].disabled) {
      buttons.find(button => !button.disabled)?.focus({ preventScroll: true });
    }
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    model.act(button.dataset.labAction);
    render(true);
  }));
  root.querySelector('[data-lab-reset]').addEventListener('click', () => {
    model = createLab(id);
    render();
  });
  art.addEventListener('click', () => {
    experiment.hidden = !experiment.hidden;
    banner.hidden = !experiment.hidden;
    art.textContent = banner.hidden ? 'View artwork' : 'Back to lab';
  });

  render();
  const grid = sheet.querySelector('.cs-sheet-grid');
  grid.classList.remove('cs-sheet-grid--single');
  grid.innerHTML = `
    <div class="cs-sheet-block">
      <span class="cs-block-label">The problem</span>
      <p class="cs-block-text">${lab.problem}</p>
    </div>
    <div class="cs-sheet-block">
      <span class="cs-block-label">How it works</span>
      <p class="cs-block-text">${lab.architecture}</p>
    </div>`;
  sheet.querySelector('.project-tech-tags').innerHTML =
    lab.stack.map(tag => `<span class="tech-tag">${tag}</span>`).join('');
  banner.before(root);
  root.append(banner);
  banner.hidden = true;
}
