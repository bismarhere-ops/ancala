'use strict';

/**
 * Tells the team about new sign-ups, reports and requests, as a push message to
 * the phones and computers where somebody turned alerts on (the team page).
 *
 * - Messages never hold what a visitor wrote, nor their name or email: a push
 *   shows on a locked screen. They say what kind of thing came in and how many
 *   are waiting; the rest is behind the team password.
 * - An alert can never cost a visitor their report: it is sent after saving,
 *   waits MAX_WAIT_MS at most, and failures only reach the log.
 * - The keys that prove a message is ours are made once and kept in the
 *   database, so there is nothing to set up.
 */

const webpush = require('web-push');
const config = require('../config');

const MAX_WAIT_MS = 3_000;
const KEEP_SECONDS = 3 * 24 * 3600; // how long a push service holds it for a phone that is off
const TEAM_PAGE = { en: '/team', id: '/id/team' };

/** The part of the team page each kind opens. */
const SHOW = { volunteer: 'sign-ups', report: 'reports', request: 'requests' };

const count = (n, one, many) => (n === 1 ? one : many.replace('{n}', n));
const SEVERITY_ID = { low: 'rendah', medium: 'sedang', high: 'tinggi' };

/** Title and text per kind and language. Only facts of our own: counts, our mountain names, our own levels. */
const TEXT = {
  volunteer: {
    en: ({ waiting }) => ['New volunteer sign-up', count(waiting, '1 person is waiting for a reply.', '{n} people are waiting for a reply.')],
    id: ({ waiting }) => ['Pendaftar relawan baru', `${waiting} orang menunggu balasan.`],
  },
  report: {
    en: ({ mountain, severity }) => [mountain ? `New trail report: ${mountain}` : 'New trail report', `Severity: ${severity}.`],
    id: ({ mountain, severity }) => [mountain ? `Laporan jalur baru: ${mountain}` : 'Laporan jalur baru', `Tingkat: ${SEVERITY_ID[severity]}.`],
  },
  request: {
    en: ({ waiting }) => ['New mountain request', count(waiting, '1 request is waiting for a first look.', '{n} requests are waiting for a first look.')],
    id: ({ waiting }) => ['Kiriman baru soal gunung', `${waiting} kiriman belum dilihat.`],
  },
  test: {
    en: () => ['Alerts are on', 'You will get a message like this for every sign-up, report and request.'],
    id: () => ['Notifikasi aktif', 'Kamu akan dapat pesan seperti ini untuk setiap pendaftar, laporan, dan kiriman.'],
  },
};

function message(kind, facts, lang) {
  const [title, body] = TEXT[kind][lang](facts);
  const url = TEAM_PAGE[lang] + (SHOW[kind] ? `?show=${SHOW[kind]}` : '');
  // A message with this tag replaces an older one with the same. That loses
  // nothing where the text is a running total; each report stands for itself.
  return { title, body, url, tag: kind === 'report' && facts.id ? facts.id : `fg-${kind}` };
}

/** Everything it touches is passed in, so tests can run it without a network. */
function createAlerts({ store, send, log = console.warn, maxWaitMs = MAX_WAIT_MS }) {
  let keys = null;

  /** Asked for once per process; a failure is asked again next time. */
  function getKeys() {
    keys ??= store.getPushKeys(() => webpush.generateVAPIDKeys());
    keys.catch(() => (keys = null));
    return keys;
  }

  /** 'sent', 'failed', or 'gone' when the device no longer exists; it is then forgotten. */
  async function toDevice(device, kind, facts) {
    const m = message(kind, facts, device.lang);
    try {
      await send(
        { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } },
        JSON.stringify(m),
        // "topic": a phone that was off gets only the newest message with one tag.
        { vapidDetails: { subject: config.site, ...(await getKeys()) }, TTL: KEEP_SECONDS, urgency: 'high', topic: m.tag, timeout: maxWaitMs }
      );
      return 'sent';
    } catch (err) {
      const gone = err.statusCode === 404 || err.statusCode === 410;
      log(`[alerts] ${gone ? 'device gone' : 'not delivered'}: ${new URL(device.endpoint).hostname} ${err.statusCode || ''} ${err.message}`);
      if (gone) await store.removeDevice(device.endpoint);
      return gone ? 'gone' : 'failed';
    }
  }

  /**
   * Tells every device. `facts` may be a function, so counting costs nothing
   * when nobody turned alerts on. Never throws and never takes long.
   */
  async function tell(kind, facts = {}) {
    let timer;
    const work = (async () => {
      const devices = await store.listDevices();
      if (!devices.length) return;
      const known = typeof facts === 'function' ? await facts() : facts;
      await Promise.all(devices.map((d) => toDevice(d, kind, known)));
    })().catch((err) => log(`[alerts] ${err.message}`));
    await Promise.race([work, new Promise((r) => (timer = setTimeout(r, maxWaitMs)))]);
    clearTimeout(timer);
  }

  return { tell, toDevice, publicKey: async () => (await getKeys()).publicKey };
}

let live = null;
const alerts = () => (live ??= createAlerts({ store: require('./submissions'), send: (...args) => webpush.sendNotification(...args) }));

module.exports = {
  createAlerts,
  message,
  tell: (kind, facts) => alerts().tell(kind, facts),
  toDevice: (device, kind, facts = {}) => alerts().toDevice(device, kind, facts),
  publicKey: () => alerts().publicKey(),
};
