// Miniatures share a 100 × 100 drawing area around the cable connection (0, 0).
// Light comes from the upper left. The model supplies each device's paper colour.
const rack = y => `
  <g transform="translate(0 ${y})">
    <path fill="var(--shade)" d="M-37 -5L-16 -16H36V2L15 13H-37Z"/>
    <path fill="var(--light)" d="M-37 -5L-16 -16H36L15 -5Z"/>
    <rect x="-37" y="-5" width="53" height="18" rx="3"/>
    <path d="M-30 1v6m5 -6v6m5 -6v6m5 -6v6" opacity=".7"/>
    <circle cx="7" cy="4" r="3" fill="var(--lamp)" stroke-width="1.5"/>
    <path d="M20 0l11 -6M20 5l11 -6" stroke-width="1.5" opacity=".6"/>
  </g>`;

const display = (symbol) => `
  <path fill="var(--shade)" d="M-31 -30q0 -6 7 -7l50 -3q7 0 7 7V7q0 6 -7 8h-55Z"/>
  <rect x="-36" y="-34" width="62" height="50" rx="6"/>
  <rect x="-30" y="-28" width="50" height="34" rx="3" fill="#30294e"/>
  <g stroke="#a7ffdf" stroke-width="3.5" fill="none">${symbol}</g>
  <path d="M-35 15h62l10 -5 -9 16q-1 3 -7 3h-59q-6 0 -3 -5Z" fill="var(--shade)"/>
  <path d="M-35 14h62l-7 11h-62Z" fill="var(--light)"/>
  <path d="M-29 18h43M-14 22h11" stroke-width="2"/>
  <circle fill="var(--lamp)" cx="15" cy="11" r="1.6" stroke="none"/>`;

const disk = y => `
  <g transform="translate(0 ${y})">
    <path d="M-31 -8v14a31 11 0 0 0 62 0v-14Z"/>
    <path d="M12 1v14Q30 12 30 6v-15Z" fill="var(--shade)" stroke="none"/>
    <ellipse cy="-8" rx="31" ry="11" fill="var(--light)"/>
    <path d="M-24 2v6" stroke="white" stroke-width="4" opacity=".65"/>
    <circle cx="20" cy="5" r="2.5" fill="var(--lamp)" stroke-width="1.5"/>
  </g>`;

const devices = {
  laptop: display('<path d="M-20 -19l8 8 -8 8m15 -2h12"/>'),
  traffic: display('<path d="M-21 -4v-6m8 6v-12m8 12v-9m8 9v-17m8 17v-13"/>'),
  server: rack(15) + rack(-2) + rack(-19),
  router: rack(12) + rack(-5) + `
    <g transform="rotate(-4)">
      <rect x="-21" y="-40" width="42" height="30" rx="6" fill="var(--light)"/>
      <path d="M-12 -29h24l-5 -5m5 13h-24l5 5" stroke-width="3" fill="none"/>
    </g>`,
  pod: `
    <path d="M-33 -20L0 -36 33 -20V14L0 31 -33 14Z"/>
    <path fill="var(--shade)" d="M0 -4L33 -20V14L0 31Z"/>
    <path fill="var(--light)" d="M-33 -20L0 -36 33 -20 0 -4Z"/>
    <path d="M-25 -8v17m8 -13v18m8 -14v17m18 0V0m8 14V-4m8 13V-8M-16 -27l32 16" opacity=".67"/>
    <path d="M-27 -16l21 10" stroke="white" opacity=".7"/>`,
  database: disk(14) + disk(-2) + disk(-18),
  mailbox: `
    <path d="M-35 -12Q-35 -27 -18 -27L9 -34Q34 -38 34 -15V14L6 24H-35Z"/>
    <path fill="var(--shade)" d="M-15 -27Q6 -27 6 -8V24L34 14V-15Q34 -35 13 -35Z"/>
    <path d="M-27 -10H-3M17 -4v-29h13v8h-12" fill="#ff936d" stroke-width="3"/>
    <path d="M-40 3l36 4 -3 23 -36 -4Z" fill="#fff7d6"/>
    <path fill="#ffe68c" d="M-40 3l16 15L-4 7Z"/>`,
  topic: rack(16) + `
    <g transform="rotate(10 0 -12)">
      <rect x="-18" y="-37" width="48" height="32" rx="4" fill="var(--light)"/>
      <path d="M-17 -35L6 -18 28 -35"/>
    </g>
    <g transform="rotate(-8)">
      <rect x="-32" y="-24" width="48" height="32" rx="4"/>
      <path d="M-31 -22L-8 -5 15 -22" fill="var(--light)"/>
    </g>`,
  log: `
    <path fill="var(--shade)" d="M-26 -28l45 -7 10 6v51l-46 8 -9 -7Z"/>
    <path d="M-26 -28l45 -7v51l-45 8Z"/>
    <path stroke-width="4" d="M-32 -18l12 -2m-12 14 12 -2m-12 14 12 -2m-12 14 12 -2"/>
    <path fill="none" d="M-11 -16l20 -3m-20 13 20 -3M-11 4l13 -2"/>`,
  probe: display('<path d="M-26 -10h8l5 -11 7 19 7 -14 4 6h9"/>'),
  bell: `
    <circle cy="21" r="8" fill="var(--shade)"/>
    <circle cy="-29" r="6" fill="var(--light)"/>
    <path d="M-30 17Q-21 8 -21 -7A21 21 0 0 1 21 -7Q21 8 30 17Q0 28 -30 17Z"/>
    <path fill="var(--shade)" d="M8 -25Q20 -19 20 -6Q20 8 29 17L12 21Q17 11 13 -2Z" stroke="none"/>
    <path d="M-14 -7q0 -9 7 -12" stroke="#fff" stroke-width="4" fill="none"/>
    <path d="M-30 -6q-2 -11 6 -20M30 -6q2 -11 -6 -20" fill="none"/>`
};

const order = {
  balance: ['laptop','router','server','server','server'],
  gke: ['traffic','router','pod','pod','pod','pod'],
  pubsub: ['laptop','topic','log','mailbox'],
  spanner: ['laptop','database','database','database'],
  monitor: ['server','probe','log','bell']
};

// Fold the outgoing bus below the first pair on phones. The incident
// model is a chain, so its final pair reads right-to-left on the second row.
function geometry(id, count, narrow) {
  if (!narrow) {
    const xs = Array.from({length: count}, (_, i) => (i + .5) * 800 / count);
    return {
      box: '0 0 800 205',
      points: xs.map(x => [x, 95]),
      wire({from, to}) {
        if (!from || id === 'monitor') return `M${xs[from]} 95H${xs[to]}`;
        return `M${xs[from]} 95V36q0 -14 14 -14H${xs[to] - 14}q14 0 14 14V95`;
      }
    };
  }
  const xs = Array.from({length: count - 2}, (_, i) => (i + .5) * 352 / (count - 2));
  if (id === 'monitor') xs.reverse();
  return {
    box: '0 0 352 264',
    points: [[88,44], [264,44], ...xs.map(x => [x,181])],
    wire({from,to}) {
      if (!from) return 'M88 44H264';
      if (id === 'monitor') return from === 1 ? 'M264 44H318q14 0 14 14V167q0 14 -14 14H264' : 'M264 181H88';
      const dest = xs[to - 2], dir = Math.sign(dest - 176);
      return `M264 44V50q0 12 -12 12H188q-12 0 -12 12V113` +
        (dir ? `q0 12 ${12 * dir} 12H${dest - 12 * dir}q${12 * dir} 0 ${12 * dir} 12` : '') + 'V181';
    }
  };
}

function cable(d, active, delay, animate) {
  return `<g class="lab-wire${active ? ' lit' : ''}">
    <path d="${d}"/>${animate && active ? `
    <circle r="6" opacity="0">
      <set attributeName="opacity" to="1" begin="${delay}s" dur=".42s"/>
      <animateMotion path="${d}" begin="${delay}s" dur=".42s"/>
    </circle>` : ''}
  </g>`;
}

export function diagram(id, view, narrow, animate) {
  const {box,points,wire} = geometry(id, view.nodes.length, narrow);
  const delay = view.edges[0].active ? .35 : 0;
  // Draw lit branches last so an idle cable never paints over a shared path.
  const wires = [...view.edges].sort((a,b) => a.active - b.active)
    .map(e => cable(wire(e), e.active, e.from * delay, animate)).join('');
  const pieces = view.nodes.map(({label,value,tone}, i) => {
    const [x,y] = points[i];
    return `<g transform="translate(${x} ${y})" class="lab-device ${tone}">
      <g transform="scale(${narrow ? .82 : 1.14})">
        <ellipse cy="23" rx="42" ry="11" class="lab-shadow"/>
        <g class="lab-machine">${devices[order[id][i]]}</g>
      </g>
      <text y="${narrow ? 46 : 62}">${label}</text>
      <text class="lab-state" y="${narrow ? 65 : 84}">${value}</text>
    </g>`;
  }).join('');
  return `<svg class="lab-map ${narrow ? 'compact' : 'wide'}" aria-hidden="true" viewBox="${box}">${wires}${pieces}</svg>`;
}
