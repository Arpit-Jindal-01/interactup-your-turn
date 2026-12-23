import { useTitle, Out } from '../ui/Chrome.jsx';
import PageHero from '../ui/PageHero.jsx';
import Mouth from '../ui/Mouth.jsx';
import { LINKS } from '../data/content.js';
const PARTS = [
  ['Who can hear you', 'Anyone with your link can open it, so share it with people you trust. Your recording goes on the public website only if you ticked the publishing box and the InteractUp team approved it.'],
  ['What we keep', 'Your recording, the first name you typed, your side, any text you added and, if you scanned a college poster, that college’s name. We don’t ask for an account. Your browser gets a random ID so you can delete your own recording and vote once. Your browser also keeps a list of your conversations, so you don’t lose the links.'],
  ['Deleting a recording', <>Open your link in the same browser you recorded with and choose “Delete my recording”. The audio is erased straight away. If you’ve changed phones, <Out href={LINKS.partner}>message the team</Out> with your link. They can also remove the name and text.</>],
  ['Enquiries', 'What you write in a college or brand form is visible only to the InteractUp team.'],
  ['If you’re under 18', 'Ask a parent or guardian before you record, and use a first name only.'],
];
export default function Privacy() {
  useTitle('Your recordings and privacy');
  return <main className="page"><PageHero title="Your voice stays yours" lead="Recordings are private until you choose otherwise." art={<Mouth side="against" zipped />} />
    <dl className="terms">{PARTS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></main>;
}
