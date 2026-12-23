// The conversations started or answered in this browser, so nobody loses their link.
const key = (() => { try { return sessionStorage.getItem('demo') === '1' ? 'turns-demo' : 'turns'; } catch { return 'turns'; } })();
export const myTurns = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
export function rememberTurn(turn) {
  try { localStorage.setItem(key, JSON.stringify([turn, ...myTurns().filter((t) => t.id !== turn.id)].slice(0, 40))); } catch { /* private mode */ }
}
export function forgetTurn(id) { try { localStorage.setItem(key, JSON.stringify(myTurns().filter((t) => t.id !== id))); } catch { /* private mode */ } }
