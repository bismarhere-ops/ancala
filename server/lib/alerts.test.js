'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { createAlerts, message } = require('./alerts');

const DEVICES = [
  { endpoint: 'https://push.example/a', p256dh: 'k', auth: 'a', lang: 'en' },
  { endpoint: 'https://push.example/b', p256dh: 'k', auth: 'a', lang: 'id' },
];

function setup({ devices = DEVICES, send = async () => {}, ...rest } = {}) {
  const w = { sent: [], removed: [], log: [], keysMade: 0 };
  w.alerts = createAlerts({
    maxWaitMs: 60,
    log: (m) => w.log.push(m),
    store: {
      listDevices: async () => devices,
      removeDevice: async (e) => w.removed.push(e),
      getPushKeys: async (make) => ((w.keysMade += 1), make()),
    },
    send: async (sub, body, options) => {
      w.sent.push({ to: sub.endpoint, ...JSON.parse(body), options });
      return send(sub);
    },
    ...rest,
  });
  return w;
}

test('every device hears about a sign-up, each in its own language', async () => {
  const w = setup();
  await w.alerts.tell('volunteer', { waiting: 2 });
  assert.deepStrictEqual(w.sent.map((s) => [s.title, s.body, s.url]), [
    ['New volunteer sign-up', '2 people are waiting for a reply.', '/team?show=sign-ups'],
    ['Pendaftar relawan baru', '2 orang menunggu balasan.', '/id/team?show=sign-ups'],
  ]);
  assert.strictEqual(w.keysMade, 1, 'the keys are fetched once');
});

test('every kind has a full message in both languages', () => {
  const facts = { waiting: 1, mountain: 'Semeru', severity: 'high' };
  for (const kind of ['volunteer', 'report', 'request', 'test']) {
    for (const lang of ['en', 'id']) {
      const m = message(kind, facts, lang);
      assert.ok(!/undefined|null|\{/.test(m.title + m.body), JSON.stringify(m));
      assert.match(m.url, lang === 'id' ? /^\/id\// : /^\/(?!id\/)/);
    }
  }
  assert.strictEqual(message('volunteer', facts, 'en').body, '1 person is waiting for a reply.');
  assert.strictEqual(message('report', { severity: 'low' }, 'id').title, 'Laporan jalur baru');
});

test('each report keeps its own message; running totals replace each other', async () => {
  const w = setup({ devices: DEVICES.slice(0, 1) });
  await w.alerts.tell('report', { id: 'rep_aaaaaaaaaa', mountain: 'Rinjani', severity: 'high' });
  await w.alerts.tell('report', { id: 'rep_bbbbbbbbbb', mountain: 'Merbabu', severity: 'low' });
  await w.alerts.tell('request', { waiting: 1 });
  await w.alerts.tell('request', { waiting: 2 });
  assert.deepStrictEqual(w.sent.map((s) => s.tag), ['rep_aaaaaaaaaa', 'rep_bbbbbbbbbb', 'fg-request', 'fg-request']);
  for (const s of w.sent) assert.strictEqual(s.options.topic, s.tag);
  assert.strictEqual(w.sent[0].url, '/team?show=reports');
});

test('nobody turned alerts on: nothing is counted or sent', async () => {
  const w = setup({ devices: [] });
  await w.alerts.tell('volunteer', () => assert.fail('must not count'));
  assert.strictEqual(w.sent.length, 0);
});

test('a device that is gone is forgotten; the others still hear it', async () => {
  const gone = Object.assign(new Error('gone'), { statusCode: 410 });
  const w = setup({ send: async (s) => { if (s.endpoint.endsWith('/a')) throw gone; } });
  await w.alerts.tell('request', { waiting: 1 });
  assert.deepStrictEqual(w.removed, ['https://push.example/a']);
  assert.match(w.log.join(), /device gone: push\.example 410/, 'and the log says so');
  assert.strictEqual(w.sent.length, 2);
  assert.deepStrictEqual([await w.alerts.toDevice(DEVICES[0], 'test'), await w.alerts.toDevice(DEVICES[1], 'test')], ['gone', 'sent']);
});

test('a refused message is logged, and the device kept', async () => {
  const w = setup({ send: async () => { throw Object.assign(new Error('busy'), { statusCode: 429 }); } });
  await w.alerts.tell('request', { waiting: 1 });
  assert.deepStrictEqual(w.removed, []);
  assert.strictEqual(w.log.length, 2);
});

test('a push service that never answers does not keep the visitor waiting', async () => {
  const w = setup({ send: () => new Promise(() => {}) });
  const from = Date.now();
  await w.alerts.tell('volunteer', { waiting: 1 });
  assert.ok(Date.now() - from < 1000);
});

test('a broken database or count never reaches the visitor', async () => {
  const w = setup({ store: { listDevices: async () => { throw new Error('down'); } } });
  await w.alerts.tell('volunteer', { waiting: 1 });
  const v = setup();
  await v.alerts.tell('volunteer', async () => { throw new Error('count failed'); });
  assert.ok(w.log.length === 1 && v.log.length === 1);
});
