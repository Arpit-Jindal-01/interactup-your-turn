import raw from './sample-takes.json';
import { TOPICS } from './content.js';
// Four ready-made arguments, scripted by us and spoken by AI voices, plus three typed openers.
// They are always labelled. Raise ?v= when an audio file changes, or returning visitors hear the old one.
// Approved recordings from real people come first on the site.
const take = (topic, side) => ({
  id: `sample-${topic}-${side}`, side, sample: true, ok: true,
  src: `/takes/${topic}-${side}.mp3?v=2`, ...raw[`${topic}-${side}`],
});
const typed = (topic, side, text) => ({ id: `sample-${topic}-${side}`, side, name: 'Opening point', sample: true, ok: true, text });
const DEBATES = { attendance: ['for', 'against'], ai: ['against', 'for'], social: ['against', 'for'], cooking: ['for', 'against'] };
const TYPED = {
  groupwork: typed('groupwork', 'for', 'No exam ever taught me what to do when someone vanishes two days before the deadline. A group project did! You learn to split the work, fight a little, and still finish it. That’s what a real job is like.'),
  startup: typed('startup', 'for', 'At a startup, you see everything. In your first month you’re talking to customers, fixing things, breaking things. At a big company, you might still be waiting for your laptop! When you’re starting out, learn fast. The big logo can wait.'),
  cgpa: typed('cgpa', 'against', 'It’s easy to say marks don’t matter when you already have good marks. But with no contacts and no big college name, that number gets you the interview. It’s not the full picture of you. But it does open the door.'),
};
/** What a visitor hears on a topic page: one side only, so the other is theirs. */
export const SAMPLES = TOPICS.map((t) => ({
  id: `sample-${t.id}`, sample: true, status: 'approved', topic: t, createdAt: 0,
  takes: [TYPED[t.id] || take(t.id, DEBATES[t.id][0])],
}));
/** The same openers with their replies. */
export const DUELS = Object.entries(DEBATES).map(([id, sides]) => ({
  id: id === 'attendance' ? 'sample-duel' : `sample-duel-${id}`, sample: true, status: 'approved', topic: TOPICS.find((t) => t.id === id), createdAt: 0,
  takes: sides.map((s) => take(id, s)),
}));
export const FULL_SAMPLE = DUELS[0];
/** The captions the two mouths trade before anyone presses play. */
export const BANTER = [
  ['for', 'College attendance should be optional.'], ['against', 'How many of us would actually go?'],
  ['for', 'If a lecture is good, people will come.'], ['against', 'Most of us would just go back to sleep!'],
  ['for', 'If nobody’s coming, that’s your feedback!'], ['against', 'Class is where you ask the silly question.'],
  ['for', 'Treat us like adults.'], ['against', 'You can’t get that from someone’s notes.'],
].map(([side, text]) => ({ side, text }));
