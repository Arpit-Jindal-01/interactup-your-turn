import { useTitle, Out } from '../ui/Chrome.jsx';
import { LINKS } from '../data/content.js';
export default function Privacy() {
  useTitle('Your recordings and privacy');
  return <main className="page prose"><h1>Your recordings and privacy</h1>
    <h2>Who can hear you</h2><p>Anyone with your link can open it, so share it with people you trust. Your recording goes on the public website only if you ticked the publishing box and the InteractUp team approved it.</p>
    <h2>What we keep</h2><p>Your recording, the first name you typed, your side, any text you added and, if you scanned a college poster, that college’s name. We don’t ask for an account. Your browser gets a random ID so you can delete your own recording and vote once.</p>
    <h2>Deleting a recording</h2><p>Open your link in the same browser you recorded with and choose “Delete my recording”. The audio is erased straight away. If you’ve changed phones, <Out href={LINKS.partner}>message the team</Out> with your link. They can also remove the name and text.</p>
    <h2>Enquiries</h2><p>What you write in a college or brand form is visible only to the InteractUp team.</p>
    <h2>If you’re under 18</h2><p>Ask a parent or guardian before you record, and use a first name only.</p></main>;
}
