import { useState } from 'react';
import { PROJECTS } from '../data/content.js';
import Enquiry from '../ui/Enquiry.jsx';
import Ledger from '../ui/Ledger.jsx';
import Field from '../ui/Field.jsx';
import Headline from '../ui/Headline.jsx';
import PageHero from '../ui/PageHero.jsx';
import { useTitle } from '../ui/Chrome.jsx';
const IDEAS = ['I’d rather rent than buy', 'Brands should talk like people', 'Offline shopping is more fun'];
export default function Brands() {
  useTitle('For brands');
  const [q, setQ] = useState(IDEAS[0]);
  const [draft, setDraft] = useState(null);
  return <main className="page"><PageHero title="Put student teams on the ground" lead="InteractUp organises students into teams for audits, research and campus launches, with reach in 45+ cities including Delhi NCR, Mumbai, Bengaluru, Pune and Kolkata." />
    <section className="aside"><h2>Work we take on</h2><Ledger rows={PROJECTS} side="against" /></section>
    <section className="question"><div className="stack"><h2>Or ask students a question</h2>
      <p>Suggest a statement for Your Turn. The team checks it, students argue both sides, and you hear their reasons in their own voices. Only recordings that speakers agreed to publish are shared.</p>
      <Field label="Your statement" value={q} maxLength={70} onChange={setQ} />
      <div className="chips">{IDEAS.map((t) => <button key={t} type="button" aria-pressed={q === t} onClick={() => setQ(t)}>{t}</button>)}</div>
      <p><button className="btn big" data-magnet="" disabled={!q.trim()} onClick={() => setDraft({ text: `We’d like students to debate: “${q.trim()}”.` })}>Add this to my enquiry</button></p></div>
      <div className="billboard" aria-label="Preview of your topic"><Headline as="p" text={q.trim() || 'Your statement here'} /><div aria-hidden="true"><b>For</b><b>Against</b></div></div></section>
    <Enquiry kind="brand" orgLabel="Company or brand" ask="Tell us what you need" side="against" draft={draft} /></main>;
}
