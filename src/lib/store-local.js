// Browser-only storage. Used before Firebase is connected and in dashboard demo mode.
import { SAMPLES, FULL_SAMPLE } from '../data/samples.js';
const open = new Promise((ok, no) => {
  const r = indexedDB.open('your-turn', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async (mode, f) => {
  const s = (await open).transaction('kv', mode).objectStore('kv');
  return new Promise((ok, no) => { const r = f(s); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
};
const get = (k) => run('readonly', (s) => s.get(k));
const put = (k, v) => run('readwrite', (s) => s.put(v, k));
const del = (k) => run('readwrite', (s) => s.delete(k));
const all = (p) => run('readonly', (s) => s.getAll(IDBKeyRange.bound(p, p + '\uffff')));

const seeded = (async () => {
  if (await get('seeded')) return;
  await put('seeded', 1);
  await put('thread/demo-pending', { ...FULL_SAMPLE, id: 'demo-pending', sample: false, status: 'pending', createdAt: Date.now(), topic: SAMPLES[0].topic });
  await put('enquiry/demo', { id: 'demo', kind: 'college', org: 'Sample enquiry (not a real college)', name: 'Sample person', contact: 'name@example.com', message: 'We would like to run a speaking contest for 200 first-year students in February.', createdAt: Date.now() });
})();

export const uid = async () => 'me';
export async function createThread(t, audio, take) {
  if (audio) await put('audio/' + take.id, audio);
  await put('thread/' + t.id, { ...t, createdAt: Date.now() });
}
export async function addTake(thread, take, audio) {
  const t = await get('thread/' + thread.id);
  if (audio) await put('audio/' + take.id, audio);
  await put('thread/' + t.id, { ...t, takes: [...t.takes, take] });
}
export const getThread = async (id) => (await seeded, await get('thread/' + id)) || null;
export const getAudio = async (take) => (await get('audio/' + take.id)) || null;
export const removeTake = async (take) => del('audio/' + take.id);
export const submitThread = (id) => review(id, 'pending');
export async function review(id, status) { await put('thread/' + id, { ...(await get('thread/' + id)), status }); }
const threads = async (status) => (await seeded, await all('thread/')).filter((t) => t.status === status).sort((a, b) => b.createdAt - a.createdAt);
export const listApproved = () => threads('approved');
export const listPending = () => threads('pending');
export const vote = (id, side) => put('vote/' + id, side);
export async function votes(id) {
  const mine = await get('vote/' + id);
  return { mine: mine || null, for: +(mine === 'for'), against: +(mine === 'against') };
}
export const listEvents = () => all('event/');
export const saveEvent = (e) => put('event/' + e.id, e);
export const deleteEvent = (id) => put('event/' + id, { id, removed: true });
export const sendEnquiry = (e) => { const id = crypto.randomUUID(); return put('enquiry/' + id, { ...e, id, createdAt: Date.now() }); };
export const listEnquiries = async () => (await seeded, await all('enquiry/')).sort((a, b) => b.createdAt - a.createdAt);
export const getToday = () => get('today');
export const setToday = (day, topic) => put('today', { day, topic });
export const signIn = async () => {};
export const signOut = async () => {};
export const onAdmin = async (f) => f({ admin: true, email: 'demo' });
