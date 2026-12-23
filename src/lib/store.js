import { SAMPLES, FULL_SAMPLE } from '../data/samples.js';
import { EVENTS, TOPICS } from '../data/content.js';
import { rememberTurn } from './turns.js';
import config from './firebase-config.js';

export const configured = !!config.projectId;
const flag = { get: () => { try { return sessionStorage.getItem('demo') === '1'; } catch { return false; } } };
export const demo = flag.get();
export const setDemo = (on) => {
  try { on ? sessionStorage.setItem('demo', '1') : sessionStorage.removeItem('demo'); } catch { /* private mode */ }
  location.assign('/team');
};
/** True when nothing leaves this browser. */
export const isLocal = demo || !configured;

const backend = isLocal ? import('./store-local.js') : import('./store-firebase.js');
const call = (name) => async (...a) => (await backend)[name](...a);

export const store = Object.fromEntries([
  'uid', 'createThread', 'addTake', 'getAudio', 'removeTake', 'submitThread', 'listApproved',
  'vote', 'votes', 'saveEvent', 'deleteEvent', 'sendEnquiry', 'listEnquiries', 'listPending',
  'review', 'setToday', 'signIn', 'signOut', 'onAdmin',
].map((n) => [n, call(n)]));

store.getThread = async (id) =>
  id === FULL_SAMPLE.id ? FULL_SAMPLE : SAMPLES.find((s) => s.id === id) || (await backend).getThread(id);

store.listEvents = async () => {
  try {
    const saved = await (await backend).listEvents();
    // Built-in events show until the team edits or removes them in the dashboard.
    const ids = new Set(saved.map((e) => e.id));
    return [...saved.filter((e) => !e.removed), ...EVENTS.filter((e) => !ids.has(e.id))];
  } catch { return EVENTS; }
};

export const ist = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
export const isOpen = (e, today = ist()) => !e.closes || e.closes >= today;
export const dailyTopic = (day = ist()) => TOPICS[Math.floor(Date.parse(day) / 864e5) % TOPICS.length];
store.today = async () => {
  try {
    const t = await (await backend).getToday();
    if (t && t.day === ist()) return t.topic;
  } catch { /* offline: use the built-in rota */ }
  return dailyTopic();
};

/** Where a take's audio lives, or null if the speaker removed it. */
export const audioFor = async (t) => (t.src?.startsWith('/takes/') ? t.src : store.getAudio(t));

export const newId = () => {
  const a = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(a, (x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
};
export const other = (s) => (s === 'for' ? 'against' : 'for');

/**
 * Save a take. A reply in a private chain joins that chain. A reply to anything
 * public (or a sample) starts a new private chain, so nobody can add unreviewed
 * audio to the public page.
 */
export async function postTake({ thread, topic, take, audio }) {
  const uid = await store.uid();
  const full = { ...take, id: newId(), uid };
  if (thread?.status === 'unlisted' && thread.takes.length < 8) {
    await store.addTake(thread, full, audio);
    rememberTurn({ id: thread.id, topic: thread.topic, side: take.side });
    return thread.id;
  }
  const id = newId();
  const first = thread ? [thread.takes.at(-1)] : [];
  await store.createThread({ id, topic: thread?.topic || topic, status: 'unlisted', owner: uid, takes: [...first, full] }, audio, full);
  rememberTurn({ id, topic: thread?.topic || topic, side: take.side });
  return id;
}
