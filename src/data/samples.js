import raw from './sample-takes.json';
import { TOPICS } from './content.js';
// Computer-voiced openers so no topic starts in silence. Always labelled "Sample".
// Approved recordings from real members replace them on the site automatically.
const take = (topic, side) => ({
  id: `sample-${topic}-${side}`, side, name: 'Sample voice', sample: true, ok: true,
  src: `/takes/${topic}-${side}.mp3`, ...raw[`${topic}-${side}`],
});
const open = { attendance: ['for'], groupwork: ['for'], startup: ['for'], ai: ['against'], cgpa: ['against'], social: ['against'], cooking: ['for'] };
export const SAMPLES = TOPICS.map((t) => ({
  id: `sample-${t.id}`, sample: true, status: 'approved', topic: t, createdAt: 0,
  takes: open[t.id].map((s) => take(t.id, s)),
}));
export const FULL_SAMPLE = {
  id: 'sample-duel', sample: true, status: 'approved', topic: TOPICS[0], createdAt: 0,
  takes: [take('attendance', 'for'), take('attendance', 'against')],
};
