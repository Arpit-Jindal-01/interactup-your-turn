import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { canRecord, startRecording, MAX } from '../lib/record.js';
import { store } from '../lib/store.js';
import { play, loudness } from '../lib/voice.js';
import { tick as beep, zip, cheer, calm } from '../lib/sfx.js';
import Mouth from './Mouth.jsx';
import Field, { Check } from './Field.jsx';
import { SIDE, Wave, PlayButton, clock } from './Take.jsx';

const CUES = [[0, 'Say which side you’re on.'], [5, 'Give one reason, with an example.'], [22, 'Finish with your strongest line.']];
const saved = { get: () => { try { return localStorage.getItem('name') || ''; } catch { return ''; } }, set: (v) => { try { localStorage.setItem('name', v); } catch { /* fine */ } } };

export default function Recorder({ side, onPost, invite, big, topic }) {
  const [params] = useSearchParams();
  const [step, setStep] = useState('idle'); // idle, asking, ready, live, working, review, type, posting
  const [secs, setSecs] = useState(0);
  const [count, setCount] = useState(3);
  const [bars, setBars] = useState([]);
  const [clip, setClip] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [name, setName] = useState(saved.get);
  const [ok, setOk] = useState(false);
  const [playing, setPlaying] = useState(false);
  const rec = useRef(null), tick = useRef(null), box = useRef(null), meter = useRef(null), ctl = useRef(null), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearInterval(tick.current); rec.current?.cancel(); ctl.current?.stop(); }; }, []);
  useEffect(() => { if (['review', 'type'].includes(step)) box.current?.focus(); }, [step]);
  useEffect(() => {
    if (step !== 'live') return;
    let raf, top = 0; const b = Array(48).fill(0), t0 = performance.now();
    const f = () => { // the waveform grows as you speak
      const v = loudness(); meter.current?.style.setProperty('--v', v.toFixed(2)); top = Math.max(top, v);
      const i = Math.min(47, Math.floor((performance.now() - t0) / 1000 / MAX * 48)); if (v > b[i]) { b[i] = v; setBars(b.map((x) => Math.max(0.05, x / Math.max(top, 0.25)))); }
      raf = requestAnimationFrame(f); }; f();
    return () => cancelAnimationFrame(raf);
  }, [step]);

  const panel = useRef(null);
  useEffect(() => { if (['ready', 'live', 'review', 'type'].includes(step)) panel.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }, [step]);

  async function start() {
    setError(''); setClip(null); ctl.current?.stop();
    if (!canRecord()) return setError('This browser can’t record. Open the page in Chrome or Safari, or type your take.');
    setStep('asking');
    store.uid().catch(() => {}); // sign in quietly while they speak, so sending is quick
    try { const r = await startRecording(side, countIn); if (!alive.current) return r.cancel(); rec.current = r; } catch (e) {
      setStep('idle');
      return setError(e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it in your browser’s site settings, then try again. You can also type your take.'
        : e.name === 'NotFoundError' ? 'No microphone found. Connect one, or type your take.' : 'Recording didn’t start. Close other apps that use the microphone and try again.');
    }
    setStep('live'); setSecs(0);
    const t0 = performance.now();
    tick.current = setInterval(() => { const s = (performance.now() - t0) / 1000; setSecs(s); if (s >= MAX) finish(); }, 200);
  }
  async function countIn() {
    if (!alive.current) throw new DOMException('left', 'AbortError');
    setStep('ready'); setBars([]); zip();
    for (let n = 3; n; n--) { setCount(n); if (n < 3) beep(); await new Promise((ok) => setTimeout(ok, n === 3 ? 850 : 650)); if (!alive.current) throw new DOMException('left', 'AbortError'); }
    beep(true); await new Promise((ok) => setTimeout(ok, 320));
  }
  async function finish() {
    clearInterval(tick.current);
    const r = rec.current; rec.current = null;
    if (!r) return;
    setStep('working');
    try {
      const c = await r.stop();
      if (c.secs < 3) { setStep('idle'); return setError('That was under 3 seconds. Give yourself a little longer.'); }
      if (c.silent) { setStep('idle'); return setError('We couldn’t hear anything. Check that your microphone isn’t muted, then try again.'); }
      setClip(c); setStep('review');
    } catch { setStep('idle'); setError('That recording couldn’t be saved. Please record it again.'); }
  }
  async function post(e) {
    e.preventDefault();
    const back = step; setStep('posting'); setError(''); ctl.current?.stop(); saved.set(name.trim());
    let from = (params.get('from') || '').slice(0, 80);
    const take = { side, name: name.trim(), ok, ...(from && { from }), ...(text.trim() && { text: text.trim() }), ...(clip && { secs: clip.secs, peaks: clip.peaks }) };
    try { await onPost(take, clip?.data); cheer(); } catch (err) { console.error(err); setStep(back); setError('Your take wasn’t sent. Check your connection and try again. It’s still here.'); }
  }
  const cue = CUES.findLast(([s]) => secs >= s)[1];
  const form = step === 'review' || step === 'type' || step === 'posting';
  return <section ref={panel} className={`take recorder ${side} ${big ? 'big' : ''} ${step}`} aria-label={`Your take, ${SIDE[side].toLowerCase()}`}>
    <Mouth side={side} zipped={step === 'idle' || step === 'asking'} />
    <header><strong>{SIDE[side]}</strong><span>You</span></header>
    {(step === 'ready' || step === 'live') && topic && <p className="prompt">{topic}</p>}
    {(step === 'idle' || step === 'asking') && <>
      <p className="invite">{invite || 'Nobody has answered yet. Your turn.'}</p>
      <div className="start"><button className="mic" data-magnet="" onClick={start} disabled={step === 'asking'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.500v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        {step === 'asking' ? 'Allow the microphone' : 'Record 30 seconds'}</button>
        <button className="textlink" onClick={() => { setError(''); setClip(null); setStep('type'); store.uid().catch(() => {}); }}>Type it instead</button></div>
    </>}
    {step === 'ready' && <div className="live" role="status"><p className="count pop" key={count}>{count}</p><p className="cue">Breathe in. You’ve got this.</p></div>}
    {step === 'live' && <div className="live"><p className="count" role="timer">{clock(MAX - secs)}</p><p className="cue" key={cue} aria-live="polite">{cue}</p>{!calm() && <Wave peaks={bars.length ? bars : Array(48).fill(0.05)} at={secs / MAX} />}
      <div className="start"><button className="mic rec" ref={meter} onClick={finish}><em aria-hidden="true" />Stop</button></div></div>}
    {step === 'working' && <p className="invite" role="status">Saving your recording…</p>}
    {form && <form onSubmit={post}>
      {clip && <div className="player"><PlayButton playing={playing} label={playing ? 'Stop' : 'Listen to your take'} onClick={() => {
        if (playing) return ctl.current?.stop(); setPlaying(true); ctl.current = play(clip.data, side, { onEnd: () => setPlaying(false) }); }} /><Wave peaks={clip.peaks} at={playing ? 1 : 0} /><time>{clock(clip.secs)}</time></div>}
      <Field label="Your first name" inputRef={box} required maxLength={30} value={name} onChange={setName} autoComplete="given-name" />
      <Field area label={clip ? 'Your point in one line (optional)' : 'Your take'} hint={clip ? 'For people who can’t listen. ' : ''} required={!clip} rows={clip ? 2 : 4} maxLength={clip ? 140 : 400} value={text} onChange={setText} />
      <Check checked={ok} onChange={setOk}>InteractUp may publish this after checking it. Leave this empty to keep it to people with your link.</Check>
      <div className="start"><button className="btn light" disabled={step === 'posting'}>{step === 'posting' ? 'Creating your link…' : 'Create my link'}</button>
        <button type="button" className="textlink" onClick={() => (clip ? start() : setStep('idle'))}>{clip ? 'Record again' : 'Go back'}</button></div>
    </form>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
