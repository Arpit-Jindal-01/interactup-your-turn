import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut as out } from 'firebase/auth';
import {
  getFirestore, connectFirestoreEmulator, doc, collection, getDoc, getDocs, setDoc, updateDoc, addDoc, writeBatch,
  query, where, orderBy, limit, serverTimestamp, arrayUnion, getCountFromServer, deleteDoc,
} from 'firebase/firestore';

const e = import.meta.env;
const app = initializeApp({
  apiKey: e.VITE_FIREBASE_API_KEY, authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: e.VITE_FIREBASE_PROJECT_ID, appId: e.VITE_FIREBASE_APP_ID,
});
const auth = getAuth(app);
const db = getFirestore(app);
if (e.VITE_FIRESTORE_EMULATOR) connectFirestoreEmulator(db, '127.0.0.1', 8080);

const ready = new Promise((ok) => { const stop = onAuthStateChanged(auth, () => { stop(); ok(); }); });
/** Visitors get an anonymous id the first time they post, vote or send something. */
export async function uid() {
  await ready;
  if (!auth.currentUser) await signInAnonymously(auth);
  return auth.currentUser.uid;
}
const plain = (s) => ({ ...s.data(), id: s.id, createdAt: s.data().createdAt?.toMillis?.() || Date.now() });
const clean = (o) => JSON.parse(JSON.stringify(o)); // Firestore rejects undefined
const audioDoc = (threadId, take, data) => ({ data, uid: take.uid, threadId });

export async function createThread({ id, ...t }, audio, take) {
  const b = writeBatch(db);
  b.set(doc(db, 'threads', id), { ...clean(t), createdAt: serverTimestamp() });
  if (audio) b.set(doc(db, 'audio', take.id), audioDoc(id, take, audio));
  await b.commit();
}
export async function addTake(thread, take, audio) {
  const b = writeBatch(db);
  b.update(doc(db, 'threads', thread.id), { takes: arrayUnion(clean(take)) });
  if (audio) b.set(doc(db, 'audio', take.id), audioDoc(thread.id, take, audio));
  await b.commit();
}
export async function getThread(id) {
  const s = await getDoc(doc(db, 'threads', id));
  return s.exists() ? plain(s) : null;
}
export const getAudio = async (take) => (await getDoc(doc(db, 'audio', take.id))).data()?.data || null;
export const removeTake = (take) => deleteDoc(doc(db, 'audio', take.id));
export const submitThread = (id) => updateDoc(doc(db, 'threads', id), { status: 'pending' });
export const review = (id, status) => updateDoc(doc(db, 'threads', id), { status });
const threads = async (status) => (await getDocs(query(collection(db, 'threads'), where('status', '==', status), orderBy('createdAt', 'desc'), limit(24)))).docs.map(plain);
export const listApproved = () => threads('approved');
export const listPending = () => threads('pending');

export async function vote(id, side) {
  const u = await uid();
  await setDoc(doc(db, 'votes', `${id}_${u}`), { threadId: id, side, uid: u });
}
export async function votes(id) {
  await ready;
  const n = async (side) => (await getCountFromServer(query(collection(db, 'votes'), where('threadId', '==', id), where('side', '==', side)))).data().count;
  const u = auth.currentUser?.uid;
  const [f, a, m] = await Promise.all([n('for'), n('against'), u ? getDoc(doc(db, 'votes', `${id}_${u}`)) : null]);
  return { for: f, against: a, mine: m?.data()?.side || null };
}
export const listEvents = async () => (await getDocs(collection(db, 'events'))).docs.map((d) => ({ ...d.data(), id: d.id }));
export const saveEvent = ({ id, ...x }) => setDoc(doc(db, 'events', id), clean(x));
export const deleteEvent = (id) => setDoc(doc(db, 'events', id), { removed: true });
export async function sendEnquiry(x) { await uid(); await addDoc(collection(db, 'enquiries'), { ...clean(x), createdAt: serverTimestamp() }); }
export const listEnquiries = async () => (await getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100)))).docs.map(plain);
export const getToday = async () => (await getDoc(doc(db, 'settings', 'today'))).data();
export const setToday = (day, topic) => setDoc(doc(db, 'settings', 'today'), { day, topic });

export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider());
export const signOut = () => out(auth);
export async function onAdmin(f) {
  return onAuthStateChanged(auth, async (u) => {
    if (!u?.email) return f({ admin: false, email: null });
    const s = await getDoc(doc(db, 'admins', u.email)).catch(() => null);
    f({ admin: !!s?.exists(), email: u.email });
  });
}
