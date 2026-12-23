import qrcode from 'qrcode-generator';
export default function PosterSheet({ topic, college }) {
  const url = `${location.origin}/turn/${topic.id}${college ? `?from=${encodeURIComponent(college)}` : ''}`;
  const qr = qrcode(0, 'M'); qr.addData(url, 'Byte'); qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return <div className="sheet"><div className="sheet-top"><p className="sheet-topic">{topic.en}</p><p lang="hi">{topic.hi}</p></div>
    <div className="sheet-halves"><span>Agree?</span><span>Disagree?</span></div>
    <div className="sheet-foot"><svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label={`QR code for ${url}`} shapeRendering="crispEdges"><path fill="#fff" d={`M-2-2h${n + 4}v${n + 4}H-2z`} /><path d={d} /></svg>
      <div><b>Scan. Listen. Answer in 30 seconds.</b><span>{college ? `${college} with InteractUp` : 'InteractUp'}</span></div></div></div>;
}
