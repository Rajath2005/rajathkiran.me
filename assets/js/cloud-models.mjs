// Small, discrete teaching models. All rates, limits and thresholds are examples.
// Edges describe the fixed wiring. Only the latest action lights a path.
const node = (label, value, tone) => ({ label, value: String(value), tone });
const action = (key, label, disabled = false) => ({ key, label, disabled });
const edge = (from, to, active) => ({ from, to, active });
const fan = targets => [
  edge(0, 1, targets.some(Boolean)),
  ...targets.map((active, i) => edge(1, i + 2, active))
];

function balance() {
  const hits = [0, 0, 0];
  let online = true;
  let last = -1;
  let routed = false;
  let note = 'Send a few requests, then take VM B offline to see how the rotation changes.';
  return {
    act(key) {
      routed = key === 'send';
      if (routed) {
        last = (last + 1) % hits.length;
        if (!online && last === 1) last = 2;
        hits[last]++;
        note = 'VM ' + 'ABC'[last] + ' handled this request. ' +
          (online ? 'This example rotates through healthy machines in order.' : 'The balancer skips VM B while its health check fails.');
      } else {
        online = !online;
        note = online ? 'VM B passed its health check and rejoined the rotation.' :
          'VM B failed its health check. New requests can still reach A and C.';
      }
    },
    view() {
      const total = hits.reduce((sum, n) => sum + n, 0);
      const healthy = online ? 3 : 2;
      return {
        nodes: [
          node('Client', total + ' sent', 'purple'), node('Balancer', healthy + ' ready', 'gold'),
          ...hits.map((n, i) => i === 1 && !online ? node('VM B', 'Offline', 'rose') :
            node('VM ' + 'ABC'[i], n + (n === 1 ? ' hit' : ' hits'), 'mint'))
        ],
        edges: fan(hits.map((_, i) => routed && last === i)),
        metrics: [['Requests', String(total)], ['Healthy', healthy + '/3'], ['Last VM', last < 0 ? '—' : 'ABC'[last]]],
        actions: [action('send', 'Send request', total >= 999), action('toggle', online ? 'Stop VM B' : 'Start VM B')],
        note
      };
    }
  };
}

function gke() {
  const capacity = 10;
  const maxPods = 4;
  let demand = 15;
  let replicas = 2;
  let started = false;
  let note = 'Each pod handles up to 10 requests per second. Add traffic and run a scaling check.';
  const desired = () => Math.min(maxPods, Math.ceil(demand / capacity));
  const excess = () => Math.max(0, demand - replicas * capacity);
  return {
    act(key) {
      started = true;
      if (key === 'scale') {
        replicas = desired();
        note = excess() ? 'All four pods are running. Demand still exceeds their combined capacity.' :
          'The scaling check set the replica count to ' + replicas + ', enough for this traffic.';
      } else {
        demand += key === 'add' ? 10 : -10;
        if (excess()) note = replicas === maxPods ? 'The four-pod limit prevents further scaling. Ease traffic to reduce the excess.' :
          'Demand exceeds capacity by ' + excess() + ' requests per second. Run a scaling check to add replicas.';
        else note = desired() < replicas ? 'Some pods are no longer needed. Run a scaling check to release spare capacity.' :
          'The running pods have enough capacity for this traffic.';
      }
    },
    view() {
      const served = demand - excess();
      const pods = Array.from({ length: maxPods }, (_, i) => {
        if (i >= replicas) return node('Pod ' + (i + 1), 'Off', 'muted');
        const rate = Math.floor(served / replicas) + Number(i < served % replicas);
        return node('Pod ' + (i + 1), rate + ' req/s', 'mint');
      });
      return {
        nodes: [node('Traffic', demand + ' req/s', 'purple'), node('Service', served + ' req/s', excess() ? 'gold' : 'mint'), ...pods],
        edges: fan(pods.map((_, i) => started && i < replicas)),
        metrics: [['Pods', replicas + '/4'], ['Capacity', replicas * capacity + '/s'], ['Excess', excess() + '/s']],
        actions: [action('add', 'Add traffic', demand >= 45), action('ease', 'Ease traffic', demand <= 5),
          action('scale', 'Scale pods', replicas === desired())],
        note
      };
    }
  };
}

function pubsub() {
  let sent = 0;
  let waiting = 0;
  let paused = false;
  let note = 'Publish an event to two subscriptions. Pause email to see why the log can keep up independently.';
  let edges = fan([false, false]);
  return {
    act(key) {
      if (key === 'publish') {
        sent++;
        if (paused) waiting++;
        edges = fan([true, !paused]);
        note = paused ? 'The log recorded the event. A copy is waiting for the email worker.' :
          'Both workers received a copy of this event through separate subscriptions.';
      } else if (key === 'pause') {
        paused = !paused;
        edges = fan([false, false]);
        note = paused ? 'The email worker is paused. Publish another event to build a backlog.' :
          waiting ? 'Email is running again. Deliver the waiting copies without publishing new events.' :
            'Email is running again with no waiting events.';
      } else {
        waiting--;
        edges = [edge(0, 1, false), edge(1, 2, false), edge(1, 3, true)];
        note = waiting ? 'Email processed one waiting event. The log did not receive a duplicate.' :
          'The email worker caught up. Both workers have now processed every event.';
      }
    },
    view() {
      return {
        nodes: [node('Publisher', sent + ' sent', 'purple'), node('Topic', '2 subs', 'gold'),
          node('Log', sent + ' done', 'mint'), node('Email', paused ? 'Paused' : (sent - waiting) + ' done', paused ? 'rose' : 'mint')],
        edges,
        metrics: [['Published', String(sent)], ['Emails', String(sent - waiting)], ['Waiting', String(waiting)]],
        actions: [action('publish', 'Publish', sent >= 999), action('pause', paused ? 'Resume email' : 'Pause email'),
          action('drain', 'Deliver one', paused || !waiting)],
        note
      };
    }
  };
}

function spanner() {
  const online = [true, true];
  let version = 0;
  let blocked = 0;
  let note = 'A write needs two of three votes, including the leader here. Disconnect a voter and try writing.';
  let edges = fan([false, false]);
  const votes = () => 1 + online.filter(Boolean).length;
  return {
    act(key) {
      if (key === 'write') {
        edges = [edge(0, 1, true), edge(1, 2, online[0]), edge(1, 3, online[1])];
        if (votes() >= 2) {
          version++;
          note = 'Version ' + version + ' committed with ' + votes() + ' voters available. A majority is enough.';
        } else {
          blocked++;
          note = 'The leader cannot commit alone. Reconnect a voter and retry the write.';
        }
      } else {
        const i = key === 'b' ? 0 : 1;
        online[i] = !online[i];
        edges = [edge(0, 1, false), edge(1, 2, i === 0 && online[i]), edge(1, 3, i === 1 && online[i])];
        note = online[i] ? 'The voter rejoined and caught up to version ' + version + '. A majority is available.' :
          votes() === 1 ? 'Only the leader remains. Try a write without a majority.' : 'Two voters are still connected. Try a write with one voter offline.';
      }
    },
    view() {
      return {
        nodes: [node('Client', 'Write', 'purple'), node('Leader A', 'v' + version, votes() < 2 ? 'rose' : 'gold'),
          ...online.map((on, i) => node('Voter ' + 'BC'[i], on ? 'v' + version : 'Offline', on ? 'mint' : 'muted'))],
        edges,
        metrics: [['Voters', votes() + '/3'], ['Committed', String(version)], ['Blocked', String(blocked)]],
        actions: [action('write', 'Write', version + blocked >= 999),
          ...online.map((on, i) => action('bc'[i], (on ? 'Drop ' : 'Restore ') + 'BC'[i]))],
        note
      };
    }
  };
}

function monitor() {
  let checks = 0;
  let misses = 0;
  let incidents = 0;
  let changed = false;
  let note = 'In this example two missed checks in a row open an incident. A successful check clears it.';
  return {
    act(key) {
      checks++;
      const wasOpen = misses >= 2;
      changed = key === 'miss' ? misses === 1 : wasOpen;
      if (key === 'miss') {
        misses++;
        if (misses === 2) incidents++;
        note = wasOpen ? 'The incident remains open. Another missed check does not open a duplicate.' :
          misses === 1 ? 'One missed check starts the streak. A single miss does not page anyone.' :
            'Two consecutive checks failed. The policy opened an incident.';
      } else {
        misses = 0;
        note = wasOpen ? 'The service responded. This policy closes the incident after one successful check.' :
          'The service responded. The missed-check streak is zero.';
      }
    },
    view() {
      const open = misses >= 2;
      return {
        nodes: [node('Service', !checks ? 'Ready' : misses ? 'No reply' : 'OK', misses ? 'rose' : 'mint'),
          node('Probe', !checks ? 'Idle' : misses ? 'Miss' : 'Pass', misses ? 'gold' : 'purple'),
          node('Policy', '2 misses', open ? 'rose' : 'gold'), node('Incident', open ? 'Open' : 'Clear', open ? 'rose' : 'mint')],
        edges: [edge(0, 1, !!checks), edge(1, 2, !!checks), edge(2, 3, changed)],
        metrics: [['Checks', String(checks)], ['Miss streak', String(misses)], ['Incidents', String(incidents)]],
        actions: [action('miss', 'Miss check', checks >= 999), action('pass', 'Pass check', checks >= 999)],
        note
      };
    }
  };
}

export function createLab(id) {
  const model = { balance, gke, pubsub, spanner, monitor };
  if (!Object.hasOwn(model, id)) throw new RangeError('Unknown cloud lab');
  const lab = model[id]();
  return {
    view: lab.view,
    act(key) {
      if (lab.view().actions.some(a => a.key === key && !a.disabled)) lab.act(key);
    }
  };
}
