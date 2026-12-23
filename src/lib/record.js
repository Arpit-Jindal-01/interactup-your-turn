import { audioContext, speak, hush, stopAll } from './voice.js';
export const MAX = 30;

export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

/** beforeStart runs once the microphone is allowed, so the countdown is never recorded. */
export async function startRecording(side, beforeStart) {
  stopAll();
  const c = audioContext();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  try { await beforeStart?.(); } catch (e) { stream.getTracks().forEach((t) => t.stop()); throw e; }
  const rec = new MediaRecorder(stream);
  const parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const src = c.createMediaStreamSource(stream);
  speak(src, side);
  const done = new Promise((ok) => { rec.onstop = ok; });
  rec.start(500);
  const release = () => { hush(src); src.disconnect(); stream.getTracks().forEach((t) => t.stop()); };
  return {
    async stop() {
      if (rec.state !== 'inactive') rec.stop();
      await done; release();
      return encode(new Blob(parts, { type: rec.mimeType }));
    },
    cancel() { if (rec.state !== 'inactive') rec.stop(); release(); },
  };
}

// Phones record in different formats (Android: WebM, iPhone: MP4) and don't all
// play each other's. Every take is re-encoded to MP3, which plays everywhere.
async function encode(blob) {
  const c = audioContext();
  const decoded = await c.decodeAudioData(await blob.arrayBuffer());
  const rate = 24000;
  const secs = Math.min(decoded.duration, MAX + 0.5);
  const off = new OfflineAudioContext(1, Math.ceil(secs * rate), rate);
  const s = off.createBufferSource();
  s.buffer = decoded; s.connect(off.destination); s.start();
  const pcm = (await off.startRendering()).getChannelData(0);
  let top = 0;
  for (const x of pcm) top = Math.max(top, Math.abs(x));
  const gain = top > 0.001 ? Math.min(8, 0.9 / top) : 1;
  const ints = new Int16Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) ints[i] = Math.max(-1, Math.min(1, pcm[i] * gain)) * 32767;

  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const enc = new Mp3Encoder(1, rate, 40);
  const chunks = [];
  for (let i = 0; i < ints.length; i += 1152) {
    const b = enc.encodeBuffer(ints.subarray(i, i + 1152));
    if (b.length) chunks.push(new Uint8Array(b));
  }
  const tail = enc.flush();
  if (tail.length) chunks.push(new Uint8Array(tail));
  const mp3 = new Blob(chunks, { type: 'audio/mpeg' });
  return { secs: Math.round(secs), silent: top < 0.01, peaks: peaks(pcm), data: await toDataUrl(mp3) };
}
function peaks(pcm, n = 48) {
  const b = Math.floor(pcm.length / n);
  const p = Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let j = i * b; j < (i + 1) * b; j++) s += pcm[j] * pcm[j];
    return Math.sqrt(s / b);
  });
  const m = Math.max(...p, 1e-6);
  return p.map((x) => Math.round(Math.max(0.06, x / m) * 100) / 100);
}
const toDataUrl = (blob) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob);
});
