import { useEffect, useRef, useState } from 'react';
let push = () => {}, open = () => Promise.resolve(false), n = 0;
/** Short confirmation at the bottom of the screen. kind: ok | bad */
export const toast = (text, kind = 'ok') => push({ id: ++n, text, kind });
/** Ask before doing something that can't be undone. Resolves to true or false. */
export const ask = (q) => open(q);

export function Feedback() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState(null);
  const box = useRef(null), keep = useRef(null);
  useEffect(() => {
    push = (t) => { setList((l) => [...l.slice(-2), t]); setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), t.kind === 'bad' ? 7000 : 4000); };
    open = (x) => new Promise((done) => setQ({ ...x, done }));
  }, []);
  useEffect(() => { if (q) { box.current.showModal(); keep.current.focus(); } }, [q]);
  const answer = (v) => { q?.done(v); box.current.close(); setQ(null); };
  return <>
    <div className="toasts" role="status">{list.map((t) => <p key={t.id} className={`toast ${t.kind}`}><i aria-hidden="true" />{t.text}</p>)}</div>
    <dialog ref={box} className="dialog" aria-labelledby="ask-title" onCancel={(e) => { e.preventDefault(); answer(false); }} onClick={(e) => e.target === box.current && answer(false)}>
      {q && <div><h2 id="ask-title">{q.title}</h2><p>{q.body}</p><p className="start"><button className="btn danger" onClick={() => answer(true)}>{q.action}</button><button className="btn line" ref={keep} onClick={() => answer(false)}>{q.keep || 'Keep it'}</button></p></div>}
    </dialog></>;
}
