import test from 'node:test';
import assert from 'node:assert/strict';
import { createLab } from '../assets/js/cloud-models.mjs';

function scenario(id) {
  const lab = createLab(id);
  return (...keys) => {
    keys.forEach(lab.act);
    return lab.view();
  };
}

const values = state => state.metrics.map(pair => pair[1]);
const destinations = state => state.edges.filter(e => e.active).map(e => e.to);

test('load balancing skips an offline VM and includes it again after recovery', () => {
  const run = scenario('balance');
  assert.deepEqual(destinations(run('send')), [1, 2]);
  assert.deepEqual(destinations(run('toggle', 'send')), [1, 4]);
  assert.deepEqual(values(run('send')), ['3', '2/3', 'A']);
  assert.deepEqual(values(run('toggle', 'send')), ['4', '3/3', 'B']);
  assert.deepEqual(run().nodes.slice(2).map(n => n.value), ['2 hits', '1 hit', '1 hit']);
});

test('GKE checks adjust replicas, remaining within the four-pod limit', () => {
  const run = scenario('gke');
  assert.deepEqual(values(run('add')), ['2/4', '20/s', '5/s']);
  assert.deepEqual(values(run('scale')), ['3/4', '30/s', '0/s']);
  assert.deepEqual(values(run('add', 'add', 'add', 'scale')), ['4/4', '40/s', '5/s']);
  assert.deepEqual(values(run('ease', 'ease', 'ease', 'ease', 'ease', 'scale')), ['1/4', '10/s', '0/s']);
  assert.deepEqual(destinations(run()), [1, 2]);
});

test('event copies wait for email without stalling the log', () => {
  const run = scenario('pubsub');
  assert.deepEqual(destinations(run('pause', 'publish', 'publish')), [1, 2]);
  assert.deepEqual(values(run('drain')), ['2', '0', '2']);
  assert.deepEqual(values(run('pause', 'publish')), ['3', '1', '2']);
  assert.deepEqual(destinations(run('drain')), [3]);
  assert.deepEqual(values(run('drain', 'drain')), ['3', '3', '0']);
  assert.equal(run().nodes[2].value, '3 done');
});

test('quorum writes require a majority and reconnecting voters catch up', () => {
  const run = scenario('spanner');
  assert.deepEqual(values(run('b', 'write')), ['2/3', '1', '0']);
  assert.deepEqual(values(run('c', 'write')), ['1/3', '1', '1']);
  assert.equal(run('b').nodes[2].value, 'v1');
  assert.deepEqual(values(run('write')), ['2/3', '2', '1']);
  assert.equal(run('c').nodes[3].value, 'v2');
});

test('monitoring ignores isolated misses, deduplicates incidents, and recovers', () => {
  const run = scenario('monitor');
  assert.deepEqual(values(run('miss', 'pass', 'miss')), ['3', '1', '0']);
  assert.deepEqual(destinations(run('miss')), [1, 2, 3]);
  assert.deepEqual(values(run('miss')), ['5', '3', '1']);
  assert.equal(run().nodes[3].value, 'Open');
  assert.deepEqual(destinations(run()), [1, 2]);
  assert.equal(run('pass').nodes[3].value, 'Clear');
  assert.deepEqual(destinations(run()), [1, 2, 3]);
  assert.deepEqual(destinations(run('pass')), [1, 2]);
  assert.deepEqual(values(run('miss', 'miss')), ['9', '2', '2']);
});

test('all models expose bounded, independent snapshots with valid node indices', () => {
  assert.throws(() => createLab('constructor'), RangeError);
  for (const [id, count] of Object.entries({ balance: 5, gke: 6, pubsub: 4, spanner: 4, monitor: 4 })) {
    const run = scenario(id);
    const start = run();
    assert.deepEqual(destinations(start), []);
    assert.deepEqual(run('invalid'), start);
    const key = start.actions[0].key;
    for (let i = 0; i < 1000; i++) run(key);
    const state = run();
    assert.equal(state.actions[0].disabled, true);
    assert.deepEqual(run(key), state);
    assert.deepEqual(scenario(id)(), start);
    assert.equal(state.nodes.length, count);
    for (const n of state.nodes) {
      assert.ok(n.label.length <= 12 && n.value.length <= 12);
      assert.ok(['mint', 'purple', 'gold', 'rose', 'muted'].includes(n.tone));
    }
    for (const e of state.edges) {
      assert.ok(state.nodes[e.from] && state.nodes[e.to]);
      assert.equal(typeof e.active, 'boolean');
    }
  }
});
