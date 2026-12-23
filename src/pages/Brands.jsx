import { PROJECTS } from '../data/content.js';
import Enquiry from '../ui/Enquiry.jsx';
import { useTitle } from '../ui/Chrome.jsx';
export default function Brands() {
  useTitle('For brands');
  return <main className="page"><h1>Put student teams on the ground</h1>
    <p className="lead">InteractUp organises students into teams for audits, research and campus launches, with reach in 45+ cities including Delhi NCR, Mumbai, Bengaluru, Pune and Kolkata.</p>
    <h2>Work we take on</h2>
    <dl className="facts">{PROJECTS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    <section className="idea"><h2>Or ask students a question</h2><p>Suggest a topic for Your Turn, such as “I’d rather rent than buy”. The InteractUp team checks it, students argue both sides, and you hear their reasons in their own voices. Only recordings that speakers agreed to publish are shared.</p></section>
    <Enquiry kind="brand" orgLabel="Company or brand" ask="Tell us what you need" /></main>;
}
